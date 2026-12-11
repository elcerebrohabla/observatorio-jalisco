// «¿De dónde sale el dinero de los partidos?»: la fórmula del art. 41 fr. II de la
// Constitución, con números de ejemplo.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { bolsas, moneyShare, ordinaryTotal, RULES, split } from "../site/explica/dinero/reparto.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const D = JSON.parse(readFileSync(join(root, "config", "dinero", "dinero.json"), "utf8"));
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-3, `${a} ≠ ${b}`);

test("la bolsa ordinaria es padrón × 65 % de la UMA diaria", () => {
  close(ordinaryTotal(100_000_000, 100), 6_500_000_000);
});

test("30 % en partes iguales y 70 % según los votos; el reparto suma la bolsa", () => {
  const parties = [{ id: "A", share: 0.5 }, { id: "B", share: 0.3 }, { id: "C", share: 0.2 }];
  const r = split(900, parties);
  for (const p of r) close(p.equal, 90);
  close(r[0].byVote, 315);
  close(r.reduce((s, p) => s + p.total, 0), 900);
  assert.throws(() => split(900, [{ id: "A", share: 0.5 }]), /suman/);
});

test("campaña: 30 % en año de solo diputaciones y 50 % con Presidencia; específicas: 3 %", () => {
  const parties = [{ id: "A", share: 0.6 }, { id: "B", share: 0.4 }];
  const mid = bolsas(100_000_000, 100, parties, "intermedia");
  const gen = bolsas(100_000_000, 100, parties, "general");
  close(mid.campaign.total, 6_500_000_000 * 0.3);
  close(gen.campaign.total, 6_500_000_000 * 0.5);
  close(mid.campaign.parties[0].total, mid.ordinary.parties[0].total * 0.3);
  close(mid.specific.total, 6_500_000_000 * 0.03);
  close(mid.specific.parties.reduce((s, p) => s + p.total, 0), mid.specific.total);
  assert.equal(RULES.campaign.intermedia, 0.3);
});

test("la parte igual hace que un partido chico reciba más dinero que votos, y uno grande menos", () => {
  const sc = D.scenarios.find((s) => s.id === "grande");
  const m = moneyShare(bolsas(D.example.padron, D.example.uma, sc.parties).ordinary);
  const big = m.reduce((a, b) => (b.votes > a.votes ? b : a));
  const small = m.reduce((a, b) => (b.votes < a.votes ? b : a));
  assert.ok(big.money < big.votes);
  assert.ok(small.money > small.votes);
});

test("los escenarios usan partidos ficticios cuyos votos suman 100 %", () => {
  for (const s of D.scenarios) {
    assert.deepEqual(s.parties.map((p) => p.id), ["A", "B", "C", "D", "E"]);
    close(s.parties.reduce((a, p) => a + p.share, 0), 1);
  }
});

test("cada afirmación cita un artículo de una fuente declarada", () => {
  const items = [...D.intro, ...D.bolsas.map((b) => b.rule), ...D.reglas, D.example.note];
  for (const x of items) {
    assert.ok(x.cite?.length, `sin cita: ${x.text}`);
    for (const [src, art] of x.cite) {
      assert.ok(D.sources[src], `fuente desconocida ${src}`);
      assert.match(art, /art/);
    }
  }
});
