// «¿Cómo voto el 6 de junio?»: la boleta de práctica califica como dice la LGIPE y cada
// afirmación del archivo cita una fuente declarada.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { judge } from "../site/explica/como-votar/boleta.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "config", "como-votar", "como-votar.json"), "utf8"));
const b = data.boleta;

test("boleta sin marcas es nula (art. 288, párr. 2, a)", () => {
  assert.deepEqual(judge([], b), { outcome: "empty" });
});

test("una sola marca es válida para ese partido (art. 291, párr. 1, a)", () => {
  assert.deepEqual(judge(["A"], b), { outcome: "valid", to: "A" });
  assert.deepEqual(judge(["A", "A"], b), { outcome: "valid", to: "A" });
});

test("la candidatura independiente se califica aparte", () => {
  assert.deepEqual(judge(["I"], b), { outcome: "independent", to: "I" });
});

test("dos partidos de la misma coalición cuentan para la coalición (art. 288, párr. 3)", () => {
  assert.deepEqual(judge(["B", "C"], b), { outcome: "coalition", to: "BC" });
});

test("partidos que no van juntos anulan el voto (art. 288, párr. 2, b)", () => {
  assert.deepEqual(judge(["A", "B"], b), { outcome: "multi" });
  assert.deepEqual(judge(["B", "C", "D"], b), { outcome: "multi" });
  assert.deepEqual(judge(["C", "I"], b), { outcome: "multi" });
});

test("candidatura no registrada se cuenta aparte; con marca, la ley no lo detalla", () => {
  assert.deepEqual(judge([], b, true), { outcome: "writein" });
  assert.deepEqual(judge(["A"], b, true), { outcome: "mixed" });
  assert.deepEqual(judge(["B", "C"], b, true), { outcome: "mixed" });
  // Dos partidos que no van juntos anulan el voto aunque además se escriba un nombre.
  assert.deepEqual(judge(["A", "D"], b, true), { outcome: "multi" });
});

test("cada desenlace posible tiene texto y cita", () => {
  for (const id of ["empty", "valid", "independent", "coalition", "multi", "writein", "mixed"]) {
    const o = b.outcomes[id];
    assert.ok(o && o.title && o.text && o.cite.length, `falta ${id}`);
  }
});

test("los partidos de la boleta son ficticios (D-050)", () => {
  for (const p of b.parties) assert.match(p.name, /^(Partido [A-E]|Candidatura independiente)$/);
});

test("cada afirmación cita una fuente declarada con artículo", () => {
  const all = [...data.steps, ...(data.steps.map((s) => s.jalisco).filter(Boolean)), data.mesa, ...Object.values(b.outcomes),
    ...data.topics.flatMap((t) => [...t.items, ...(t.jalisco ?? [])]), ...data.notes];
  for (const x of all) {
    assert.ok(x.cite?.length, `sin cita: ${x.text ?? x.title}`);
    for (const [src, art] of x.cite) {
      assert.ok(data.sources[src], `fuente desconocida ${src}`);
      assert.ok(art && art.length > 2, `cita sin artículo: ${src}`);
    }
  }
});

test("los pasos van en el orden de la LGIPE y son seis", () => {
  assert.deepEqual(data.steps.map((s) => s.id), ["fila", "credencial", "boletas", "mampara", "urnas", "tinta"]);
});
