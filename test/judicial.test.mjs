// «¿Cómo funciona el Poder Judicial?»: cada órgano y cada paso cita su artículo, el recorrido
// del amparo pasa por órganos que existen en la maqueta y la elección judicial es en 2028.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const J = JSON.parse(readFileSync(join(root, "config", "judicial", "judicial.json"), "utf8"));

test("los órganos del artículo 94 están todos, en cuatro niveles", () => {
  const ids = J.organs.map((o) => o.id);
  assert.deepEqual(ids, ["scjn", "tepjf", "tdj", "oaj", "colegiados", "juzgados"]);
  assert.deepEqual([...new Set(J.organs.map((o) => o.tier))].sort(), [1, 2, 3, 4]);
});

test("cada afirmación cita un artículo o transitorio de una fuente declarada", () => {
  const items = [...J.intro, J.amparo.intro, ...J.amparo.steps, ...J.eleccion.steps, ...J.eleccion.when, ...J.organs.flatMap((o) => [...o.who, ...o.does])];
  for (const x of items) {
    assert.ok(x.cite?.length, `sin cita: ${x.text}`);
    for (const [src, art] of x.cite) {
      assert.ok(J.sources[src], `fuente desconocida ${src}`);
      assert.match(art, /art|transitorio/);
    }
  }
});

test("el amparo empieza con la persona y sube del juzgado a la Corte", () => {
  const stops = J.amparo.steps.map((s) => s.stop);
  assert.equal(stops[0], "persona");
  const organs = new Set(J.organs.map((o) => o.id));
  for (const s of stops.slice(1)) assert.ok(organs.has(s), s);
  assert.ok(stops.indexOf("juzgados") < stops.indexOf("colegiados") && stops.indexOf("colegiados") < stops.indexOf("scjn"));
});

test("la elección judicial no es en 2027 sino en 2028", () => {
  const txt = J.eleccion.when.map((w) => w.text).join(" ");
  assert.match(txt, /2027 no hay boletas judiciales/);
  assert.match(txt, /2028/);
});
