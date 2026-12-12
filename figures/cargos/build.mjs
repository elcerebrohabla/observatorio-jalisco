// Genera site/explica/cargos/index.html: «¿Qué hace cada cargo?», con la maqueta de los
// cuatro edificios y una ficha por cargo. Todo el texto sale de config/cargos/cargos.json,
// donde cada afirmación lleva su ley y artículo.
//
//   node figures/cargos/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { institutos } from "../lib/institutos.mjs";
import { page } from "../lib/plaza.mjs";
import { HEIGHT, scene, WIDTH } from "./maqueta.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "cargos");
mkdirSync(OUT, { recursive: true });
const data = JSON.parse(readFileSync(join(ROOT, "config", "cargos", "cargos.json"), "utf8"));
mkdirSync(join(ROOT, "site", "data", "cargos"), { recursive: true });
copyFileSync(join(ROOT, "config", "cargos", "cargos.json"), join(ROOT, "site", "data", "cargos", "cargos.json"));
copyFileSync(join(ROOT, "config", "cargos", "ine-2027.json"), join(ROOT, "site", "data", "cargos", "ine-2027.json"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SHORT = { CPEUM: "CPEUM", "DOF-2014": "Reforma DOF 10-02-2014", "DOF-2025": "Reforma DOF 01-04-2025", "DOF-2026": "Reforma DOF 23-04-2026", "PEF-2026": "PEF 2026", "INE-2027": "INE" };
const cite = (list) => `<span class="cite">${list.map(([src, art]) => `${esc(SHORT[src] ?? src)} ${esc(art)}`).join("; ")}</span>`;
const items = (list) => list.map((it) => `<li${it.gap ? ' class="is-gap"' : ""}>${esc(it.text)} ${cite(it.cite)}</li>`).join("");

const LABELS = [
  ["cuantos", "Cuántos son"],
  ["dura", "Cuánto dura"],
  ["reeleccion", "¿Se puede reelegir?"],
  ["decide", "Qué decide"],
  ["no", "Lo que no puede hacer"],
  ["gana", "Cuánto gana"],
];

function block(scope, title) {
  if (!scope) return "";
  const rows = LABELS.filter(([key]) => scope[key]).map(([key, label]) => `<div class="fact fact-${key}"><h4>${label}</h4><ul>${items(scope[key])}</ul></div>`);
  if (scope.roles) {
    rows.splice(3, 0, `<div class="fact fact-roles"><h4>Quién hace qué</h4><ul>${scope.roles.map((r) => `<li><strong>${esc(r.role)}.</strong> ${esc(r.text)} ${cite(r.cite)}</li>`).join("")}</ul></div>`);
  }
  return `<section class="scope"><h3>${title}</h3><div class="facts">${rows.join("")}</div></section>`;
}

const fichas = data.cargos.map((c, i) => `<article class="ficha" id="ficha-${c.id}" data-cargo="${c.id}" role="tabpanel" aria-labelledby="tab-${c.id}"${i === 3 ? "" : " hidden"}>
    <header class="ficha-head">
      <h2>${esc(c.name)}</h2>
      <p class="ficha-where">${esc(c.building)}. ${esc(c.where)}${c.whereCite ? " " + cite(c.whereCite) : ""}</p>
    </header>
    ${block(c.national, "En todo el país")}
  </article>`).join("\n  ");

// Pestañas: el orden de la maqueta, de izquierda a derecha.
const tabs = data.cargos.map((c, i) => `<button type="button" role="tab" id="tab-${c.id}" data-cargo="${c.id}" aria-controls="ficha-${c.id}" aria-selected="${i === 3}"${i === 3 ? "" : ' tabindex="-1"'}>${esc(c.name)}</button>`).join("");

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "Maqueta de una plaza con cuatro edificios, uno por cargo que se vota en 2027: la Cámara de Diputados, el Congreso del Estado, el Palacio de Gobierno y la Presidencia municipal. Delante de cada uno hay figuritas: en lavanda, las personas electas por mayoría; en rosa, las plurinominales. Toca un edificio para ver su ficha.",
  body: [scene(data.cargos)],
});

const srcList = Object.values(data.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("");

const html = page({
  base: "../../",
  active: "cargos",
  title: "¿Qué hace cada cargo? · Observatorio electoral",
  description: "Qué decide cada cargo que se vota el 6 de junio de 2027 (diputación federal, diputación local, gubernatura y ayuntamiento), cuántos son, cuánto duran, si se reeligen y, donde hay cifra oficial, cuánto ganan, con la ley a la vista.",
  og: { title: "¿Qué hace cada cargo?", description: "Toca un edificio y mira qué decide cada cargo que se vota en 2027, con la ley a la vista." },
  css: ["../../vendor/anatomy/iso.css", "cargos.css"],
  scripts: ["cargos.mjs"],
  body: `<main class="page cargos">
  <h1>¿Qué hace cada cargo?</h1>
  <p class="lede">El 6 de junio de 2027 se votan diputaciones federales en todo el país y, según donde vivas, diputaciones locales, ayuntamientos y, en 17 estados, la gubernatura. Toca un edificio para ver qué decide cada cargo, con la ley a la vista.</p>

  <section class="maqueta-wrap iso" aria-label="Maqueta interactiva">
    <div class="maqueta-tabs" role="tablist" aria-label="Cargos">${tabs}</div>
    <div class="iso-stage maqueta" data-maqueta>${svg}</div>
    <ul class="maqueta-legend">
      <li><span class="key key-district"></span>Electas por mayoría</li>
      <li><span class="key key-pr"></span>Por representación proporcional (plurinominales)</li>
    </ul>
    <p class="maqueta-note">Las figuritas indican quién trabaja en cada edificio; no son a escala. Las cifras exactas están en cada ficha.</p>
  </section>

  ${fichas}

  ${institutos(ROOT, { texto: "Cuántas diputaciones tiene tu congreso, cuántas regidurías tu ayuntamiento y qué más decide cada cargo lo fijan la constitución y las leyes de tu estado. Tu instituto electoral publica qué se elige ahí en 2027." })}

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuentes</h2>
      <ul>${srcList}</ul>
      <p>Consultadas el 7 de diciembre de 2026. Cada documento descargado lleva su huella SHA-256 en <code>config/cargos/cargos.json</code>.</p>
    </div>
    <div>
      <h2>Cómo leer las fichas</h2>
      <p>Las fichas resumen lo que fija la Constitución federal para cualquier estado. Cuántas diputaciones locales o regidurías hay, cuánto ganan y qué más decide cada cargo en tu estado lo fijan su constitución y sus leyes. Lo que una fuente no dice, se dice: no se rellena.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/cargos/index.html");
