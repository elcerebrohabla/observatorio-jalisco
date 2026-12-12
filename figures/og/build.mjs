// Imágenes para compartir (D-078): vista previa de 1200×630 por página y, por pieza, una
// tarjeta cuadrada (1080×1080) y una vertical (1080×1920) con su «En 30 segundos».
// Se dibujan como SVG con las fuentes del sitio y se pasan a PNG con resvg. Sin datos
// electorales ni partidos: las figuritas son decoración (regla 7).

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { Resvg } from "@resvg/resvg-js";

import { APRENDE, EXTRAS, PIECES, SITE, SRC_SHORT } from "../lib/plaza.mjs";
import { measurer, woffToSfnt, wrap } from "./fonts.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const require = createRequire(import.meta.url);
const font = (pkg, file) => woffToSfnt(readFileSync(join(dirname(require.resolve(`${pkg}/package.json`)), "files", file)));
const F = {
  title: font("@fontsource/gabarito", "gabarito-latin-800-normal.woff"),
  body: font("@fontsource/atkinson-hyperlegible-next", "atkinson-hyperlegible-next-latin-400-normal.woff"),
  bold: font("@fontsource/atkinson-hyperlegible-next", "atkinson-hyperlegible-next-latin-700-normal.woff"),
};
const M = { title: measurer(F.title), body: measurer(F.body), bold: measurer(F.bold) };
// resvg 2.6 solo carga fuentes desde archivos: las TTF convertidas van a una carpeta temporal.
const TMP = mkdtempSync(join(tmpdir(), "og-fonts-"));
const FILES = Object.entries(F).map(([k, b]) => { const f = join(TMP, `${k}.ttf`); writeFileSync(f, b); return f; });
// La Gabarito estática se llama «Gabarito ExtraBold» y se registra con peso normal.
const FAMILY = { title: "Gabarito ExtraBold", body: "Atkinson Hyperlegible Next", bold: "Atkinson Hyperlegible Next" };
const WEIGHT = { title: 400, body: 400, bold: 700 };

// Paleta clara del sitio (site.css).
const C = { ground: "#f4f2fc", surface: "#ffffff", ink: "#252338", ink2: "#4a4763", ink3: "#66637f", line: "#e2dff2", vote: "#3cc49b", district: "#9a96cf", pr: "#f2629a", prInk: "#b0255c" };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const cite = (list) => list.map(([s, a]) => `${SRC_SHORT[s] ?? s}, ${a}`).join(" · ");

/** Un bloque de texto que cabe en `width`; baja el tamaño hasta `min` si pasa de `maxLines`. */
function block(kind, text, { x, y, size, min = size, width, maxLines = 99, color, lh = 1.2 }) {
  let s = size, lines = wrap(text, M[kind], s, width);
  while (lines.length > maxLines && s > min) { s -= 2; lines = wrap(text, M[kind], s, width); }
  if (lines.length > maxLines) throw new Error(`no cabe: «${text.slice(0, 50)}…»`);
  const tspans = lines.map((l, i) => `<tspan x="${x}" y="${(y + s + i * s * lh).toFixed(1)}">${esc(l)}</tspan>`).join("");
  return { svg: `<text font-family="${FAMILY[kind]}" font-weight="${WEIGHT[kind]}" font-size="${s}" fill="${color}">${tspans}</text>`, height: s + (lines.length - 1) * s * lh };
}

function figurita(x, y, h, fill) {
  const k = h / 26;
  return `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})"><path fill="${fill}" stroke="${C.ink}" stroke-width="1" d="M10 1.5c4.8 0 8 3.6 8 8.3v8.6c0 4.2-3.3 6.6-8 6.6s-8-2.4-8-6.6V9.8c0-4.7 3.2-8.3 8-8.3Z"/><circle fill="${C.ink}" cx="7" cy="10" r="1.45"/><circle fill="${C.ink}" cx="13" cy="10" r="1.45"/><path fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round" d="M7.6 14.2q2.4 2 4.8 0"/></g>`;
}

const ROLES = [C.district, C.pr, C.vote];
const fila = (x, y, h, n, gap) => Array.from({ length: n }, (_, i) => figurita(x + i * (h * 0.77 + gap), y, h, ROLES[i % 3])).join("");
const marca = (x, y, size) => `${figurita(x, y - size * 0.95, size * 1.25, C.district)}<text x="${x + size * 1.35}" y="${y}" font-family="${FAMILY.title}" font-weight="${WEIGHT.title}" font-size="${size}" fill="${C.ink}">${esc(SITE.name)}</text>`;
const svg = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${C.ground}"/>${inner}</svg>`;

function vistaPrevia(title, blurb) {
  const t = block("title", title, { x: 72, y: 150, size: 68, min: 54, width: 820, maxLines: 3, color: C.ink, lh: 1.08 });
  const b = block("body", blurb, { x: 72, y: 150 + t.height + 34, size: 30, min: 26, width: 780, maxLines: 3, color: C.ink2, lh: 1.3 });
  return svg(1200, 630, `${marca(72, 92, 28)}${t.svg}${b.svg}
    <rect x="0" y="566" width="1200" height="64" fill="${C.surface}"/><rect x="0" y="566" width="1200" height="2" fill="${C.line}"/>
    <text x="72" y="606" font-family="${FAMILY.bold}" font-weight="700" font-size="24" fill="${C.prInk}">Educación cívica rumbo al 6 de junio de 2027</text>
    ${fila(860, 400, 120, 3, 16)}`);
}

function tarjeta(w, h, title, items) {
  const pad = 80, width = w - pad * 2;
  let y = 150, out = marca(pad, 110, 32);
  const t = block("title", title, { x: pad, y, size: h > w ? 72 : 58, min: 44, width, maxLines: 3, color: C.ink, lh: 1.08 });
  out += t.svg; y += t.height + 56;
  // Las cajas se miden primero (con y = 0) y luego se centran en el espacio que queda.
  const cajas = items.map((it) => {
    const tx = block("bold", it.text, { x: pad + 36, y: 32, size: h > w ? 50 : 44, min: 30, width: width - 72, maxLines: 7, color: C.ink, lh: 1.28 });
    const cx = block("body", cite(it.cite), { x: pad + 36, y: 32 + tx.height + 22, size: 26, width: width - 72, maxLines: 2, color: C.ink3, lh: 1.25 });
    return { svg: tx.svg + cx.svg, h: 32 + tx.height + 22 + cx.height + 40 };
  });
  const total = cajas.reduce((a, c) => a + c.h, 0) + 28 * (cajas.length - 1);
  y += Math.max(0, (h - 190 - y - total) / 2);
  for (const c of cajas) {
    out += `<g transform="translate(0 ${y.toFixed(1)})"><rect x="${pad}" y="0" width="${width}" height="${c.h.toFixed(1)}" rx="28" fill="${C.surface}"/>${c.svg}</g>`;
    y += c.h + 28;
  }  if (y > h - 150) throw new Error(`${title}: la tarjeta no cabe`);
  out += `${fila(pad, h - 150, 84, h > w ? 9 : 7, 22)}<text x="${pad}" y="${h - 32}" font-family="${FAMILY.bold}" font-weight="700" font-size="26" fill="${C.prInk}">Más explicaciones con su artículo en ${esc(SITE.url ? new URL(SITE.url).host : SITE.name)}</text>`;
  return svg(w, h, out);
}

function png(svgText) {
  return new Resvg(svgText, { font: { fontFiles: FILES, loadSystemFonts: false, defaultFontFamily: FAMILY.body } }).render().asPng();
}

const out = (dir, name, data) => { mkdirSync(join(ROOT, "site", "assets", dir), { recursive: true }); writeFileSync(join(ROOT, "site", "assets", dir, name), data); };

const pages = [
  { id: "inicio", title: "La elección de 2027, en ejemplos que puedes mover", blurb: "Qué eliges, cómo cuenta tu voto y qué dice la ley, con fuentes oficiales a la vista. Mismo trato para todos los partidos." },
  ...[...PIECES, ...EXTRAS].filter((p) => p.ready).map((p) => ({ id: p.id, title: p.title, blurb: p.blurb })),
];
for (const p of pages) out("og", `${p.id}.png`, png(vistaPrevia(p.title, p.blurb)));
console.log(`wrote site/assets/og/ (${pages.length} imágenes)`);

let n = 0;
for (const p of PIECES.filter((x) => x.ready && APRENDE.pieces[x.id]?.resumen)) {
  const items = APRENDE.pieces[p.id].resumen;
  out("tarjetas", `${p.id}-cuadrada.png`, png(tarjeta(1080, 1080, p.title, items.slice(0, 1))));
  out("tarjetas", `${p.id}-vertical.png`, png(tarjeta(1080, 1920, p.title, items)));
  n += 2;
}
console.log(`wrote site/assets/tarjetas/ (${n} tarjetas)`);
// Íconos PNG para el teléfono y el manifiesto, a partir del ícono SVG del sitio.
const icon = readFileSync(join(ROOT, "site", "assets", "icons", "favicon.svg"), "utf8");
for (const size of [180, 192, 512]) {
  const pad = Math.round(size * 0.12);
  const inner = icon.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const square = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${-pad * 26 / size} ${-pad * 26 / size} ${26 + 2 * pad * 26 / size} ${26 + 2 * pad * 26 / size}"><rect x="-10" y="-10" width="60" height="60" fill="${C.ground}"/>${inner}</svg>`;
  out("icons", `icono-${size}.png`, png(square));
}
writeFileSync(join(ROOT, "site", "site.webmanifest"), JSON.stringify({
  name: SITE.name, short_name: "Observatorio", lang: "es-MX", start_url: "./", display: "browser",
  background_color: C.ground, theme_color: C.ground,
  icons: [192, 512].map((s) => ({ src: `assets/icons/icono-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })),
}, null, 2) + "\n");
console.log("wrote site/assets/icons/ y site/site.webmanifest");

rmSync(TMP, { recursive: true, force: true });
