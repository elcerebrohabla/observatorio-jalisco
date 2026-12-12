// Genera la portada, «Sobre» y «Correcciones» con el armazón común (figures/lib/plaza.mjs).
//
//   node figures/pages/build.mjs

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { figurita, hemicycle, page, PIECES } from "../lib/plaza.mjs";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "site");
const write = (name, html) => { writeFileSync(join(SITE, name), html, "utf8"); console.log(`wrote site/${name}`); };

// ------------------------------------------------------------------ portada
const pieces = PIECES.map((p) => {
  if (p.ready) {
    return `<li class="piece"><a href="${p.href}">${figurita("role-pr")}<div><h2>${p.title}</h2><p>${p.blurb}</p><span class="go">Abrir la explicación</span></div></a></li>`;
  }
  return `<li class="piece is-soon">${figurita("role-soon")}<div><h2>${p.title}</h2><p>${p.blurb}</p><span class="when">Próximamente</span></div></li>`;
}).join("\n    ");

write("index.html", page({
  base: "",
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
    <figure class="hero-plaza">
      ${hemicycle()}
      <figcaption>La Cámara de Diputados: cada figurita son 10 diputaciones. <span class="k k-district">30 de distrito</span> (afuera) y <span class="k k-pr">20 plurinominales</span> (adentro). <button type="button" class="replay" data-replay>Acomodar otra vez</button></figcaption>
    </figure>
  </section>
  <ul class="pieces">
    ${pieces}
  </ul>
  <section class="extras" aria-label="Para maestros y periodistas">
    <a href="explica/glosario/"><b>Glosario electoral</b><span>Las palabras de la elección en lenguaje sencillo, con el artículo de la ley.</span></a>
    <a href="explica/kit/"><b>Kit para maestros y periodistas</b><span>Una ficha imprimible por pieza, con qué dice la ley y qué probar en la página.</span></a>
  </section>
</main>`,
}));

// ------------------------------------------------------------------ sobre
write("sobre.html", page({
  base: "",
  title: "Quién hace esto · Observatorio electoral",
  description: "Quién hace el Observatorio electoral y qué reglas sigue.",
  draft: "este texto lo redacta o aprueba Álvaro antes de publicar.",
  body: `<main class="page prose">
  <h1>Quién hace esto</h1>
  <p class="lede">El Observatorio electoral es un proyecto de Álvaro López Sánchez, que publica como elcerebrohabla (<a href="https://x.com/elcerebrohabla">@elcerebrohabla</a>). Es analista e ingeniero de datos y tiene una maestría en Ciencia Política por el CIDE.</p>
  <p>Su propósito es ayudar a la gente a llegar informada a la elección del 6 de junio de 2027: qué se elige, qué hace cada cargo, cómo cuenta su voto y qué reglas aplican. Explica lo nacional y, con más detalle, Jalisco.</p>

  <h2>Reglas que sigue el Observatorio</h2>
  <ul>
    <li>Mismo trato y mismos criterios para todos los partidos. Nunca recomienda un voto.</li>
    <li>No publica encuestas ni pronósticos.</li>
    <li>Las reglas se explican con el texto vigente de la ley, citando su artículo.</li>
    <li>Los ejemplos para probar las reglas usan partidos ficticios. Cuando aparecen partidos reales, es con cifras oficiales y su fuente.</li>
    <li>Los colores del sitio marcan funciones (votos, distritos, plurinominales), nunca partidos.</li>
    <li>Cada cifra lleva su fuente y su fecha de consulta. Lo que la fuente no dice, se dice; no se rellena.</li>
    <li>El código es abierto y las correcciones son públicas.</li>
  </ul>
</main>`,
}));

// ------------------------------------------------------------------ correcciones
write("correcciones.html", page({
  base: "",
  title: "Correcciones · Observatorio electoral",
  description: "Registro público de correcciones del Observatorio electoral.",
  body: `<main class="page prose">
  <h1>Correcciones</h1>
  <p class="lede">Todo error corregido en los datos o en los textos queda registrado aquí, con su fecha y lo que cambió.</p>
  <p>Todavía no hay correcciones.</p>
  <p>¿Encontraste un error? Escribe a <a href="https://x.com/elcerebrohabla">@elcerebrohabla</a>.</p>
</main>`,
}));
