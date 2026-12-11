// «¿Qué no se vale en una elección?»: cada situación cita su artículo, los delitos citan la ley
// penal y los ejemplos no nombran partidos reales.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const N = JSON.parse(readFileSync(join(root, "config", "no-se-vale", "no-se-vale.json"), "utf8"));

test("cada situación tiene un veredicto conocido y hay de los tres tipos", () => {
  const ids = N.situations.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of N.situations) assert.ok(N.verdicts[s.verdict], s.id);
  assert.deepEqual([...new Set(N.situations.map((s) => s.verdict))].sort(), ["delito", "falta", "vale"]);
});

test("un delito siempre cita la Ley General en Materia de Delitos Electorales", () => {
  for (const s of N.situations.filter((x) => x.verdict === "delito")) {
    assert.ok(s.answer.cite.some(([src]) => src === "LGMDE"), s.id);
  }
});

test("los ejemplos no nombran partidos reales", () => {
  const text = JSON.stringify(N.situations);
  for (const name of ["Morena", "PAN", "PRI", "PVEM", "Verde", "PT", "Movimiento Ciudadano", "MC"]) {
    assert.doesNotMatch(text, new RegExp(`\\b${name}\\b`), name);
  }
});

test("cada afirmación cita un artículo de una fuente declarada", () => {
  const items = [...N.intro, ...N.situations.map((s) => s.answer), N.mujeres.text, N.mujeres.also,
    ...N.denuncia.delitos, ...N.denuncia.faltas, ...N.notes];
  for (const x of items) {
    assert.ok(x.cite?.length, `sin cita: ${x.text ?? x.title}`);
    for (const [src, art] of x.cite) {
      assert.ok(N.sources[src], `fuente desconocida ${src}`);
      assert.match(art, /art/);
    }
  }
});
