// «¿Qué hace cada cargo?»: cada afirmación cita una fuente declarada, y las cifras de
// los textos coinciden con la tabla oficial del INE.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (...p) => JSON.parse(readFileSync(join(root, ...p), "utf8"));
const data = read("config", "cargos", "cargos.json");
const ine = read("config", "cargos", "ine-2027.json").entidades;

const facts = (scope) => Object.values(scope ?? {}).flat().filter((x) => x && typeof x === "object");

test("cada afirmación cita al menos una fuente declarada", () => {
  for (const c of data.cargos) {
    for (const scope of [c.national, c.jalisco]) {
      for (const f of facts(scope)) {
        assert.ok(f.text && f.text.length > 10, `${c.id}: texto vacío`);
        assert.ok(Array.isArray(f.cite) && f.cite.length > 0, `${c.id}: sin cita: ${f.text}`);
        for (const [src, art] of f.cite) {
          assert.ok(data.sources[src], `${c.id}: fuente desconocida ${src}`);
          assert.ok(art && art.length > 0, `${c.id}: cita sin artículo`);
        }
      }
    }
    for (const [src] of c.whereCite ?? []) assert.ok(data.sources[src], `${c.id}: fuente desconocida ${src}`);
  }
});

test("las cifras de «dónde se vota» coinciden con la tabla del INE", () => {
  const where = (key) => Object.keys(ine).filter((s) => ine[s][key]);
  const gub = where("Gubernatura");
  assert.equal(gub.length, 17);
  const text = data.cargos.find((c) => c.id === "gubernatura").where;
  for (const s of gub) assert.ok(text.includes(s), `falta ${s}`);
  assert.ok(!gub.includes("Jalisco"));
  assert.equal(where("Diputaciones MR").length, 31);
  assert.ok(data.cargos.find((c) => c.id === "congreso").where.includes("31 estados"));
  assert.equal(where("Presidencias M").length, 29);
  assert.ok(data.cargos.find((c) => c.id === "ayuntamiento").where.includes("29 estados"));
  assert.equal(ine.Jalisco["Regidurías"], 1231);
  assert.ok(JSON.stringify(data.cargos.find((c) => c.id === "ayuntamiento").jalisco).includes("1,231 regidurías"));
});

test("las fuentes descargadas llevan huella SHA-256", () => {
  for (const [key, s] of Object.entries(data.sources)) {
    if (s.sha256) assert.match(s.sha256, /^[0-9a-f]{64}$/, key);
    assert.match(s.url, /^https:\/\//, key);
  }
});
