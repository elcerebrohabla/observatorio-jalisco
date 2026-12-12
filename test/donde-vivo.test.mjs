// «¿Qué voto donde vivo?»: las boletas de cada estado salen de los cargos del INE sin
// claves desconocidas, y los municipios sin boleta de ayuntamiento cuadran con el conteo
// del INE y citan una fuente declarada.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { ballots, municipalCase, norm } from "../site/explica/donde-vivo/boletas.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ine = JSON.parse(readFileSync(join(root, "config", "cargos", "ine-2027.json"), "utf8")).entidades;
const mun = JSON.parse(readFileSync(join(root, "config", "donde-vivo", "municipios.json"), "utf8"));

test("las 32 entidades tienen boletas y todas incluyen la diputación federal", () => {
  assert.equal(Object.keys(ine).length, 32);
  for (const [state, cargos] of Object.entries(ine)) {
    const list = ballots(cargos);
    assert.equal(list[0].id, "camara", state);
    assert.ok(list.length >= 2, `${state}: sin elección local`);
  }
});

test("Jalisco: diputación federal, diputación local y ayuntamiento", () => {
  assert.deepEqual(ballots(ine.Jalisco).map((b) => b.id), ["camara", "congreso", "ayuntamiento"]);
});

test("Ciudad de México vota alcaldía, no ayuntamiento", () => {
  const ids = ballots(ine["Ciudad de México"]).map((b) => b.id);
  assert.ok(ids.includes("alcaldia") && !ids.includes("ayuntamiento"));
});

test("una clave del INE desconocida no se convierte en boleta", () => {
  assert.throws(() => ballots({ "Cargo inventado": 1 }));
});

test("Oaxaca: 152 municipios por partidos, igual que las presidencias del INE", () => {
  const pp = mun.states.Oaxaca.partidos;
  assert.equal(pp.length, 152);
  assert.equal(new Set(pp.map((p) => norm(p.nombre))).size, 152);
  assert.equal(ine.Oaxaca["Presidencias M"], 152);
  assert.equal(municipalCase("Oaxaca", pp[0].nombre, mun.states).ballot, true);
  assert.equal(municipalCase("Oaxaca", "Municipio que no está en la lista", mun.states).ballot, false);
});

test("Oaxaca: un nombre que llevan dos municipios de distinto régimen no se decide por nombre", () => {
  // El visor del IEEPCO lista San Pedro Mixtepec dos veces: 316 (partidos) y 317 (sistemas normativos).
  const c = municipalCase("Oaxaca", "san pedro mixtepec", mun.states);
  assert.equal(c.ballot, null);
  assert.equal(c.reason, "homonimo");
  assert.match(c.text, /316/);
  assert.match(c.text, /317/);
  for (const [src] of c.cite) assert.ok(mun.sources[src], `fuente desconocida ${src}`);
  const twins = new Set(mun.states.Oaxaca.homonimos.map((x) => norm(x.nombre)));
  for (const p of mun.states.Oaxaca.partidos.filter((x) => !twins.has(norm(x.nombre)))) {
    assert.equal(municipalCase("Oaxaca", p.nombre, mun.states).ballot, true, p.nombre);
  }
});

test("las excepciones fuera de Oaxaca no tienen boleta de ayuntamiento y citan fuente", () => {
  for (const [state, r] of Object.entries(mun.states)) {
    assert.ok(ine[state], `estado desconocido: ${state}`);
    for (const x of r.sin_boleta ?? []) {
      const c = municipalCase(state, x.nombre, mun.states);
      assert.equal(c.ballot, false, `${state}: ${x.nombre}`);
      for (const [src] of x.cite) assert.ok(mun.sources[src], `fuente desconocida ${src}`);
    }
  }
  assert.equal(municipalCase("Jalisco", "Guadalajara", mun.states), null);
  assert.deepEqual(municipalCase("Michoacán", "Morelia", mun.states), { ballot: true });
  assert.equal(municipalCase("Michoacán", "Cherán", mun.states).ballot, false);
  assert.equal(municipalCase("Michoacán", "CHERAN", mun.states).ballot, false);
});
