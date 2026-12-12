// Genera site/explica/leyes/index.html: «¿Cómo se hace una ley?», segunda pieza de la serie
// «Cómo funciona México». Cuatro recorridos de un proyecto por la maqueta, paso a paso, con
// el artículo de la Constitución. Los textos salen de config/leyes/leyes.json.
//
//   node figures/leyes/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { page } from "../lib/plaza.mjs";
import { HEIGHT, scene, spots, WIDTH } from "./maqueta.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "leyes");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "leyes"), { recursive: true });
copyFileSync(join(ROOT, "config", "leyes", "leyes.json"), join(ROOT, "site", "data", "leyes", "leyes.json"));
const data = JSON.parse(readFileSync(join(ROOT, "config", "leyes", "leyes.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const cite = (list) => `<span class="cite">${list.map(([src, art]) => `${src === "CPEUM" ? "Constitución" : esc(src)}, ${esc(art)}`).join(" · ")}</span>`;
const item = (x) => `<li>${esc(x.text)}${cite(x.cite)}</li>`;

const figure = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "Maqueta: al frente, el atril donde se presenta una iniciativa y la imprenta del Diario Oficial; en medio, la Cámara de Diputados, el Senado y la Presidencia; atrás, 32 congresos locales. Una figurita lleva el proyecto de ley de un lugar a otro.",
  body: [scene()],
});

const tabs = data.routes.map((r, i) => `<button type="button" role="tab" data-route="${r.id}" aria-selected="${i === 0}">${esc(r.name)}</button>`).join("");
const routes = data.routes.map((r) => `<section class="ruta" data-route="${r.id}" hidden>
      <p class="ruta-lede">${esc(r.lede)}</p>
      <ol class="pasos">${r.steps.map((s, i) => `<li><button type="button" data-step="${i}" aria-pressed="false"><span class="n">${i + 1}</span><span class="t">${esc(s.title)}</span></button></li>`).join("")}</ol>
      ${r.steps.map((s, i) => `<article class="paso" data-step="${i}" hidden>
        <p class="paso-n">Paso ${i + 1} de ${r.steps.length} · ${esc(data.stops[s.stop].name)}</p>
        <h2>${esc(s.title)}</h2>
        <p>${esc(s.text)}</p>${cite(s.cite)}
      </article>`).join("")}
      ${r.note ? `<p class="ruta-note">${esc(r.note.text)}${cite(r.note.cite)}</p>` : ""}
    </section>`).join("\n    ");

const html = page({
  base: "../../",
  active: "leyes",
  title: "¿Cómo se hace una ley? · Observatorio electoral",
  description: "De la iniciativa al Diario Oficial: cómo pasa un proyecto por las dos cámaras y el Ejecutivo, qué pasa si lo cambian o lo vetan, y qué pide una reforma a la Constitución. Con el artículo de la Constitución en cada paso.",
  og: { title: "¿Cómo se hace una ley?", description: "De la iniciativa al Diario Oficial, paso a paso y con la Constitución en la mano." },
  css: ["../../vendor/anatomy/iso.css", "leyes.css"],
  scripts: ["leyes.mjs"],
  body: `<main class="page leyes">
  <p class="serie">Cómo funciona México · 2</p>
  <h1>¿Cómo se hace una ley?</h1>
  <p class="lede">Casi toda ley federal pasa por las dos cámaras del Congreso y por el Ejecutivo antes de publicarse. Elige un camino y sigue a la figurita que lleva el proyecto.</p>

  <section class="maqueta-wrap iso" aria-label="Recorrido de un proyecto de ley">
    <div class="rutas" role="tablist" aria-label="Caminos de un proyecto">${tabs}</div>
    <div class="iso-stage maqueta" data-maqueta data-spots='${JSON.stringify(spots())}'>${figure}</div>
    <div class="paso-bar">
      <button type="button" class="nav-btn" data-prev>Anterior</button>
      <button type="button" class="nav-btn is-main" data-play>Recorrer todo</button>
      <button type="button" class="nav-btn" data-next>Siguiente</button>
    </div>
    ${routes}
  </section>

  <section class="quien" aria-labelledby="quien-h">
    <h2 id="quien-h">¿Quién puede proponer una ley?</h2>
    <ul>${data.who.map(item).join("")}</ul>
  </section>

  <section class="notas" aria-label="Más reglas">
    <h2>Otras reglas que conviene saber</h2>
    <ul>${data.notes.map(item).join("")}</ul>
  </section>

  <aside class="serie-next" aria-label="Lo que sigue en la serie">
    <h2>«Cómo funciona México»</h2>
    <ul>
      <li><a href="../poderes/"><b>¿Cómo se reparte el poder?</b></a>, los tres poderes en los tres niveles</li>
      <li><a href="../judicial/"><b>¿Cómo funciona el Poder Judicial?</b></a>, quién lo elige y qué resuelve</li>
      <li><a href="../autonomos/"><b>¿Qué son los órganos autónomos?</b></a>, los que no dependen de ningún Poder</li>
    </ul>
  </aside>

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuente</h2>
      <ul>${Object.values(data.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("")}</ul>
      <p>Consultada el 7 de diciembre de 2026. Su huella SHA-256 está en <code>config/leyes/leyes.json</code>.</p>
    </div>
    <div>
      <h2>Qué no cubre</h2>
      <p>Los detalles del trámite dentro de cada cámara (plazos de comisiones, turnos, lecturas) los fijan la Ley Orgánica del Congreso y los reglamentos de cada cámara; aquí va lo que manda la Constitución. Los congresos de los estados siguen sus propias reglas.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/leyes/index.html");
