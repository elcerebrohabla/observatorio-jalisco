// «En 30 segundos», «Comprueba lo que aprendiste» y glosario enlazado (D-077).

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { glosar } from "../figures/lib/glosar.mjs";
import { PIECES } from "../figures/lib/plaza.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const A = JSON.parse(readFileSync(join(root, "config", "aprende", "aprende.json"), "utf8"));
const G = JSON.parse(readFileSync(join(root, "config", "glosario", "glosario.json"), "utf8"));
const LAW = new Set(["CPEUM", "LGIPE", "LGMDE"]);
const citeOk = (where, cite) => {
  assert.ok(cite?.length, `${where}: sin cita`);
  for (const [src, art] of cite) {
    assert.ok(A.sources[src], `${where}: fuente desconocida ${src}`);
    if (LAW.has(src)) assert.match(art, /art/, `${where}: ${art}`);
  }
};

test("cada pieza publicada, salvo la de ideología, tiene resumen y repaso", () => {
  const ids = PIECES.filter((p) => p.ready && p.id !== "ideologia").map((p) => p.id).sort();
  assert.deepEqual(Object.keys(A.pieces).sort(), ids);
});

test("el resumen tiene tres frases cortas, cada una con su artículo", () => {
  for (const [id, p] of Object.entries(A.pieces)) {
    assert.equal(p.resumen.length, 3, id);
    for (const x of p.resumen) {
      citeOk(`${id} resumen`, x.cite);
      assert.ok(x.text.split(/\s+/).length <= 32, `${id}: frase larga: ${x.text}`);
    }
  }
});

test("cada pregunta tiene tres opciones, una respuesta válida y su explicación con artículo", () => {
  for (const [id, p] of Object.entries(A.pieces)) {
    assert.ok(p.repaso.length >= 2 && p.repaso.length <= 3, id);
    for (const q of p.repaso) {
      assert.equal(q.options.length, 3, `${id}: ${q.q}`);
      assert.equal(new Set(q.options).size, 3, `${id}: opciones repetidas`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 3, `${id}: respuesta`);
      assert.ok(q.why.length > 20, `${id}: sin explicación`);
      citeOk(`${id} repaso`, q.cite);
    }
  }
});

test("el glosario enlaza una sola vez por término y nunca dentro de títulos, botones o citas", () => {
  const terms = [{ id: "casilla", match: ["casilla", "casillas"] }, { id: "lista-nominal", match: ["lista nominal de electores", "lista nominal"] }];
  const html = `<h2>La casilla</h2><p>Vas a la casilla con tu credencial; la casilla abre a las 8.</p><button>casilla</button><p>Te buscan en la lista nominal de electores.<span class="cite">LGIPE, lista nominal</span></p><svg><text>casilla</text></svg>`;
  const { html: out, linked } = glosar(html, terms, "../glosario/");
  assert.deepEqual(linked.sort(), ["casilla", "lista-nominal"]);
  assert.equal((out.match(/class="glosa"/g) || []).length, 2);
  assert.match(out, /<h2>La casilla<\/h2>/);
  assert.match(out, /<button>casilla<\/button>/);
  assert.match(out, /<span class="cite">LGIPE, lista nominal<\/span>/);
  assert.match(out, /<a class="glosa" href="..\/glosario\/#lista-nominal">lista nominal de electores<\/a>/);
});

test("cada término del glosario tiene formas para enlazarlo y no se repiten entre términos", () => {
  const seen = new Map();
  for (const t of G.terms) {
    assert.ok(t.match?.length, `${t.term}: sin formas`);
    for (const f of t.match) {
      const k = f.toLocaleLowerCase("es");
      assert.ok(!seen.has(k), `«${f}» está en ${seen.get(k)} y en ${t.id}`);
      seen.set(k, t.id);
    }
  }
});
