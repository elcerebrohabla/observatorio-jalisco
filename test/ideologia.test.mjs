// «¿Dónde te ubicas en política?»: la persona y los documentos se miden con el mismo método,
// las dos versiones están balanceadas por eje, el resultado compartido solo lleva la posición
// y cada calificación de un partido lleva cita.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { AXES, decodeResult, docPosition, encodeResult, personPosition, toAxis, versionQuestions } from "../site/explica/ideologia/brujula.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const P = JSON.parse(readFileSync(join(root, "config", "ideologia", "preguntas.json"), "utf8"));
const D = JSON.parse(readFileSync(join(root, "config", "ideologia", "partidos.json"), "utf8"));
const C = JSON.parse(readFileSync(join(root, "config", "ideologia", "ches.json"), "utf8"));
const Q = P.questions;

test("50 afirmaciones en tres ejes, con ids únicos y dirección", () => {
  assert.equal(Q.length, 50);
  assert.equal(new Set(Q.map((q) => q.id)).size, 50);
  for (const q of Q) assert.ok(AXES.includes(q.axis) && [0, 10].includes(q.agree_to), q.id);
});

test("la versión rápida tiene 25 y está dentro de la completa", () => {
  const s = versionQuestions(Q, "short");
  assert.equal(s.length, 25);
  assert.equal(versionQuestions(Q, "full").length, 50);
});

test("en cada versión y cada eje, las direcciones están balanceadas (diferencia máxima de 1)", () => {
  for (const v of ["short", "full"]) {
    for (const axis of AXES) {
      const qs = versionQuestions(Q, v).filter((q) => q.axis === axis);
      const a = qs.filter((q) => q.agree_to === 0).length, b = qs.length - a;
      assert.ok(qs.length >= 8, `${v} ${axis}: muy pocas`);
      assert.ok(Math.abs(a - b) <= 1, `${v} ${axis}: ${a} contra ${b}`);
    }
  }
});

test("la respuesta neutral cae en el centro y los extremos en 0 y 10", () => {
  assert.equal(toAxis({ agree_to: 10 }, 1), 10);
  assert.equal(toAxis({ agree_to: 0 }, 1), 0);
  const p = personPosition(Object.fromEntries(Q.map((q) => [q.id, 0.5])), Q);
  for (const a of AXES) assert.equal(p[a], 5);
  const q = personPosition(Object.fromEntries(Q.map((x) => [x.id, x.agree_to === 10 ? 1 : 0])), Q);
  for (const a of AXES) assert.equal(q[a], 10);
});

test("un eje con menos de 3 respuestas o calificaciones no se ubica", () => {
  const e = Q.filter((q) => q.axis === "econ").slice(0, 2);
  assert.equal(personPosition({ [e[0].id]: 1, [e[1].id]: 1 }, Q).econ, null);
  assert.equal(docPosition({ [e[0].id]: { basicos: { score: 0 } } }, Q, "basicos").econ, null);
});

test("el resultado compartido solo lleva la posición redondeada y se lee de vuelta", () => {
  const h = encodeResult({ econ: 2.345, social: 7.8, inst: null }, "short");
  assert.equal(h, "r=2.3_7.8_x_25");
  assert.deepEqual(decodeResult("#" + h), { pos: { econ: 2.3, social: 7.8, inst: null }, version: "short" });
  assert.equal(decodeResult("#r=11.0_2.0_3.0_50"), null);
  assert.equal(decodeResult("#r=x_x_x_50"), null);
  assert.equal(decodeResult("#otra-cosa"), null);
  assert.equal(decodeResult("#r=1.0_2.0_3.0_50&e1=1"), null);
});

test("Chapel Hill trae los tres ejes para los seis partidos que midió", () => {
  for (const [id, c] of Object.entries(C.parties)) {
    for (const v of ["lrecon", "galtan", "inst"]) assert.ok(typeof c[v] === "number" && c[v] >= 0 && c[v] <= 10, `${id} ${v}`);
    // El promedio se calcula desde el archivo de Chapel Hill, sin redondear antes; por eso
    // puede diferir en una centésima del promedio de los dos valores ya redondeados (PRI: 2.32).
    assert.ok(Math.abs(c.inst - (c.hor_accountability + c.people_vs_elite) / 2) <= 0.0101, `${id} inst`);
  }
});

test("cada calificación de un partido lleva cita, archivo y página, y un 5 lleva dos citas", () => {
  const ids = new Set(Q.map((q) => q.id));
  for (const p of D.parties) {
    for (const [qid, srcs] of Object.entries(p.items ?? {})) {
      assert.ok(ids.has(qid), `${p.id}: afirmación desconocida ${qid}`);
      for (const [src, it] of Object.entries(srcs)) {
        if (it?.score == null) continue;
        assert.ok(P.rubric.values.includes(it.score), `${p.id} ${qid} ${src}: valor fuera de la rúbrica`);
        assert.ok(it.quote && it.file && it.page, `${p.id} ${qid} ${src}: sin cita`);
        if (it.score === 5) assert.ok(it.quote2, `${p.id} ${qid} ${src}: un 5 sin segunda cita`);
      }
    }
  }
});
