// Genera site/explica/kit/index.html: el kit para maestros y periodistas. Una ficha de una
// hoja A4 por pieza, con tres cosas que dice la ley (textos exactos de la pieza, resueltos
// por figures/lib/refs.mjs), qué probar en la página y sus fuentes; y cómo citar e imprimir.
//
//   node figures/kit/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { figurita, page, PIECES } from "../lib/plaza.mjs";
import { resolvePoint } from "../lib/refs.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "kit");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "kit"), { recursive: true });
copyFileSync(join(ROOT, "config", "kit", "kit.json"), join(ROOT, "site", "data", "kit", "kit.json"));
const K = JSON.parse(readFileSync(join(ROOT, "config", "kit", "kit.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SHORT = { CPEUM: "Constitución", LGIPE: "LGIPE", LGMDE: "Ley de Delitos Electorales", TEPJF: "Calendario del Tribunal Electoral", "INE-2027": "INE, elecciones 2027" };
const piece = Object.fromEntries(PIECES.map((p) => [p.id, p]));
// Las fuentes de las piezas se consultaron entre el 7 y el 11 de diciembre de 2026 y se
// volvieron a cotejar el 11 de diciembre (docs/audits/2026-12-verificacion.md).
const fecha = "11 de diciembre de 2026";

// Tarjetas que genera figures/og/build.mjs: una por pieza con «En 30 segundos».
const APR = JSON.parse(readFileSync(join(ROOT, "config", "aprende", "aprende.json"), "utf8"));
const tarjetas = new Set(Object.keys(APR.pieces).filter((id) => APR.pieces[id].resumen));

const fichas = K.fichas.map((f) => {
  const p = piece[f.id];
  const pts = f.points.map((x) => resolvePoint(ROOT, x, K.sources));
  const used = new Map();
  for (const pt of pts) for (const [s] of pt.cite) if (pt.sources[s]) used.set(s, pt.sources[s]);
  const li = pts.map((pt) => {
    const c = pt.cite.length
      ? pt.cite.map(([s, a]) => `${SHORT[s] ?? esc(s)}, ${esc(a)}`).join(" · ")
      : esc(pt.nocite);
    return `<li>${esc(pt.text)}<span class="cite">${c}</span></li>`;
  }).join("");
  const fuentes = [...used.values()].map((s) => `<li>${esc(s.name)}${s.version ? `, ${esc(s.version)}` : ""}.</li>`).join("");
  return `<article class="ficha" id="ficha-${f.id}" data-ficha="${f.id}" aria-labelledby="ficha-${f.id}-h">
      <header class="ficha-head">
        ${figurita("role-pr")}
        <div>
          <p class="serie">Observatorio electoral · ficha</p>
          <h2 id="ficha-${f.id}-h">${esc(p.title)}</h2>
        </div>
      </header>
      <p class="resumen">${esc(p.blurb)}</p>
      <h3>${f.id === "ideologia" ? "Dos cosas que hay que saber" : "Lo que dice la ley"}</h3>
      <ol class="puntos">${li}</ol>
      <h3>Para probar en la página</h3>
      <p>${esc(f.try)} <a class="liga" href="../${p.href.replace(/^explica\//, "")}">explica/${esc(f.id)}/</a></p>
      ${tarjetas.has(f.id) ? `<h3>Tarjetas para redes</h3><p class="tarjetas">Con las frases de «En 30 segundos» y su artículo: <a href="../../assets/tarjetas/${f.id}-cuadrada.png" download>cuadrada (1080×1080)</a> · <a href="../../assets/tarjetas/${f.id}-vertical.png" download>vertical (1080×1920)</a></p>` : ""}
      ${f.clase ? `<h3>En clase, ${f.clase.minutos} minutos</h3><ol class="clase">${f.clase.pasos.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
      ${fuentes ? `<h3>Fuentes</h3><ul class="fuentes">${fuentes}</ul>` : ""}
      <footer class="ficha-foot">
        <span>Textos tomados tal cual de la pieza; fuentes cotejadas el ${fecha}. CC BY 4.0.</span>
        <button type="button" class="imprimir-una" data-imprimir="${f.id}">Imprimir esta ficha</button>
      </footer>
    </article>`;
}).join("\n    ");

const html = page({
  base: "../../",
  active: "kit",
  title: "Kit para maestros y periodistas · Observatorio electoral",
  description: "Fichas de una página para imprimir o citar, una por cada pieza del Observatorio electoral: qué dice la ley, con su artículo, y qué probar en la página. Con el glosario electoral y cómo citar.",
  og: { title: "Kit para maestros y periodistas", description: "Una ficha imprimible por pieza, con el artículo de la ley y qué probar en la página." },
  css: ["kit.css"],
  scripts: ["kit.mjs"],
  body: `<main class="page kit">
  <h1>Kit para maestros y periodistas</h1>
  <p class="lede">Una ficha de una hoja por cada pieza, para imprimir, repartir en clase o tener a la mano al escribir. Todo lo que dicen sale tal cual de la pieza, con el artículo de la ley.</p>

  <section class="uso" aria-labelledby="uso-h">
    <h2 id="uso-h" class="visually-hidden">Cómo usar el kit</h2>
    <div class="uso-card">
      <h3>Imprimir</h3>
      <p>Cada ficha ocupa una hoja tamaño A4 o carta. Imprime una sola con su botón, o todas juntas.</p>
      <button type="button" class="imprimir-todas" data-imprimir="todas">Imprimir todas las fichas</button>
    </div>
    <div class="uso-card">
      <h3>Citar</h3>
      <p>Textos y datos con licencia CC BY 4.0: puedes copiarlos y adaptarlos si das el crédito. Cita sugerida:</p>
      <p class="cita">${esc(K.citation)}</p>
    </div>
    <div class="uso-card">
      <h3>Palabras y datos</h3>
      <p>Las palabras difíciles están en el <a href="../glosario/">glosario electoral</a>. Los datos de cada pieza se descargan en formato JSON desde <code>/data/</code>, y los errores corregidos quedan en <a href="../../correcciones.html">Correcciones</a>.</p>
    </div>
  </section>

  <nav class="indice" aria-label="Fichas">
    <h2>Las fichas</h2>
    <ol>${K.fichas.map((f) => `<li><a href="#ficha-${f.id}">${esc(piece[f.id].short)}</a></li>`).join("")}</ol>
  </nav>

  <div class="fichas">
    ${fichas}
  </div>

  <aside class="colophon" aria-label="Cómo se hizo">
    <div>
      <h2>Cómo se hizo</h2>
      <p>${esc(K.note)}</p>
    </div>
    <div>
      <h2>Qué no cubre</h2>
      <p>Actividades o planes de clase: las fichas explican, no proponen dinámicas. Las cifras cambian en la página cuando cambia su fuente: si imprimiste una ficha hace tiempo, revisa la pieza antes de citarla.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/kit/index.html");
