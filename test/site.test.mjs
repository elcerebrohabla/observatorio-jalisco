// El sitio es nacional (D-076): ninguna pieza trae una capa de un solo estado, y lo local
// remite al instituto electoral de cada entidad con enlaces copiados del INE.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { safeLink } from "../figures/lib/institutos.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const json = (...p) => JSON.parse(readFileSync(join(root, ...p), "utf8"));
const I = json("config", "institutos", "institutos.json");
const ine = json("config", "cargos", "ine-2027.json").entidades;

test("el directorio tiene los 32 estados del INE, con enlaces válidos", () => {
  assert.deepEqual(Object.keys(I.estados).sort(), Object.keys(ine).sort());
  const hosts = new Set();
  for (const [estado, v] of Object.entries(I.estados)) {
    const site = new URL(safeLink(v.instituto));
    assert.ok(!hosts.has(site.hostname), `${estado}: sitio repetido`);
    hosts.add(site.hostname);
    assert.notEqual(site.hostname, "www.ine.mx", estado);
    const page = new URL(safeLink(v.ine, "www.ine.mx"));
    assert.match(page.pathname, /^\/voto-y-elecciones\/elecciones-2027\/[a-z-]+-2027\/$/, estado);
  }
  assert.throws(() => safeLink("javascript:alert(1)"), /no permitido/);
  assert.throws(() => safeLink("https://usuario:clave@ejemplo.mx/"), /no permitido/);
  assert.throws(() => safeLink("https://ine.mx.ejemplo.com/", "www.ine.mx"), /Se esperaba/);
});

test("ningún config trae una capa de Jalisco ni fuentes solo de Jalisco", () => {
  const dir = join(root, "config");
  for (const piece of readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) {
    for (const f of readdirSync(join(dir, piece)).filter((x) => x.endsWith(".json"))) {
      const d = json("config", piece, f);
      // La capa se llamaba «jalisco», en minúsculas; «Jalisco» como estado en una tabla de los 32 sí vale.
      JSON.stringify(d, (k, v) => { assert.notEqual(k, "jalisco", `${piece}/${f}: capa de Jalisco`); return v; });
      for (const k of Object.keys(d.sources ?? {})) assert.ok(!["CPEJ", "CEJ", "LGAPM", "IEPC"].includes(k), `${piece}/${f}: fuente ${k}`);
    }
  }
});

test("las páginas solo nombran a Jalisco como uno de los 32 estados", () => {
  const strip = (h) => h
    .replace(/<ul class="institutos-lista">[\s\S]*?<\/ul>/g, "")
    .replace(/<select[\s\S]*?<\/select>/g, "");
  const pages = ["index.html", "sobre.html", "correcciones.html", ...readdirSync(join(root, "site", "explica")).map((p) => join("explica", p, "index.html"))];
  for (const p of pages) {
    const html = strip(readFileSync(join(root, "site", p), "utf8"));
    // «IEPC» a secas también es el instituto de Chiapas y de Guerrero: solo se busca «Jalisco».
    assert.ok(!/Jalisco/.test(html), `${p} menciona a Jalisco fuera de una lista de estados`);
  }
});
