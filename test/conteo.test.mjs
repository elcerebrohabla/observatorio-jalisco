// «¿Cómo se cuenta y se cuida tu voto?»: cada afirmación cita su artículo, el recorrido va de
// la casilla al cómputo sin saltar lugares de la maqueta y las fechas cuadran con 2027.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const C = JSON.parse(readFileSync(join(root, "config", "conteo", "conteo.json"), "utf8"));

test("el recorrido va de la casilla a la sala de cómputo, en orden", () => {
  const ORDER = ["casilla", "llegada", "prep", "bodega", "sala"];
  const places = C.steps.map((s) => s.place);
  assert.equal(places[0], "casilla");
  assert.equal(places.at(-1), "sala");
  for (let i = 1; i < places.length; i++) assert.ok(ORDER.indexOf(places[i]) >= ORDER.indexOf(places[i - 1]), `retrocede en el paso ${i + 1}`);
  assert.deepEqual([...new Set(places)], ORDER);
});

test("las fechas de 2027: jornada en domingo y cómputo el miércoles siguiente", () => {
  const day = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();
  assert.equal(day("2027-06-06"), 0);
  assert.equal(day("2027-06-09"), 3);
  assert.equal(day("2027-06-13"), 0);
  assert.match(C.steps[0].when, /6 de junio/);
  assert.ok(C.steps.some((s) => /Miércoles 9 de junio/.test(s.when)));
});

test("el PREP y el conteo rápido no se presentan como resultado oficial", () => {
  const card = Object.fromEntries(C.numeros.cards.map((c) => [c.id, c]));
  assert.match(card.prep.status.text, /no definitivo/);
  assert.match(card.conteo.status.text, /cómputo distrital/);
  assert.match(card.computo.status.text, /resultado oficial/);
});

test("cada afirmación cita un artículo de una fuente declarada", () => {
  const items = [...C.intro, ...C.steps, C.numeros.intro, ...C.numeros.cards.flatMap((c) => [c.what, c.status]),
    ...C.guardianes.flatMap((g) => g.items), ...C.notes];
  for (const x of items) {
    assert.ok(x.cite?.length, `sin cita: ${x.text}`);
    for (const [src, art] of x.cite) {
      assert.ok(C.sources[src], `fuente desconocida ${src}`);
      assert.match(art, /art/);
    }
  }
});
