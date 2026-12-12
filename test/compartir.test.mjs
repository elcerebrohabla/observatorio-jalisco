// Compartir (D-078): la dirección vive en config/site.json y las etiquetas de vista previa
// salen de ahí; sin dirección no se escribe ninguna URL absoluta inventada.

import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { EXTRAS, PIECES, SITE, shareMeta } from "../figures/lib/plaza.mjs";
import { REDES, shareUrl } from "../site/assets/js/share-urls.mjs";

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

test("los enlaces de cada red codifican la dirección y el texto", () => {
  const url = "https://ejemplo.test/explica/conteo/", text = "¿Cómo se cuenta y se cuida tu voto?";
  for (const r of REDES) {
    const u = new URL(shareUrl(r.id, url, text));
    assert.equal(u.protocol, "https:", r.id);
    const all = decodeURIComponent(u.search);
    assert.ok(all.includes(url), `${r.id}: lleva la dirección`);
  }
  assert.match(shareUrl("whatsapp", url, text), /^https:\/\/wa\.me\/\?text=/);
  assert.throws(() => shareUrl("x", "javascript:alert(1)", text));
  assert.throws(() => shareUrl("otra", url, text));
});

test("cada pieza trae el bloque «Compártelo» y su script", () => {
  for (const x of PIECES.filter((y) => y.ready)) {
    const html = readFileSync(join(root, "site", x.href, "index.html"), "utf8");
    assert.match(html, /data-compartir data-text="[^"]+"/, x.id);
    assert.match(html, /assets\/js\/compartir\.mjs/, x.id);
  }
});

const pngSize = (file) => { const b = readFileSync(file); assert.equal(b.toString("hex", 0, 8), "89504e470d0a1a0a", file); return [b.readUInt32BE(16), b.readUInt32BE(20), b.length]; };

test("cada página tiene su imagen de vista previa de 1200×630 y menos de 300 KB", () => {
  for (const id of ["inicio", ...[...PIECES, ...EXTRAS].filter((y) => y.ready).map((y) => y.id)]) {
    const [w, h, bytes] = pngSize(join(root, "site", "assets", "og", `${id}.png`));
    assert.deepEqual([w, h], [1200, 630], id);
    assert.ok(bytes < 300 * 1024, `${id}: ${bytes} bytes`);
  }
});

test("cada pieza con «En 30 segundos» tiene sus dos tarjetas y el kit las enlaza", () => {
  const kit = readFileSync(join(root, "site", "explica", "kit", "index.html"), "utf8");
  for (const x of PIECES.filter((y) => y.ready)) {
    const hasResumen = readFileSync(join(root, "site", x.href, "index.html"), "utf8").includes('class="resumen"');
    for (const [kind, size] of [["cuadrada", [1080, 1080]], ["vertical", [1080, 1920]]]) {
      if (!hasResumen) continue;
      const [w, h, bytes] = pngSize(join(root, "site", "assets", "tarjetas", `${x.id}-${kind}.png`));
      assert.deepEqual([w, h], size, `${x.id}-${kind}`);
      assert.ok(bytes < 400 * 1024, `${x.id}-${kind}: ${bytes} bytes`);
      assert.ok(kit.includes(`assets/tarjetas/${x.id}-${kind}.png`), `kit enlaza ${x.id}-${kind}`);
    }
  }
});
