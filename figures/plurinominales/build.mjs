// Genera site/explica/plurinominales/index.html: la página del explicador con la figura
// «Votos contra curules». Las cifras las pone figure.mjs en el navegador, con la fórmula
// de rp.mjs; la tabla de abajo repite las mismas cifras.
//
//   node figures/plurinominales/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { SCENARIOS } from "../../site/explica/plurinominales/scenarios.mjs";
import { page } from "../lib/plaza.mjs";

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
      <figcaption class="vs-head"><span id="fig-title" class="vs-title">Votos contra lugares</span></figcaption>
      <div class="mode" role="group" aria-label="Qué lugares contar">
        <button type="button" data-mode="districts" aria-pressed="true">Solo distritos <small>300 lugares</small></button>
        <button type="button" data-mode="full" aria-pressed="false">Con plurinominales <small>500 lugares</small></button>
      </div>
      <div class="vs-chart" role="img" aria-label="Dos barras apiladas por partido: arriba el porcentaje de votos, abajo el porcentaje de lugares en la Cámara. La tabla de abajo tiene las mismas cifras.">
        <p class="bar-title">Votos <span>% de la votación válida</span></p>
        <div class="bar" data-bar="votes"></div>
        <svg class="bands" data-bands viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div class="bar" data-bar="chamber"><span class="majority" aria-hidden="true"></span></div>
        <p class="bar-title bar-title-below"><span data-chamber-title>Cámara si solo contaran los 300 distritos</span> <span data-majority-label class="majority-label"></span></p>
        <div class="crowd" data-crowd aria-hidden="true"></div>
        <p class="crowd-note">En figuritas: cada una son 5 diputaciones.</p>
      </div>
      <ul class="vs-legend">
        <li><span class="key key-vote"></span>Votos</li>
        <li><span class="key key-district"></span>Lugares de distrito</li>
        <li><span class="key key-pr"></span>Lugares plurinominales</li>
        <li><span class="key key-majority"></span>Mitad más una</li>
      </ul>
      <p class="vs-summary" data-summary aria-live="polite"></p>
      <p class="vs-note" data-note></p>
    </figure>`;

const src = rules.sources;

const html = page({
  base: "../../",
  active: "plurinominales",
  title: "¿Cómo se reparten las diputaciones plurinominales? · Observatorio electoral",
  description: "Mueve los votos y mira cómo se reparten las 200 diputaciones plurinominales de la Cámara, con la ley vigente.",
  og: { title: "¿Cómo se reparten las diputaciones plurinominales?", description: "Mueve los votos y mira cómo cambian los 500 lugares de la Cámara, con la ley vigente." },
  css: ["explica.css"],
  scripts: ["figure.mjs"],
  body: `<main class="page explainer">
  <h1>¿Cómo se reparten las diputaciones plurinominales?</h1>
  <p class="lede">La Cámara de Diputados tiene 500 lugares (curules): 300 se ganan en distritos y 200 se reparten según los votos de cada partido. Compara cómo quedaría la Cámara solo con distritos y cómo queda con las plurinominales.</p>

  <section class="figure-wrap" aria-label="Figura interactiva">
    <div class="controls">
      <div class="source-group">
        <p class="group-label" id="g-examples">Ejemplos con partidos ficticios</p>
        <div class="scenarios" role="group" aria-labelledby="g-examples">
          ${SCENARIOS.map((s, i) => `<button type="button" data-scenario="${s.id}" aria-pressed="${i === 0}">${s.label}</button>`).join("")}
        </div>
      </div>
      <div class="source-group">
        <p class="group-label" id="g-real">Elecciones reales, con cifras oficiales del INE</p>
        <div class="scenarios" role="group" aria-labelledby="g-real">
          ${history.elections.map((e) => `<button type="button" data-scenario="${e.year}" aria-pressed="false">${e.year}</button>`).join("")}
        </div>
      </div>
      <label class="slider" for="votes-a"><span>Votos del partido A</span>
        <input id="votes-a" type="range" min="1" max="48" step="0.5" value="30">
        <output id="votes-a-out" for="votes-a">30.0%</output>
      </label>
    </div>
    ${figure}
  </section>

  <section class="seats" aria-labelledby="seats-title">
    <h2 id="seats-title" data-scenario-title>${SCENARIOS[0].title}</h2>
    <div class="table-scroll">
      <table data-seats>
        <thead><tr><th scope="col">Partido</th><th scope="col" class="num">Votos</th><th scope="col" class="num">Distritos</th><th scope="col" class="num"><span class="name-long">Plurinominales</span><abbr class="name-short" title="Plurinominales">Pluris</abbr></th><th scope="col" class="num">Total</th><th scope="col" class="num"><span class="name-long">% de la Cámara</span><abbr class="name-short" title="Porcentaje de la Cámara">% Cám.</abbr></th><th scope="col">Límite</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
    <div class="source" data-source hidden></div>
  </section>

  <section class="steps" aria-labelledby="steps-title">
    <h2 id="steps-title">Cómo funciona, paso a paso</h2>
    <ol>
      <li><strong>300 lugares se ganan en distritos.</strong> En cada uno de los 300 distritos gana quien tiene más votos. <span class="cite">CPEUM art. 52 y 53</span></li>
      <li><strong>Para entrar al reparto de las otras 200 hay que tener al menos el 3% de la votación válida</strong> (los votos totales menos los nulos y los de candidaturas no registradas), y haber postulado candidaturas en al menos 200 distritos. <span class="cite">CPEUM art. 54 fr. I y II; LGIPE art. 15.1</span></li>
      <li><strong>Los votos de los partidos que pasan se dividen entre 200.</strong> Así se sabe cuántos votos «cuesta» un lugar (la ley lo llama <em>cociente natural</em>). Cada partido recibe tantos lugares como veces quepa esa cifra en sus votos. <span class="cite">LGIPE art. 15.2, 16.2 y 17.1 a)</span></li>
      <li><strong>Los lugares que sobran van a los partidos a los que más votos les quedaron sin usar</strong>, uno por partido y en orden (la ley lo llama <em>resto mayor</em>). <span class="cite">LGIPE art. 16.3 y 17.1 b)</span></li>
      <li><strong>Dos límites.</strong> Nadie puede tener más de 300 lugares en total, ni un porcentaje de la Cámara mayor en 8 puntos a su porcentaje de votos. Este segundo límite no aplica a quien lo rebasa solo con distritos ganados. Por ejemplo, con el 40\u00a0% de la votación nacional emitida, un partido no puede pasar del 48\u00a0% de la Cámara (240 lugares). <span class="cite">CPEUM art. 54 fr. IV y V</span></li>
      <li><strong>Lo que se le descuenta a un partido topado se reparte entre los demás</strong> con un nuevo cociente, calculado sin los votos del partido topado. <span class="cite">CPEUM art. 54 fr. VI; LGIPE art. 17.2 y 18.1</span></li>
      <li><strong>Al final, los lugares de cada partido se reparten entre las cinco circunscripciones</strong> (40 en cada una) y se asignan en el orden de sus listas. La figura no muestra este último paso: no cambia cuántas recibe cada partido. <span class="cite">LGIPE art. 18.2, 19 y 20</span></li>
    </ol>
    <p class="note">Cuando varios partidos van en coalición, cada distrito ganado se le cuenta a un solo partido: el que diga su convenio. En 2021 y 2024, para revisar los topes, el INE los contó según el partido al que pertenecía cada candidatura. Por eso el reparto real puede verse distinto de lo que sugieren los votos.</p>
  </section>

  <aside class="colophon" aria-label="Fuente y método">
    <div>
      <h2>Fuente</h2>
      <p>${src.CPEUM.name}, arts. 52 a 54 (última reforma ${src.CPEUM.last_reform}). ${src.LGIPE.name}, arts. 14 a 20 (última reforma ${src.LGIPE.last_reform}). Consultadas el 7 de diciembre de 2026 en diputados.gob.mx. Elecciones reales: acuerdos de asignación del Consejo General del INE publicados en el Diario Oficial (${history.elections.map((e) => `${e.agreement}`).join(", ")}).</p>
    </div>
    <div>
      <h2>Método</h2>
      <p>En los ejemplos, la figura calcula el reparto nacional con la fórmula de la ley (umbral, cociente natural, resto mayor y límites); los partidos y sus votos son ficticios. En las elecciones reales muestra las cifras del INE sin recalcularlas; una prueba automática comprueba que la misma fórmula reproduce las plurinominales que asignó el INE en cada año.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/plurinominales/index.html");
