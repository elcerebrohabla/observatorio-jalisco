// Genera site/explica/participar/index.html: «¿Cómo participar más allá del voto?». Cinco
// formas de participar (funcionario de casilla, observación, iniciativa ciudadana, consulta
// popular y revocación de mandato), las firmas que pide cada una contadas en figuritas, el
// camino a la casilla con las fechas de la ley y dos comprobadores de umbrales. Los textos
// salen de config/participar/participar.json; las cuentas, de umbrales.mjs.
//
//   node figures/participar/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { figurita, page } from "../lib/plaza.mjs";
import { figures, firmas } from "../../site/explica/participar/umbrales.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "participar");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "participar"), { recursive: true });
copyFileSync(join(ROOT, "config", "participar", "participar.json"), join(ROOT, "site", "data", "participar", "participar.json"));
const D = JSON.parse(readFileSync(join(ROOT, "config", "participar", "participar.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SRC = { CPEUM: "Constitución", LGIPE: "LGIPE" };
const cite = (list) => `<span class="cite">${list.map(([s, a]) => `${SRC[s] ?? esc(s)}, ${esc(a)}`).join(" · ")}</span>`;
const num = (n) => n.toLocaleString("es-MX");

const tabs = D.formas.map((f, i) => `<button type="button" role="tab" id="tab-${f.id}" aria-controls="panel-${f.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-forma="${f.id}">${figurita(i === 0 ? "role-vote" : "role-district")}<span>${esc(f.short)}</span></button>`).join("");
const panels = D.formas.map((f) => `<section class="forma" role="tabpanel" id="panel-${f.id}" aria-labelledby="tab-${f.id}" tabindex="0">
      <p class="tipo">${esc(f.kind)}</p>
      <h2>${esc(f.title)}</h2>
      <p class="forma-lede">${esc(f.lede.text)}${cite(f.lede.cite)}</p>
      <dl>${f.facts.map((x) => `<div><dt>${esc(x.label)}</dt><dd>${esc(x.text)}${x.items ? `<ul>${x.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}${x.after ? `<p>${esc(x.after)}</p>` : ""}${cite(x.cite)}</dd></div>`).join("")}</dl>
    </section>`).join("\n    ");

const filas = D.firmas.map((f) => {
  const n = firmas(D.example.lista, f.rate);
  const k = figures(n, D.example.perFigure);
  return `<li class="firma" data-firma="${f.id}">
        <p class="firma-h"><b>${esc(f.name)}</b> <span>${num(f.rate * 100)}\u00a0% de la lista: <strong>${num(n)} firmas</strong></span>${cite(f.cite)}</p>
        <p class="gente" aria-hidden="true">${Array.from({ length: k }, () => figurita("role-vote")).join("")}</p>
      </li>`;
}).join("");

const pasos = D.camino.steps.map((s, i) => `<li class="paso" data-paso="${i}">
        <span class="marca" aria-hidden="true">${figurita("role-vote")}</span>
        <p class="cuando">${esc(s.when)}</p>
        <h3>${esc(s.title)} <span class="aqui" hidden>Vamos aquí</span></h3>
        <p>${esc(s.text)}${cite(s.cite)}</p>
      </li>`).join("");

const html = page({
  base: "../../",
  active: "participar",
  title: "¿Cómo participar más allá del voto? · Observatorio electoral",
  description: "Ser funcionaria o funcionario de casilla, observar la elección, proponer una ley, pedir una consulta popular o la revocación de mandato: quién puede, cuántas firmas hacen falta y cuándo cuenta el resultado, con la Constitución y la LGIPE.",
  og: { title: "¿Cómo participar más allá del voto?", description: "Cinco formas de participar, con las firmas que pide cada una y las fechas de la ley." },
  css: ["participar.css"],
  scripts: ["participar.mjs"],
  body: `<main class="page participar">
  <h1>¿Cómo participar más allá del voto?</h1>
  <p class="lede">Votar es una forma de participar, pero no la única. Elige una y mira quién puede, qué se necesita y cuándo cuenta, con la ley en la mano.</p>

  <div class="formas">
    <div class="formas-tabs" role="tablist" aria-label="Formas de participar">${tabs}</div>
    ${panels}
  </div>

  <section class="camino" aria-labelledby="camino-h" data-for="casilla">
    <h2 id="camino-h">El camino a la casilla</h2>
    <p class="sec-lede">${esc(D.camino.lede.text)}${cite(D.camino.lede.cite)}</p>
    <ol class="pasos">${pasos}</ol>
    <p class="nota">${esc(D.camino.note.text)}${cite(D.camino.note.cite)}</p>
  </section>

  <section class="firmas" aria-labelledby="firmas-h" data-for="iniciativa consulta revocacion">
    <h2 id="firmas-h">¿Cuántas firmas hacen falta?</h2>
    <p class="sec-lede">Con una lista nominal de ejemplo de ${num(D.example.lista / 1e6)} millones de personas. Cada figurita son ${num(D.example.perFigure)} firmas, redondeando hacia arriba.</p>
    <ol class="firmas-list">${filas}</ol>
    <p class="nota">${esc(D.example.note.text)}${cite(D.example.note.cite)}</p>
  </section>

  <section class="pruebas" aria-label="Comprobadores de umbrales">
    <div class="prueba" data-prueba="revocacion" data-for="revocacion">
      <h2>¿Alcanza la solicitud de revocación?</h2>
      <p>${esc(D.revocacion.rule.text)}${cite(D.revocacion.rule.cite)}</p>
      <label class="slider" for="rev-share"><span>Firmas, en % de la lista del país</span>
        <input id="rev-share" type="range" min="0" max="6" step="0.1" value="2.5"><output for="rev-share" data-out="share"></output></label>
      <label class="slider" for="rev-states"><span>Entidades con el 3 % de su lista</span>
        <input id="rev-states" type="range" min="0" max="32" step="1" value="12"><output for="rev-states" data-out="states"></output></label>
      <ul class="checks">
        <li data-check="total"></li>
        <li data-check="states"></li>
      </ul>
      <p class="veredicto" data-veredicto="revocacion" aria-live="polite"></p>
    </div>
    <div class="prueba" data-prueba="participacion" data-for="consulta revocacion">
      <h2>¿Cuenta el resultado?</h2>
      <p>${esc(D.participacion.rule.text)}${cite(D.participacion.rule.cite)}</p>
      <label class="slider" for="part"><span>Participación, en % de la lista</span>
        <input id="part" type="range" min="0" max="100" step="1" value="30"><output for="part" data-out="part"></output></label>
      <div class="medidor" aria-hidden="true"><span class="lleno"></span><span class="umbral"></span></div>
      <p class="veredicto" data-veredicto="participacion" aria-live="polite"></p>
    </div>
  </section>

  <section class="periodo" aria-labelledby="periodo-h" data-for="revocacion">
    <h2 id="periodo-h">¿Y la próxima revocación?</h2>
    <p>${esc(D.revocacion.periodo.text)}${cite(D.revocacion.periodo.cite)}</p>
  </section>

  <section class="mas" aria-labelledby="mas-h">
    <h2 id="mas-h">Otras formas que están en la Constitución</h2>
    <ul>${D.mas.map((x) => `<li><b>${esc(x.title)}.</b> ${esc(x.text)}${cite(x.cite)}</li>`).join("")}</ul>
  </section>

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuentes</h2>
      <ul>${Object.values(D.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("")}</ul>
      <p>${esc(D.sources.LGIPE.note)}</p>
      <p>Consultadas el 11 de diciembre de 2026. Sus huellas SHA-256 están en <code>config/participar/participar.json</code>; los umbrales se prueban en <code>test/participar.test.mjs</code>.</p>
    </div>
    <div>
      <h2>Qué no cubre</h2>
      <p>Las leyes que reglamentan cada mecanismo (la Ley Federal de Consulta Popular, la Ley Federal de Revocación de Mandato y la Ley del Congreso) y los lineamientos del INE: plazos, formatos y cómo se verifican las firmas. Tampoco el calendario de capacitación del INE para 2026-2027, la lista nominal real ni las formas de participar de cada estado.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/participar/index.html");
