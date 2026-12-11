// Genera site/explica/poderes/index.html: «¿Cómo se reparte el poder?», primera pieza de la
// serie «Cómo funciona México». Una maqueta de tres por tres (poderes por niveles de
// gobierno) y una ficha por casilla con la Constitución en la mano. Los textos salen de
// config/poderes/poderes.json.
//
//   node figures/poderes/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { page } from "../lib/plaza.mjs";
import { HEIGHT, scene, spots, WIDTH } from "./maqueta.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "poderes");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "poderes"), { recursive: true });
copyFileSync(join(ROOT, "config", "poderes", "poderes.json"), join(ROOT, "site", "data", "poderes", "poderes.json"));
const data = JSON.parse(readFileSync(join(ROOT, "config", "poderes", "poderes.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const cite = (list) => `<span class="cite">${list.map(([src, art]) => `${src === "CPEUM" ? "Constitución" : esc(src)}, ${esc(art)}`).join(" · ")}</span>`;
const item = (x) => `<li>${esc(x.text)}${cite(x.cite)}</li>`;

const figure = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "Maqueta de una retícula de tres por tres sobre un tablero. Filas: federal, estatal y municipal. Columnas: Ejecutivo, Legislativo y Judicial. En el municipio, el lote del Poder Judicial está vacío. Toca un edificio para ver qué hace y a quién vigila.",
  body: [scene(data)],
});

const grid = `<table class="reticula">
      <caption class="sr-only">Los tres poderes en los tres niveles de gobierno</caption>
      <thead><tr><th scope="col"><span class="sr-only">Nivel</span></th>${data.powers.map((p) => `<th scope="col">${esc(p.name)}</th>`).join("")}</tr></thead>
      <tbody>${data.levels.map((l) => `<tr><th scope="row">${esc(l.name)}<small>${esc(l.short)}</small></th>${data.powers.map((p) => {
        const id = `${l.id}-${p.id}`;
        const c = data.cells[id];
        return `<td><button type="button" data-cell="${id}" aria-pressed="false" aria-label="${esc(c.title)}"${c.empty ? ' class="is-empty"' : ""}>${esc(c.short)}</button></td>`;
      }).join("")}</tr>`).join("")}</tbody>
    </table>`;

const levelName = Object.fromEntries(data.levels.map((l) => [l.id, l.name]));
const powerName = Object.fromEntries(data.powers.map((p) => [p.id, p.name]));
const fichas = Object.entries(data.cells).map(([id, c]) => {
  const [lv, pw] = id.split("-");
  return `<article class="ficha" data-cell="${id}" hidden>
    <p class="ficha-tag"><span>${esc(levelName[lv])}</span><span>${esc(powerName[pw])}</span></p>
    <h2>${esc(c.title)}</h2>
    ${c.note ? `<p class="ficha-note">${esc(c.note)}</p>` : ""}
    <div class="ficha-grid">
      ${c.who.length ? `<section class="fact"><h3>Quién es</h3><ul>${c.who.map(item).join("")}</ul></section>` : ""}
      <section class="fact"><h3>${c.empty ? "Entonces, ¿quién resuelve?" : "Qué hace"}</h3><ul>${c.does.map(item).join("")}</ul></section>
      ${c.checks.length ? `<section class="fact fact-checks"><h3>A quién vigila</h3><ul>${c.checks.map((x) => `<li>${esc(x.text)}<span class="targets">${x.targets.map((t) => `<button type="button" class="target" data-go="${t}">${esc(data.cells[t].title)}</button>`).join("")}</span>${cite(x.cite)}</li>`).join("")}</ul></section>` : ""}
    </div>
  </article>`;
}).join("\n  ");

const html = page({
  base: "../../",
  active: "poderes",
  title: "¿Cómo se reparte el poder? · Observatorio electoral",
  description: "Los tres poderes en los tres niveles de gobierno: quién hace las leyes, quién las ejecuta, quién juzga y cómo se vigilan entre sí, en la federación, los estados y los municipios. Con la Constitución en la mano.",
  og: { title: "¿Cómo se reparte el poder?", description: "Ejecutivo, Legislativo y Judicial en la federación, los estados y los municipios, con la Constitución." },
  css: ["../../vendor/anatomy/iso.css", "poderes.css"],
  scripts: ["poderes.mjs"],
  body: `<main class="page poderes">
  <p class="serie">Cómo funciona México · 1</p>
  <h1>¿Cómo se reparte el poder?</h1>
  <p class="lede">En México el poder se divide dos veces: en tres poderes y en tres niveles de gobierno. Toca un edificio para ver qué hace, quién lo integra y a quién vigila.</p>

  <ul class="ideas">${data.intro.map(item).join("")}</ul>

  <section class="maqueta-wrap iso" aria-label="Retícula de poderes y niveles">
    <div class="iso-stage maqueta" data-maqueta data-spots='${JSON.stringify(spots())}'>${figure}</div>
    <ul class="leyenda">
      <li><span class="key key-on"></span>Lo que elegiste</li>
      <li><span class="key key-check"></span>A quién vigila</li>
      <li><span class="key key-empty"></span>No existe en ese nivel</li>
    </ul>
    ${grid}
  </section>

  ${fichas}

  <p class="nota">${esc(data.note_cdmx.text)}${cite(data.note_cdmx.cite)}</p>

  <aside class="serie-next" aria-label="Lo que sigue en la serie">
    <h2>Lo que sigue en «Cómo funciona México»</h2>
    <ul>
      <li><a href="../leyes/"><b>¿Cómo se hace una ley?</b></a>, de la iniciativa al Diario Oficial</li>
      <li><a href="../judicial/"><b>¿Cómo funciona el Poder Judicial?</b></a>, quién lo elige y qué resuelve</li>
      <li><a href="../autonomos/"><b>¿Qué son los órganos autónomos?</b></a>, los que no dependen de ningún Poder</li>
    </ul>
  </aside>

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuente</h2>
      <ul>${Object.values(data.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("")}</ul>
      <p>Consultada el 7 de diciembre de 2026. Su huella SHA-256 está en <code>config/poderes/poderes.json</code>.</p>
    </div>
    <div>
      <h2>Qué no cubre</h2>
      <p>Las facultades de cada gobierno estatal y municipal las detalla la constitución de cada estado; aquí va solo lo que la Constitución federal establece para todos.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/poderes/index.html");
