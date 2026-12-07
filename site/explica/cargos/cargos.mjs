// Maqueta de «¿Qué hace cada cargo?»: tocar un edificio (o su pestaña) lo resalta,
// hace brincar a sus figuritas y muestra su ficha. Sin estilos en línea: todo es por
// clases y atributos.

const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const wrap = document.querySelector(".maqueta-wrap");
const dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => wrap.setAttribute("data-theme", dark.matches ? "dark" : "light");
theme();
dark.addEventListener("change", theme);

const ids = $$('[role="tab"]').map((t) => t.dataset.cargo);

function select(id, { focus = false } = {}) {
  $$('[role="tab"]').forEach((t) => {
    const on = t.dataset.cargo === id;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    if (on && focus) t.focus();
  });
  $$(".ficha").forEach((f) => { f.hidden = f.dataset.cargo !== id; });
  $$(".bldg").forEach((b) => b.classList.toggle("is-on", b.dataset.cargo === id));
  $$(".crowd").forEach((c) => {
    const on = c.dataset.cargo === id;
    c.classList.toggle("is-on", on);
    if (on) {
      c.classList.remove("hop");
      void c.getBoundingClientRect();
      c.classList.add("hop");
    }
  });
  history.replaceState(null, "", "#" + id);
  frame(id);
}

// En pantallas angostas la maqueta entera queda diminuta: la cámara se acerca al
// edificio elegido y a sus figuritas. En escritorio se ve la plaza completa.
const svg = document.querySelector("[data-maqueta] svg");
const full = svg.getAttribute("viewBox");
let current = null;
function frame(id = current) {
  current = id;
  if (svg.clientWidth >= 600) {
    svg.setAttribute("viewBox", full);
    return;
  }
  const parts = [svg.querySelector('.bldg[data-cargo="' + id + '"]'), svg.querySelector('.crowd[data-cargo="' + id + '"]')];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const el of parts) {
    const b = el.getBBox();
    x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
    x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
  }
  const pad = 14;
  const w = x1 - x0 + pad * 2, h = Math.max(y1 - y0 + pad * 2, w * 0.62);
  const cy = (y0 + y1) / 2;
  svg.setAttribute("viewBox", [x0 - pad, cy - h / 2, w, h].map((v) => v.toFixed(1)).join(" "));
}
let resizeTimer = 0;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => frame(), 150);
});

$$('[role="tab"]').forEach((t) => {
  t.addEventListener("click", () => select(t.dataset.cargo));
  t.addEventListener("keydown", (e) => {
    const i = ids.indexOf(t.dataset.cargo);
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      select(ids[(i + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length], { focus: true });
    }
  });
});
$$(".bldg").forEach((b) => {
  b.addEventListener("click", () => select(b.dataset.cargo));
  b.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      select(b.dataset.cargo);
    }
  });
});

const fromHash = location.hash.slice(1);
select(ids.includes(fromHash) ? fromHash : "ayuntamiento");
