// «¿Qué son los órganos autónomos?»: cada afirmación cita su artículo, los cinco órganos
// vigentes están completos y los cuatro extinguidos en 2024 dicen a dónde fueron sus tareas.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const A = JSON.parse(readFileSync(join(root, "config", "autonomos", "autonomos.json"), "utf8"));

test("los cinco órganos autónomos vigentes, en orden", () => {
  assert.deepEqual(A.organs.map((o) => o.id), ["ine", "banxico", "inegi", "cndh", "fgr"]);
  for (const o of A.organs) {
    assert.ok(o.by.length >= 1, `${o.id} sin quién lo nombra`);
    for (const p of o.by) assert.ok(["ejecutivo", "legislativo", "judicial"].includes(p));
  }
});

test("los cuatro extinguidos en 2024 dicen qué eran y a dónde fueron sus tareas", () => {
  assert.deepEqual(A.gone.organs.map((o) => o.id), ["inai", "cofece", "ift", "coneval"]);
  for (const o of A.gone.organs) assert.ok(o.was && o.now.length >= 1, o.id);
});

test("cada afirmación cita un artículo o transitorio de una fuente declarada", () => {
  const items = [...A.intro, A.gone.intro, A.gone.note,
    ...A.organs.flatMap((o) => [...o.does, ...o.who, o.appoint]),
    ...A.gone.organs.flatMap((o) => [o.was, ...o.now])];
  for (const x of items) {
    assert.ok(x.cite?.length, `sin cita: ${x.text}`);
    for (const [src, art] of x.cite) {
      assert.ok(A.sources[src], `fuente desconocida ${src}`);
      assert.match(art, /art|transitorio/);
    }
  }
});
