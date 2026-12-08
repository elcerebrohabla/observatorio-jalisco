// «¿Cómo se reparte el poder?»: al elegir una casilla, su edificio se tiñe de lavanda, los
// que vigila de rosa, y la figurita brinca hasta él. Todo va por clases y atributos SVG.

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
const data = await fetch(new URL("../../data/poderes/poderes.json", import.meta.url)).then((r) => r.json());

let pos = null, anim = 0;
function place([x, y], lift = 0) { walker.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - lift).toFixed(1)})`); }
function hop(to) {
  cancelAnimationFrame(anim);
  if (!pos || still.matches) { pos = to; place(to); return; }
  const from = pos, t0 = performance.now(), dur = 520;
  const step = (t) => {
    const f = Math.min(1, (t - t0) / dur), e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
    place([from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e], Math.sin(Math.PI * f) * 22);
    if (f < 1) anim = requestAnimationFrame(step); else pos = to;
  };
  anim = requestAnimationFrame(step);
}

function select(id, { scroll = false } = {}) {
  const cell = data.cells[id];
  if (!cell) return;
  const targets = new Set(cell.checks.flatMap((c) => c.targets));
  $$(".obj").forEach((g) => {
    g.classList.toggle("is-on", g.dataset.cell === id);
    g.classList.toggle("is-check", targets.has(g.dataset.cell));
  });
  $$(".reticula [data-cell]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.cell === id));
    b.classList.toggle("is-check", targets.has(b.dataset.cell));
  });
  $$(".ficha").forEach((a) => { a.hidden = a.dataset.cell !== id; });
  hop(spots[id]);
  history.replaceState(null, "", "#" + id);
  if (scroll) $(`.ficha[data-cell="${id}"]`).scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" });
}

$$(".obj").forEach((g) => g.addEventListener("click", () => select(g.dataset.cell)));
$$(".reticula [data-cell]").forEach((b) => b.addEventListener("click", () => select(b.dataset.cell)));
$$(".target").forEach((b) => b.addEventListener("click", () => {
  select(b.dataset.go);
  stage.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "center" });
}));

const fromHash = location.hash.slice(1);
select(data.cells[fromHash] ? fromHash : "federal-legislativo");
