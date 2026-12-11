// Genera site/explica/judicial/index.html: «¿Cómo funciona el Poder Judicial?», tercera pieza
// de la serie «Cómo funciona México». Una maqueta escalonada de los tribunales federales, el
// recorrido de un amparo y cómo se elige a quienes juzgan. Los textos salen de
// config/judicial/judicial.json.
//
//   node figures/judicial/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { page } from "../lib/plaza.mjs";
import { HEIGHT, paths, scene, WIDTH } from "./maqueta.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "judicial");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "judicial"), { recursive: true });
copyFileSync(join(ROOT, "config", "judicial", "judicial.json"), join(ROOT, "site", "data", "judicial", "judicial.json"));
const J = JSON.parse(readFileSync(join(ROOT, "config", "judicial", "judicial.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SRC = { CPEUM: "Constitución", "DOF-2026-06": "Decreto DOF 02-06-2026" };
const cite = (list) => `<span class="cite">${list.map(([s, a]) => `${SRC[s] ?? esc(s)}, ${esc(a)}`).join(" · ")}</span>`;
const item = (x) => `<li>${esc(x.text)}${cite(x.cite)}</li>`;
const TIER = { 1: "Arriba", 2: "Segundo nivel", 3: "Tercer nivel", 4: "Al frente" };

const figure = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "Maqueta de cuatro terrazas: arriba la Suprema Corte; en la segunda, el Tribunal Electoral, el Tribunal de Disciplina y la administración judicial; en la tercera, los Tribunales Colegiados; al frente, los Juzgados de Distrito. Una escalinata al centro une las terrazas.",
  body: [scene(J.organs)],
});

const chips = J.organs.map((o) => `<li><button type="button" data-organ="${o.id}" aria-pressed="false"><span class="t">${esc(o.short)}</span><span class="d">${TIER[o.tier]}</span></button></li>`).join("");
const fichas = J.organs.map((o) => `<article class="ficha" data-organ="${o.id}" hidden>
      <h2>${esc(o.name)}</h2>
      <div class="ficha-grid">
        <section class="fact"><h3>Quién lo integra</h3><ul>${o.who.map(item).join("")}</ul></section>
        <section class="fact"><h3>Qué resuelve</h3><ul>${o.does.map(item).join("")}</ul></section>
      </div>
    </article>`).join("\n    ");
const pasos = J.amparo.steps.map((s, i) => `<li><button type="button" data-step="${i}" aria-pressed="false"><span class="n">${i + 1}</span><span class="t">${esc(s.title)}</span></button></li>`).join("");
const pasoFichas = J.amparo.steps.map((s, i) => `<article class="paso" data-step="${i}" hidden>
        <p class="paso-n">Paso ${i + 1} de ${J.amparo.steps.length}</p>
        <h2>${esc(s.title)}</h2>
        <p>${esc(s.text)}</p>${cite(s.cite)}
      </article>`).join("");

const html = page({
  base: "../../",
  active: "judicial",
  title: "¿Cómo funciona el Poder Judicial? · Observatorio electoral",
  description: "Los tribunales federales de la Suprema Corte a los juzgados de distrito, qué resuelve cada uno, cómo avanza un juicio de amparo y cómo se elige a ministras, magistraturas y jueces. Con la Constitución en la mano.",
  og: { title: "¿Cómo funciona el Poder Judicial?", description: "De los juzgados a la Suprema Corte: qué resuelve cada tribunal, el camino de un amparo y la elección judicial de 2028." },
  css: ["../../vendor/anatomy/iso.css", "judicial.css"],
  scripts: ["judicial.mjs"],
  body: `<main class="page judicial">
  <p class="serie">Cómo funciona México · 3</p>
  <h1>¿Cómo funciona el Poder Judicial?</h1>
  <p class="lede">Los tribunales federales, de los juzgados de distrito a la Suprema Corte. Toca un edificio para ver qué resuelve, o sigue a la figurita que lleva un amparo escalón por escalón.</p>

  <ul class="ideas">${J.intro.map(item).join("")}</ul>

  <section class="maqueta-wrap iso" aria-label="Maqueta de los tribunales federales">
    <div class="modos" role="tablist" aria-label="Qué ver">
      <button type="button" role="tab" data-modo="tribunales" aria-selected="true">Los tribunales</button>
      <button type="button" role="tab" data-modo="amparo" aria-selected="false">El camino de un amparo</button>
    </div>
    <div class="iso-stage maqueta" data-maqueta data-paths='${JSON.stringify(paths())}'>${figure}</div>

    <div class="modo" data-modo-panel="tribunales">
      <ul class="organos">${chips}</ul>
      ${fichas}
    </div>

    <div class="modo" data-modo-panel="amparo" hidden>
      <p class="amparo-intro">${esc(J.amparo.intro.text)}${cite(J.amparo.intro.cite)}</p>
      <ol class="pasos">${pasos}</ol>
      <div class="paso-bar">
        <button type="button" class="nav-btn" data-prev>Anterior</button>
        <button type="button" class="nav-btn is-main" data-play>Recorrer todo</button>
        <button type="button" class="nav-btn" data-next>Siguiente</button>
      </div>
      ${pasoFichas}
    </div>
  </section>

  <section class="eleccion" aria-labelledby="eleccion-h">
    <h2 id="eleccion-h">¿Cómo se elige a quienes juzgan?</h2>
    <ol class="eleccion-pasos">${J.eleccion.steps.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${cite(s.cite)}</li>`).join("")}</ol>
    <h3 class="cuando-h">¿Cuándo es la siguiente elección judicial?</h3>
    <ul class="cuando">${J.eleccion.when.map(item).join("")}</ul>
  </section>

  <aside class="serie-next" aria-label="La serie">
    <h2>«Cómo funciona México»</h2>
    <ul>
      <li><a href="../poderes/"><b>¿Cómo se reparte el poder?</b></a>, los tres poderes en los tres niveles</li>
      <li><a href="../leyes/"><b>¿Cómo se hace una ley?</b></a>, de la iniciativa al Diario Oficial</li>
      <li><a href="../autonomos/"><b>¿Qué son los órganos autónomos?</b></a>, los que no dependen de ningún Poder</li>
    </ul>
  </aside>

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuente</h2>
      <ul>${Object.values(J.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("")}</ul>
      <p>Consultada el 7 de diciembre de 2026. Su huella SHA-256 está en <code>config/judicial/judicial.json</code>.</p>
    </div>
    <div>
      <h2>Qué no cubre</h2>
      <p>Los detalles de cada juicio, los plazos y la competencia por materia los fijan la Ley de Amparo, la Ley Orgánica del Poder Judicial y los acuerdos generales; aquí va lo que manda la Constitución. Cada estado tiene además su propio poder judicial.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/judicial/index.html");
