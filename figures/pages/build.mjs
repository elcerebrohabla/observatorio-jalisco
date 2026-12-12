// Genera la portada, «Sobre» y «Correcciones» con el armazón común (figures/lib/plaza.mjs).
//
//   node figures/pages/build.mjs

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { figurita, GROUPS, hemicycle, inGroup, page } from "../lib/plaza.mjs";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "site");
const write = (name, html) => { writeFileSync(join(SITE, name), html, "utf8"); console.log(`wrote site/${name}`); };

// ------------------------------------------------------------------ portada
const card = (p) => {
  if (p.ready) {
    const go = p.id === "glosario" || p.id === "kit" ? "Abrir" : "Abrir la explicación";
    return `<li class="piece"><a href="${p.href}">${figurita("role-pr")}<div><h3>${p.title}</h3><p>${p.blurb}</p><span class="go">${go}</span></div></a></li>`;
  }
  return `<li class="piece is-soon">${figurita("role-soon")}<div><h3>${p.title}</h3><p>${p.blurb}</p><span class="when">Próximamente</span></div></li>`;
};
const pieces = GROUPS.map((g) => `<section class="grupo" aria-labelledby="g-${g.id}">
    <div class="grupo-head"><h2 id="g-${g.id}">${g.title}</h2><p>${g.lede}</p></div>
    <ul class="pieces">
      ${inGroup(g.id).map(card).join("\n      ")}
    </ul>
  </section>`).join("\n  ");

write("index.html", page({
  base: "",
  path: "",
  title: "Observatorio electoral 2027",
  description: "Para entender la elección del 6 de junio de 2027: qué se elige, cómo cuenta tu voto y qué dice la ley, con ejemplos que puedes mover y fuentes oficiales a la vista. Por Álvaro López Sánchez (elcerebrohabla).",
  og: { title: "Observatorio electoral 2027", description: "La elección del 6 de junio de 2027, explicada con ejemplos que puedes mover." },
  scripts: ["assets/js/plaza.mjs"],
  body: `<main class="page home">
  <section class="hero">
    <div class="hero-text">
      <h1>La elección de 2027, en ejemplos que puedes mover</h1>
      <p class="lede">El 6 de junio de 2027 se vota. Aquí entiendes qué eliges, cómo cuenta tu voto y qué dice la ley moviendo tú mismo los ejemplos, con fuentes oficiales a la vista. Mismo trato para todos los partidos.</p>
    </div>
    <figure class="hero-plaza" data-plaza>
      ${hemicycle()}
      <figcaption>
        <p class="plaza-paso" data-plaza-paso hidden></p>
        <p class="plaza-estado" data-plaza-estado aria-live="polite">La Cámara de Diputados tiene 500 lugares: 300 de distrito (afuera) y 200 plurinominales (adentro). Cada figurita son 10 diputaciones.</p>
        <div class="plaza-acciones" data-plaza-acciones hidden>
          <button type="button" class="plaza-sigue" data-plaza-sigue>Votar</button>
          <button type="button" class="plaza-todos" data-plaza-todos>Que voten todos</button>
        </div>
        <p class="plaza-roles" data-plaza-roles><button type="button" class="k k-district" data-rol="district" aria-pressed="false">De distrito</button> <button type="button" class="k k-pr" data-rol="pr" aria-pressed="false">Plurinominales</button> <span class="plaza-pista">Toca una figurita.</span></p>
        <p class="plaza-nota" data-plaza-nota aria-live="polite"></p>
        <p class="plaza-simple">Es una simplificación: cada figurita de la fila es mucha gente, y un voto no se convierte en un lugar.</p>
        <p class="plaza-pie"><a href="explica/conteo/">Cómo se cuenta tu voto</a> <a href="explica/plurinominales/">Cómo se reparten las plurinominales</a> <span class="cite-mini">LGIPE, arts. 279, 290 y 309 · Constitución, arts. 52 a 54</span></p>
      </figcaption>
    </figure>
  </section>
  ${pieces}
</main>`,
}));

// ------------------------------------------------------------------ sobre
write("sobre.html", page({
  base: "",
  path: "sobre.html",
  title: "Quién hace esto · Observatorio electoral",
  description: "Quién hace el Observatorio electoral y qué reglas sigue.",
  draft: "este texto lo redacta o aprueba Álvaro antes de publicar.",
  body: `<main class="page prose">
  <h1>Quién hace esto</h1>
  <p class="lede">El Observatorio electoral es un proyecto de Álvaro López Sánchez, que publica como elcerebrohabla (<a href="https://x.com/elcerebrohabla">@elcerebrohabla</a>). Es analista e ingeniero de datos y tiene una maestría en Ciencia Política por el CIDE.</p>
  <p>Su propósito es ayudar a la gente a llegar informada a la elección del 6 de junio de 2027: qué se elige, qué hace cada cargo, cómo cuenta su voto y qué reglas aplican. Explica lo que vale para todo el país; para el detalle de cada estado remite a su instituto electoral.</p>

  <h2>Reglas que sigue el Observatorio</h2>
  <ul>
    <li>Mismo trato y mismos criterios para todos los partidos. Nunca recomienda un voto.</li>
    <li>No publica encuestas de intención de voto ni pronósticos.</li>
    <li>Las reglas se explican con el texto vigente de la ley, citando su artículo.</li>
    <li>Los ejemplos para probar las reglas usan partidos ficticios. Los partidos reales aparecen solo en dos lugares: con las cifras oficiales del INE sobre la Cámara de Diputados, y en «¿Dónde te ubicas en política?», ubicados con una encuesta a especialistas y con sus propios documentos, citados y con el mismo criterio para todos.</li>
    <li>Los colores del sitio marcan funciones (votos, distritos, plurinominales), nunca partidos.</li>
    <li>Cada cifra lleva su fuente y su fecha de consulta. Lo que la fuente no dice, se dice; no se rellena.</li>
    <li>El código es abierto y las correcciones son públicas.</li>
  </ul>
</main>`,
}));

// ------------------------------------------------------------------ correcciones
write("correcciones.html", page({
  base: "",
  path: "correcciones.html",
  title: "Correcciones · Observatorio electoral",
  description: "Registro público de correcciones del Observatorio electoral.",
  body: `<main class="page prose">
  <h1>Correcciones</h1>
  <p class="lede">Todo error corregido en los datos o en los textos queda registrado aquí, con su fecha y lo que cambió.</p>
  <p>Todavía no hay correcciones.</p>
  <p>¿Encontraste un error? Escribe a <a href="https://x.com/elcerebrohabla">@elcerebrohabla</a>.</p>
</main>`,
}));
