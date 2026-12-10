// Genera site/explica/ideologia/index.html: «¿Dónde te ubicas en política?». Un cuestionario
// de 20 afirmaciones ubica a la persona en dos ejes (económico y social) y la pone junto a
// los partidos con registro nacional, según tres fuentes que se muestran por separado:
// Chapel Hill 2020, sus documentos básicos y sus plataformas 2024 (D-062). Los datos salen
// de config/ideologia/. Las respuestas no salen del navegador.
//
//   node figures/ideologia/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { figurita, page } from "../lib/plaza.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "ideologia");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "ideologia"), { recursive: true });
for (const f of ["preguntas.json", "partidos.json", "ches.json"]) copyFileSync(join(ROOT, "config", "ideologia", f), join(ROOT, "site", "data", "ideologia", f));
const P = JSON.parse(readFileSync(join(ROOT, "config", "ideologia", "preguntas.json"), "utf8"));
const D = JSON.parse(readFileSync(join(ROOT, "config", "ideologia", "partidos.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const answers = P.scale.answers.map((a) => `<button type="button" class="resp" data-value="${a.value}">${esc(a.label)}</button>`).join("");
const docs = Object.entries(D.documents).map(([f, d]) => `<li><a href="${esc(d.url)}"><code>${esc(f)}</code></a>: ${esc(d.origin)}.</li>`).join("");

const html = page({
  base: "../../",
  active: "ideologia",
  title: "¿Dónde te ubicas en política? · Observatorio electoral",
  description: "Contesta 20 afirmaciones y mira dónde quedas en dos ejes, el económico y el social, junto a los partidos con registro nacional según tres fuentes: una encuesta a especialistas, sus documentos básicos y sus plataformas 2024. No es una recomendación de voto.",
  og: { title: "¿Dónde te ubicas en política?", description: "20 afirmaciones, dos ejes y los partidos según tres fuentes distintas. No es una recomendación de voto." },
  css: ["ideologia.css"],
  scripts: ["ideologia.mjs"],
  body: `<main class="page ideologia">
  <h1>¿Dónde te ubicas en política?</h1>
  <p class="lede">Contesta 20 afirmaciones y mira dónde quedas en dos ejes: qué papel le das al Estado en la economía y qué tanto priorizas las libertades personales o el orden y la tradición. Luego compara con los partidos según tres fuentes distintas.</p>

  <aside class="aviso" aria-label="Antes de empezar">
    <h2>Antes de empezar</h2>
    <ul>
      <li><b>Esto no es una recomendación de voto.</b> El mapa muestra los puntos y las conclusiones las sacas tú; en ningún lugar se dice qué partido se parece más a ti.</li>
      <li><b>Dos ejes no alcanzan para describir a nadie.</b> Sirven para ordenar ideas, y cada persona tiene posturas que no caben en ellos.</li>
      <li><b>Tus respuestas se quedan en tu teléfono:</b> la página no las guarda ni las envía a ningún lado.</li>
    </ul>
  </aside>

  <section class="quiz-wrap" aria-label="Cuestionario" data-quiz>
    <div class="quiz-top">
      <p class="quiz-n" data-n aria-live="polite"></p>
      <div class="barra" aria-hidden="true"><span data-barra></span></div>
    </div>
    <div class="tarjeta" data-tarjeta>
      ${figurita("role-vote quiz-fig")}
      <p class="eje-tag" data-eje></p>
      <p class="afirmacion" data-afirmacion></p>
    </div>
    <div class="resps" role="group" aria-label="Tu respuesta">${answers}</div>
    <div class="quiz-nav">
      <button type="button" class="nav-btn" data-atras>Anterior</button>
      <button type="button" class="nav-btn" data-saltar>Prefiero no contestar</button>
    </div>
    <p class="saltar-todo"><button type="button" class="link-btn" data-solo-partidos>Ver solo a los partidos, sin contestar</button></p>
  </section>

  <section class="resultado" data-resultado hidden aria-labelledby="res-h">
    <h2 id="res-h" data-res-title>Tu ubicación</h2>
    <p class="res-pos" data-res-pos aria-live="polite"></p>
    <div class="fuentes" role="tablist" aria-label="Fuente para ubicar a los partidos">
      <button type="button" role="tab" data-src="basicos" aria-selected="true">Sus documentos básicos</button>
      <button type="button" role="tab" data-src="plataforma2024" aria-selected="false">Sus plataformas 2024</button>
      <button type="button" role="tab" data-src="ches" aria-selected="false">Especialistas, 2020</button>
    </div>
    <p class="fuente-nota" data-fuente-nota></p>
    <div class="mapa" data-mapa></div>
    <p class="mapa-faltan" data-faltan></p>
    <div class="res-acciones">
      <button type="button" class="nav-btn" data-otra-vez>Volver a contestar</button>
    </div>

    <section class="porque" aria-labelledby="porque-h">
      <h2 id="porque-h">¿Por qué está ahí cada partido?</h2>
      <p>Para sus documentos y plataformas, cada punto sale de calificar las mismas 20 afirmaciones con la misma rúbrica, con una cita textual y su página. Elige un partido para ver cada calificación.</p>
      <div class="partidos-sel" role="group" aria-label="Partido" data-partidos></div>
      <div class="detalle" data-detalle aria-live="polite"></div>
    </section>
  </section>

  <aside class="colophon" aria-label="Fuentes y método">
    <div>
      <h2>Las tres fuentes</h2>
      <ul>
        <li><b>Especialistas, 2020:</b> ${esc(D.sources["CHES-LA-2020"].name)}. ${esc(D.sources["CHES-LA-2020"].what)} Usa sus propios ejes, tal como los publica: izquierda–derecha económica y posmaterialista–tradicional en lo social. Por eso en esa pestaña no aparece tu posición: está en otra escala. No incluye a SOMOS ni a PAZ, que no existían.</li>
        <li><b>Documentos básicos:</b> ${esc(D.sources.basicos.what)}</li>
        <li><b>Plataformas 2024:</b> ${esc(D.sources.plataforma2024.what)} SOMOS y PAZ no tienen, porque no compitieron en 2024.</li>
      </ul>
      <p>Las posiciones de una fuente no se comparan en número con las de otra: miden cosas distintas con instrumentos distintos. En los documentos, los seis partidos que también midió Chapel Hill quedan más a la izquierda y más hacia lo libertario que en esa encuesta. Parte de la diferencia viene de las propias preguntas: algunas tienen un polo que casi ningún documento rechaza por escrito, como la paridad o el cuidado del medio ambiente.</p>
    </div>
    <div>
      <h2>Cómo se calificaron los documentos</h2>
      <ul>${P.rubric.rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
      <p>Un eje con menos de ${P.rubric.min_items} afirmaciones calificadas no se ubica. Las calificaciones las hizo inteligencia artificial (Claude, de Anthropic) con instrucciones idénticas: primero un agente por partido y después, para igualar el criterio, un agente por grupo de afirmaciones que leyó juntas las citas de los ocho partidos. Cada cita se comprobó por programa contra el texto del documento, y las del programa de acción del PRI, que está escaneado, contra la imagen. Las páginas citadas son las del archivo PDF, que pueden diferir de las impresas. Un 5 lleva dos citas, una de cada lado. En el eje social, ocho afirmaciones empujan hacia lo libertario al estar de acuerdo y tres hacia lo tradicional; quien tiende a contestar «de acuerdo» a todo queda un poco más hacia lo libertario.</p>
      <h2>Documentos</h2>
      <ul class="docs">${docs}</ul>
      <p>Consultados el 9 de diciembre de 2026. Cada archivo lleva su huella SHA-256 en <code>config/ideologia/partidos.json</code>. El repositorio de documentos del INE bloquea las descargas automatizadas; por eso los del PAN, el PT y el PVEM vienen de las copias que publican los institutos electorales de Tamaulipas y Guanajuato.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/ideologia/index.html");
