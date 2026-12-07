// Genera site/explica/plurinominales/index.html: la página del explicador con la figura
// «Votos contra curules». Las cifras las pone figure.mjs en el navegador, con la fórmula
// de rp.mjs; la tabla de abajo repite las mismas cifras.
//
//   node figures/plurinominales/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { SCENARIOS } from "../../site/explica/plurinominales/scenarios.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "plurinominales");
const rules = JSON.parse(readFileSync(join(ROOT, "config", "rules", "camara-diputados.json"), "utf8"));

// Las reglas viajan con el sitio: la página las lee y las cita.
mkdirSync(join(ROOT, "site", "data", "rules"), { recursive: true });
copyFileSync(join(ROOT, "config", "rules", "camara-diputados.json"), join(ROOT, "site", "data", "rules", "camara-diputados.json"));
mkdirSync(join(ROOT, "site", "data", "history"), { recursive: true });
copyFileSync(join(ROOT, "config", "history", "camara-diputados.json"), join(ROOT, "site", "data", "history", "camara-diputados.json"));
const history = JSON.parse(readFileSync(join(ROOT, "config", "history", "camara-diputados.json"), "utf8"));

const figure = `<figure class="vs" aria-labelledby="fig-title">
      <figcaption class="vs-head">
        <span class="vs-fig">Fig 1</span>
        <span id="fig-title" class="vs-title">Votos contra curules</span>
      </figcaption>
      <div class="mode" role="group" aria-label="Qué curules contar">
        <button type="button" data-mode="districts" aria-pressed="true">Solo distritos <small>300 curules</small></button>
        <button type="button" data-mode="full" aria-pressed="false">Con plurinominales <small>500 curules</small></button>
      </div>
      <div class="vs-chart" role="img" aria-label="Dos barras apiladas por partido: arriba el porcentaje de votos, abajo el porcentaje de curules. La tabla de abajo tiene las mismas cifras.">
        <p class="bar-title">Votos <span>% de la votación válida</span></p>
        <div class="bar" data-bar="votes"></div>
        <svg class="bands" data-bands viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div class="bar" data-bar="chamber"><span class="majority" aria-hidden="true"></span></div>
        <p class="bar-title bar-title-below"><span data-chamber-title>Cámara si solo contaran los 300 distritos</span> <span data-majority-label class="majority-label"></span></p>
      </div>
      <ul class="vs-legend">
        <li><span class="key key-vote"></span>Votos</li>
        <li><span class="key key-district"></span>Curules de distrito</li>
        <li><span class="key key-pr"></span>Curules plurinominales</li>
        <li><span class="key key-majority"></span>Mitad más una</li>
      </ul>
      <p class="vs-summary" data-summary aria-live="polite"></p>
      <p class="vs-note" data-note></p>
    </figure>`;

const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";
const src = rules.sources;

const page = `<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>¿Cómo se reparten los diputados plurinominales? · Observatorio electoral</title>
<meta name="description" content="Una figura interactiva que compara votos y curules y explica, con la ley vigente, cómo se asignan las 200 diputaciones de representación proporcional de la Cámara de Diputados.">
<meta name="author" content="Álvaro López Sánchez (elcerebrohabla)">
<meta property="og:title" content="¿Cómo se reparten los diputados plurinominales?">
<meta property="og:description" content="Mueve los votos y mira cómo cambian las 500 curules, con la ley vigente.">
<meta name="twitter:card" content="summary">
<link rel="stylesheet" href="../../assets/site.css">
<link rel="stylesheet" href="explica.css">
</head>
<body>
<header class="sheet-head">
  <div>
    <h1>¿Cómo se reparten los diputados plurinominales?</h1>
    <p class="dek">La Cámara de Diputados tiene 500 curules: 300 se ganan en distritos y 200 se reparten según los votos de cada partido. Compara cómo quedaría la Cámara solo con distritos y cómo queda con las plurinominales.</p>
  </div>
  <p class="sheet-id"><a href="../../"><strong>Observatorio electoral</strong></a>Explicador 01 · Cámara de Diputados</p>
</header>

<main class="explainer">
  <section class="figure-wrap" aria-label="Figura interactiva">
    ${figure}
    <div class="controls">
      <div class="source-group">
        <p class="group-label" id="g-examples">Ejemplos con partidos ficticios</p>
        <div class="scenarios" role="group" aria-labelledby="g-examples">
          ${SCENARIOS.map((s, i) => `<button type="button" data-scenario="${s.id}" aria-pressed="${i === 0}">${s.label}</button>`).join("")}
        </div>
      </div>
      <div class="source-group">
        <p class="group-label" id="g-real">Elecciones reales · cifras oficiales del INE</p>
        <div class="scenarios" role="group" aria-labelledby="g-real">
          ${history.elections.map((e) => `<button type="button" data-scenario="${e.year}" aria-pressed="false">${e.year}</button>`).join("")}
        </div>
      </div>
      <label class="slider" for="votes-a"><span>Votos del partido A</span>
        <input id="votes-a" type="range" min="1" max="48" step="0.5" value="30">
        <output id="votes-a-out" for="votes-a">30.0%</output>
      </label>
    </div>
  </section>

  <section class="seats" aria-labelledby="seats-title">
    <h2 id="seats-title" data-scenario-title>${SCENARIOS[0].title}</h2>
    <table data-seats>
      <thead><tr><th scope="col">Partido</th><th scope="col" class="num">Votos</th><th scope="col" class="num">Distritos</th><th scope="col" class="num">Plurinominales</th><th scope="col" class="num">Total</th><th scope="col" class="num">% de la Cámara</th><th scope="col">Límite</th></tr></thead>
      <tbody></tbody>
    </table>
    <div class="source" data-source hidden></div>
  </section>

  <section class="steps prose" aria-labelledby="steps-title">
    <h2 id="steps-title">Cómo funciona, paso a paso</h2>
    <ol>
      <li><strong>300 curules se ganan en distritos.</strong> En cada uno de los 300 distritos gana quien tiene más votos. <span class="cite">CPEUM art. 52 y 53</span></li>
      <li><strong>Para entrar al reparto de las otras 200 hay que tener al menos el 3% de la votación válida</strong> (los votos totales menos los nulos y los de candidaturas no registradas), y haber postulado candidaturas en al menos 200 distritos. <span class="cite">CPEUM art. 54 fr. I y II; LGIPE art. 15.1</span></li>
      <li><strong>Los votos de los partidos que pasan se dividen entre 200.</strong> El resultado es el <em>cociente natural</em>: cuántos votos «cuesta» una curul. Cada partido recibe tantas curules como veces quepa el cociente en sus votos. <span class="cite">LGIPE art. 15.2, 16.2 y 17.1 a)</span></li>
      <li><strong>Las que sobran van al <em>resto mayor</em>:</strong> a los partidos a los que más votos les quedaron sin usar, una por partido, en orden. <span class="cite">LGIPE art. 16.3 y 17.1 b)</span></li>
      <li><strong>Dos límites.</strong> Nadie puede tener más de 300 curules en total, ni un porcentaje de la Cámara mayor en 8 puntos a su porcentaje de votos. Este segundo límite no aplica a quien lo rebasa solo con distritos ganados. <span class="cite">CPEUM art. 54 fr. IV y V</span></li>
      <li><strong>Lo que se le descuenta a un partido topado se reparte entre los demás</strong> con un nuevo cociente, calculado sin los votos del partido topado. <span class="cite">CPEUM art. 54 fr. VI; LGIPE art. 17.2 y 18.1</span></li>
      <li><strong>Al final, las curules de cada partido se reparten entre las cinco circunscripciones</strong> (40 en cada una) y se asignan en el orden de sus listas. La figura no muestra este último paso: no cambia cuántas recibe cada partido. <span class="cite">LGIPE art. 18.2, 19 y 20</span></li>
    </ol>
    <p class="note">En la realidad, los triunfos de distrito de una coalición se cuentan para el partido que registró a cada candidatura según su convenio. Eso puede hacer que el reparto se vea distinto de lo que sugieren los votos.</p>
  </section>
</main>

<footer class="colophon">
  <div>
    <h2>Fuente</h2>
    <p>${src.CPEUM.name}, arts. 52 a 54 (última reforma ${src.CPEUM.last_reform}). ${src.LGIPE.name}, arts. 14 a 20 (última reforma ${src.LGIPE.last_reform}). Consultadas el 7 de diciembre de 2026 en diputados.gob.mx. Elecciones reales: acuerdos de asignación del Consejo General del INE publicados en el Diario Oficial (${history.elections.map((e) => `${e.agreement}`).join(", ")}).</p>
  </div>
  <div>
    <h2>Método</h2>
    <p>En los ejemplos, la figura calcula el reparto nacional con la fórmula de la ley (umbral, cociente natural, resto mayor y límites); los partidos y sus votos son ficticios. En las elecciones reales muestra las cifras del INE sin recalcularlas; una prueba automática comprueba que la misma fórmula reproduce las plurinominales que asignó el INE en cada año.</p>
  </div>
  <div>
    <h2>Autor</h2>
    <p>Por Álvaro López Sánchez · <a href="https://x.com/elcerebrohabla">elcerebrohabla</a>. <a href="../../sobre.html">Sobre este sitio</a> · <a href="../../correcciones.html">Correcciones</a>.</p>
  </div>
</footer>
<script type="module" src="figure.mjs"></script>
</body>
</html>
`;

writeFileSync(join(OUT, "index.html"), page, "utf8");
console.log("wrote site/explica/plurinominales/index.html");
