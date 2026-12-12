// Genera site/explica/como-votar/index.html: «¿Cómo voto el 6 de junio?», con la casilla
// por la que camina una figurita, la boleta de práctica y lo que hay que saber ese día.
// Todo el texto sale de config/como-votar/como-votar.json, donde cada afirmación cita su
// ley y artículo.
//
//   node figures/como-votar/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { institutos } from "../lib/institutos.mjs";
import { page } from "../lib/plaza.mjs";
import { HEIGHT, scene, WIDTH } from "./casilla.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "como-votar");
mkdirSync(OUT, { recursive: true });
const data = JSON.parse(readFileSync(join(ROOT, "config", "como-votar", "como-votar.json"), "utf8"));
mkdirSync(join(ROOT, "site", "data", "como-votar"), { recursive: true });
copyFileSync(join(ROOT, "config", "como-votar", "como-votar.json"), join(ROOT, "site", "data", "como-votar", "como-votar.json"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SHORT = { LGIPE: "LGIPE", CPEUM: "Constitución", "INE-2027": "INE" };
const cite = (list) => `<span class="cite">${list.map(([src, art]) => `${esc(SHORT[src] ?? src)}, ${esc(art)}`).join(" · ")}</span>`;
const item = (x) => `<li${x.gap ? ' class="is-gap"' : ""}>${esc(x.text)}${cite(x.cite)}</li>`;

const { svg, samples, stops } = scene(data.steps);
const figure = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "Maqueta de una casilla en el patio de una escuela: una fila con postes y cordón, la mesa directiva con seis personas, dos mamparas y una mesita con tres urnas. Una figurita recorre los seis pasos para votar.",
  body: [svg],
});

const chips = data.steps.map((st, i) => `<li><button type="button" data-step="${st.id}" aria-pressed="false"><span class="n">${i + 1}</span><span class="t">${esc(st.name)}</span></button></li>`).join("");

const fichas = data.steps.map((st, i) => `<article class="paso" data-step="${st.id}" hidden>
      <p class="paso-n">Paso ${i + 1} de ${data.steps.length}</p>
      <h2>${esc(st.name)}</h2>
      <p>${esc(st.text)}</p>${cite(st.cite)}
    </article>`).join("\n    ");

const markSvg = `<svg class="mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M9 9 31 31"/><path d="M31 9 9 31"/></svg>`;
const parties = data.boleta.parties.map((p) => `<li><button type="button" class="cuadro${p.independent ? " is-ind" : ""}" data-party="${p.id}" aria-pressed="false" aria-label="Marcar ${esc(p.name)}">
        <span class="emblema" aria-hidden="true">${p.independent ? "CI" : esc(p.id)}</span>
        <span class="nombre">${esc(p.name)}</span>
        <span class="renglones" aria-hidden="true"><i></i><i></i></span>
        ${markSvg}
      </button></li>`).join("\n      ");
const nameOf = (id) => data.boleta.parties.find((p) => p.id === id).name;
const coal = data.boleta.coalitions.map((c) => esc(c.members.map(nameOf).join(" y ")) + " van en coalición").join("; ");

const topics = data.topics.map((t, i) => `<details class="tema" id="${t.id}"${i < 2 ? " open" : ""}>
    <summary><h3>${esc(t.title)}</h3></summary>
    <ul>${t.items.map(item).join("")}</ul>
  </details>`).join("\n  ");

const srcList = Object.values(data.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("");

const html = page({
  base: "../../",
  active: "como-votar",
  title: "¿Cómo voto el 6 de junio? · Observatorio electoral",
  description: "Los seis pasos para votar en la casilla, una boleta de práctica que te dice si tu voto vale o es nulo, y lo que hay que saber el día de la elección, con la ley en la mano.",
  og: { title: "¿Cómo voto el 6 de junio?", description: "Paso a paso en la casilla, y una boleta de práctica: qué hace válido o nulo tu voto." },
  css: ["../../vendor/anatomy/iso.css", "como-votar.css"],
  scripts: ["como-votar.mjs"],
  body: `<main class="page como-votar">
  <h1>¿Cómo voto el 6 de junio?</h1>
  <p class="lede">Seis pasos, de la fila a la tinta. Toca un paso y la figurita camina hasta ahí; luego practica con una boleta para ver qué hace válido o nulo tu voto.</p>

  <section class="casilla-wrap iso" aria-label="Recorrido por la casilla">
    <ol class="pasos" data-pasos>${chips}</ol>
    <div class="iso-stage casilla" data-casilla data-samples="${samples}" data-stops="${data.steps.map((s) => stops[s.id]).join(" ")}">${figure}</div>
    <div class="paso-bar">
      <button type="button" class="nav-btn" data-prev aria-label="Paso anterior">Anterior</button>
      <button type="button" class="nav-btn is-main" data-play>Recorrer todo</button>
      <button type="button" class="nav-btn" data-next aria-label="Paso siguiente">Siguiente</button>
    </div>
    <div class="paso-ficha" aria-live="polite">
    ${fichas}
    </div>
    <p class="mesa-note">${esc(data.mesa.text)}${cite(data.mesa.cite)}</p>
  </section>

  <section class="boleta-wrap" aria-labelledby="boleta-h">
    <h2 id="boleta-h">Practica con una boleta</h2>
    <p class="boleta-lede">Una boleta ficticia: los partidos no existen. En ella, ${coal}. Toca los cuadros para marcar o desmarcar.</p>
    <div class="boleta-grid">
      <div class="boleta" role="group" aria-label="Boleta de práctica">
        <p class="boleta-head"><span>Boleta de práctica</span><span>No es oficial</span></p>
        <p class="boleta-title">${esc(data.boleta.title)}</p>
        <ul class="cuadros">
      ${parties}
        </ul>
        <label class="nr">Candidatura no registrada <input type="text" data-writein maxlength="40" autocomplete="off" placeholder="Escribe un nombre"></label>
        <p class="boleta-mini" data-v-mini aria-hidden="true"></p>
      </div>
      <div class="veredicto" data-veredicto aria-live="polite">
        <p class="v-chip" data-v-chip></p>
        <p class="v-title" data-v-title></p>
        <p class="v-text" data-v-text></p>
        <span class="cite" data-v-cite></span>
        <div class="ejemplos" role="group" aria-label="Ejemplos">
          <span>Prueba:</span>
          <button type="button" data-example="A">Solo A</button>
          <button type="button" data-example="B C">B y C</button>
          <button type="button" data-example="A B">A y B</button>
          <button type="button" data-example="">En blanco</button>
        </div>
        <button type="button" class="nav-btn" data-clear>Borrar marcas</button>
      </div>
    </div>
  </section>

  <section class="temas" aria-labelledby="temas-h">
    <h2 id="temas-h">Lo que hay que saber ese día</h2>
    <div class="temas-grid">
  ${topics}
    </div>
    ${data.notes.map((n) => `<p class="nota">${esc(n.text)}${cite(n.cite)}</p>`).join("")}
  </section>

  ${institutos(ROOT, { texto: "Las reglas para votar son las mismas en todo el país. Lo que cambia es qué boletas locales recibes y si tu estado permite votar desde el extranjero: eso lo informa tu instituto electoral." })}

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuentes</h2>
      <ul>${srcList}</ul>
      <p>Consultadas el 7 de diciembre de 2026. Cada documento descargado lleva su huella SHA-256 en <code>config/como-votar/como-votar.json</code>.</p>
    </div>
    <div>
      <h2>Lo que falta</h2>
      <p>Tres cosas que este sitio todavía no tiene con documento: los criterios del INE para calificar votos dudosos, qué boletas locales se dan en una casilla especial y si los acuerdos del INE o de cada instituto local fijan para 2027 plazos de registro desde el extranjero distintos a los de la ley. En los temas van en cursiva; en la boleta, se dicen en el veredicto.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/como-votar/index.html");
