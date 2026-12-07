// «¿Cuándo pasa cada cosa?»: cada etapa tiene fechas válidas, en orden, dentro del rango
// del camino, y cada fecha cita una fuente declarada.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "config", "calendario", "calendario.json"), "utf8"));
const day = (iso) => Date.parse(iso + "T12:00:00Z");

test("cada etapa tiene fechas válidas dentro del rango y una fuente declarada", () => {
  for (const st of data.stages) {
    for (const layer of ["federal", "jalisco"]) {
      const x = st[layer];
      assert.ok(!Number.isNaN(day(x.start)) && !Number.isNaN(day(x.end)), `${st.id} ${layer}: fecha inválida`);
      assert.ok(day(x.start) <= day(x.end), `${st.id} ${layer}: empieza después de terminar`);
      assert.ok(day(x.start) >= day(data.range.start) && day(x.end) <= day(data.range.end), `${st.id} ${layer}: fuera del rango`);
      assert.ok(x.cite.length > 0, `${st.id} ${layer}: sin fuente`);
      for (const [src] of x.cite) assert.ok(data.sources[src], `${st.id} ${layer}: fuente desconocida ${src}`);
    }
  }
});

test("las etapas van en orden en cada calendario", () => {
  for (const layer of ["federal", "jalisco"]) {
    const starts = data.stages.map((s) => day(s[layer].start));
    for (let i = 1; i < starts.length; i++) assert.ok(starts[i] >= starts[i - 1], `${layer}: ${data.stages[i].id} antes que ${data.stages[i - 1].id}`);
  }
});

test("la jornada es el domingo 6 de junio de 2027 en ambos calendarios", () => {
  const j = data.stages.find((s) => s.id === "jornada");
  for (const layer of ["federal", "jalisco"]) {
    assert.equal(j[layer].start, "2027-06-06");
    assert.equal(new Date(day("2027-06-06")).getUTCDay(), 0);
  }
});
