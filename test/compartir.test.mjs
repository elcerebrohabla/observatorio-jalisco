// Compartir (D-078): la dirección vive en config/site.json y las etiquetas de vista previa
// salen de ahí; sin dirección no se escribe ninguna URL absoluta inventada.

import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { EXTRAS, PIECES, SITE, shareMeta } from "../figures/lib/plaza.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const og = { title: "¿Cómo se cuenta?", description: "Una prueba." };

function pages(dir = join(root, "site")) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === "vendor" ? [] : pages(p);
    return f.endsWith(".html") ? [p] : [];
  });
}

test("sin dirección pública no hay canonical, og:url ni og:image", () => {
  const html = shareMeta({ ...SITE, url: null }, { path: "explica/conteo/", og, image: "conteo" });
  assert.doesNotMatch(html, /canonical|og:url|og:image/);
  assert.match(html, /twitter:card" content="summary"/);
});

test("con dirección, las URL son absolutas y la imagen es la de la pieza", () => {
  const html = shareMeta({ ...SITE, url: "https://ejemplo.test/" }, { path: "explica/conteo/", og, image: "conteo" });
  assert.match(html, /<link rel="canonical" href="https:\/\/ejemplo\.test\/explica\/conteo\/">/);
  assert.match(html, /og:image" content="https:\/\/ejemplo\.test\/assets\/og\/conteo\.png"/);
  assert.match(html, /twitter:card" content="summary_large_image"/);
});

test("la dirección del sitio está en un solo lugar y es https o está pendiente", () => {
  if (SITE.url !== null) {
    const u = new URL(SITE.url);
    assert.equal(u.protocol, "https:");
    assert.ok(SITE.url.endsWith("/"));
  }
  for (const p of pages()) assert.doesNotMatch(readFileSync(p, "utf8"), /pages\.dev|https:\/\/observatorio/, p);
});

test("cada pieza tiene título y descripción para compartir, e ícono", () => {
  for (const x of [...PIECES, ...EXTRAS].filter((y) => y.ready)) {
    const html = readFileSync(join(root, "site", x.href, "index.html"), "utf8");
    assert.match(html, /<meta property="og:title" content="[^"]{10,}">/, x.id);
    const d = html.match(/<meta property="og:description" content="([^"]+)">/);
    assert.ok(d && d[1].length <= 200, `${x.id}: descripción para compartir de 200 caracteres o menos`);
    assert.match(html, /<link rel="icon" href="[^"]*assets\/icons\/favicon\.svg"/, x.id);
  }
});
