// Genera site/explica/glosario/index.html: el glosario electoral. Cada término tiene un
// ancla propia (#id) para enlazarlo desde cualquier lugar, su definición con artículo y
// las piezas donde se ve. Los textos salen de config/glosario/glosario.json.
//
//   node figures/glosario/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { page, PIECES } from "../lib/plaza.mjs";
import { fold, initial } from "../../site/explica/glosario/buscar.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "glosario");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "glosario"), { recursive: true });
copyFileSync(join(ROOT, "config", "glosario", "glosario.json"), join(ROOT, "site", "data", "glosario", "glosario.json"));
const G = JSON.parse(readFileSync(join(ROOT, "config", "glosario", "glosario.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SRC = { CPEUM: "Constitución", LGIPE: "LGIPE", LGMDE: "Ley de Delitos Electorales", TEPJF: "Calendario del Tribunal Electoral", "DOF-2025": "Reforma de abril de 2025" };
const cite = (list) => `<span class="cite">${list.map(([s, a]) => `${SRC[s] ?? esc(s)}, ${esc(a)}`).join(" · ")}</span>`;
const piece = Object.fromEntries(PIECES.map((p) => [p.id, p]));

const terms = [...G.terms].sort((a, b) => fold(a.term).localeCompare(fold(b.term), "es"));
const letters = [...new Set(terms.map((t) => initial(t.term)))];

const groups = letters.map((L) => `<section class="letra" aria-labelledby="letra-${L}" data-letra="${L}">
      <h2 id="letra-${L}">${L}</h2>
      <dl>${terms.filter((t) => initial(t.term) === L).map((t) => `
        <div class="termino" id="${t.id}" data-termino>
          <dt><a href="#${t.id}" class="ancla">${esc(t.term)}</a></dt>
          <dd><p>${esc(t.def)}${cite(t.cite)}</p>
            <p class="ver">Lo ves en: ${t.see.map((id) => `<a href="../${piece[id].href.replace(/^explica\//, "")}">${esc(piece[id].short)}</a>`).join(" · ")}</p></dd>
        </div>`).join("")}
      </dl>
    </section>`).join("\n    ");

const html = page({
  base: "../../",
  active: "glosario",
  title: "Glosario electoral · Observatorio electoral",
  description: `${terms.length} palabras de la elección explicadas en lenguaje sencillo, cada una con el artículo de la ley y la pieza del Observatorio donde se ve: casilla, PREP, cómputo distrital, plurinominal, veda y más.`,
  og: { title: "Glosario electoral", description: "Las palabras de la elección en lenguaje sencillo, con el artículo de la ley." },
  css: ["glosario.css"],
  scripts: ["glosario.mjs"],
  body: `<main class="page glosario">
  <h1>Glosario electoral</h1>
  <p class="lede">Las palabras de la elección, en lenguaje sencillo y con el artículo de la ley. Cada una tiene su propio enlace para compartirla: toca el término y copia la dirección.</p>

  <div class="buscador" role="search">
    <label for="buscar">Buscar una palabra</label>
    <input id="buscar" type="search" autocomplete="off" spellcheck="false" placeholder="Por ejemplo: casilla, PREP, veda">
    <p class="cuenta" data-cuenta aria-live="polite">${terms.length} términos</p>
  </div>
  <nav class="letras" aria-label="Índice por letra">${letters.map((L) => `<a href="#letra-${L}">${L}</a>`).join("")}</nav>

  <div class="terminos">
    ${groups}
  </div>
  <p class="vacio" data-vacio hidden>Ningún término coincide. Prueba con otra palabra.</p>

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuentes</h2>
      <ul>${Object.values(G.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("")}</ul>
      <p>Consultadas el 11 de diciembre de 2026. ${esc(G.note)}</p>
    </div>
    <div>
      <h2>Para maestros y periodistas</h2>
      <p>Las fichas de cada pieza, listas para imprimir, están en el <a href="../kit/">kit para maestros y periodistas</a>. Los términos están en <code>config/glosario/glosario.json</code>, con licencia CC BY 4.0.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/glosario/index.html");
