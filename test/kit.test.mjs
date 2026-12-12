// Glosario y kit para maestros y periodistas: las definiciones citan artículo, las fichas
// solo repiten textos exactos de sus piezas, y cada pieza publicada tiene su ficha.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { PIECES } from "../figures/lib/plaza.mjs";
import { pageText, resolvePoint } from "../figures/lib/refs.mjs";
import { fold, initial, matches } from "../site/explica/glosario/buscar.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const G = JSON.parse(readFileSync(join(root, "config", "glosario", "glosario.json"), "utf8"));
const K = JSON.parse(readFileSync(join(root, "config", "kit", "kit.json"), "utf8"));
const ids = new Set(PIECES.filter((p) => p.ready).map((p) => p.id));
const LAW = new Set(["CPEUM", "LGIPE", "LGMDE", "CPEJ", "CEJ", "LGAPM"]);

test("cada término del glosario es único, cita un artículo y apunta a piezas publicadas", () => {
  const seen = new Set();
  for (const t of G.terms) {
    assert.ok(!seen.has(t.id), `id repetido: ${t.id}`);
    seen.add(t.id);
    assert.match(t.id, /^[a-z0-9-]+$/);
    assert.ok(t.def.length > 40, `definición corta: ${t.term}`);
    assert.ok(t.cite.length, `sin cita: ${t.term}`);
    for (const [src, art] of t.cite) {
      assert.ok(G.sources[src], `fuente desconocida ${src} en ${t.term}`);
      assert.match(art, /art|transitorio/, `${t.term}: ${art}`);
    }
    assert.ok(t.see.length, `sin pieza: ${t.term}`);
    for (const id of t.see) assert.ok(ids.has(id), `${t.term}: pieza desconocida ${id}`);
  }
  assert.ok(G.terms.length >= 40);
});

test("el glosario no usa nombres de partidos reales", () => {
  const text = JSON.stringify(G.terms);
  for (const name of ["Morena", "PAN", "PRI", "PVEM", "PT", "Movimiento Ciudadano"]) assert.ok(!new RegExp(`\\b${name}\\b`).test(text), name);
});

test("la búsqueda ignora acentos y mayúsculas y pide todas las palabras", () => {
  const e = { term: "Cómputo distrital", def: "La suma oficial de las actas." };
  assert.equal(matches(e, "computo"), true);
  assert.equal(matches(e, "SUMA actas"), true);
  assert.equal(matches(e, "suma prep"), false);
  assert.equal(matches(e, "  "), true);
  assert.equal(fold("Ñandú"), "nandu");
  assert.equal(initial("Ámbito"), "A");
});

test("cada pieza publicada tiene una ficha, y no hay fichas de más", () => {
  const fichas = K.fichas.map((f) => f.id);
  assert.deepEqual([...fichas].sort(), [...ids].sort());
});

test("cada punto de una ficha es un texto exacto de su pieza, con cita", () => {
  for (const f of K.fichas) {
    const html = pageText(readFileSync(join(root, "site", "explica", f.id, "index.html"), "utf8"));
    assert.ok(f.points.length >= 2, f.id);
    for (const p of f.points) {
      const r = resolvePoint(root, p, K.sources);
      if (r.page) assert.ok(html.includes(r.text), `${f.id}: no está en la página: «${r.text.slice(0, 60)}…»`);
      if (r.cite.length) {
        for (const [src, art] of r.cite) {
          assert.ok(r.sources[src], `${f.id}: fuente desconocida ${src}`);
          if (LAW.has(src)) assert.match(art, /art|transitorio/, `${f.id}: ${art}`);
        }
      } else {
        assert.ok(r.nocite, `${f.id}: punto sin cita ni razón`);
      }
    }
  }
});

test("una referencia que no existe falla en vez de inventar", () => {
  assert.throws(() => resolvePoint(root, { ref: "conteo/conteo.json#steps[99]" }, {}), /no existe/);
});
