// La figura «Votos contra curules» dice lo que muestran sus números.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { bars, compute, MODES, summary } from "../site/explica/plurinominales/bars.mjs";
import { SCENARIOS } from "../site/explica/plurinominales/scenarios.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rules = JSON.parse(readFileSync(join(root, "config", "rules", "camara-diputados.json"), "utf8"));
const run = (id, shareA) => compute(SCENARIOS.find((s) => s.id === id), rules, shareA);
const sum = (xs) => xs.reduce((a, x) => a + x, 0);

test("cada barra suma 100%", () => {
  for (const s of SCENARIOS) {
    const res = compute(s, rules);
    for (const mode of Object.values(MODES)) {
      const b = bars(res, mode);
      assert.ok(Math.abs(sum(b.rows.map((r) => r.votes)) - 1) < 1e-9, `${s.id} votos`);
      assert.ok(Math.abs(sum(b.rows.map((r) => r.chamber)) - 1) < 1e-9, `${s.id} ${mode}`);
      assert.equal(sum(b.rows.map((r) => r.seats)), b.seatsTotal);
    }
  }
});

test("solo distritos: sin plurinominales y mayoría de 151; completa: mayoría de 251", () => {
  const res = run("tope8");
  const d = bars(res, MODES.districts), f = bars(res, MODES.full);
  assert.ok(d.rows.every((r) => r.pr === 0));
  assert.equal(d.majority, 151);
  assert.equal(f.majority, 251);
});

test("las plurinominales acercan la Cámara a los votos en cada escenario", () => {
  for (const s of SCENARIOS) {
    const res = compute(s, rules);
    assert.ok(bars(res, MODES.full).gap < bars(res, MODES.districts).gap, s.id);
  }
});

test("los resúmenes citan las cifras del escenario", () => {
  const res = run("tope8");
  assert.match(summary(res, MODES.districts), /A tendría el 67% de la Cámara con el 40% de los votos/);
  assert.match(summary(res, MODES.full), /del 67% al 48%.*tope: 40\.0% de la votación nacional emitida más 8 puntos/);
  assert.match(summary(run("tope300"), MODES.full), /tope de 300 lugares/);
  assert.match(summary(run("umbral"), MODES.full), /E no llega al 3%/);
});

test("mover los votos de A conserva el total y los distritos", () => {
  const base = run("proporcional"), moved = run("proporcional", 0.4);
  assert.ok(Math.abs(sum(moved.parties.map((p) => p.votes)) - sum(base.parties.map((p) => p.votes))) <= 5);
  assert.ok(Math.abs(moved.parties[0].votes / moved.valid - 0.4) < 1e-3);
  assert.deepEqual(moved.parties.map((p) => p.majority), base.parties.map((p) => p.majority));
});

test("elecciones reales: cifras del INE sin recalcular y «Otros» con lo no desglosado", async () => {
  const { fromElection } = await import("../site/explica/plurinominales/bars.mjs");
  const { elections } = JSON.parse(readFileSync(join(root, "config", "history", "camara-diputados.json"), "utf8"));
  const year = (y) => fromElection(elections.find((e) => e.year === y));
  for (const e of elections) {
    const res = fromElection(e);
    const full = bars(res, MODES.full);
    assert.equal(sum(full.rows.map((r) => r.seats)), 500, e.year);
    assert.ok(Math.abs(sum(full.rows.map((r) => r.votes)) - 1) < 1e-9, e.year);
  }
  const y24 = year(2024);
  assert.equal(y24.parties.find((p) => p.id === "Morena").total, 236);
  assert.equal(y24.parties.find((p) => p.id === "Otros").majority, 2);
  assert.equal(year(2018).parties.find((p) => p.id === "Otros").majority, 58);
  assert.match(summary(year(2015), MODES.full), /PRI recibió menos plurinominales por el tope de 8 puntos: 32\.6% de la votación nacional emitida/);
  assert.match(summary(year(2018), MODES.districts), /^Si solo contaran los distritos, PT tendría/);
});

test("la Cámara en figuritas suma 60 de distrito y 40 plurinominales", async () => {
  const { crowd } = await import("../site/explica/plurinominales/bars.mjs");
  for (const s of SCENARIOS) {
    const res = compute(s, rules);
    const full = crowd(res, MODES.full), districts = crowd(res, MODES.districts);
    assert.equal(sum(full.map((c) => c.district)), 60, s.id);
    assert.equal(sum(full.map((c) => c.pr)), 40, s.id);
    assert.equal(sum(districts.map((c) => c.pr)), 0, s.id);
  }
});
