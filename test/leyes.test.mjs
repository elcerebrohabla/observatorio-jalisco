// «¿Cómo se hace una ley?»: cada recorrido empieza con la iniciativa, usa paradas que existen
// en la maqueta y cita su artículo; la reforma constitucional pide la mayoría de los 32
// congresos locales.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "config", "leyes", "leyes.json"), "utf8"));

test("cada recorrido empieza en la iniciativa y usa paradas conocidas", () => {
  for (const r of data.routes) {
    assert.equal(r.steps[0].stop, "iniciativa", r.id);
    for (const s of r.steps) assert.ok(data.stops[s.stop], `${r.id}: parada desconocida ${s.stop}`);
    for (let i = 1; i < r.steps.length; i++) assert.notEqual(r.steps[i].stop, r.steps[i - 1].stop, `${r.id}: dos pasos seguidos en el mismo lugar`);
  }
});

test("las leyes ordinarias terminan publicadas en el Diario Oficial", () => {
  for (const id of ["simple", "cambios", "veto"]) {
    const r = data.routes.find((x) => x.id === id);
    assert.equal(r.steps.at(-1).stop, "dof", id);
    assert.ok(r.steps.some((s) => s.stop === "ejecutivo"), `${id}: no pasa por el Ejecutivo`);
  }
});

test("la reforma constitucional necesita al menos 17 de 32 congresos locales", () => {
  const r = data.routes.find((x) => x.id === "constitucion");
  const step = r.steps.find((s) => s.stop === "legislaturas");
  assert.equal(step.approve, Math.floor(32 / 2) + 1);
});

test("cada afirmación cita un artículo de una fuente declarada", () => {
  const items = [...data.who, ...data.notes, ...data.routes.flatMap((r) => [...r.steps, ...(r.note ? [r.note] : [])])];
  for (const x of items) {
    assert.ok(x.cite?.length, `sin cita: ${x.text}`);
    for (const [src, art] of x.cite) {
      assert.ok(data.sources[src], `fuente desconocida ${src}`);
      assert.match(art, /art/);
    }
  }
});
