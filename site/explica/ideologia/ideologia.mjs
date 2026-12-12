// «¿Dónde te ubicas en política?»: eliges versión (25 o 50 afirmaciones), contestas una a la
// vez y ves tu posición en tres ejes junto a los partidos según tres fuentes separadas. El mapa
// se dibuja con nodos SVG y atributos (sin estilos en línea). Las respuestas viven solo en
// memoria; al compartir, solo viaja la posición redondeada en el fragmento (#) del enlace.

import { AXES, chesPosition, decodeResult, docPosition, encodeResult, personPosition, versionQuestions } from "./brujula.mjs";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const NS = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs = {}, text) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text != null) n.textContent = text; return n; };
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

const url = (f) => new URL(`../../data/ideologia/${f}`, import.meta.url);
const [P, D, C] = await Promise.all(["preguntas.json", "partidos.json", "ches.json"].map((f) => fetch(url(f)).then((r) => r.json())));
const AXIS_TAG = { econ: "Economía", social: "Sociedad", inst: "Instituciones" };

// ------------------------------------------------------------------ versión y cuestionario

let version = "short", Q = [], i = 0;
const answers = {};

function start(v) {
  version = v;
  Q = versionQuestions(P.questions, v);
  for (const k of Object.keys(answers)) delete answers[k];
  i = 0;
  $("[data-inicio]").hidden = true;
  $("[data-resultado]").hidden = true;
  $("[data-quiz]").hidden = false;
  showQuestion();
  $("[data-quiz]").scrollIntoView({ block: "start" });
}

function showQuestion() {
  const q = Q[i];
  $("[data-n]").textContent = `Afirmación ${i + 1} de ${Q.length}`;
  $("[data-barra]").setAttribute("data-w", String(Math.round((i / Q.length) * 20)));
  $("[data-eje]").textContent = AXIS_TAG[q.axis];
  $("[data-afirmacion]").textContent = q.text;
  $$(".resp").forEach((b) => b.setAttribute("aria-pressed", String(answers[q.id] === Number(b.dataset.value))));
  $("[data-atras]").disabled = i === 0;
  const card = $("[data-tarjeta]");
  card.classList.remove("entra"); void card.offsetWidth; card.classList.add("entra");
}
const advance = () => { if (i < Q.length - 1) { i++; showQuestion(); } else finish(); };

$$("[data-version]").forEach((b) => b.addEventListener("click", () => start(b.dataset.version)));
$$(".resp").forEach((b) => b.addEventListener("click", () => { answers[Q[i].id] = Number(b.dataset.value); setTimeout(advance, 160); }));
$("[data-saltar]").addEventListener("click", () => { delete answers[Q[i].id]; advance(); });
$("[data-atras]").addEventListener("click", () => { if (i > 0) { i--; showQuestion(); } });
$$("[data-solo-partidos]").forEach((b) => b.addEventListener("click", () => showResult(null, "full", "partidos")));
$("[data-otra-vez]").addEventListener("click", () => {
  history.replaceState(null, "", location.pathname);
  $("[data-resultado]").hidden = true;
  $("[data-inicio]").hidden = false;
  $("[data-inicio]").scrollIntoView({ block: "start" });
});

// ------------------------------------------------------------------ resultado

let src = "basicos", me = null;

function finish() {
  const pos = personPosition(answers, Q, P.rubric.min_items);
  const ok = AXES.some((a) => pos[a] != null);
  showResult(ok ? pos : null, version, ok ? "propio" : "pocas");
}

function showResult(pos, v, kind) {
  me = pos;
  version = v;
  $("[data-inicio]").hidden = true;
  $("[data-quiz]").hidden = true;
  $("[data-resultado]").hidden = false;
  $("[data-res-title]").textContent = kind === "compartido" ? "Un resultado compartido" : me ? "Tu ubicación" : "Los partidos";
  const f = (a) => (me[a] == null ? "sin dato" : `${me[a].toFixed(1)} de 10`);
  $("[data-res-pos]").textContent = me
    ? `Económico: ${f("econ")} · Social: ${f("social")} · Institucional: ${f("inst")}. El 0 es izquierda, libertario y contrapesos; el 10, derecha, tradicional y mando concentrado. Versión ${v === "short" ? "rápida, de 25" : "completa, de 50"} afirmaciones.`
    : kind === "pocas" ? "Contestaste muy pocas afirmaciones (se necesitan al menos 3 por eje), así que solo vemos a los partidos." : "Estás viendo solo a los partidos.";
  $("[data-res-nota]").textContent = me && v === "short" ? P.versions.short.note : "";
  $("[data-compartir]").hidden = !me || kind === "compartido";
  $("[data-propio]").hidden = kind !== "compartido";
  if (me && kind === "propio") history.replaceState(null, "", "#" + encodeResult(me, v));
  draw();
  renderDetail();
  $("[data-resultado]").scrollIntoView({ block: "start" });
}

const NOTES = {
  basicos: "Según su declaración de principios y su programa de acción.",
  plataforma2024: "Según la plataforma electoral que cada partido registró ante el INE para 2024.",
  ches: "Según la Chapel Hill Expert Survey de 2020: lo que opinaron personas expertas, en sus propias escalas. Tu posición no aparece aquí porque está en otra escala.",
};

function partyPositions() {
  return D.parties.map((p) => ({ p, pos: src === "ches" ? chesPosition(C.parties[p.id]) : docPosition(p.items, P.questions, src, P.rubric.min_items) }));
}

/** Coloca rótulos sin choques: prueba derecha, izquierda, arriba y abajo, cada vez más lejos. */
function labeler(boxes, W) {
  const hit = (b) => boxes.some((o) => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
  return (cx, cy, text, tries) => {
    const w = text.length * 6.4 + 2, h = 10;
    for (const d of [0, 8, 16, 26]) {
      for (const [x, y, a] of tries(cx, cy, d)) {
        const x0 = a === "start" ? x : a === "end" ? x - w : x - w / 2;
        const b = { x0, x1: x0 + w, y0: y - h + 1, y1: y + 2 };
        if (b.x0 >= 2 && b.x1 <= W - 2 && !hit(b)) { boxes.push(b); return { x, y, a }; }
      }
    }
    return { x: cx + 8, y: cy + 3.5, a: "start" };
  };
}

// Cuántas afirmaciones tiene cada eje, y si un punto sale de menos de la mitad (se dibuja tenue).
const TOTAL = Object.fromEntries(AXES.map((a) => [a, P.questions.filter((q) => q.axis === a).length]));
const thin = (pos, axes) => src !== "ches" && axes.some((a) => pos.n[a] < TOTAL[a] / 2);

function draw() {
  $$("[data-src]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.src === src)));
  $("[data-fuente-nota]").textContent = NOTES[src];
  const showMe = me && src !== "ches";
  const list = partyPositions();

  // Mapa económico × social.
  const W = 340, pad = 34, S = W - pad * 2;
  const X = (v) => pad + (v / 10) * S, Y = (v) => pad + (v / 10) * S;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${W}`, role: "img", "aria-label": "Mapa de dos ejes: económico de izquierda a derecha y social de libertario (arriba) a tradicional (abajo)." });
  svg.append(svgEl("rect", { x: pad, y: pad, width: S, height: S, rx: 10, class: "plano" }),
    svgEl("line", { x1: W / 2, y1: pad, x2: W / 2, y2: W - pad, class: "eje" }), svgEl("line", { x1: pad, y1: W / 2, x2: W - pad, y2: W / 2, class: "eje" }),
    svgEl("text", { x: pad, y: W - 10, class: "rot" }, "Izquierda"), svgEl("text", { x: W - pad, y: W - 10, class: "rot", "text-anchor": "end" }, "Derecha"),
    svgEl("text", { x: W / 2, y: 20, class: "rot", "text-anchor": "middle" }, "Libertario"), svgEl("text", { x: W / 2, y: W - pad + 16, class: "rot rot-in", "text-anchor": "middle" }, "Tradicional"));
  const two = list.filter((x) => x.pos && x.pos.econ != null && x.pos.social != null);
  const boxes = two.map(({ pos }) => ({ x0: X(pos.econ) - 6, x1: X(pos.econ) + 6, y0: Y(pos.social) - 6, y1: Y(pos.social) + 6 }));
  const meMap = showMe && me.econ != null && me.social != null;
  if (meMap) boxes.push({ x0: X(me.econ) - 10, x1: X(me.econ) + 10, y0: Y(me.social) - 25, y1: Y(me.social) + 14 });
  const place = labeler(boxes, W);
  for (const { p, pos } of two) {
    const cx = X(pos.econ), cy = Y(pos.social);
    const l = place(cx, cy, p.short, (x, y, d) => [[x + 8 + d, y + 3.5, "start"], [x - 8 - d, y + 3.5, "end"], [x, y - 9 - d, "middle"], [x, y + 16 + d, "middle"]]);
    const g = svgEl("g", { class: thin(pos, ["econ", "social"]) ? "partido is-tenue" : "partido" });
    g.append(svgEl("circle", { cx, cy, r: 5.5 }), svgEl("text", { x: l.x, y: l.y, class: "etq", "text-anchor": l.a }, p.short));
    svg.append(g);
  }
  if (meMap) {
    const g = svgEl("g", { class: "yo", transform: `translate(${X(me.econ).toFixed(1)} ${Y(me.social).toFixed(1)})` });
    g.append(svgEl("use", { href: "#figurita", x: -9, y: -24, width: 18, height: 23.4, class: "fig role-vote" }), svgEl("text", { x: 0, y: 12, class: "etq", "text-anchor": "middle" }, "Tú"));
    svg.append(g);
  }
  $("[data-mapa]").replaceChildren(svg);

  // Barra institucional.
  const BW = 340, bp = 24, BS = BW - bp * 2, BX = (v) => bp + (v / 10) * BS, by = 62;
  const bar = svgEl("svg", { viewBox: `0 0 ${BW} 150`, role: "img", "aria-label": "Eje institucional: de contrapesos (izquierda) a mando concentrado (derecha)." });
  bar.append(svgEl("rect", { x: bp, y: by - 5, width: BS, height: 10, rx: 5, class: "plano" }), svgEl("line", { x1: BW / 2, y1: by - 12, x2: BW / 2, y2: by + 12, class: "eje" }),
    svgEl("text", { x: bp, y: 144, class: "rot" }, "Contrapesos"), svgEl("text", { x: BW - bp, y: 144, class: "rot", "text-anchor": "end" }, "Mando concentrado"));
  const one = list.filter((x) => x.pos && x.pos.inst != null).sort((a, b) => a.pos.inst - b.pos.inst);
  const bboxes = [{ x0: 0, x1: BW, y0: 132, y1: 150 }];
  if (showMe && me.inst != null) bboxes.push({ x0: BX(me.inst) - 9, x1: BX(me.inst) + 9, y0: by - 26, y1: by + 4 });
  const bplace = labeler(bboxes, BW);
  for (const { p, pos } of one) {
    const cx = BX(pos.inst);
    const l = bplace(cx, by, p.short, (x, y, d) => [[x, y + 20 + d * 1.4, "middle"], [x, y - 12 - d * 1.4, "middle"]]);
    const g = svgEl("g", { class: thin(pos, ["inst"]) ? "partido is-tenue" : "partido" });
    g.append(svgEl("circle", { cx, cy: by, r: 5 }), svgEl("text", { x: l.x, y: l.y, class: "etq", "text-anchor": l.a }, p.short));
    bar.append(g);
  }
  if (showMe && me.inst != null) {
    const g = svgEl("g", { class: "yo", transform: `translate(${BX(me.inst).toFixed(1)} ${by})` });
    g.append(svgEl("use", { href: "#figurita", x: -8, y: -24, width: 16, height: 20.8, class: "fig role-vote" }));
    bar.append(g);
  }
  $("[data-barra-inst]").replaceChildren(bar);

  const missing = list.filter((x) => !x.pos || AXES.some((a) => x.pos[a] == null)).map((x) => x.p.short);
  $("[data-faltan]").textContent = missing.length ? `Sin posición completa en esta fuente: ${missing.join(", ")}.` : "";

  // Cuántas afirmaciones calificadas hay detrás de cada punto (solo en las fuentes de documentos).
  const box = $("[data-conteos-box]"), ul = $("[data-conteos]");
  box.hidden = src === "ches";
  ul.replaceChildren();
  if (src !== "ches") {
    for (const { p, pos } of list) {
      if (!pos || !p[src === "basicos" ? "id" : "plataforma2024"]) continue;
      const li = el("li");
      li.append(el("b", null, p.short), document.createTextNode(` ${AXES.map((a) => `${P.axes[a].name.toLowerCase()} ${pos.n[a]} de ${TOTAL[a]}`).join(" · ")}`));
      ul.append(li);
    }
  }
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
  box.replaceChildren(el("h3", null, p.name));
  if (src === "ches") {
    const c = C.parties[p.id];
    box.append(el("p", null, c
      ? `Chapel Hill 2020, en sus escalas de 0 a 10: económico ${c.lrecon}, social ${c.galtan} e institucional ${c.inst}. El institucional es el promedio de rendición de cuentas horizontal (${c.hor_accountability}) y de «el pueblo contra los representantes» (${c.people_vs_elite}). Son promedios de lo que contestaron las personas expertas; no traen citas.`
      : "Chapel Hill 2020 no incluye a este partido."));
    return;
  }
  if (src === "plataforma2024" && !p.plataforma2024) { box.append(el("p", null, "Este partido no tiene plataforma 2024 entre las fuentes del sitio.")); return; }
  box.append(el("p", "c-src", `${SRC_NAME[src]}. En cada afirmación, 0 es el extremo izquierdo, libertario o de contrapesos de su eje, y 10 el otro extremo.`));
  for (const axis of AXES) {
    const done = P.questions.filter((x) => x.axis === axis && p.items[x.id]?.[src]).length;
    box.append(el("h4", "c-eje", `${P.axes[axis].name} · ${done} de ${TOTAL[axis]} afirmaciones calificadas`));
    const ul = el("ul", "califs");
    for (const q of P.questions.filter((x) => x.axis === axis)) {
      const it = p.items[q.id]?.[src];
      const li = el("li", it ? "" : "is-null");
      li.append(el("p", "c-q", q.text));
      if (it) {
        li.append(el("span", "c-score", `${it.score} de 10`), el("blockquote", null, `«${it.quote}»`), el("span", "cite", `${SRC_NAME[src]} · ${it.file.replace(".pdf", "")}, página ${it.page} del PDF${it.ocr ? " (leída de la imagen escaneada)" : ""}`));
        if (it.quote2) li.append(el("blockquote", null, `«${it.quote2}»`), el("span", "cite", `${SRC_NAME[src]} · ${(it.file2 ?? it.file).replace(".pdf", "")}, página ${it.page2 ?? it.page} del PDF`));
      } else li.append(el("span", "c-score", "El documento no toca el tema"));
      ul.append(li);
    }
    box.append(ul);
  }
}

// ------------------------------------------------------------------ compartir

const shareUrl = () => `${location.origin}${location.pathname}#${encodeResult(me, version)}`;
const shareText = () => {
  const f = (a) => (me[a] == null ? "—" : me[a].toFixed(1));
  return `Mi ubicación política (0 a 10): económico ${f("econ")}, social ${f("social")}, institucional ${f("inst")}. ¿Y tú?`;
};

/** Imagen cuadrada solo con la posición de la persona: nunca lleva partidos. */
async function resultImage() {
  await document.fonts.ready;
  const c = document.createElement("canvas");
  c.width = 1080; c.height = 1080;
  const g = c.getContext("2d");
  const ink = "#252338", ground = "#f4f2fc", line = "#d8d4ee", mint = "#3cc49b";
  g.fillStyle = ground; g.fillRect(0, 0, 1080, 1080);
  g.fillStyle = ink; g.font = "800 58px Gabarito, sans-serif"; g.fillText("Mi ubicación política", 80, 130);
  g.font = "400 30px 'Atkinson Hyperlegible Next', sans-serif"; g.fillStyle = "#4a4763";
  g.fillText(`Cuestionario de ${version === "short" ? 25 : 50} afirmaciones · escala de 0 a 10`, 80, 180);
  // Mapa.
  const x0 = 80, y0 = 230, s = 560;
  g.fillStyle = "#ffffff"; g.strokeStyle = line; g.lineWidth = 3;
  g.beginPath(); g.roundRect(x0, y0, s, s, 24); g.fill(); g.stroke();
  g.setLineDash([10, 10]); g.beginPath(); g.moveTo(x0 + s / 2, y0); g.lineTo(x0 + s / 2, y0 + s); g.moveTo(x0, y0 + s / 2); g.lineTo(x0 + s, y0 + s / 2); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#4a4763"; g.font = "800 22px Gabarito, sans-serif";
  g.fillText("LIBERTARIO", x0 + s / 2 - 62, y0 - 12); g.fillText("TRADICIONAL", x0 + s / 2 - 70, y0 + s + 34);
  g.fillText("IZQUIERDA", x0, y0 + s + 34); g.textAlign = "right"; g.fillText("DERECHA", x0 + s, y0 + s + 34); g.textAlign = "left";
  const bean = new Path2D("M10 1.5c4.8 0 8 3.6 8 8.3v8.6c0 4.2-3.3 6.6-8 6.6s-8-2.4-8-6.6V9.8c0-4.7 3.2-8.3 8-8.3Z");
  const drawFig = (cx, cy, k) => {
    g.save(); g.translate(cx - 10 * k, cy - 25 * k); g.scale(k, k);
    g.fillStyle = mint; g.fill(bean); g.fillStyle = ink;
    g.beginPath(); g.arc(7, 10, 1.45, 0, 7); g.arc(13, 10, 1.45, 0, 7); g.fill();
    g.strokeStyle = ink; g.lineWidth = 1.3; g.lineCap = "round"; g.beginPath(); g.moveTo(7.6, 14.2); g.quadraticCurveTo(10, 16.2, 12.4, 14.2); g.stroke();
    g.restore();
  };
  if (me.econ != null && me.social != null) drawFig(x0 + (me.econ / 10) * s, y0 + (me.social / 10) * s, 3);
  // Números y barra institucional.
  const rx = 690;
  g.fillStyle = ink; g.font = "800 30px Gabarito, sans-serif";
  const f = (a) => (me[a] == null ? "—" : me[a].toFixed(1));
  [["Económico", "econ"], ["Social", "social"], ["Institucional", "inst"]].forEach(([n, a], k) => {
    g.font = "400 28px 'Atkinson Hyperlegible Next', sans-serif"; g.fillStyle = "#4a4763"; g.fillText(n, rx, 300 + k * 120);
    g.font = "800 64px Gabarito, sans-serif"; g.fillStyle = ink; g.fillText(f(a), rx, 368 + k * 120);
  });
  const bx = 80, bw = 920, byy = 900;
  g.fillStyle = "#ffffff"; g.strokeStyle = line; g.beginPath(); g.roundRect(bx, byy - 14, bw, 28, 14); g.fill(); g.stroke();
  if (me.inst != null) drawFig(bx + (me.inst / 10) * bw, byy + 10, 2.2);
  g.fillStyle = "#4a4763"; g.font = "800 22px Gabarito, sans-serif";
  g.fillText("CONTRAPESOS", bx, byy + 50); g.textAlign = "right"; g.fillText("MANDO CONCENTRADO", bx + bw, byy + 50); g.textAlign = "left";
  g.fillStyle = ink; g.font = "800 26px Gabarito, sans-serif"; g.fillText("Observatorio electoral 2027", 80, 1030);
  g.font = "400 22px 'Atkinson Hyperlegible Next', sans-serif"; g.fillStyle = "#4a4763"; g.textAlign = "right";
  g.fillText("Sin partidos y sin recomendación de voto", 1000, 1030); g.textAlign = "left";
  return new Promise((res) => c.toBlob(res, "image/png"));
}

function setLinks() {
  const u = encodeURIComponent(shareUrl()), t = encodeURIComponent(shareText());
  $("[data-wa]").href = `https://wa.me/?text=${encodeURIComponent(shareText() + " " + shareUrl())}`;
  $("[data-x]").href = `https://x.com/intent/tweet?text=${t}&url=${u}`;
  $("[data-tg]").href = `https://t.me/share/url?url=${u}&text=${t}`;
  $("[data-que-sale]").textContent = `Se comparte: «${shareText()}» y un enlace que muestra esa misma posición. Tus respuestas no se comparten.`;
}
$("[data-compartir-btn]").addEventListener("click", async () => {
  setLinks();
  $("[data-compartir-mas]").hidden = false;
  if (!navigator.share) return;
  try {
    const blob = await resultImage();
    const file = new File([blob], "mi-ubicacion-politica.png", { type: "image/png" });
    const data = navigator.canShare?.({ files: [file] }) ? { files: [file], text: shareText(), url: shareUrl() } : { text: shareText(), url: shareUrl() };
    await navigator.share(data);
  } catch { /* La persona canceló o el navegador no pudo: quedan las otras opciones. */ }
});
$("[data-descargar]").addEventListener("click", async () => {
  // Dirección data: (la política de seguridad no admite blob:).
  const blob = await resultImage();
  const href = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  const a = document.createElement("a");
  a.href = href;
  a.download = "mi-ubicacion-politica.png";
  a.click();
});
$("[data-copiar]").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(shareUrl()); $("[data-copiar]").textContent = "Enlace copiado"; }
  catch { $("[data-copiar]").textContent = "No se pudo copiar"; }
  setTimeout(() => { $("[data-copiar]").textContent = "Copiar enlace"; }, 2500);
});
$("[data-propio]").addEventListener("click", () => $("[data-otra-vez]").click());

// ------------------------------------------------------------------ inicio

const shared = decodeResult(location.hash);
if (shared) showResult(shared.pos, shared.version, "compartido");
