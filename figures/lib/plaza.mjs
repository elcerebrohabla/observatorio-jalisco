// «Explicación con figuritas»: las reglas se entienden moviendo gente. La gente son
// figuritas propias del Observatorio (un frijolito con ojos), dibujadas una vez como
// <symbol> y repetidas con <use>. Este módulo arma el armazón común de cada página.
// Todo es HTML y SVG escritos en el build; el color lo pone la hoja de estilos.

import { readFileSync } from "node:fs";

import { REDES } from "../../site/assets/js/share-urls.mjs";
import { glosar } from "./glosar.mjs";

const GLOSARIO = JSON.parse(readFileSync(new URL("../../config/glosario/glosario.json", import.meta.url), "utf8"));
export const APRENDE = JSON.parse(readFileSync(new URL("../../config/aprende/aprende.json", import.meta.url), "utf8"));
export const SITE = JSON.parse(readFileSync(new URL("../../config/site.json", import.meta.url), "utf8"));

/**
 * Etiquetas para compartir (D-078). Sin dirección pública solo van las que no la necesitan;
 * con ella, canonical, og:url y la imagen de vista previa (assets/og/<imagen>.png).
 */
export function shareMeta(site, { path, og, image }) {
  if (!og) return "";
  const url = site.url ? new URL(path, site.url).href : null;
  const img = url && image ? new URL(`assets/og/${image}.png`, site.url).href : null;
  const tags = [
    url && `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(site.name)}">`,
    `<meta property="og:locale" content="${esc(site.locale)}">`,
    `<meta property="og:title" content="${esc(og.title)}">`,
    `<meta property="og:description" content="${esc(og.description)}">`,
    url && `<meta property="og:url" content="${esc(url)}">`,
    img && `<meta property="og:image" content="${esc(img)}">`,
    img && `<meta property="og:image:width" content="1200">`,
    img && `<meta property="og:image:height" content="630">`,
    img && `<meta property="og:image:alt" content="${esc(og.title)}">`,
    `<meta name="twitter:card" content="${img ? "summary_large_image" : "summary"}">`,
  ];
  return tags.filter(Boolean).join("\n") + "\n";
}

/** Ruta de una página dentro del sitio: la de su pieza, o la que se pasa. */
function pathOf(active, path) {
  if (path !== undefined) return path;
  const p = [...PIECES, ...EXTRAS].find((x) => x.id === active);
  if (!p) throw new Error(`page(): falta «path» para ${active}`);
  return p.href;
}
export const SRC_SHORT = { CPEUM: "Constitución", LGIPE: "LGIPE", LGMDE: "Ley de Delitos Electorales", TEPJF: "Calendario del Tribunal Electoral", "INE-2027": "INE", "DOF-2025": "Reforma DOF 01-04-2025", "DOF-2026-06": "Reforma DOF 02-06-2026", "DOF-2024-12": "Reforma DOF 20-12-2024" };
const citeOf = (list) => `<span class="cite">${list.map(([s, a]) => `${SRC_SHORT[s] ?? s}, ${a}`).map((x) => x.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])).join(" · ")}</span>`;

export const PIECES = [
  { id: "plurinominales", title: "¿Cómo se reparten las diputaciones plurinominales?", short: "Plurinominales", href: "explica/plurinominales/", ready: true,
    blurb: "Mueve los votos y mira cómo 200 lugares acercan la Cámara a como votó la gente." },
  { id: "donde-vivo", title: "¿Qué voto donde vivo?", short: "Qué voto donde vivo", href: "explica/donde-vivo/", ready: true,
    blurb: "Elige tu estado y mira qué eliges el 6 de junio de 2027." },
  { id: "cargos", title: "¿Qué hace cada cargo?", short: "Qué hace cada cargo", href: "explica/cargos/", ready: true,
    blurb: "Qué decide cada cargo, cuántos son, cuánto duran y si se pueden reelegir." },
  { id: "calendario", title: "¿Cuándo pasa cada cosa?", short: "Calendario", href: "explica/calendario/", ready: true,
    blurb: "Las fechas del proceso, de las precampañas a la toma de posesión, y las que te tocan a ti." },
  { id: "como-votar", title: "¿Cómo voto el 6 de junio?", short: "Cómo votar", href: "explica/como-votar/", ready: true,
    blurb: "Los seis pasos en la casilla y una boleta de práctica que te dice si tu voto vale." },
  { id: "conteo", title: "¿Cómo se cuenta y se cuida tu voto?", short: "Cómo se cuenta tu voto", href: "explica/conteo/", ready: true,
    blurb: "Quién cuenta tu voto, qué es el PREP y por qué el resultado oficial llega el miércoles." },
  { id: "no-se-vale", title: "¿Qué no se vale en una elección?", short: "Qué no se vale", href: "explica/no-se-vale/", ready: true,
    blurb: "Doce situaciones: ¿se valen, son falta o son delito? Y dónde se denuncia cada una." },
  { id: "dinero", title: "¿De dónde sale el dinero de los partidos?", short: "Dinero de los partidos", href: "explica/dinero/", ready: true,
    blurb: "La fórmula de la Constitución: por qué una parte se reparte igual y otra según los votos." },
  { id: "participar", title: "¿Cómo participar más allá del voto?", short: "Participar más allá del voto", href: "explica/participar/", ready: true,
    blurb: "Atender una casilla, observar la elección, proponer una ley o pedir una consulta." },
  { id: "poderes", title: "¿Cómo se reparte el poder?", short: "Cómo se reparte el poder", href: "explica/poderes/", ready: true,
    blurb: "Los tres poderes en la federación, los estados y los municipios: qué hace cada uno." },
  { id: "leyes", title: "¿Cómo se hace una ley?", short: "Cómo se hace una ley", href: "explica/leyes/", ready: true,
    blurb: "Sigue un proyecto por las dos cámaras y el Ejecutivo hasta el Diario Oficial." },
  { id: "judicial", title: "¿Cómo funciona el Poder Judicial?", short: "Poder Judicial", href: "explica/judicial/", ready: true,
    blurb: "Qué resuelve cada tribunal, cómo avanza un amparo y por qué en 2027 no hay boletas judiciales." },
  { id: "autonomos", title: "¿Qué son los órganos autónomos?", short: "Órganos autónomos", href: "explica/autonomos/", ready: true,
    blurb: "El INE, el Banco de México, el INEGI, la CNDH y la Fiscalía: qué hace cada uno y quién los nombra." },
  { id: "ideologia", title: "¿Dónde te ubicas en política?", short: "Dónde te ubicas", href: "explica/ideologia/", ready: true,
    blurb: "Contesta 25 o 50 afirmaciones y mira dónde quedas en tres temas. No es una recomendación de voto." },
];

/** Grupos del menú y de la portada (D-071). Dentro de cada grupo, el orden de PIECES. */
export const GROUPS = [
  { id: "eleccion", title: "Tu voto el 6 de junio", lede: "Qué boletas te tocan, cuándo pasa cada cosa, cómo se vota, cómo se cuenta y qué no se vale." },
  { id: "reglas", title: "Cómo funciona la elección", lede: "Qué hace cada cargo, cómo se reparten las plurinominales, de dónde sale el dinero y cómo participar." },
  { id: "mexico", title: "Cómo funciona México", lede: "Los tres poderes, cómo se hace una ley, los tribunales y los órganos autónomos." },
  { id: "herramientas", title: "Herramientas", lede: "Para ubicarte en política y para quien enseña o escribe sobre la elección." },
];
const GROUP_OF = {
  "donde-vivo": "eleccion", calendario: "eleccion", "como-votar": "eleccion", conteo: "eleccion", "no-se-vale": "eleccion",
  plurinominales: "reglas", cargos: "reglas", dinero: "reglas", participar: "reglas",
  poderes: "mexico", leyes: "mexico", judicial: "mexico", autonomos: "mexico",
  ideologia: "herramientas",
};
for (const p of PIECES) p.group = GROUP_OF[p.id];

/** Páginas de consulta que no son piezas, pero van en el menú y en la portada. */
export const EXTRAS = [
  { id: "glosario", title: "Glosario electoral", short: "Glosario", href: "explica/glosario/", ready: true, group: "herramientas",
    blurb: "Las palabras de la elección en lenguaje sencillo, cada una con el artículo de la ley y su propio enlace." },
  { id: "kit", title: "Kit para maestros y periodistas", short: "Kit para maestros y periodistas", href: "explica/kit/", ready: true, group: "herramientas",
    blurb: "Una ficha imprimible por pieza: qué dice la ley, con su artículo, y qué probar en la página." },
];

/** Piezas y páginas de un grupo, en orden. */
export const inGroup = (id) => [...PIECES, ...EXTRAS].filter((p) => p.group === id);

export const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** La figurita, una sola vez por página. El cuerpo toma `currentColor`. */
export const SPRITE = `<svg width="0" height="0" class="sprite" aria-hidden="true" focusable="false"><defs>
  <symbol id="figurita" viewBox="0 0 20 26">
    <path class="fig-body" d="M10 1.5c4.8 0 8 3.6 8 8.3v8.6c0 4.2-3.3 6.6-8 6.6s-8-2.4-8-6.6V9.8c0-4.7 3.2-8.3 8-8.3Z"/>
    <circle class="fig-eye" cx="7" cy="10" r="1.45"/><circle class="fig-eye" cx="13" cy="10" r="1.45"/>
    <path class="fig-smile" d="M7.6 14.2q2.4 2 4.8 0"/>
  </symbol>
</defs></svg>`;

export const figurita = (cls = "", attrs = "") => `<svg class="figurita ${cls}" viewBox="0 0 20 26" aria-hidden="true" focusable="false"${attrs}><use href="#figurita"/></svg>`;

/** «Del voto a la Cámara» (D-073): arriba, el hemiciclo de 50 figuritas (cada una, 10
 *  diputaciones): las 30 de distrito en las dos filas de afuera y las 20 plurinominales
 *  en las dos de adentro, por filas y no por lados, para no sugerir izquierda ni derecha.
 *  Abajo, en el piso, una fila de votantes y una casilla con mampara y urna. Sin
 *  JavaScript se ve la Cámara completa; el script de la portada cuenta la historia. */
export const PLAZA = Object.freeze({ floor: 228, mampara: [196, 222], urna: [234, 256], queue: 6 });
export function hemicycle() {
  const rows = [{ n: 9, r: 58, role: "role-pr" }, { n: 11, r: 80, role: "role-pr" }, { n: 14, r: 106, role: "role-district" }, { n: 16, r: 130, role: "role-district" }];
  const cx = 160, cy = 152, w = 16, h = 21;
  const uses = [], chairs = [];
  rows.forEach(({ n, r, role }) => {
    for (let i = 0; i < n; i++) {
      const a = Math.PI - (Math.PI * i) / (n - 1);
      const x = cx + r * Math.cos(a) - w / 2, y = cy - r * Math.sin(a) - h / 2;
      uses.push(`<use href="#figurita" class="seat ${role}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h}"/>`);
      chairs.push(`<rect class="asiento" x="${(x + 2).toFixed(1)}" y="${(y + h - 4).toFixed(1)}" width="12" height="5" rx="2.5"/>`);
    }
  });
  // Primero llegan las de distrito y luego las plurinominales (ver plaza.mjs del sitio).
  uses.sort((p, q) => (q.includes("role-district") ? 1 : 0) - (p.includes("role-district") ? 1 : 0));
  const { floor: F, mampara: [m0, m1], urna: [u0, u1], queue } = PLAZA;
  const voters = Array.from({ length: queue }, (_, i) => `<use href="#figurita" class="votante role-vote" x="${(150 - i * 22).toFixed(1)}" y="${F - h}" width="${w}" height="${h}"/>`).join("");
  const casilla = `<g class="casilla">
    <rect class="mampara" x="${m0}" y="${F - 30}" width="${m1 - m0}" height="30" rx="3"/>
    <rect class="mampara-pata" x="${m0 + 3}" y="${F - 3}" width="${m1 - m0 - 6}" height="3"/>
    <rect class="urna" x="${u0}" y="${F - 20}" width="${u1 - u0}" height="20" rx="3"/>
    <rect class="urna-nivel" x="${u0 + 3}" y="${F - 3}" width="${u1 - u0 - 6}" height="0"/>
    <rect class="ranura" x="${(u0 + u1) / 2 - 5}" y="${F - 21}" width="10" height="2" rx="1"/>
    <g class="acta"><rect x="${u0 - 4}" y="${F - 52}" width="22" height="28" rx="2"/><path d="M${u0} ${F - 46}h14M${u0} ${F - 41}h14M${u0} ${F - 36}h10M${u0} ${F - 31}h12"/></g>
  </g>`;
  return `<svg class="plaza" viewBox="0 0 320 ${F + 8}" role="img" aria-label="Una fila de figuritas vota en una casilla y, arriba, la Cámara de Diputados: 30 figuritas de distrito en las filas de afuera y 20 plurinominales en las de adentro. Cada figurita de la Cámara representa 10 diputaciones.">
    <g class="asientos">${chairs.join("")}</g>
    ${uses.join("")}
    <line class="piso" x1="4" y1="${F}" x2="316" y2="${F}"/>
    <g class="votantes">${voters}</g>
    ${casilla}
    <g class="boletas"></g>
  </svg>`;
}
const CONTRACT = `<!--
THESIS: Las reglas se entienden moviendo gente: los votantes y los lugares de la Cámara son figuritas que se acomodan cuando tocas algo. Rechaza la hoja de papel y tinta y el aspecto institucional de gobierno.
OWN-WORLD: suelo lavanda pálido y superficies blancas redondeadas; figuritas propias (frijolito con ojos) en los tres colores de función (votos menta, distrito lavanda, plurinominal rosa); Gabarito gorda y amable con Atkinson Hyperlegible; botones en píldora de tinta.
STORY: quien llega desde WhatsApp ve gente que se acomoda en una Cámara, entiende de un vistazo de qué se trata, abre la pieza y mueve la regla él mismo.
FIRST VIEWPORT: marca con su figurita y piezas arriba; la pregunta en letra gorda; en la portada, el hemiciclo de figuritas que se acomoda; en un explicador, la figura enseguida.
FORM: explicación con figuritas (elección de Impeccable en la segunda tirada); seed: none (unavailable).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
-->`;

function nav({ base, active }) {
  const item = (p) => {
    if (p.ready) return `<li><a href="${base}${p.href}"${p.id === active ? ' aria-current="page"' : ""}>${esc(p.short)}</a></li>`;
    return `<li><span class="is-soon">${esc(p.short)} <small>pronto</small></span></li>`;
  };
  const groups = GROUPS.map((g) => `<section class="menu-grupo" aria-labelledby="menu-${g.id}"><p class="menu-h" id="menu-${g.id}">${esc(g.title)}</p><ul>${inGroup(g.id).map(item).join("")}</ul></section>`).join("");
  return `<nav class="pieces-nav" id="menu" aria-label="Piezas del Observatorio"><div class="menu-grupos">${groups}</div></nav>`;
}

/** «En 30 segundos» (D-077): tres frases con su artículo, bajo la entrada de cada pieza. */
export function resumen(active) {
  const items = APRENDE.pieces[active]?.resumen;
  if (!items) return "";
  return `<section class="resumen" aria-labelledby="resumen-h">
    <h2 id="resumen-h">En 30 segundos</h2>
    <ul>${items.map((x) => `<li>${esc(x.text)}${citeOf(x.cite)}</li>`).join("")}</ul>
  </section>`;
}

/** «Comprueba lo que aprendiste» (D-077): preguntas de opción con respuesta inmediata
 *  (site/assets/js/repaso.mjs). Sin JavaScript, la respuesta queda en un desplegable. */
export function repaso(active) {
  const qs = APRENDE.pieces[active]?.repaso;
  if (!qs) return "";
  const li = qs.map((q, i) => `<li class="pregunta" data-answer="${q.answer}">
        <p class="q" id="q-${i}">${esc(q.q)}</p>
        <div class="opciones" role="group" aria-labelledby="q-${i}">${q.options.map((o, k) => `<button type="button" data-opt="${k}">${esc(o)}</button>`).join("")}</div>
        <details class="porque"><summary>Ver la respuesta</summary><p><b>${esc(q.options[q.answer])}.</b> ${esc(q.why)}${citeOf(q.cite)}</p></details>
      </li>`).join("");
  return `<section class="repaso" aria-labelledby="repaso-h" data-repaso>
    <h2 id="repaso-h">Comprueba lo que aprendiste</h2>
    <ol>${li}</ol>
    <p class="repaso-cuenta" data-repaso-cuenta aria-live="polite"></p>
  </section>

  `;
}

/** Cierre común de cada pieza (D-077): «Sigue con» la siguiente del grupo (o la primera
 *  del grupo siguiente) y a qué grupo pertenece. Va antes de las fuentes. */
/**
 * «Compártelo» (D-078). La dirección la pone el navegador (la de la página abierta), así
 * que sirve antes de decidir el dominio. Sin JavaScript el bloque no aparece.
 */
export function compartir(text) {
  return `<section class="compartir" aria-labelledby="compartir-h" data-compartir data-text="${esc(text)}" hidden>
    <h2 id="compartir-h">Compártelo</h2>
    <div class="redes">
      <button type="button" class="red red-nativa" data-nativo hidden>Compartir…</button>
      ${REDES.map((r) => `<a class="red" data-red="${r.id}" href="#" rel="noopener noreferrer" target="_blank">${r.name}</a>`).join("\n      ")}
      <button type="button" class="red" data-copiar>Copiar enlace</button>
    </div>
    <p class="compartir-aviso" data-aviso aria-live="polite"></p>
  </section>`;
}

export function cierre(active, base) {
  const all = GROUPS.flatMap((g) => inGroup(g.id)).filter((p) => p.ready);
  const i = all.findIndex((p) => p.id === active);
  if (i < 0 || !PIECES.some((p) => p.id === active)) return "";
  const me = all[i], next = all[(i + 1) % all.length];
  const g = GROUPS.find((x) => x.id === me.group);
  const mine = inGroup(g.id).filter((p) => p.ready);
  return `${repaso(active)}${compartir(me.title)}<nav class="cierre" aria-labelledby="cierre-h">
    <h2 id="cierre-h">Sigue con</h2>
    <a class="sigue" href="${base}${next.href}">${figurita("role-pr")}<span><b>${esc(next.title)}</b><span>${esc(next.blurb)}</span></span></a>
    <p class="cierre-grupo">Esta explicación es parte de <a href="${base}#g-${g.id}">«${esc(g.title)}»</a>, ${mine.indexOf(me) + 1} de ${mine.length}.</p>
  </nav>`;
}

/** Ajustes comunes al cuerpo de cada página (D-077): el cierre antes de las fuentes, y las
 *  fuentes plegadas en «Fuentes y cómo se verificó» para que no pesen como el contenido. */
function finish(body, active, base) {
  // «En 30 segundos», justo después de la entrada (el primer párrafo .lede); después, el
  // glosario enlaza la primera aparición de cada término, también dentro del resumen.
  const res = resumen(active);
  if (res) body = body.replace(/(<p class="lede">[\s\S]*?<\/p>)/, `$1\n\n  ${res}`);
  if (PIECES.some((p) => p.id === active)) body = glosar(body, GLOSARIO.terms, `${base}explica/glosario/`).html;
  const m = body.match(/\n?(\s*)<aside class="colophon"[^>]*>[\s\S]*?<\/aside>(\s*<\/main>)\s*$/);
  if (!m) return body;
  const aside = m[0].slice(0, m[0].length - m[2].length).trim();
  const folded = `<details class="fuentes">
    <summary>Fuentes y cómo se verificó</summary>
    ${aside}
  </details>`;
  return `${body.slice(0, m.index)}\n\n  ${cierre(active, base)}\n\n  ${folded}${m[2]}`;
}

/** Armazón común: cabecera con marca y piezas, contenido y pie con la firma. */
export function page({ base, title, description, active = null, path, css = [], scripts = [], body, draft = null, og = null }) {
  body = finish(body, active, base);
  const here = pathOf(active, path);
  const image = active && [...PIECES, ...EXTRAS].some((x) => x.id === active) ? active : "inicio";
  return `<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="color-scheme" content="light dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="Álvaro López Sánchez (elcerebrohabla)">
${shareMeta(SITE, { path: here, og, image })}<link rel="icon" href="${base}assets/icons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}assets/icons/icono-180.png">
<link rel="manifest" href="${base}site.webmanifest">
<link rel="stylesheet" href="${base}assets/site.css">
${css.map((c) => `<link rel="stylesheet" href="${c}">`).join("\n")}
</head>
<body>
${CONTRACT}
${draft ? `<!-- BORRADOR: ${esc(draft)} -->\n` : ""}${SPRITE}
<header class="site-head" data-menu>
  <a class="brand" href="${base}">${figurita("brand-fig")}<span>Observatorio <b>electoral</b></span></a>
  <button type="button" class="menu-btn" aria-expanded="false" aria-controls="menu" hidden><span class="menu-icon" aria-hidden="true"><i></i><i></i><i></i></span><span class="menu-label">Menú</span></button>
  ${nav({ base, active })}
</header>
${body}
<footer class="site-foot">
  <p>Observatorio electoral 2027 · por Álvaro López Sánchez · <a href="https://x.com/elcerebrohabla">elcerebrohabla</a></p>
  <p><a href="${base}explica/glosario/">Glosario</a> · <a href="${base}explica/kit/">Kit para maestros y periodistas</a></p>
  <p><a href="${base}sobre.html">Quién hace esto</a> · <a href="${base}correcciones.html">Correcciones</a> · Textos y datos CC BY 4.0, código MIT</p>
</footer>
${[`${base}assets/js/menu.mjs`, ...(APRENDE.pieces[active]?.repaso ? [`${base}assets/js/repaso.mjs`] : []), ...(body.includes("data-compartir") ? [`${base}assets/js/compartir.mjs`] : []), ...scripts].map((s) => `<script type="module" src="${s}"></script>`).join("\n")}
</body>
</html>
`;
}
