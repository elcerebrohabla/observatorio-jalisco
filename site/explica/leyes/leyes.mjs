// «¿Cómo se hace una ley?»: la figurita lleva el proyecto de parada en parada por la calle de
// la maqueta. Las posiciones de pantalla vienen precalculadas en data-spots; aquí solo se
// interpolan. Todo movimiento va por atributos SVG.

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

const spots = JSON.parse(stage.dataset.spots);
const data = await fetch(new URL("../../data/leyes/leyes.json", import.meta.url)).then((r) => r.json());

// Orden fijo y salteado para encender congresos locales: ninguno es un estado en particular.
const LEG_ORDER = [3, 20, 9, 27, 14, 1, 24, 6, 17, 30, 11, 22, 0, 13, 28, 8, 19, 5, 25, 15, 2, 31, 10, 21, 7, 29, 12, 23, 4, 18, 26, 16];

// ------------------------------------------------------------------ la figurita

let here = "iniciativa", pt = spots.iniciativa.at, frame = 0, legTimers = [];
// En pantallas angostas la cámara sigue a la figurita con una ventana de 440 unidades.
const svg = stage.querySelector("svg");
const full = svg.getAttribute("viewBox").split(" ").map(Number);
function camera(x, y) {
  if (svg.clientWidth >= 600) { svg.setAttribute("viewBox", full.join(" ")); return; }
  const w = 440, h = w * (full[3] / full[2]);
  const cx = Math.max(full[0] + w / 2, Math.min(full[0] + full[2] - w / 2, x));
  const cy = Math.max(full[1] + h / 2, Math.min(full[1] + full[3] - h / 2, y - 20));
  svg.setAttribute("viewBox", [cx - w / 2, cy - h / 2, w, h].map((v) => v.toFixed(1)).join(" "));
}
const place = ([x, y], bob = 0) => { walker.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - bob).toFixed(1)})`); camera(x, y); };
let resizeTimer = 0;
addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => place(pt), 150); });

function pathTo(stop) {
  const a = spots[here], b = spots[stop];
  const pts = [pt, a.street, b.street, b.at];
  return pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.5);
}

function walkTo(stop, done) {
  cancelAnimationFrame(frame);
  const pts = pathTo(stop);
  here = stop;
  if (still.matches || pts.length < 2) { pt = spots[stop].at; place(pt); done?.(); return; }
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((s, l) => s + l, 0);
  let d = 0, last = 0, clock = 0;
  const tick = (t) => {
    const dt = last ? Math.min((t - last) / 1000, 0.2) : 0.016;
    last = t; clock += dt;
    d = Math.min(total, d + 170 * dt);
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

function lightLegs(n) {
  legTimers.forEach(clearTimeout); legTimers = [];
  $$(".leg").forEach((g) => g.classList.remove("is-yes"));
  if (!n) return;
  LEG_ORDER.slice(0, n).forEach((i, k) => {
    const on = () => $(`.leg[data-leg="${i}"]`).classList.add("is-yes");
    if (still.matches) on(); else legTimers.push(setTimeout(on, 120 * k));
  });
}

// ------------------------------------------------------------------ recorridos

let route = data.routes[0], step = 0, playing = false, playTimer = 0;

function show(i, { fromPlay = false } = {}) {
  if (!fromPlay) stopPlay();
  step = i;
  const s = route.steps[i];
  const box = $(`.ruta[data-route="${route.id}"]`);
  $$("[data-step]", box).forEach((el) => {
    if (el.tagName === "BUTTON") el.setAttribute("aria-pressed", String(+el.dataset.step === i));
    else el.hidden = +el.dataset.step !== i;
  });
  const lit = s.stop === "congreso" ? ["origen", "revisora"] : [s.stop];
  $$(".obj").forEach((g) => g.classList.toggle("is-on", lit.includes(g.dataset.obj)));
  lightLegs(route.steps.slice(0, i + 1).reduce((n, x) => x.approve ?? n, 0));
  $("[data-prev]").disabled = i === 0;
  $("[data-next]").disabled = i === route.steps.length - 1;
  walkTo(s.stop, fromPlay ? () => { playTimer = setTimeout(next, s.approve ? 2800 : 1500); } : null);
}

function next() {
  if (!playing || step >= route.steps.length - 1) { stopPlay(); return; }
  show(step + 1, { fromPlay: true });
}
function stopPlay() { playing = false; clearTimeout(playTimer); $("[data-play]").textContent = "Recorrer todo"; }

function pick(id) {
  stopPlay();
  route = data.routes.find((r) => r.id === id) ?? data.routes[0];
  $$(".rutas [data-route]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.route === route.id)));
  $$(".ruta").forEach((s) => { s.hidden = s.dataset.route !== route.id; });
  history.replaceState(null, "", "#" + route.id);
  show(0);
}

$$(".rutas [data-route]").forEach((b) => b.addEventListener("click", () => pick(b.dataset.route)));
$$(".ruta .pasos [data-step]").forEach((b) => b.addEventListener("click", () => show(+b.dataset.step)));
$("[data-prev]").addEventListener("click", () => show(Math.max(0, step - 1)));
$("[data-next]").addEventListener("click", () => show(Math.min(route.steps.length - 1, step + 1)));
$("[data-play]").addEventListener("click", () => {
  if (playing) { stopPlay(); return; }
  playing = true;
  $("[data-play]").textContent = "Detener";
  here = "iniciativa"; pt = spots.iniciativa.at; place(pt);
  show(0, { fromPlay: true });
});

place(pt);
pick(location.hash.slice(1));
