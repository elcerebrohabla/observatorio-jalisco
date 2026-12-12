// Genera site/explica/ideologia/index.html: «¿Dónde te ubicas en política?». Un cuestionario
// de 25 o 50 afirmaciones ubica a la persona en tres ejes (económico, social e institucional) y la pone junto a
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
  description: "Contesta 25 o 50 afirmaciones y mira dónde quedas en tres ejes (económico, social e institucional), junto a los partidos con registro nacional según tres fuentes: una encuesta a especialistas, sus documentos básicos y sus plataformas 2024. No es una recomendación de voto.",
  og: { title: "¿Dónde te ubicas en política?", description: "25 o 50 afirmaciones, tres ejes y los partidos según tres fuentes distintas. No es una recomendación de voto." },
  css: ["ideologia.css"],
  scripts: ["ideologia.mjs"],
  body: `<main class="page ideologia">
  <h1>¿Dónde te ubicas en política?</h1>
  <p class="lede">Contesta afirmaciones y mira dónde quedas en tres ejes: qué papel le das al Estado en la economía, qué tanto priorizas las libertades personales o el orden y la tradición, y si prefieres el poder repartido con contrapesos o concentrado. Luego compara con los partidos según tres fuentes distintas.</p>

  <aside class="aviso" aria-label="Antes de empezar">
    <h2>Antes de empezar</h2>
    <ul>
      <li><b>Esto no es una recomendación de voto.</b> El mapa muestra los puntos y las conclusiones las sacas tú; en ningún lugar se dice qué partido se parece más a ti.</li>
      <li><b>Tres ejes no alcanzan para describir a nadie.</b> Sirven para ordenar ideas, y cada persona tiene posturas que no caben en ellos.</li>
      <li><b>Tus respuestas se quedan en tu teléfono:</b> la página no las guarda ni las envía a ningún lado. Si compartes, solo sale tu posición redondeada.</li>
    </ul>
  </aside>

  <section class="inicio" aria-labelledby="inicio-h" data-inicio>
    <h2 id="inicio-h">Elige una versión</h2>
    <div class="versiones">
      <button type="button" class="version" data-version="short"><b>Rápida</b><span>25 afirmaciones · unos 4 minutos</span><small>Una aproximación</small></button>
      <button type="button" class="version" data-version="full"><b>Completa</b><span>50 afirmaciones · unos 8 minutos</span><small>Más precisa en cada eje</small></button>
    </div>
    <p class="saltar-todo"><button type="button" class="link-btn" data-solo-partidos>Ver solo a los partidos, sin contestar</button></p>
  </section>

  <section class="quiz-wrap" aria-label="Cuestionario" data-quiz hidden>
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
  </section>

  <section class="resultado" data-resultado hidden aria-labelledby="res-h">
    <h2 id="res-h" data-res-title>Tu ubicación</h2>
    <p class="res-pos" data-res-pos aria-live="polite"></p>
    <p class="res-nota" data-res-nota></p>
    <div class="fuentes" role="tablist" aria-label="Fuente para ubicar a los partidos">
      <button type="button" role="tab" data-src="basicos" aria-selected="true">Sus documentos básicos</button>
      <button type="button" role="tab" data-src="plataforma2024" aria-selected="false">Sus plataformas 2024</button>
      <button type="button" role="tab" data-src="ches" aria-selected="false">Especialistas, 2020</button>
    </div>
    <p class="fuente-nota" data-fuente-nota></p>
    <div class="mapa" data-mapa></div>
    <h3 class="inst-h">Eje institucional</h3>
    <div class="mapa mapa-inst" data-barra-inst></div>
    <p class="mapa-faltan" data-faltan></p>
    <div class="conteos" data-conteos-box hidden>
      <p class="conteos-h">Cuántas afirmaciones hay detrás de cada punto. Un punto tenue sale de menos de la mitad de las afirmaciones de su eje.</p>
      <ul data-conteos></ul>
    </div>
    <section class="compartir" data-compartir hidden aria-labelledby="comp-h">
      <h3 id="comp-h">Comparte tu resultado</h3>
      <p>Solo se comparte tu posición redondeada en los tres ejes, nunca tus respuestas, y la imagen no muestra partidos.</p>
      <div class="comp-btns">
        <button type="button" class="nav-btn is-main" data-compartir-btn>Compartir</button>
        <button type="button" class="nav-btn" data-descargar>Descargar imagen</button>
      </div>
      <div class="comp-mas" data-compartir-mas hidden>
        <p class="que-sale" data-que-sale></p>
        <div class="comp-links">
          <a class="nav-btn" data-wa href="https://wa.me/" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a class="nav-btn" data-x href="https://x.com/intent/tweet" target="_blank" rel="noopener noreferrer">X</a>
          <a class="nav-btn" data-tg href="https://t.me/share/url" target="_blank" rel="noopener noreferrer">Telegram</a>
          <button type="button" class="nav-btn" data-copiar>Copiar enlace</button>
        </div>
        <p class="comp-ig">Para Instagram, descarga la imagen y súbela desde la aplicación.</p>
      </div>
    </section>
    <div class="res-acciones">
      <button type="button" class="nav-btn is-main" data-propio hidden>Haz tu propio cuestionario</button>
      <button type="button" class="nav-btn" data-otra-vez>Volver a empezar</button>
    </div>

    <section class="porque" aria-labelledby="porque-h">
      <h2 id="porque-h">¿Por qué está ahí cada partido?</h2>
      <p>Para sus documentos y plataformas, cada punto sale de calificar las mismas 50 afirmaciones con la misma rúbrica, con una cita textual y su página. Elige un partido para ver cada calificación.</p>
      <div class="partidos-sel" role="group" aria-label="Partido" data-partidos></div>
      <div class="detalle" data-detalle aria-live="polite"></div>
    </section>
  </section>

  <aside class="colophon" aria-label="Fuentes y método">
    <div>
      <h2>Las tres fuentes</h2>
      <ul>
        <li><b>Especialistas, 2020:</b> ${esc(D.sources["CHES-LA-2020"].name)}. ${esc(D.sources["CHES-LA-2020"].what)} Usa sus propias escalas, tal como las publica: izquierda–derecha económica y posmaterialista–tradicional en lo social. Para el eje institucional, el sitio promedia dos de sus variables: rendición de cuentas horizontal y «el pueblo contra los representantes». Por eso en esa pestaña no aparece tu posición: está en otra escala. No incluye a SOMOS ni a PAZ.</li>
        <li><b>Documentos básicos:</b> ${esc(D.sources.basicos.what)}</li>
        <li><b>Plataformas 2024:</b> ${esc(D.sources.plataforma2024.what)} SOMOS y PAZ no tienen plataforma 2024 entre las fuentes del sitio.</li>
      </ul>
      <p>Las posiciones de una fuente no se comparan en número con las de otra: miden cosas distintas con instrumentos distintos. Parte de la diferencia viene de las propias preguntas: algunas tienen un polo que casi ningún documento rechaza por escrito, como la paridad o el cuidado del medio ambiente.</p>
    </div>
    <div>
      <h2>Cómo se calificaron los documentos</h2>
      <ul>${P.rubric.rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
      <p>Un eje con menos de ${P.rubric.min_items} afirmaciones calificadas no se ubica. Las calificaciones las hizo inteligencia artificial (Claude, de Anthropic) con instrucciones idénticas: primero un agente por partido y después, para igualar el criterio, un agente por grupo de afirmaciones que leyó juntas las citas de los ocho partidos. Cada cita se comprobó por programa contra el texto del documento, y las del programa de acción del PRI, que está escaneado, contra la imagen. Las citas de la plataforma 2024 de Morena llevan los acentos de la imagen del documento, porque la capa de texto de ese PDF no los conserva. Las páginas citadas son las del archivo PDF, que pueden diferir de las impresas. Un 5 lleva dos citas, una de cada lado. En cada eje, casi la mitad de las afirmaciones empuja hacia un extremo al estar de acuerdo y el resto hacia el otro (8 y 9 en los ejes económico y social, 8 y 8 en el institucional), para que contestar «de acuerdo» a todo casi no mueva a nadie. La versión rápida es una parte de la completa, con una proporción parecida por eje; en ella, los partidos se siguen ubicando con las 50 afirmaciones. Las afirmaciones que saltes no cuentan; un eje con menos de 3 respuestas no se ubica.</p>
      <h2>Documentos</h2>
      <ul class="docs">${docs}</ul>
      <p>Consultados el 9 de diciembre de 2026. Cada archivo lleva su huella SHA-256 en <code>config/ideologia/partidos.json</code>. El repositorio de documentos del INE bloquea las descargas automatizadas; por eso los del PAN, el PT y el PVEM vienen de las copias que publican los institutos electorales de Tamaulipas y Guanajuato.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/ideologia/index.html");
