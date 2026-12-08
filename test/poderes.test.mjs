// «¿Cómo se reparte el poder?»: la retícula tiene sus nueve casillas, cada afirmación cita
// un artículo de una fuente declarada y cada contrapeso apunta a una casilla que existe.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "config", "poderes", "poderes.json"), "utf8"));
const ids = data.levels.flatMap((l) => data.powers.map((p) => `${l.id}-${p.id}`));

test("nueve casillas: tres poderes por tres niveles", () => {
  assert.equal(ids.length, 9);
  assert.deepEqual(Object.keys(data.cells).sort(), [...ids].sort());
});

test("cada afirmación cita un artículo de una fuente declarada", () => {
  const items = [...data.intro, data.note_cdmx, ...Object.values(data.cells).flatMap((c) => [...c.who, ...c.does, ...c.checks])];
  for (const x of items) {
    assert.ok(x.cite?.length, `sin cita: ${x.text}`);
    for (const [src, art] of x.cite) {
      assert.ok(data.sources[src], `fuente desconocida ${src}`);
      assert.match(art, /art/, `cita sin artículo: ${art}`);
    }
  }
});

test("cada contrapeso apunta a otra casilla que existe", () => {
  for (const [id, c] of Object.entries(data.cells)) {
    for (const ch of c.checks) {
      assert.ok(ch.targets.length, `${id}: contrapeso sin destino`);
      for (const t of ch.targets) {
        assert.ok(data.cells[t], `${id}: destino desconocido ${t}`);
        assert.notEqual(t, id, `${id}: se vigila a sí mismo`);
      }
    }
  }
});

test("el municipio no tiene poder judicial y la página lo dice", () => {
  assert.equal(data.cells["municipal-judicial"].empty, true);
});
