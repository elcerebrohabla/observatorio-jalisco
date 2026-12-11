// «¿Qué son los órganos autónomos?»: se elige un órgano y se tiñe de lavanda; los Poderes que
// participan en nombrar a sus integrantes, de rosa. En «Los que se extinguieron» se elige un
// terreno vacío. Todo va por clases y atributos; los textos ya vienen en la página.

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const wrap = $(".maqueta-wrap");
const dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => wrap.setAttribute("data-theme", dark.matches ? "dark" : "light");
theme();
dark.addEventListener("change", theme);

const A = await fetch(new URL("../../data/autonomos/autonomos.json", import.meta.url)).then((r) => r.json());
const BY = Object.fromEntries(A.organs.map((o) => [o.id, o.by]));
const GONE = new Set(A.gone.organs.map((o) => o.id));
const chosen = { hoy: "ine", extintos: "inai" };

function select(id) {
  const by = BY[id] ?? [];
  $$(".obj[data-organ]").forEach((g) => g.classList.toggle("is-on", g.dataset.organ === id));
  $$(".obj[data-poder]").forEach((g) => g.classList.toggle("is-check", by.includes(g.dataset.poder)));
  $$(".organos [data-organ]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.organ === id)));
  $$(".ficha").forEach((a) => { a.hidden = a.dataset.organ !== id; });
  chosen[GONE.has(id) ? "extintos" : "hoy"] = id;
}

function setMode(m) {
  $$("[data-modo]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.modo === m)));
  $$("[data-modo-panel]").forEach((p) => { p.hidden = p.dataset.modoPanel !== m; });
  wrap.dataset.modoActual = m;
  select(chosen[m]);
}

$$(".organos [data-organ]").forEach((b) => b.addEventListener("click", () => select(b.dataset.organ)));
$$(".obj[data-organ]").forEach((g) => g.addEventListener("click", () => {
  const id = g.dataset.organ;
  chosen[GONE.has(id) ? "extintos" : "hoy"] = id;
  setMode(GONE.has(id) ? "extintos" : "hoy");
}));
$$("[data-modo]").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.modo)));

setMode(location.hash === "#extintos" ? "extintos" : "hoy");
