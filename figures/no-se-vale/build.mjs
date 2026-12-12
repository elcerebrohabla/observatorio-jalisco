// Genera site/explica/no-se-vale/index.html: «¿Qué no se vale en una elección?». Doce
// situaciones: la persona dice si se vale o no y la tarjeta muestra si es delito, falta o se
// vale, con el artículo de la ley. Luego, dónde se denuncia cada cosa. Los textos salen de
// config/no-se-vale/no-se-vale.json.
//
//   node figures/no-se-vale/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { institutos, safeLink } from "../lib/institutos.mjs";
import { figurita, page } from "../lib/plaza.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "no-se-vale");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "no-se-vale"), { recursive: true });
copyFileSync(join(ROOT, "config", "no-se-vale", "no-se-vale.json"), join(ROOT, "site", "data", "no-se-vale", "no-se-vale.json"));
const N = JSON.parse(readFileSync(join(ROOT, "config", "no-se-vale", "no-se-vale.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SRC = { LGMDE: "Ley de Delitos Electorales", LGIPE: "LGIPE", CPEUM: "Constitución" };
const cite = (list) => `<span class="cite">${list.map(([s, a]) => `${SRC[s] ?? esc(s)}, ${esc(a)}`).join(" · ")}</span>`;
const item = (x) => `<li>${esc(x.text)}${cite(x.cite)}</li>`;
const n = N.situations.length;

const dots = N.situations.map((s, i) => `<li><button type="button" data-go="${i}" aria-label="Situación ${i + 1}" aria-current="false"><span>${i + 1}</span></button></li>`).join("");
const cards = N.situations.map((s, i) => `<article class="caso" data-caso="${i}" data-verdict="${s.verdict}"${i ? " hidden" : ""}>
      <p class="caso-n">Situación ${i + 1} de ${n}</p>
      <div class="caso-escena" aria-hidden="true">${figurita("role-district")}${figurita("role-vote")}</div>
      <h2 class="caso-prompt">${esc(s.prompt)}</h2>
      <div class="caso-botones" role="group" aria-label="¿Se vale?">
        <button type="button" class="opcion" data-guess="vale">Se vale</button>
        <button type="button" class="opcion" data-guess="no">No se vale</button>
      </div>
      <div class="caso-respuesta" hidden>
        <p class="sello" data-verdict="${s.verdict}"><b>${esc(N.verdicts[s.verdict].label)}</b> <span>${esc(N.verdicts[s.verdict].text)}</span></p>
        <p class="acierto" data-acierto></p>
        <h3>${esc(s.answer.title)}</h3>
        <p>${esc(s.answer.text)}</p>${cite(s.answer.cite)}
      </div>
    </article>`).join("\n    ");

const html = page({
  base: "../../",
  active: "no-se-vale",
  title: "¿Qué no se vale en una elección? · Observatorio electoral",
  description: "Compra de votos, coacción con programas sociales, acarreo, veda, propaganda de gobierno y violencia política: doce situaciones para saber qué es delito, qué es falta y dónde se denuncia, con el artículo de la ley.",
  og: { title: "¿Qué no se vale en una elección?", description: "Doce situaciones para saber qué es delito electoral, qué es falta y dónde se denuncia." },
  css: ["no-se-vale.css"],
  scripts: ["no-se-vale.mjs"],
  body: `<main class="page no-se-vale">
  <h1>¿Qué no se vale en una elección?</h1>
  <p class="lede">Doce situaciones que pueden pasar antes o durante la elección. Di si se valen o no, y mira qué dice la ley: si es delito, si es falta o si está permitido.</p>

  <section class="mazo" aria-label="Situaciones">
    <div class="mazo-top">
      <ol class="puntos">${dots}</ol>
      <p class="marcador" data-marcador aria-live="polite"></p>
    </div>
    ${cards}
    <div class="mazo-nav">
      <button type="button" class="nav-btn" data-prev>Anterior</button>
      <button type="button" class="nav-btn is-main" data-next>Siguiente</button>
    </div>
  </section>

  <section class="basico" aria-labelledby="basico-h">
    <h2 id="basico-h">Lo básico</h2>
    <ul class="ideas">${N.intro.map(item).join("")}</ul>
  </section>

  <section class="mujeres" aria-labelledby="mujeres-h">
    <h2 id="mujeres-h">${esc(N.mujeres.title)}</h2>
    <p>${esc(N.mujeres.text.text)}${cite(N.mujeres.text.cite)}</p>
    <p>${esc(N.mujeres.also.text)}${cite(N.mujeres.also.cite)}</p>
  </section>

  <section class="denuncia" aria-labelledby="denuncia-h">
    <h2 id="denuncia-h">¿Dónde se denuncia?</h2>
    <div class="denuncia-grid">
      <div class="via" data-verdict="delito"><h3>Si es delito</h3><ul>${N.denuncia.delitos.map(item).join("")}</ul><p class="via-link"><a href="${esc(safeLink(N.denuncia.enlaces.delitos.href, "www.fgr.org.mx"))}" rel="noopener noreferrer">${esc(N.denuncia.enlaces.delitos.text)}</a></p></div>
      <div class="via" data-verdict="falta"><h3>Si es falta</h3><ul>${N.denuncia.faltas.map(item).join("")}</ul><p class="via-link"><a href="${esc(safeLink(N.denuncia.enlaces.faltas.href, "www.ine.mx"))}" rel="noopener noreferrer">${esc(N.denuncia.enlaces.faltas.text)}</a> o el instituto electoral de tu estado (abajo)</p></div>
    </div>
  </section>

  <aside class="notas" aria-label="Para seguir">
    <p>Si un voto es válido o nulo lo explica <a href="../como-votar/">«¿Cómo voto el 6 de junio?»</a>, y cómo se cuenta y se vigila, <a href="../conteo/">«¿Cómo se cuenta y se cuida tu voto?»</a>.${cite(N.notes[0].cite)}</p>
  </aside>

  ${institutos(ROOT, { texto: "Las quejas por faltas en las elecciones locales se presentan ante el instituto electoral de tu estado." })}

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuentes</h2>
      <ul>${Object.values(N.sources).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("")}</ul>
      <p>${esc(N.sources.LGIPE.note)}</p>
      <p>Consultadas el 11 de diciembre de 2026. Sus huellas SHA-256 están en <code>config/no-se-vale/no-se-vale.json</code>.</p>
    </div>
    <div>
      <h2>Qué no cubre</h2>
      <p>Los teléfonos y portales para denunciar los publica cada autoridad; aquí no se copian para que no queden desactualizados. Las multas se fijan en días multa según la legislación penal, y los procedimientos de queja los detallan los reglamentos del INE. Cada situación se resume; cuenta lo que dice el artículo citado.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/no-se-vale/index.html");
