// «¿Cómo se cuenta y se cuida tu voto?»: la figurita lleva el paquete electoral por la calle de
// parada en parada y el lugar de cada paso se tiñe de lavanda. Las posiciones de pantalla vienen
// precalculadas en data-paths; todo va por atributos SVG.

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
const C = await fetch(new URL("../../data/conteo/conteo.json", import.meta.url)).then((r) => r.json());
// La llegada y la sala son la misma puerta del consejo distrital.
const BUILDING = { casilla: "casilla", llegada: "sala", prep: "prep", bodega: "bodega", sala: "sala" };

// ------------------------------------------------------------------ la figurita

const ORDER = ["casilla", "llegada", "prep", "bodega", "sala"];
let here = "casilla", pt = PATHS.spots.casilla, frame = 0;
// En pantallas angostas la cámara sigue a la figurita (ventana de 440).
const svg = stage.querySelector("svg");
const full = svg.getAttribute("viewBox").split(" ").map(Number);
function camera(x, y) {
  if (svg.clientWidth >= 600) { svg.setAttribute("viewBox", full.join(" ")); return; }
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
    last = t; clock += dt; d = Math.min(total, d + 280 * dt);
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

// ------------------------------------------------------------------ pasos

let step = 0, playing = false, playTimer = 0;
function show(i, { fromPlay = false } = {}) {
  if (!fromPlay) stopPlay();
  step = i;
  const s = C.steps[i];
  $$(".pasos [data-step]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.step === i)));
  $$(".paso").forEach((a) => { a.hidden = +a.dataset.step !== i; });
  $$(".obj").forEach((g) => g.classList.toggle("is-on", g.dataset.place === BUILDING[s.place]));
  $("[data-prev]").disabled = i === 0;
  $("[data-next]").disabled = i === C.steps.length - 1;
  walkTo(s.place, fromPlay ? () => { playTimer = setTimeout(next, 2200); } : null);
}
function next() { if (!playing || step >= C.steps.length - 1) { stopPlay(); return; } show(step + 1, { fromPlay: true }); }
function stopPlay() { playing = false; clearTimeout(playTimer); $("[data-play]").textContent = "Recorrer todo"; }
$$(".pasos [data-step]").forEach((b) => b.addEventListener("click", () => show(+b.dataset.step)));
$("[data-prev]").addEventListener("click", () => show(Math.max(0, step - 1)));
$("[data-next]").addEventListener("click", () => show(Math.min(C.steps.length - 1, step + 1)));
$("[data-play]").addEventListener("click", () => {
  if (playing) { stopPlay(); return; }
  playing = true; $("[data-play]").textContent = "Detener";
  here = "casilla"; pt = PATHS.spots.casilla; place(pt);
  show(0, { fromPlay: true });
});

place(pt);
show(0);
