// «¿Dónde te ubicas en política?»: cuestionario de una afirmación a la vez y mapa de dos ejes.
// El mapa se dibuja aquí con nodos SVG y atributos (sin estilos en línea). Las respuestas
// viven solo en memoria: no se guardan ni se envían.

import { docPosition, personPosition } from "./brujula.mjs";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const NS = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs = {}, text) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text != null) n.textContent = text; return n; };
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

const url = (f) => new URL(`../../data/ideologia/${f}`, import.meta.url);
const [P, D, C] = await Promise.all(["preguntas.json", "partidos.json", "ches.json"].map((f) => fetch(url(f)).then((r) => r.json())));
const Q = P.questions;

// ------------------------------------------------------------------ cuestionario

const answers = {};
let i = 0, skipped = false;

function showQuestion() {
  const q = Q[i];
  $("[data-n]").textContent = `Afirmación ${i + 1} de ${Q.length}`;
  $("[data-barra]").setAttribute("data-w", String(Math.round((i / Q.length) * 20)));
  $("[data-eje]").textContent = q.axis === "econ" ? "Economía" : "Sociedad";
  $("[data-afirmacion]").textContent = q.text;
  $$(".resp").forEach((b) => b.setAttribute("aria-pressed", String(answers[q.id] === Number(b.dataset.value))));
  $("[data-atras]").disabled = i === 0;
  const card = $("[data-tarjeta]");
  card.classList.remove("entra"); void card.offsetWidth; card.classList.add("entra");
}

function advance() {
  if (i < Q.length - 1) { i++; showQuestion(); } else finish();
}

$$(".resp").forEach((b) => b.addEventListener("click", () => {
  answers[Q[i].id] = Number(b.dataset.value);
  setTimeout(advance, 160);
}));
$("[data-saltar]").addEventListener("click", () => { delete answers[Q[i].id]; advance(); });
$("[data-atras]").addEventListener("click", () => { if (i > 0) { i--; showQuestion(); } });
$("[data-solo-partidos]").addEventListener("click", () => { skipped = true; finish(); });
$("[data-otra-vez]").addEventListener("click", () => {
  for (const k of Object.keys(answers)) delete answers[k];
  i = 0; skipped = false;
  $("[data-resultado]").hidden = true;
  $("[data-quiz]").hidden = false;
  showQuestion();
  $("[data-quiz]").scrollIntoView({ block: "start" });
});

// ------------------------------------------------------------------ resultado

let src = "basicos", me = null;

function finish() {
  me = skipped ? null : personPosition(answers, Q);
  const ok = me && me.n.econ >= 3 && me.n.social >= 3;
  if (!ok) me = null;
  $("[data-quiz]").hidden = true;
  $("[data-resultado]").hidden = false;
  $("[data-res-title]").textContent = me ? "Tu ubicación" : "Los partidos";
  $("[data-res-pos]").textContent = me
    ? `Económico: ${me.econ.toFixed(1)} de 10 · Social: ${me.social.toFixed(1)} de 10. El 0 es izquierda y libertario; el 10, derecha y tradicional.`
    : skipped ? "Estás viendo solo a los partidos." : "Contestaste muy pocas afirmaciones de algún eje (se necesitan al menos 3 por eje), así que solo vemos a los partidos.";
  draw();
  $("[data-resultado]").scrollIntoView({ block: "start" });
}

function positions() {
  return D.parties.map((p) => {
    if (src === "ches") {
      const c = C.parties[p.id];
      return { p, pos: c ? { econ: c.lrecon, social: c.galtan } : null };
    }
    const pos = docPosition(p.items, Q, src, P.rubric.min_items);
    return { p, pos: pos.econ != null && pos.social != null ? pos : null };
  });
}

const NOTES = {
  basicos: "Según su declaración de principios y su programa de acción registrados ante el INE.",
  plataforma2024: "Según la plataforma electoral que cada partido registró ante el INE para 2024.",
  ches: "Según la Chapel Hill Expert Survey de 2020: lo que opinaron personas expertas, en sus propios ejes. Tu posición no aparece aquí porque está en otra escala.",
};

function draw() {
  $$("[data-src]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.src === src)));
  $("[data-fuente-nota]").textContent = NOTES[src];
  const box = $("[data-mapa]");
  box.replaceChildren();
  const W = 340, pad = 34, S = W - pad * 2;
  const X = (v) => pad + (v / 10) * S, Y = (v) => pad + (v / 10) * S;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${W}`, role: "img", "aria-label": "Mapa de dos ejes: económico de izquierda a derecha y social de libertario (arriba) a tradicional (abajo)." });
  svg.append(svgEl("rect", { x: pad, y: pad, width: S, height: S, rx: 10, class: "plano" }));
  svg.append(svgEl("line", { x1: W / 2, y1: pad, x2: W / 2, y2: W - pad, class: "eje" }), svgEl("line", { x1: pad, y1: W / 2, x2: W - pad, y2: W / 2, class: "eje" }));
  svg.append(
    svgEl("text", { x: pad, y: W - 10, class: "rot" }, "Izquierda"),
    svgEl("text", { x: W - pad, y: W - 10, class: "rot", "text-anchor": "end" }, "Derecha"),
    svgEl("text", { x: W / 2, y: 20, class: "rot", "text-anchor": "middle" }, "Libertario"),
    svgEl("text", { x: W / 2, y: W - pad + 16, class: "rot rot-in", "text-anchor": "middle" }, "Tradicional"),
  );
  const list = positions();
  const shown = list.filter((x) => x.pos);
  // Rótulos: cada uno prueba derecha, izquierda, arriba y abajo de su punto (y luego más
  // lejos) hasta no chocar con otro rótulo, con un punto o con la figurita.
  const boxes = shown.map(({ pos }) => ({ x0: X(pos.econ) - 6, x1: X(pos.econ) + 6, y0: Y(pos.social) - 6, y1: Y(pos.social) + 6 }));
  if (me && src !== "ches") boxes.push({ x0: X(me.econ) - 10, x1: X(me.econ) + 10, y0: Y(me.social) - 25, y1: Y(me.social) + 14 });
  const hit = (b) => boxes.some((o) => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
  for (const { p, pos } of shown) {
    const cx = X(pos.econ), cy = Y(pos.social), w = p.short.length * 6.4 + 2, h = 10;
    let best = null;
    for (const d of [0, 8, 16, 26]) {
      const tries = [[cx + 8 + d, cy + 3.5, "start"], [cx - 8 - d, cy + 3.5, "end"], [cx, cy - 9 - d, "middle"], [cx, cy + 16 + d, "middle"]];
      for (const [x, y, a] of tries) {
        const x0 = a === "start" ? x : a === "end" ? x - w : x - w / 2;
        const b = { x0, x1: x0 + w, y0: y - h + 1, y1: y + 2 };
        if (b.x0 >= 2 && b.x1 <= W - 2 && !hit(b)) { best = { x, y, a, b }; break; }
      }
      if (best) break;
    }
    best ??= { x: cx + 8, y: cy + 3.5, a: "start", b: null };
    if (best.b) boxes.push(best.b);
    const g = svgEl("g", { class: "partido" });
    g.append(svgEl("circle", { cx, cy, r: 5.5 }), svgEl("text", { x: best.x, y: best.y, class: "etq", "text-anchor": best.a }, p.short));
    svg.append(g);
  }
  if (me && src !== "ches") {
    const g = svgEl("g", { class: "yo", transform: `translate(${X(me.econ).toFixed(1)} ${Y(me.social).toFixed(1)})` });
    g.append(svgEl("use", { href: "#figurita", x: -9, y: -24, width: 18, height: 23.4, class: "fig role-vote" }), svgEl("text", { x: 0, y: 12, class: "etq etq-yo", "text-anchor": "middle" }, "Tú"));
    svg.append(g);
  }
  box.append(svg);
  const missing = list.filter((x) => !x.pos).map((x) => x.p.short);
  $("[data-faltan]").textContent = missing.length ? `Sin posición en esta fuente: ${missing.join(", ")}.` : "";
}

$$("[data-src]").forEach((b) => b.addEventListener("click", () => { src = b.dataset.src; draw(); renderDetail(); }));

// ------------------------------------------------------------------ detalle por partido

let party = D.parties[0].id;
const SRC_NAME = { basicos: "Documentos básicos", plataforma2024: "Plataforma 2024" };
function renderDetail() {
  const sel = $("[data-partidos]");
  if (!sel.children.length) {
    for (const p of D.parties) {
      const b = el("button", "chip", p.short);
      b.type = "button"; b.dataset.party = p.id;
      b.addEventListener("click", () => { party = p.id; renderDetail(); });
      sel.append(b);
    }
  }
  $$("[data-party]", sel).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.party === party)));
  const p = D.parties.find((x) => x.id === party);
  const box = $("[data-detalle]");
  box.replaceChildren();
  box.append(el("h3", null, p.name));
  if (src === "ches") {
    const c = C.parties[p.id];
    box.append(el("p", null, c
      ? `Chapel Hill 2020 · eje económico ${c.lrecon} y eje social ${c.galtan}, en sus propias escalas de 0 a 10. Es el promedio de lo que contestaron las personas expertas; no trae citas.`
      : "Chapel Hill 2020 no incluye a este partido, que no existía en ese año."));
    return;
  }
  if (src === "plataforma2024" && !p.plataforma2024) { box.append(el("p", null, "Este partido no tiene plataforma 2024: no compitió en esa elección.")); return; }
  const ul = el("ul", "califs");
  for (const q of Q) {
    const it = p.items[q.id]?.[src];
    const li = el("li", it ? "" : "is-null");
    li.append(el("p", "c-q", q.text));
    if (it) {
      const s = el("span", "c-score", `${it.score} de 10`);
      li.append(s, el("blockquote", null, `«${it.quote}»`), el("span", "cite", `${SRC_NAME[src]} · ${it.file.replace(".pdf", "")}, página ${it.page} del PDF${it.ocr ? " (leída de la imagen escaneada)" : ""}`));
      // Un 5 lleva dos citas, una de cada lado del eje.
      if (it.quote2) li.append(el("blockquote", null, `«${it.quote2}»`), el("span", "cite", `${SRC_NAME[src]} · ${(it.file2 ?? it.file).replace(".pdf", "")}, página ${it.page2 ?? it.page} del PDF`));
    } else li.append(el("span", "c-score", "El documento no toca el tema"));
    ul.append(li);
  }
  box.append(el("p", "c-src", `${SRC_NAME[src]}. En cada afirmación, 0 es el extremo izquierdo o libertario y 10 el derecho o tradicional del eje.`), ul);
}

showQuestion();
renderDetail();
