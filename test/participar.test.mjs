// «¿Cómo participar más allá del voto?»: umbrales de los arts. 35 y 71 de la Constitución
// y fechas que fija el art. 254 de la LGIPE.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { cuenta, currentStep, figures, firmas, revocacion, RULES } from "../site/explica/participar/umbrales.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const D = JSON.parse(readFileSync(join(root, "config", "participar", "participar.json"), "utf8"));

test("firmas mínimas: 0.13 %, 2 % y 3 % de la lista nominal, redondeadas hacia arriba", () => {
  assert.equal(firmas(100_000_000, RULES.iniciativa), 130_000);
  assert.equal(firmas(100_000_000, RULES.consulta), 2_000_000);
  assert.equal(firmas(100_000_000, RULES.revocacion), 3_000_000);
  assert.equal(firmas(1_001, RULES.consulta), 21); // 20.02 → 21: «al menos»
  assert.throws(() => firmas(0, 0.02), /positivos/);
});

test("los porcentajes del JSON coinciden con la regla", () => {
  for (const f of D.firmas) assert.equal(f.rate, RULES[f.id]);
});

test("la revocación necesita el 3 % del país y 17 entidades con su 3 %", () => {
  assert.equal(revocacion({ share: 0.03, states: 17 }).ok, true);
  assert.equal(revocacion({ share: 0.05, states: 16 }).ok, false);
  assert.deepEqual(revocacion({ share: 0.029, states: 32 }), { total: false, states: true, ok: false });
  assert.throws(() => revocacion({ share: 0.03, states: 33 }), /rango/);
});

test("el resultado cuenta con al menos el 40 % de participación", () => {
  assert.equal(cuenta(0.4), true);
  assert.equal(cuenta(0.399), false);
});

test("las figuritas redondean hacia arriba y nunca son cero", () => {
  assert.equal(figures(130_000, 100_000), 2);
  assert.equal(figures(3_000_000, 100_000), 30);
  assert.equal(figures(1, 100_000), 1);
});

test("el camino a la casilla va en orden y termina el domingo 6 de junio de 2027", () => {
  const steps = D.camino.steps;
  assert.equal(steps.at(-1).when, "6 de junio de 2027");
  assert.equal(new Date("2027-06-06T12:00:00Z").getUTCDay(), 0);
  assert.equal(new Date("2028-06-04T12:00:00Z").getUTCDay(), 0); // la fecha derivada de la revocación
  assert.match(D.revocacion.periodo.text, /4 de junio de 2028/);
  const until = steps.map((s) => s.until);
  assert.deepEqual([...until].sort(), until);
  assert.equal(currentStep(steps, "2026-12-11"), 0);
  assert.equal(currentStep(steps, "2027-03-15"), 3);
  assert.equal(currentStep(steps, "2027-06-06"), 6);
  assert.equal(currentStep(steps, "2027-06-07"), -1);
});

test("cada afirmación cita un artículo de una fuente declarada", () => {
  const items = [
    D.example.note, D.revocacion.rule, D.revocacion.periodo, D.participacion.rule, D.camino.lede, D.camino.note,
    ...D.camino.steps, ...D.mas, ...D.firmas,
    ...D.formas.flatMap((f) => [f.lede, ...f.facts]),
  ];
  for (const x of items) {
    assert.ok(x.cite?.length, `sin cita: ${x.text ?? x.name}`);
    for (const [src, art] of x.cite) {
      assert.ok(D.sources[src], `fuente desconocida ${src}`);
      assert.match(art, /art/);
    }
  }
  assert.deepEqual(D.formas.map((f) => f.id), ["casilla", "observacion", "iniciativa", "consulta", "revocacion"]);
});
