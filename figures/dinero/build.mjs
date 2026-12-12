// Genera site/explica/dinero/index.html: «¿De dónde sale el dinero de los partidos?». La
// fórmula del art. 41 fr. II de la Constitución con partidos ficticios A–E y números de
// ejemplo: cada partido es una figurita con una barra de dinero (parte igual y parte por
// votos). Los textos salen de config/dinero/dinero.json; la cuenta, de reparto.mjs.
//
//   node figures/dinero/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { figurita, page } from "../lib/plaza.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "dinero");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "dinero"), { recursive: true });
copyFileSync(join(ROOT, "config", "dinero", "dinero.json"), join(ROOT, "site", "data", "dinero", "dinero.json"));
const D = JSON.parse(readFileSync(join(ROOT, "config", "dinero", "dinero.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SRC = { CPEUM: "Constitución", LGMDE: "Ley de Delitos Electorales" };
const cite = (list) => `<span class="cite">${list.map(([s, a]) => `${SRC[s] ?? esc(s)}, ${esc(a)}`).join(" · ")}</span>`;
const item = (x) => `<li>${esc(x.text)}${cite(x.cite)}</li>`;

const chips = D.scenarios.map((s, i) => `<button type="button" role="tab" data-scenario="${s.id}" aria-selected="${i === 0}">${esc(s.label)}</button>`).join("");
const rows = ["A", "B", "C", "D", "E"].map((id) => `<li class="fila" data-party="${id}">
        <span class="quien">${figurita("role-district")}<b>Partido ${id}</b></span>
        <span class="barra" aria-hidden="true"><span class="parte igual"></span><span class="parte votos"></span></span>
        <span class="cifras"><span data-votes></span><span data-money></span></span>
      </li>`).join("");
const bolsaCards = D.bolsas.map((b) => `<li class="bolsa" data-bolsa="${b.id}">
      <h3>${esc(b.name)}</h3>
      <p class="monto" data-monto>—</p>
      <p>${esc(b.rule.text)}${cite(b.rule.cite)}</p>
    </li>`).join("");

const html = page({
  base: "../../",
  active: "dinero",
  title: "¿De dónde sale el dinero de los partidos? · Observatorio electoral",
  description: "Cómo se calcula el dinero público de los partidos políticos nacionales, cómo se reparte entre ellos (30 % igual, 70 % según los votos), cuánto es para campañas y qué reglas tiene el dinero privado. Con la Constitución en la mano.",
  og: { title: "¿De dónde sale el dinero de los partidos?", description: "La fórmula de la Constitución, con partidos de ejemplo: 30 % igual, 70 % según los votos." },
  css: ["dinero.css"],
  scripts: ["dinero.mjs"],
  body: `<main class="page dinero">
  <h1>¿De dónde sale el dinero de los partidos?</h1>
  <p class="lede">La mayor parte sale del presupuesto público, con una fórmula que está en la Constitución. Elige un escenario y mira cómo se reparte entre cinco partidos de ejemplo.</p>

  <section class="reparto" aria-label="Reparto del dinero ordinario entre partidos de ejemplo">
    <div class="controles">
      <div class="escenarios" role="tablist" aria-label="Escenario">${chips}</div>
      <div class="anio" role="group" aria-label="Bolsa de campañas según el tipo de año"><span class="anio-label">Campañas:</span>
        <button type="button" data-kind="intermedia" aria-pressed="true">Solo diputaciones (2027)</button>
        <button type="button" data-kind="general" aria-pressed="false">Con Presidencia y Senado</button>
      </div>
    </div>
    <h2 class="reparto-h" data-titulo></h2>
    <ol class="filas">${rows}</ol>
    <p class="leyenda"><span class="chip igual"></span> Parte igual (30 %) <span class="chip votos"></span> Parte según votos (70 %)</p>
    <p class="hallazgo" data-hallazgo aria-live="polite"></p>
    <p class="nota-ejemplo">${esc(D.example.note.text)}${cite(D.example.note.cite)}</p>
  </section>

  <section class="basico" aria-labelledby="basico-h">
    <h2 id="basico-h">Lo básico</h2>
    <ul class="ideas">${D.intro.map(item).join("")}</ul>
  </section>

  <section class="bolsas" aria-labelledby="bolsas-h">
    <h2 id="bolsas-h">Las tres bolsas</h2>
    <ol class="bolsas-list">${bolsaCards}</ol>
  </section>

  <section class="reglas" aria-labelledby="reglas-h">
    <h2 id="reglas-h">Las reglas del dinero</h2>
    <ul>${D.reglas.map(item).join("")}</ul>
  </section>

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuentes</h2>
      <ul>${Object.values(D.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("")}</ul>
      <p>Consultadas el 11 de diciembre de 2026. Sus huellas SHA-256 están en <code>config/dinero/dinero.json</code>. La fórmula se prueba en <code>test/dinero.test.mjs</code>.</p>
    </div>
    <div>
      <h2>Qué no cubre</h2>
      <p>Las cifras reales de 2027 y su reparto entre los partidos con registro; qué votos cuentan para el porcentaje, cómo reciben dinero los partidos nuevos, quién no puede aportar y los topes exactos, que fija la Ley General de Partidos Políticos; y el dinero de los partidos locales, que fija cada estado. Los partidos A a E son de ejemplo.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/dinero/index.html");
