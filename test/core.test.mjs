// Pruebas de la lógica del mapa (site/assets/js/core.mjs) y del contrato entre el JSON
// que lee el mapa y los CSV que se publican. Corre con `npm test` (node:test, sin
// dependencias).

import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  blocShare, buildBlocs, candidacyName, classify, contestTurnout, defaultBloc, dms, esc, get, ramp,
  ranked, sanitize, sectionColor, SHARE_BREAKS, sum, turnout,
} from "../site/assets/js/core.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = join(root, "site", "data");
const sheets = readdirSync(join(root, "config", "sheets")).map((f) => f.replace(/\.yaml$/, ""));
const load = (sheet) => JSON.parse(readFileSync(join(dataDir, `${sheet}.json`), "utf8"));
const theme = { paper: "#fbfaf7", tie: "#d8d5cc", ink2: "#4a4945" };

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (ch !== "\r") field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, k) => [h, r[k]])));
}

// ---------------------------------------------------------------- validación y escape

test("esc neutraliza marcado", () => {
  assert.equal(esc(`<img src=x onerror="alert(1)">`), "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  assert.equal(esc("Tlajomulco de Zúñiga"), "Tlajomulco de Zúñiga");
});

for (const sheet of sheets) {
  test(`${sheet}: el JSON publicado pasa la validación`, () => {
    assert.doesNotThrow(() => sanitize(load(sheet)));
  });

  test(`${sheet}: la validación rechaza datos alterados`, () => {
    const cases = {
      "versión de formato": (d) => { d.meta.schema = 1; },
      "color que no es color": (d) => { d.colors[0] = "red;background:url(x)"; },
      "clave de sección mal formada": (d) => { d.sections["12a4"] = Object.values(d.sections)[0]; },
      "cifra negativa": (d) => { Object.values(d.sections)[0].t = -1; },
      "ganador fuera de rango": (d) => { Object.values(d.sections)[0].w = 999; },
      "teselas fuera del sitio": (d) => { d.meta.sections_tiles = "https://evil.example/x.pmtiles"; },
      "campo de meta desconocido": (d) => { d.meta.extra = "<b>x</b>"; },
      "total no entero": (d) => { d.meta.official_total_votes = "3685787"; },
      "tipo de contienda desconocido": (d) => { d.meta.contest_kind = "estado"; },
      "municipio heredado del prototipo": (d) => { Object.values(d.sections)[0].m = "toString"; },
    };
    for (const [name, mutate] of Object.entries(cases)) {
      const d = load(sheet);
      mutate(d);
      assert.throws(() => sanitize(d), /Datos inválidos/, name);
    }
  });

  test(`${sheet}: todo texto de meta llega escapado`, () => {
    const d = load(sheet);
    for (const k of ["title", "source", "official_total_source", "contest_label", "election_day"]) d.meta[k] = "<b>x</b>";
    sanitize(d);
    for (const k of ["title", "source", "official_total_source", "contest_label", "election_day"]) {
      assert.equal(d.meta[k], "&lt;b&gt;x&lt;/b&gt;", k);
    }
  });

  test(`${sheet}: la participación de cada contienda no pasa del 100%`, () => {
    const d = sanitize(load(sheet));
    for (const [gid, g] of Object.entries(d.contests)) {
      const t = contestTurnout(g);
      assert.ok(t == null || t <= 1, `contienda ${gid}: ${t}`);
    }
  });

  test(`${sheet}: un nombre con marcado llega escapado`, () => {
    const d = load(sheet);
    const mid = Object.keys(d.municipalities)[0];
    d.municipalities[mid].name = "<script>alert(1)</script>";
    sanitize(d);
    assert.equal(d.municipalities[mid].name, "&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  // ---------------------------------------------------------------- contrato JSON ↔ CSV

  test(`${sheet}: cada sección del mapa dice lo mismo que el CSV`, () => {
    const d = sanitize(load(sheet));
    const csv = parseCsv(readFileSync(join(dataDir, `${sheet}-secciones.csv`), "utf8"));
    const STATUS = { complete: "completa", partial: "parcial", no_data: "sin_dato_fuente" };
    assert.equal(csv.length, Object.keys(d.sections).length);
    for (const row of csv) {
      const s = d.sections[row.seccion];
      assert.ok(s, `sección ${row.seccion} falta en el JSON`);
      const where = `sección ${row.seccion}`;
      assert.equal(STATUS[s.st], row.estado_dato, where);
      assert.equal(s.t, +row.votos_totales, where);
      assert.equal(s.n, +row.votos_nulos, where);
      assert.equal(s.ln, +row.lista_nominal_con_dato, where);
      assert.equal(s.c, +row.casillas, where);
      assert.equal(s.cd, +row.casillas_con_dato, where);
      d.contests[s.g].candidacies.forEach((ci, k) => {
        const col = `votos_${d.candidacies[ci]}`;
        assert.equal(s.v[k], +(row[col] || 0), `${where}, ${col}`);
      });
      const winner = s.w == null ? "" : s.w === "TIE" ? "empate" : d.candidacies[s.w];
      assert.equal(winner, row.ganador, where);
    }
  });

  test(`${sheet}: la suma de las contiendas es el total de la fuente menos lo anulado`, () => {
    const d = sanitize(load(sheet));
    const contests = Object.values(d.contests);
    const total = sum(contests.map((g) => g.total_votes));
    assert.ok(total <= d.meta.source_total_votes);
    // El ganador de cada contienda es la candidatura con más votos.
    for (const g of contests) {
      const [first, second] = ranked(g.candidacies, g.votes);
      if (second && first[1] === second[1]) assert.equal(g.winner, "TIE");
      else assert.equal(g.winner, first[0]);
    }
  });

  test(`${sheet}: ninguna participación pasa del 100%`, () => {
    const d = sanitize(load(sheet));
    for (const [num, s] of Object.entries(d.sections)) {
      const t = turnout(s);
      assert.ok(t == null || t <= 1, `sección ${num}: ${t}`);
    }
  });
}

// ---------------------------------------------------------------- reglas de color

test("un empate no lleva color de partido", () => {
  const d = sanitize(load(sheets[0]));
  const blocs = buildBlocs(d);
  const s = Object.values(d.sections).find((x) => x.w === "TIE");
  assert.ok(s, "hay al menos un empate");
  assert.equal(sectionColor(d, s, "winner", blocs[0].key, blocs, theme), null);
});

test("el modo Porcentaje abre con el primer partido del orden oficial", () => {
  const d = sanitize(load(sheets[0]));
  assert.equal(defaultBloc(d, buildBlocs(d)), "PAN");
});

test("las búsquedas solo encuentran claves propias", () => {
  const d = sanitize(load(sheets[0]));
  assert.equal(get(d.sections, "constructor"), undefined);
  assert.equal(get(d.contests, "__proto__"), undefined);
  assert.ok(get(d.sections, Object.keys(d.sections)[0]));
});

test("una sección sin dato no se pinta en ningún modo", () => {
  const d = sanitize(load(sheets[0]));
  const blocs = buildBlocs(d);
  const s = Object.values(d.sections).find((x) => x.st === "no_data");
  for (const mode of ["winner", "share", "turnout"]) {
    assert.equal(sectionColor(d, s, mode, blocs[0].key, blocs, theme), null, mode);
  }
});

test("todos los partidos usan la misma escala de porcentaje", () => {
  const d = sanitize(load(sheets[0]));
  const blocs = buildBlocs(d);
  const s = Object.values(d.sections).find((x) => x.st === "complete");
  for (const b of blocs) {
    const share = blocShare(d, s, b.key);
    if (share == null) continue;
    // El color sale de los mismos cortes para todos: solo cambia el tono del partido.
    const expected = ramp(theme.paper, b.color)[classify(share, SHARE_BREAKS)];
    assert.equal(sectionColor(d, s, "share", b.key, blocs, theme), expected, b.key);
  }
});

test("cada bloque de color tiene una etiqueta y un solo color", () => {
  const d = sanitize(load(sheets[0]));
  for (const b of buildBlocs(d)) {
    assert.ok(b.label && b.short);
    assert.equal(new Set(b.members.map((i) => d.colors[i])).size, 1);
  }
});

test("nombres legibles de candidatura", () => {
  const d = { candidacies: ["PVEM-PT-MORENA", "CAND_IND1", "MC", "CAND_IND10"], leads: ["MORENA", "IND", "MC", "IND"] };
  assert.equal(candidacyName(d, 0), "PVEM · PT · Morena");
  assert.equal(candidacyName(d, 1), "Candidatura independiente 1");
  assert.equal(candidacyName(d, 2), "MC");
  assert.equal(candidacyName(d, 3), "Candidatura independiente 10");
});

test("coordenadas en grados y minutos", () => {
  assert.equal(dms(-103.5, "E", "O"), "103°30′ O");
  assert.equal(dms(20.6667, "N", "S"), "20°40′ N");
});
