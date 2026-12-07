// Genera site/explica/calendario/index.html: «¿Cuándo pasa cada cosa?», con el camino de
// etapas y una figurita que camina hasta hoy. Todo el texto sale de
// config/calendario/calendario.json, donde cada fecha lleva su fuente.
//
//   node figures/calendario/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { page } from "../lib/plaza.mjs";
import { HEIGHT, scene, WIDTH } from "./camino.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "calendario");
mkdirSync(OUT, { recursive: true });
const data = JSON.parse(readFileSync(join(ROOT, "config", "calendario", "calendario.json"), "utf8"));
mkdirSync(join(ROOT, "site", "data", "calendario"), { recursive: true });
copyFileSync(join(ROOT, "config", "calendario", "calendario.json"), join(ROOT, "site", "data", "calendario", "calendario.json"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SHORT = { TEPJF: "Calendario del Tribunal Electoral", "INE-2027": "INE", "INE-CG478": "INE/CG478/2026", IEPC: "Calendario del IEPC", CPEJ: "Constitución de Jalisco" };
const cite = (list) => `<span class="cite">${list.map(([src, art]) => `${esc(SHORT[src] ?? src)}: ${esc(art)}`).join(" · ")}</span>`;

const { svg, samples } = scene(data);
const figure = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "Maqueta de un camino que serpentea sobre un tablero, del 1 de septiembre de 2026 al 15 de noviembre de 2027. Cada día ocupa la misma distancia. Junto al camino hay una estación por etapa del proceso electoral; una figurita camina hasta el día de hoy. Toca una etapa para que camine hasta ahí.",
  body: [svg],
});

const chips = data.stages.map((st, i) => `<li><button type="button" data-stage="${st.id}" aria-pressed="false"><span class="n">${i + 1}</span><span class="t">${esc(st.name)}</span><span class="d" data-date="${st.id}">${esc(st.federal.label)}</span></button></li>`).join("");

const fichas = data.stages.map((st) => `<article class="etapa" data-stage="${st.id}" hidden>
    <h2>${esc(st.name)}</h2>
    <p class="etapa-what">${esc(st.what)}</p>
    <div class="etapa-layers">
      <section class="etapa-layer layer-federal"><h3>Federal · todo el país</h3><p class="when">${esc(st.federal.label)}</p><p>${esc(st.federal.text)}</p>${cite(st.federal.cite)}</section>
      <section class="etapa-layer layer-jalisco"><h3>Jalisco · diputaciones locales y ayuntamientos</h3><p class="when">${esc(st.jalisco.label)}</p><p>${esc(st.jalisco.text)}</p>${cite(st.jalisco.cite)}</section>
    </div>
  </article>`).join("\n  ");

const srcList = Object.values(data.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("");

const html = page({
  base: "../../",
  active: "calendario",
  title: "¿Cuándo pasa cada cosa? · Observatorio electoral",
  description: "Las etapas del proceso electoral 2026-2027, de su inicio a la toma de posesión, con las fechas oficiales del INE, del Tribunal Electoral y del IEPC Jalisco.",
  og: { title: "¿Cuándo pasa cada cosa?", description: "El camino hacia el 6 de junio de 2027, etapa por etapa, con las fechas oficiales." },
  css: ["../../vendor/anatomy/iso.css", "calendario.css"],
  scripts: ["calendario.mjs"],
  body: `<main class="page calendario">
  <h1>¿Cuándo pasa cada cosa?</h1>
  <p class="lede">Del arranque del proceso a la toma de posesión, con las fechas oficiales. La figurita camina hasta el día de hoy; toca una etapa y camina hasta ahí.</p>

  <section class="camino-wrap iso" aria-label="Camino de etapas" data-start="${data.range.start}" data-end="${data.range.end}">
    <div class="camino-bar">
      <div class="layer-switch" role="group" aria-label="Qué calendario ver">
        <button type="button" data-layer="federal" aria-pressed="true">Federal <small>todo el país</small></button>
        <button type="button" data-layer="jalisco" aria-pressed="false">Jalisco <small>local</small></button>
      </div>
      <p class="hoy" data-hoy aria-live="polite"></p>
    </div>
    <div class="iso-stage camino" data-camino data-samples="${samples}">${figure}</div>
    <ol class="etapas" data-etapas>${chips}</ol>
    <p class="camino-note">Cada estado tiene su propio calendario local; las fechas de Jalisco no valen para otros estados. Consulta el de tu estado en su instituto electoral.</p>
  </section>

  ${fichas}

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuentes</h2>
      <ul>${srcList}</ul>
      <p>Consultadas el 7 de diciembre de 2026. Cada PDF descargado lleva su huella SHA-256 en <code>config/calendario/calendario.json</code>.</p>
    </div>
    <div>
      <h2>Cómo leer el camino</h2>
      <p>El camino va del 1 de septiembre de 2026 al 15 de noviembre de 2027 y cada día ocupa la misma distancia, por eso la jornada, el periodo de reflexión y los cómputos quedan juntos. Las marcas cortas sobre el camino son el día 1 de cada mes.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/calendario/index.html");
