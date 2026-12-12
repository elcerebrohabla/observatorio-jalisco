// Las cifras oficiales de config/history/camara-diputados.json cuadran entre sí y la
// fórmula de rp.mjs reproduce las plurinominales que asignó el INE.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { allocate } from "../site/assets/js/rp.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (...p) => JSON.parse(readFileSync(join(root, ...p), "utf8"));
const rules = read("config", "rules", "camara-diputados.json");
const { elections } = read("config", "history", "camara-diputados.json");
const sum = (xs) => xs.reduce((a, x) => a + x, 0);
const withPr = (e) => e.parties.filter((p) => p.pr != null);

test("los votos de cada elección suman la votación total del acuerdo", () => {
  for (const e of elections) {
    assert.equal(sum(e.parties.map((p) => p.votes)) + e.null_votes + e.unregistered_votes + e.independent_votes, e.total_votes, e.year);
    assert.equal(e.total_votes - e.null_votes - e.unregistered_votes, e.valid_votes, e.year);
    assert.equal(sum(withPr(e).map((p) => p.votes)), e.national_votes, e.year);
  }
});

test("los porcentajes impresos en el acuerdo coinciden con los votos", () => {
  for (const e of elections) {
    for (const p of withPr(e)) {
      assert.ok(Math.abs(p.votes / e.national_votes * 100 - p.vne_pct) < 1e-4, `${e.year} ${p.id}`);
    }
  }
});

test("200 plurinominales y a lo más 300 distritos por elección", () => {
  for (const e of elections) {
    assert.equal(sum(withPr(e).map((p) => p.pr)), 200, e.year);
    assert.ok(sum(withPr(e).map((p) => p.majority)) <= 300, e.year);
    for (const p of withPr(e).filter((x) => x.majority_for_caps != null)) assert.ok(p.majority_for_caps >= 0);
  }
});

test("los distritos desglosados suman lo que desglosa cada acuerdo", () => {
  // 2015 y 2018: la tabla del acuerdo no desglosa todos los distritos (292 y 242). 2021: 300.
  // 2024: 298, más uno del PRD (sin registro) y uno independiente, que la página agrupa en «Otros».
  const expected = { 2015: 292, 2018: 242, 2021: 300, 2024: 298 };
  for (const e of elections) assert.equal(sum(withPr(e).map((p) => p.majority)), expected[e.year], e.year);
});

test("los partidos topados quedan justo en su tope", () => {
  for (const e of elections) {
    for (const p of withPr(e).filter((x) => x.capped)) {
      assert.equal((p.majority_for_caps ?? p.majority) + p.pr, p.cap, `${e.year} ${p.id}`);
      assert.equal(p.cap, Math.floor((p.vne_pct + 8) * 5), `${e.year} ${p.id}`);
    }
  }
});

test("la fórmula del sitio reproduce las plurinominales del INE", () => {
  for (const e of elections) {
    const others = e.parties.filter((p) => p.pr == null);
    const res = allocate({
      parties: withPr(e).map((p) => ({ id: p.id, votes: p.votes, majority: p.majority_for_caps ?? p.majority })),
      nullVotes: e.null_votes,
      unregisteredVotes: e.unregistered_votes,
      independentVotes: e.independent_votes + sum(others.map((p) => p.votes)),
    }, rules);
    for (const p of withPr(e)) assert.equal(res.parties.find((r) => r.id === p.id).pr, p.pr, `${e.year} ${p.id}`);
  }
});
