// Genera site/explica/autonomos/index.html: «¿Qué son los órganos autónomos?», cuarta pieza
// de la serie «Cómo funciona México». Una maqueta con los tres Poderes al fondo, los cinco
// órganos autónomos al centro y los terrenos vacíos de los que se extinguieron en 2024. Los
// textos salen de config/autonomos/autonomos.json.
//
//   node figures/autonomos/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { page } from "../lib/plaza.mjs";
import { HEIGHT, scene, WIDTH } from "./maqueta.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "autonomos");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "autonomos"), { recursive: true });
copyFileSync(join(ROOT, "config", "autonomos", "autonomos.json"), join(ROOT, "site", "data", "autonomos", "autonomos.json"));
const A = JSON.parse(readFileSync(join(ROOT, "config", "autonomos", "autonomos.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SRC = {
  CPEUM: "Constitución",
  "DOF-2024-12": "Decreto DOF 20-12-2024",
  "DOF-2014-02-07": "Decreto DOF 07-02-2014",
  "DOF-2014-02-10": "Decreto DOF 10-02-2014",
  "DOF-2013-06": "Decreto DOF 11-06-2013",
  "DOF-2013-12": "Decreto DOF 20-12-2013",
};
const cite = (list) => `<span class="cite">${list.map(([s, a]) => `${SRC[s] ?? esc(s)}, ${esc(a)}`).join(" · ")}</span>`;
const item = (x) => `<li>${esc(x.text)}${cite(x.cite)}</li>`;
const PODER = { legislativo: "Legislativo", ejecutivo: "Ejecutivo", judicial: "Judicial" };

const figure = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "Maqueta: al fondo, sobre una franja más alta, los tres Poderes. Al centro, cinco edificios, cada uno en su propio terreno: el INE, el Banco de México, el INEGI, la CNDH y la Fiscalía General. Al frente, cuatro terrenos vacíos con letrero: el INAI, la COFECE, el IFT y el CONEVAL, que extinguió la reforma de diciembre de 2024.",
  body: [scene(A)],
});

const chips = (list, extra) => list.map((o) => `<li><button type="button" data-organ="${o.id}" aria-pressed="false"><span class="t">${esc(o.short)}</span><span class="d">${esc(extra(o))}</span></button></li>`).join("");
const fichas = A.organs.map((o) => `<article class="ficha" data-organ="${o.id}" hidden>
      <h2>${esc(o.name)}</h2>
      <div class="ficha-grid">
        <section class="fact"><h3>Qué hace</h3><ul>${o.does.map(item).join("")}</ul></section>
        <section class="fact"><h3>Quién lo integra</h3><ul>${o.who.map(item).join("")}</ul></section>
        <section class="fact fact-wide"><h3>Quién los nombra <span class="tag">en rosa en la maqueta: ${o.by.map((p) => PODER[p]).join(" y ")}</span></h3><p>${esc(o.appoint.text)}${cite(o.appoint.cite)}</p></section>
      </div>
    </article>`).join("\n    ");
const goneFichas = A.gone.organs.map((o) => `<article class="ficha" data-organ="${o.id}" hidden>
      <h2>${esc(o.name)}</h2>
      <div class="ficha-grid">
        <section class="fact"><h3>Qué era</h3><p>${esc(o.was.text)}${cite(o.was.cite)}</p></section>
        <section class="fact"><h3>A dónde fueron sus tareas</h3><ul>${o.now.map(item).join("")}</ul></section>
      </div>
    </article>`).join("\n    ");

const html = page({
  base: "../../",
  active: "autonomos",
  title: "¿Qué son los órganos autónomos? · Observatorio electoral",
  description: "El INE, el Banco de México, el INEGI, la CNDH y la Fiscalía General: qué hace cada órgano autónomo, quién lo integra y quién lo nombra, y qué pasó con los que extinguió la reforma de diciembre de 2024. Con la Constitución en la mano.",
  og: { title: "¿Qué son los órganos autónomos?", description: "Los cinco que no dependen de ningún Poder, quién los nombra y qué pasó con los que extinguió la reforma de diciembre de 2024." },
  css: ["../../vendor/anatomy/iso.css", "autonomos.css"],
  scripts: ["autonomos.mjs"],
  body: `<main class="page autonomos">
  <p class="serie">Cómo funciona México · 4</p>
  <h1>¿Qué son los órganos autónomos?</h1>
  <p class="lede">Además de los tres Poderes, la Constitución crea órganos que no dependen de ninguno. Toca un edificio para ver qué hace y quién participa en nombrar a quienes lo dirigen.</p>

  <ul class="ideas">${A.intro.map(item).join("")}</ul>

  <section class="maqueta-wrap iso" aria-label="Maqueta de los órganos autónomos">
    <div class="modos" role="tablist" aria-label="Qué ver">
      <button type="button" role="tab" data-modo="hoy" aria-selected="true">Los cinco de hoy</button>
      <button type="button" role="tab" data-modo="extintos" aria-selected="false">Los que se extinguieron</button>
    </div>
    <div class="iso-stage maqueta" data-maqueta>${figure}</div>

    <div class="modo" data-modo-panel="hoy">
      <ul class="organos">${chips(A.organs, (o) => o.art)}</ul>
      ${fichas}
    </div>

    <div class="modo" data-modo-panel="extintos" hidden>
      <p class="modo-intro">${esc(A.gone.intro.text)}${cite(A.gone.intro.cite)}</p>
      <ul class="organos organos-4">${chips(A.gone.organs, (o) => o.created)}</ul>
      ${goneFichas}
      <p class="nota">${esc(A.gone.note.text)}${cite(A.gone.note.cite)}</p>
    </div>
  </section>

  <aside class="serie-next" aria-label="La serie">
    <h2>«Cómo funciona México»</h2>
    <ul>
      <li><a href="../poderes/"><b>¿Cómo se reparte el poder?</b></a>, los tres poderes en los tres niveles</li>
      <li><a href="../leyes/"><b>¿Cómo se hace una ley?</b></a>, de la iniciativa al Diario Oficial</li>
      <li><a href="../judicial/"><b>¿Cómo funciona el Poder Judicial?</b></a>, quién lo elige y qué resuelve</li>
    </ul>
  </aside>

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuente</h2>
      <ul>${Object.values(A.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("")}</ul>
      <p>Consultada el 7 de diciembre de 2026. Su huella SHA-256 está en <code>config/autonomos/autonomos.json</code>.</p>
    </div>
    <div>
      <h2>Qué no cubre</h2>
      <p>Aquí va lo que manda la Constitución. Lo que ella no fija, como cuántas personas conducen el Banco de México o cómo funciona cada órgano por dentro, lo fijan sus leyes. Los estados tienen además sus propios órganos autónomos, como sus institutos electorales y sus comisiones de derechos humanos.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/autonomos/index.html");
