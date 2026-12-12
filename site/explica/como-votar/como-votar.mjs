// «¿Cómo voto el 6 de junio?»: la figurita recorre la casilla y la boleta de práctica dice
// si un voto vale. Las posiciones de pantalla del recorrido vienen precalculadas en
// data-samples ("x,y,profundidad" por punto); aquí solo se interpolan. La figurita se
// mueve entre capas según su profundidad, para pasar detrás o delante de los muebles.
// Todo movimiento va por atributos SVG, nunca por estilos en línea.

import { judge } from "./boleta.mjs";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const wrap = $(".casilla-wrap");
const stage = $("[data-casilla]");
const walker = $("[data-walker]");
const layers = $("[data-layers]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => wrap.setAttribute("data-theme", dark.matches ? "dark" : "light");
theme();
dark.addEventListener("change", theme);

const data = await fetch(new URL("../../data/como-votar/como-votar.json", import.meta.url)).then((r) => r.json());
const samples = stage.dataset.samples.split(" ").map((p) => p.split(",").map(Number));
const stops = stage.dataset.stops.split(" ").map(Number);
const ids = data.steps.map((s) => s.id);
const stopOf = (id) => stops[ids.indexOf(id)];

// ------------------------------------------------------------------ la figurita

const svg = stage.querySelector("svg");
const full = svg.getAttribute("viewBox").split(" ").map(Number);
const bands = $$(":scope > [data-depth]", layers).map((g) => ({ g, d: Number(g.dataset.depth) }));
let pos = 0, target = 0, last = 0, frame = 0, clock = 0, before = null;

// En pantallas angostas la cámara sigue a la figurita con una ventana de 250 unidades.
function camera(x, y) {
  if (svg.clientWidth >= 600) { svg.setAttribute("viewBox", full.join(" ")); return; }
  const w = 250, h = w * (full[3] / full[2]);
  const cx = Math.max(full[0] + w / 2, Math.min(full[0] + full[2] - w / 2, x));
  const cy = Math.max(full[1] + h / 2, Math.min(full[1] + full[3] - h / 2, y - 14));
  svg.setAttribute("viewBox", [cx - w / 2, cy - h / 2, w, h].map((v) => v.toFixed(1)).join(" "));
}

function place(i, bob = 0) {
  const a = samples[Math.floor(i)], b = samples[Math.min(samples.length - 1, Math.floor(i) + 1)], f = i - Math.floor(i);
  const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, d = a[2] + (b[2] - a[2]) * f;
  walker.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - bob).toFixed(1)})`);
  // Va justo antes de la primera capa que queda más cerca de quien mira.
  const next = bands.find((band) => band.d > d)?.g ?? null;
  if (next !== before) { layers.insertBefore(walker, next); before = next; }
  // Trae las boletas en la mano desde que se las dan hasta que las deposita.
  walker.classList.toggle("has-papers", i >= stopOf("boletas") - 0.5 && i < stopOf("urnas") - 0.5);
  camera(x, y);
}

function tick(t) {
  const dt = last ? Math.min((t - last) / 1000, 0.2) : 0.016;
  last = t;
  const dist = target - pos;
  const speed = Math.max(40, Math.min(110, Math.abs(dist) * 1.6));
  pos += Math.sign(dist) * Math.min(Math.abs(dist), speed * dt);
  clock += dt;
  const moving = Math.abs(target - pos) > 0.05;
  place(pos, moving ? Math.abs(Math.sin(clock * 13)) * 1.8 : 0);
  if (moving) frame = requestAnimationFrame(tick);
  else { frame = 0; pos = target; place(pos); arrived?.(); }
}

let arrived = null;
function walkTo(i, then = null) {
  target = Math.max(0, Math.min(samples.length - 1, i));
  arrived = then;
  if (still.matches) { pos = target; place(pos); then?.(); return; }
  if (!frame) { last = 0; frame = requestAnimationFrame(tick); }
}

let resizeTimer = 0;
addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => place(pos), 150); });

// ------------------------------------------------------------------ pasos

const OBJ = { fila: "fila", credencial: "mesa", boletas: "mesa", mampara: "mampara", urnas: "urnas", tinta: "mesa" };
let current = ids[0], playing = false, playTimer = 0;

function select(id, { walk = true, fromPlay = false } = {}) {
  if (!fromPlay) stopPlay();
  current = id;
  $$(".pasos [data-step]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.step === id)));
  const chip = $(`.pasos [data-step="${id}"]`);
  const row = chip.closest(".pasos");
  row.scrollTo({ left: chip.parentElement.offsetLeft - row.offsetLeft - 8, behavior: still.matches ? "auto" : "smooth" });
  $$(".paso").forEach((a) => { a.hidden = a.dataset.step !== id; });
  $$(".pad").forEach((p) => p.classList.toggle("is-on", p.dataset.step === id));
  $$(".obj").forEach((g) => g.classList.toggle("is-on", g.dataset.obj === OBJ[id]));
  const i = ids.indexOf(id);
  $("[data-prev]").disabled = i === 0;
  $("[data-next]").disabled = i === ids.length - 1;
  if (walk) walkTo(stopOf(id), fromPlay ? () => { playTimer = setTimeout(playNext, 1700); } : null);
  history.replaceState(null, "", "#" + id);
}

function playNext() {
  const i = ids.indexOf(current);
  if (!playing || i >= ids.length - 1) { stopPlay(); return; }
  select(ids[i + 1], { fromPlay: true });
}
function stopPlay() {
  playing = false;
  clearTimeout(playTimer);
  $("[data-play]").textContent = "Recorrer todo";
}
$("[data-play]").addEventListener("click", () => {
  if (playing) { stopPlay(); return; }
  playing = true;
  $("[data-play]").textContent = "Detener";
  // Desde el principio: se regresa a la fila de un salto y camina todo el recorrido.
  pos = 0; place(0);
  select(ids[0], { fromPlay: true });
});
$("[data-prev]").addEventListener("click", () => select(ids[Math.max(0, ids.indexOf(current) - 1)]));
$("[data-next]").addEventListener("click", () => select(ids[Math.min(ids.length - 1, ids.indexOf(current) + 1)]));
$$(".pasos [data-step]").forEach((b) => b.addEventListener("click", () => select(b.dataset.step)));

place(0);
const fromHash = location.hash.slice(1);
if (ids.includes(fromHash)) select(fromHash);
else select(ids[0], { walk: false });

// ------------------------------------------------------------------ boleta de práctica

const b = data.boleta;
const writeIn = $("[data-writein]");
const out = { chip: $("[data-v-chip]"), title: $("[data-v-title]"), text: $("[data-v-text]"), cite: $("[data-v-cite]"), box: $("[data-veredicto]") };
const mini = $("[data-v-mini]");
const SHORT = { LGIPE: "LGIPE", CPEUM: "Constitución", "INE-2027": "INE" };

function marks() { return $$(".cuadro[aria-pressed='true']").map((x) => x.dataset.party); }

function verdict() {
  const r = judge(marks(), b, writeIn.value.trim() !== "");
  const o = b.outcomes[r.outcome];
  const name = r.outcome === "coalition" ? b.coalitions.find((c) => c.id === r.to).name
    : r.to ? b.parties.find((p) => p.id === r.to).name : "";
  out.chip.textContent = o.verdict;
  out.title.textContent = o.title.replace("{name}", name);
  out.text.textContent = o.text;
  out.cite.textContent = o.cite.map(([s, a]) => `${SHORT[s] ?? s}, ${a}`).join(" · ");
  out.box.dataset.verdict = o.gap ? "gap" : o.verdict === "nulo" ? "null" : "valid";
  // En el teléfono el veredicto queda debajo: un renglón dentro de la boleta lo adelanta.
  mini.textContent = out.title.textContent;
  mini.dataset.verdict = out.box.dataset.verdict;
}

$$(".cuadro").forEach((btn) => btn.addEventListener("click", () => {
  btn.setAttribute("aria-pressed", String(btn.getAttribute("aria-pressed") !== "true"));
  verdict();
}));
writeIn.addEventListener("input", verdict);
$$("[data-example]").forEach((btn) => btn.addEventListener("click", () => {
  const set = btn.dataset.example.split(" ").filter(Boolean);
  writeIn.value = "";
  $$(".cuadro").forEach((c) => c.setAttribute("aria-pressed", String(set.includes(c.dataset.party))));
  verdict();
}));
$("[data-clear]").addEventListener("click", () => {
  writeIn.value = "";
  $$(".cuadro").forEach((c) => c.setAttribute("aria-pressed", "false"));
  verdict();
});
// Estado inicial neutro: el veredicto aparece al tocar la boleta, no antes.
out.chip.textContent = "";
out.title.textContent = "Marca un cuadro para ver si tu voto vale.";
out.text.textContent = "";
out.cite.textContent = "";
out.box.dataset.verdict = "idle";
mini.textContent = "";
