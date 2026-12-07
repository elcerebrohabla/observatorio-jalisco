// Pruebas de la asignación de diputaciones de representación proporcional
// (site/assets/js/rp.mjs) con casos calculados a mano.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { allocate, largestRemainder } from "../site/assets/js/rp.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rules = JSON.parse(readFileSync(join(root, "config", "rules", "camara-diputados.json"), "utf8"));
const seatsOf = (res, id) => res.parties.find((p) => p.id === id);

test("las reglas citan su artículo", () => {
  for (const k of ["seats_total", "seats_majority", "seats_pr", "threshold", "max_seats_per_party", "overrepresentation_points"]) {
    assert.match(rules[k].cite, /CPEUM|LGIPE/, k);
  }
  assert.equal(rules.seats_majority.value + rules.seats_pr.value, rules.seats_total.value);
});

test("cociente natural y resto mayor", () => {
  // 1,000 votos, 10 curules: cociente 100. A 452 → 4 + resto 52; B 348 → 3 + 48; C 200 → 2 + 0.
  // Queda 1 curul: la lleva A (resto 52 > 48 > 0).
  const r = largestRemainder([{ id: "A", votes: 452 }, { id: "B", votes: 348 }, { id: "C", votes: 200 }], 10);
  assert.deepEqual(r.map((x) => [x.id, x.whole, x.remainder]), [["A", 4, 1], ["B", 3, 0], ["C", 2, 0]]);
});

test("el umbral es el 3% de la votación válida y excluye a quien no llega", () => {
  const res = allocate({
    parties: [
      { id: "A", votes: 500_000, majority: 150 },
      { id: "B", votes: 470_000, majority: 150 },
      { id: "C", votes: 29_000, majority: 0 },   // 2.9% de 1,000,000 válidos
    ],
    nullVotes: 1_000,
  }, rules);
  assert.equal(res.valid, 999_000);
  assert.equal(seatsOf(res, "C").qualifies, false);
  assert.equal(seatsOf(res, "C").pr, 0);
  assert.equal(res.national, 970_000);
  assert.equal(seatsOf(res, "A").pr + seatsOf(res, "B").pr, 200);
});

test("sin topes, las 200 se reparten en proporción a la votación nacional emitida", () => {
  const res = allocate({
    parties: [
      { id: "A", votes: 400, majority: 120 },
      { id: "B", votes: 350, majority: 110 },
      { id: "C", votes: 250, majority: 70 },
    ],
  }, rules);
  // Cociente 1000/200 = 5: A 80, B 70, C 50, exactos.
  assert.deepEqual(res.parties.map((p) => p.pr), [80, 70, 50]);
  assert.deepEqual(res.parties.map((p) => p.capped), [false, false, false]);
  assert.equal(res.parties.reduce((a, p) => a + p.total, 0), 500);
});

test("tope de ocho puntos: se descuenta y se reasigna a los demás", () => {
  // A: 40% de la votación nacional y 250 triunfos de mayoría. Tope: (40 + 8)% de 500 = 240.
  // Ya tiene 250 > 240 solo por mayoría: la base V no se le aplica (CPEUM 54 V, última parte),
  // pero no puede pasar de 300 (fr. IV). Recibe RP hasta 300 como máximo.
  const solo = allocate({
    parties: [
      { id: "A", votes: 400, majority: 250 },
      { id: "B", votes: 350, majority: 30 },
      { id: "C", votes: 250, majority: 20 },
    ],
  }, rules);
  const a = seatsOf(solo, "A");
  assert.equal(a.total <= 300, true);
  // Puro: A 80 → 330 > 300: se le recorta a 50 y las 30 restantes van a B y C.
  assert.equal(a.pr, 50);
  assert.equal(a.capped, true);
  assert.equal(seatsOf(solo, "B").pr + seatsOf(solo, "C").pr, 150);

  // Caso clásico de sobrerrepresentación: A 40% y 200 de mayoría. Tope 240: RP = 40, no 80.
  const res = allocate({
    parties: [
      { id: "A", votes: 400, majority: 200 },
      { id: "B", votes: 350, majority: 60 },
      { id: "C", votes: 250, majority: 40 },
    ],
  }, rules);
  assert.equal(seatsOf(res, "A").pr, 40);
  assert.equal(seatsOf(res, "A").total, 240);
  // Las 160 restantes con la votación nacional efectiva (B 350, C 250): cociente 3.75.
  // B 93.33 → 93, C 66.67 → 66; resto mayor: C (0.67) → 67.
  assert.equal(seatsOf(res, "B").pr, 93);
  assert.equal(seatsOf(res, "C").pr, 67);
  assert.equal(res.parties.reduce((s, p) => s + p.total, 0), 500);
});

test("siempre se asignan exactamente 200 y nadie pasa de 300", () => {
  for (let i = 0; i < 300; i++) {
    const n = 2 + (i % 5);
    const votes = Array.from({ length: n }, (_, k) => 10_000 + ((i * 7919 + k * 104729) % 90_000));
    let left = 300;
    const parties = votes.map((v, k) => {
      const m = k === n - 1 ? left : Math.min(left, (i * 13 + k * 37) % 160);
      left -= m;
      return { id: String.fromCharCode(65 + k), votes: v, majority: m };
    });
    const res = allocate({ parties }, rules);
    const pr = res.parties.reduce((s, p) => s + p.pr, 0);
    // Se asignan las 200 siempre que algún partido con derecho no esté topado. Si todos lo
    // están (caso que la ley no contempla), sobran curules y la figura lo dice.
    const open = res.parties.some((p) => p.qualifies && !p.capped);
    if (open) assert.equal(pr, 200, `caso ${i}`);
    else assert.ok(pr <= 200, `caso ${i}`);
    for (const p of res.parties) assert.ok(p.total <= 300 || p.majority > 300, `caso ${i}: ${p.id} ${p.total}`);
  }
});
