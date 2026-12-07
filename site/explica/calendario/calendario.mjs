// Camino de «¿Cuándo pasa cada cosa?»: la figurita camina por el camino hasta el día de
// hoy y, al elegir una etapa, camina hasta su inicio. Las posiciones de pantalla de cada
// día vienen precalculadas en data-samples (una por día); aquí solo se interpolan. Los
// movimientos van por atributos SVG (transform, d), nunca por estilos en línea.

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const wrap = $(".camino-wrap");
const stage = $("[data-camino]");
const walker = $("[data-walker]");
const traveled = $("[data-traveled]");
const hoy = $("[data-hoy]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => wrap.setAttribute("data-theme", dark.matches ? "dark" : "light");
theme();
dark.addEventListener("change", theme);

const samples = stage.dataset.samples.split(" ").map((p) => p.split(",").map(Number));
const DAY = 86400000;
const start = Date.parse(wrap.dataset.start + "T12:00:00Z");
const data = await fetch(new URL("../../data/calendario/calendario.json", import.meta.url)).then((r) => r.json());

const indexOf = (iso) => Math.round((Date.parse(iso + "T12:00:00Z") - start) / DAY);
const now = new Date();
const todayIso = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
const todayIdx = Math.max(0, Math.min(samples.length - 1, indexOf(todayIso)));

const fmt = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric" });
const jornadaIdx = indexOf("2027-06-06");
const left = jornadaIdx - indexOf(todayIso);
hoy.textContent = left > 0 ? `Hoy, ${fmt.format(now)}. Faltan ${left} días para la jornada.`
  : left === 0 ? `Hoy, ${fmt.format(now)}, es la jornada electoral.` : `Hoy, ${fmt.format(now)}. La jornada fue hace ${-left} días.`;

// Recorrido hasta hoy.
traveled.setAttribute("d", "M" + samples.slice(0, todayIdx + 1).map(([x, y]) => `${x} ${y}`).join(" L"));

// ------------------------------------------------------------------ la figurita

let pos = 0, target = todayIdx, last = 0, frame = 0, clock = 0;

// En pantallas angostas el tablero entero queda diminuto: la cámara sigue a la figurita
// con una ventana de 300 unidades y la misma proporción del dibujo. En escritorio se ve todo el camino.
const svg = stage.querySelector("svg");
const full = svg.getAttribute("viewBox").split(" ").map(Number);
function camera(x, y) {
  if (svg.clientWidth >= 600) { svg.setAttribute("viewBox", full.join(" ")); return; }
  const w = 300, h = w * (full[3] / full[2]);
  const cx = Math.max(full[0] + w / 2, Math.min(full[0] + full[2] - w / 2, x));
  const cy = Math.max(full[1] + h / 2, Math.min(full[1] + full[3] - h / 2, y - 10));
  svg.setAttribute("viewBox", [cx - w / 2, cy - h / 2, w, h].map((v) => v.toFixed(1)).join(" "));
}

function place(i, bob = 0) {
  const a = samples[Math.floor(i)], b = samples[Math.min(samples.length - 1, Math.floor(i) + 1)], f = i - Math.floor(i);
  const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
  walker.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - bob).toFixed(1)})`);
  camera(x, y);
}
let resizeTimer = 0;
addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => place(pos), 150); });
function tick(t) {
  const dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
  last = t;
  const dist = target - pos;
  // Camina rápido en tramos largos y se frena al llegar.
  const speed = Math.max(30, Math.abs(dist) * 2.2);
  const step = Math.sign(dist) * Math.min(Math.abs(dist), speed * dt);
  pos += step;
  clock += dt;
  const moving = Math.abs(target - pos) > 0.05;
  place(pos, moving ? Math.abs(Math.sin(clock * 14)) * 2.2 : 0);
  frame = moving ? requestAnimationFrame(tick) : 0;
  if (!moving) { pos = target; place(pos); }
}
function walkTo(i) {
  target = Math.max(0, Math.min(samples.length - 1, i));
  if (still.matches) { pos = target; place(pos); return; }
  if (!frame) { last = 0; frame = requestAnimationFrame(tick); }
}

// ------------------------------------------------------------------ etapas y capas

let layer = "federal", current = null;

function stageAt(idx) {
  // La etapa en curso hoy, o la siguiente.
  const list = data.stages.map((s) => ({ id: s.id, a: indexOf(s[layer].start), b: indexOf(s[layer].end) }));
  return (list.find((s) => idx >= s.a && idx <= s.b) ?? list.find((s) => s.a > idx) ?? list[list.length - 1]).id;
}

function render() {
  wrap.setAttribute("data-layer", layer);
  $$("[data-layer]", wrap).forEach((b) => b.tagName === "BUTTON" && b.setAttribute("aria-pressed", String(b.dataset.layer === layer)));
  for (const s of data.stages) {
    const d = $(`[data-date="${s.id}"]`);
    if (d) d.textContent = s[layer].label;
    const chip = $(`.etapas [data-stage="${s.id}"]`);
    chip.classList.toggle("is-today", stageAt(todayIdx) === s.id && indexOf(s[layer].start) <= todayIdx);
  }
}

function select(id, { walk = true } = {}) {
  current = id;
  $$(".etapas [data-stage]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.stage === id)));
  // La ficha elegida queda a la vista dentro de su fila, sin mover la página.
  const chip = $('.etapas [data-stage="' + id + '"]');
  const row = chip.closest(".etapas");
  row.scrollTo({ left: chip.parentElement.offsetLeft - row.offsetLeft - 8, behavior: still.matches ? "auto" : "smooth" });
  $$(".etapa").forEach((a) => { a.hidden = a.dataset.stage !== id; });
  $$(".band").forEach((p) => p.classList.toggle("is-on", p.dataset.stage === id));
  $$(".station").forEach((g) => g.classList.toggle("is-on", g.dataset.stage === id));
  const st = data.stages.find((s) => s.id === id);
  if (walk) walkTo(indexOf(st[layer].start));
  history.replaceState(null, "", "#" + id);
}

$$(".etapas [data-stage]").forEach((b) => b.addEventListener("click", () => select(b.dataset.stage)));
$$(".station").forEach((g) => g.addEventListener("click", () => select(g.dataset.stage)));
$$(".layer-switch [data-layer]").forEach((b) => b.addEventListener("click", () => {
  layer = b.dataset.layer;
  render();
  if (current) select(current);
}));

render();
place(0);
const fromHash = location.hash.slice(1);
if (data.stages.some((s) => s.id === fromHash)) select(fromHash);
else {
  // Al llegar: camina del arranque a hoy y muestra la etapa en curso o la siguiente.
  select(stageAt(todayIdx), { walk: false });
  walkTo(todayIdx);
}
