// «¿Dónde estás tú y dónde están los partidos?»: la persona y los documentos se miden con el
// mismo método, las preguntas cubren los dos ejes y cada calificación de un partido lleva cita.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { distance, docPosition, personPosition, toAxis } from "../site/explica/ideologia/brujula.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const P = JSON.parse(readFileSync(join(root, "config", "ideologia", "preguntas.json"), "utf8"));
const Q = P.questions;

test("20 preguntas, en los dos ejes y con dirección", () => {
  assert.equal(Q.length, 20);
  assert.ok(Q.filter((q) => q.axis === "econ").length >= 8);
  assert.ok(Q.filter((q) => q.axis === "social").length >= 8);
  for (const q of Q) assert.ok([0, 10].includes(q.agree_to), q.id);
  assert.equal(new Set(Q.map((q) => q.id)).size, Q.length);
});

test("cada eje tiene preguntas que empujan hacia los dos lados", () => {
  for (const axis of ["econ", "social"]) {
    const dirs = new Set(Q.filter((q) => q.axis === axis).map((q) => q.agree_to));
    assert.deepEqual([...dirs].sort(), [0, 10], axis);
  }
});

test("la respuesta neutral cae en el centro y los extremos en 0 y 10", () => {
  const q10 = { agree_to: 10 }, q0 = { agree_to: 0 };
  assert.equal(toAxis(q10, 0.5), 5);
  assert.equal(toAxis(q10, 1), 10);
  assert.equal(toAxis(q0, 1), 0);
  const all = Object.fromEntries(Q.map((q) => [q.id, 0.5]));
  const p = personPosition(all, Q);
  assert.equal(p.econ, 5);
  assert.equal(p.social, 5);
});

test("estar de acuerdo con lo que empuja a 10 lleva al 10", () => {
  const a = Object.fromEntries(Q.map((q) => [q.id, q.agree_to === 10 ? 1 : 0]));
  const p = personPosition(a, Q);
  assert.equal(p.econ, 10);
  assert.equal(p.social, 10);
});

test("un eje con pocas calificaciones no se ubica", () => {
  const items = { e1: { basicos: { score: 2.5 } }, e2: { basicos: { score: 5 } } };
  const p = docPosition(items, Q, "basicos", 3);
  assert.equal(p.econ, null);
  assert.equal(p.n.econ, 2);
});

test("la distancia solo se calcula con los dos ejes", () => {
  assert.equal(distance({ econ: 0, social: 0 }, { econ: 3, social: 4 }), 5);
  assert.equal(distance({ econ: null, social: 0 }, { econ: 3, social: 4 }), null);
});

const scores = join(root, "config", "ideologia", "partidos.json");
test("cada calificación de un partido lleva cita, archivo y página", { skip: !existsSync(scores) }, () => {
  const data = JSON.parse(readFileSync(scores, "utf8"));
  for (const p of data.parties) {
    for (const [qid, srcs] of Object.entries(p.items ?? {})) {
      for (const [src, it] of Object.entries(srcs)) {
        if (it?.score == null) continue;
        assert.ok(P.rubric.values.includes(it.score), `${p.id} ${qid} ${src}: valor fuera de la rúbrica`);
        assert.ok(it.quote && it.file && it.page, `${p.id} ${qid} ${src}: sin cita`);
      }
    }
  }
});
