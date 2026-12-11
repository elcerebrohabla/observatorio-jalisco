// «¿Cómo funciona el Poder Judicial?»: en «Los tribunales» se elige un edificio y se tiñe de
// lavanda; en «El camino de un amparo» la figurita sube por la escalinata de parada en parada.
// Las posiciones de pantalla vienen precalculadas en data-paths; todo va por atributos SVG.

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const wrap = $(".maqueta-wrap");
const stage = $("[data-maqueta]");
const walker = $("[data-walker]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => wrap.setAttribute("data-theme", dark.matches ? "dark" : "light");
theme();
dark.addEventListener("change", theme);

const PATHS = JSON.parse(stage.dataset.paths);
const J = await fetch(new URL("../../data/judicial/judicial.json", import.meta.url)).then((r) => r.json());

// ------------------------------------------------------------------ tribunales

function selectOrgan(id) {
  $$(".obj").forEach((g) => g.classList.toggle("is-on", g.dataset.organ === id));
  $$(".organos [data-organ]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.organ === id)));
  $$(".ficha").forEach((a) => { a.hidden = a.dataset.organ !== id; });
}
$$(".organos [data-organ]").forEach((b) => b.addEventListener("click", () => selectOrgan(b.dataset.organ)));
$$(".obj").forEach((g) => g.addEventListener("click", () => { setMode("tribunales"); selectOrgan(g.dataset.organ); }));

// ------------------------------------------------------------------ la figurita

const ORDER = ["persona", "juzgados", "colegiados", "scjn"];
let here = "persona", pt = PATHS.spots.persona, frame = 0;
// En pantallas angostas, en el modo amparo, la cámara sigue a la figurita (ventana de 440).
const svg = stage.querySelector("svg");
const full = svg.getAttribute("viewBox").split(" ").map(Number);
function camera(x, y) {
  if (svg.clientWidth >= 600 || wrap.dataset.modoActual !== "amparo") { svg.setAttribute("viewBox", full.join(" ")); return; }
  const w = 440, h = w * (full[3] / full[2]);
  const cx = Math.max(full[0] + w / 2, Math.min(full[0] + full[2] - w / 2, x));
  const cy = Math.max(full[1] + h / 2, Math.min(full[1] + full[3] - h / 2, y - 30));
  svg.setAttribute("viewBox", [cx - w / 2, cy - h / 2, w, h].map((v) => v.toFixed(1)).join(" "));
}
const place = ([x, y], bob = 0) => { walker.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - bob).toFixed(1)})`); camera(x, y); };
let resizeTimer = 0;
addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => place(pt), 150); });

function route(from, to) {
  const a = ORDER.indexOf(from), b = ORDER.indexOf(to);
  if (a === b) return [pt];
  const legs = [];
  if (b > a) for (let i = a; i < b; i++) legs.push(...PATHS[`${ORDER[i]}>${ORDER[i + 1]}`].slice(i === a ? 0 : 1));
  else for (let i = a; i > b; i--) legs.push(...[...PATHS[`${ORDER[i - 1]}>${ORDER[i]}`]].reverse().slice(i === a ? 0 : 1));
  return legs;
}
function walkTo(stop, done) {
  cancelAnimationFrame(frame);
  const pts = route(here, stop);
  here = stop;
  if (still.matches || pts.length < 2) { pt = PATHS.spots[stop]; place(pt); done?.(); return; }
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((s, l) => s + l, 0);
  let d = 0, last = 0, clock = 0;
  const tick = (t) => {
    const dt = last ? Math.min((t - last) / 1000, 0.2) : 0.016;
    last = t; clock += dt; d = Math.min(total, d + 150 * dt);
    let rest = d, i = 0;
    while (i < lens.length - 1 && rest > lens[i]) { rest -= lens[i]; i++; }
    const f = lens[i] ? rest / lens[i] : 1;
    pt = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
    const moving = d < total;
    place(pt, moving ? Math.abs(Math.sin(clock * 13)) * 2 : 0);
    if (moving) frame = requestAnimationFrame(tick); else { frame = 0; done?.(); }
  };
  frame = requestAnimationFrame(tick);
}

// ------------------------------------------------------------------ amparo

let step = 0, playing = false, playTimer = 0;
function show(i, { fromPlay = false } = {}) {
  if (!fromPlay) stopPlay();
  step = i;
  const s = J.amparo.steps[i];
  $$(".pasos [data-step]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.step === i)));
  $$(".paso").forEach((a) => { a.hidden = +a.dataset.step !== i; });
  $$(".obj").forEach((g) => g.classList.toggle("is-on", g.dataset.organ === s.stop));
  $("[data-prev]").disabled = i === 0;
  $("[data-next]").disabled = i === J.amparo.steps.length - 1;
  walkTo(s.stop, fromPlay ? () => { playTimer = setTimeout(next, 1700); } : null);
}
function next() { if (!playing || step >= J.amparo.steps.length - 1) { stopPlay(); return; } show(step + 1, { fromPlay: true }); }
function stopPlay() { playing = false; clearTimeout(playTimer); $("[data-play]").textContent = "Recorrer todo"; }
$$(".pasos [data-step]").forEach((b) => b.addEventListener("click", () => show(+b.dataset.step)));
$("[data-prev]").addEventListener("click", () => show(Math.max(0, step - 1)));
$("[data-next]").addEventListener("click", () => show(Math.min(J.amparo.steps.length - 1, step + 1)));
$("[data-play]").addEventListener("click", () => {
  if (playing) { stopPlay(); return; }
  playing = true; $("[data-play]").textContent = "Detener";
  here = "persona"; pt = PATHS.spots.persona; place(pt);
  show(0, { fromPlay: true });
});

// ------------------------------------------------------------------ modos

function setMode(m) {
  $$("[data-modo]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.modo === m)));
  $$("[data-modo-panel]").forEach((p) => { p.hidden = p.dataset.modoPanel !== m; });
  wrap.dataset.modoActual = m;
  if (m === "amparo") show(step); else { stopPlay(); selectOrgan($(".organos [aria-pressed='true']")?.dataset.organ ?? "scjn"); }
  place(pt);
}
$$("[data-modo]").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.modo)));

place(pt);
setMode(location.hash === "#amparo" ? "amparo" : "tribunales");
