// Cada escenario de la figura de plurinominales muestra la regla que promete.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { allocate } from "../site/assets/js/rp.mjs";
import { nullVotesOf, SCENARIOS } from "../site/explica/plurinominales/scenarios.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rules = JSON.parse(readFileSync(join(root, "config", "rules", "camara-diputados.json"), "utf8"));
const run = (id) => {
  const s = SCENARIOS.find((x) => x.id === id);
  return allocate({ parties: s.parties, nullVotes: nullVotesOf(s) }, rules);
};
const party = (res, id) => res.parties.find((p) => p.id === id);

test("los escenarios usan partidos ficticios y 300 distritos", () => {
  for (const s of SCENARIOS) {
    assert.deepEqual(s.parties.map((p) => p.id), ["A", "B", "C", "D", "E"], s.id);
    assert.equal(s.parties.reduce((a, p) => a + p.majority, 0), 300, s.id);
  }
});

test("todos los escenarios suman 500 curules", () => {
  for (const s of SCENARIOS) assert.equal(run(s.id).parties.reduce((a, p) => a + p.total, 0), 500, s.id);
});

test("Reparto: ningún tope y todos pasan el umbral", () => {
  const res = run("proporcional");
  assert.ok(res.parties.every((p) => p.qualifies && !p.capped));
});

test("Umbral: E no llega al 3% y no recibe plurinominales", () => {
  const e = party(run("umbral"), "E");
  assert.equal(e.qualifies, false);
  assert.equal(e.pr, 0);
});

test("Tope de 8 puntos: A queda en 240 curules (40% + 8 puntos)", () => {
  const a = party(run("tope8"), "A");
  assert.equal(a.capped, true);
  assert.equal(a.cap, 240);
  assert.equal(a.total, 240);
});

test("Tope de 300: A pasa del límite de 8 puntos solo con distritos y se queda en 300", () => {
  const a = party(run("tope300"), "A");
  assert.equal(a.capped, true);
  assert.equal(a.cap, 300);
  assert.equal(a.total, 300);
});
