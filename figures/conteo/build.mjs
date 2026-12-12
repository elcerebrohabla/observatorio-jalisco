// Genera site/explica/conteo/index.html: «¿Cómo se cuenta y se cuida tu voto?». Una maqueta
// con la casilla, el camino y el consejo distrital; la figurita lleva el paquete electoral paso
// a paso, del cierre de la casilla al cómputo distrital. Los textos salen de
// config/conteo/conteo.json.
//
//   node figures/conteo/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { page } from "../lib/plaza.mjs";
import { HEIGHT, paths, scene, WIDTH } from "./maqueta.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "conteo");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "conteo"), { recursive: true });
copyFileSync(join(ROOT, "config", "conteo", "conteo.json"), join(ROOT, "site", "data", "conteo", "conteo.json"));
const C = JSON.parse(readFileSync(join(ROOT, "config", "conteo", "conteo.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SRC = { LGIPE: "LGIPE", CPEUM: "Constitución" };
const cite = (list) => `<span class="cite">${list.map(([s, a]) => `${SRC[s] ?? esc(s)}, ${esc(a)}`).join(" · ")}</span>`;
const item = (x) => `<li>${esc(x.text)}${cite(x.cite)}</li>`;

const figure = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "Maqueta: a la izquierda, la casilla, una escuela con la mesa, dos urnas y un cartel en la fachada. Una calle corre al frente y lleva a la derecha al consejo distrital; junto a él, la caseta del centro de acopio del PREP y la bodega sellada. Una figurita lleva el paquete electoral por la calle.",
  body: [scene()],
});

const pasos = C.steps.map((s, i) => `<li><button type="button" data-step="${i}" aria-pressed="false"><span class="n">${i + 1}</span><span class="t">${esc(s.title)}</span></button></li>`).join("");
const fichas = C.steps.map((s, i) => `<article class="paso" data-step="${i}" hidden>
        <p class="paso-n">Paso ${i + 1} de ${C.steps.length} · ${esc(s.when)}</p>
        <h2>${esc(s.title)}</h2>
        <p>${esc(s.text)}</p>${s.items ? `<ul class="paso-lista">${s.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${s.after ? `<p>${esc(s.after)}</p>` : ""}${cite(s.cite)}
      </article>`).join("");
const cards = C.numeros.cards.map((c) => `<li class="numero" data-card="${c.id}">
      <h3>${esc(c.name)}</h3>
      <p class="cuando">${esc(c.when)}</p>
      <p>${esc(c.what.text)}${cite(c.what.cite)}</p>
      <p class="estatus">${esc(c.status.text)}${cite(c.status.cite)}</p>
    </li>`).join("");
const guardianes = C.guardianes.map((g) => `<li><h3>${esc(g.title)}</h3><ul>${g.items.map(item).join("")}</ul></li>`).join("");

const html = page({
  base: "../../",
  active: "conteo",
  title: "¿Cómo se cuenta y se cuida tu voto? · Observatorio electoral",
  description: "Del cierre de la casilla al cómputo distrital: quién cuenta los votos, qué pasa con el paquete electoral, qué es el PREP, qué es un conteo rápido y cuándo se vuelven a contar los votos. Con la ley en la mano.",
  og: { title: "¿Cómo se cuenta y se cuida tu voto?", description: "Sigue el paquete electoral de la casilla al consejo distrital y entiende por qué cambian los números la noche de la elección." },
  css: ["../../vendor/anatomy/iso.css", "conteo.css"],
  scripts: ["conteo.mjs"],
  body: `<main class="page conteo">
  <h1>¿Cómo se cuenta y se cuida tu voto?</h1>
  <p class="lede">Cuando cierra la casilla empieza otro camino: el conteo, las actas, el paquete electoral y el cómputo. Sigue a la figurita que lleva el paquete, paso por paso.</p>

  <section class="maqueta-wrap iso" aria-label="Maqueta del recorrido del paquete electoral">
    <div class="iso-stage maqueta" data-maqueta data-paths='${JSON.stringify(paths())}'>${figure}</div>
    <ol class="pasos">${pasos}</ol>
    <div class="paso-bar">
      <button type="button" class="nav-btn" data-prev>Anterior</button>
      <button type="button" class="nav-btn is-main" data-play>Recorrer todo</button>
      <button type="button" class="nav-btn" data-next>Siguiente</button>
    </div>
    ${fichas}
  </section>

  <section class="basico" aria-labelledby="basico-h">
    <h2 id="basico-h">Lo básico</h2>
    <ul class="ideas">${C.intro.map(item).join("")}</ul>
  </section>

  <section class="numeros" aria-labelledby="numeros-h">
    <h2 id="numeros-h">¿Por qué cambian los números?</h2>
    <p class="numeros-intro">${esc(C.numeros.intro.text)}${cite(C.numeros.intro.cite)}</p>
    <ol class="numeros-list">${cards}</ol>
  </section>

  <section class="guardianes" aria-labelledby="guardianes-h">
    <h2 id="guardianes-h">¿Quién cuida tu voto?</h2>
    <ul class="guardianes-list">${guardianes}</ul>
  </section>

  <aside class="notas" aria-label="Para seguir">
    <ul>
      <li>${esc(C.notes[0].text.replace("«¿Cómo voto el 6 de junio?».", ""))}<a href="../como-votar/">«¿Cómo voto el 6 de junio?»</a>.${cite(C.notes[0].cite)}</li>
      <li>${esc(C.notes[1].text)}${cite(C.notes[1].cite)}</li>
    </ul>
  </aside>

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuente</h2>
      <ul>${Object.values(C.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("")}</ul>
      <p>${esc(C.sources.LGIPE.note)}</p>
      <p>Consultadas el 7 de diciembre de 2026. Sus huellas SHA-256 están en <code>config/conteo/conteo.json</code>.</p>
    </div>
    <div>
      <h2>Qué no cubre</h2>
      <p>Los formatos de las actas, los criterios para calificar una marca dudosa, el diseño del conteo rápido y los juicios ante el Tribunal Electoral los fijan acuerdos del INE, su Reglamento de Elecciones y la ley de medios de impugnación; aquí va lo que manda la LGIPE.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/conteo/index.html");
