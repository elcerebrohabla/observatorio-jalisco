// «¿Cómo participar más allá del voto?»: pestañas de las cinco formas, la marca de «vamos
// aquí» en el camino a la casilla y los dos comprobadores. Las cuentas son de umbrales.mjs;
// los textos van con textContent y los anchos por CSSOM.

import { cuenta, currentStep, revocacion, RULES } from "./umbrales.mjs";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const pct = (x) => `${(x * 100).toLocaleString("es-MX", { maximumFractionDigits: 1 })}\u00a0%`;

// Pestañas: flechas, Inicio y Fin, como pide el patrón de ARIA.
const tabs = $$("[data-forma]");
function select(tab, focus = false) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    $(".figurita", t).classList.toggle("role-vote", on);
    $(".figurita", t).classList.toggle("role-district", !on);
    $(`#${t.getAttribute("aria-controls")}`).hidden = !on;
  }
  // Las secciones de abajo se muestran solo con el mecanismo al que pertenecen.
  const id = tab.dataset.forma;
  for (const s of $$("[data-for]")) s.hidden = !s.dataset.for.split(" ").includes(id);
  const pr = $(".pruebas");
  if (pr) pr.hidden = ![...pr.querySelectorAll("[data-for]")].some((x) => !x.hidden);
  if (focus) tab.focus();
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => select(t));
  t.addEventListener("keydown", (e) => {
    const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    select(tabs[(k + tabs.length) % tabs.length], true);
  });
});
select(tabs[0]);

// Camino a la casilla: el paso en el que va el calendario hoy.
const D = await fetch(new URL("../../data/participar/participar.json", import.meta.url)).then((r) => r.json());
const today = new Date();
const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
const now = currentStep(D.camino.steps, iso);
$$(".paso").forEach((p, i) => {
  p.classList.toggle("is-done", now === -1 || i < now);
  p.classList.toggle("is-on", i === now);
  $(".aqui", p).hidden = i !== now;
});

// ¿Alcanza la solicitud de revocación?
const share = $("#rev-share"), states = $("#rev-states");
function drawRevocacion() {
  const s = Number(share.value) / 100, n = Number(states.value);
  const r = revocacion({ share: s, states: n });
  $('[data-out="share"]').textContent = pct(s);
  $('[data-out="states"]').textContent = String(n);
  const total = $('[data-check="total"]'), st = $('[data-check="states"]');
  total.textContent = r.total ? `Llega al ${pct(RULES.revocacion)} del país` : `Le falta para el ${pct(RULES.revocacion)} del país`;
  st.textContent = r.states ? `Viene de ${RULES.revocacionStates} entidades o más` : `Viene de menos de ${RULES.revocacionStates} entidades`;
  total.classList.toggle("is-ok", r.total);
  st.classList.toggle("is-ok", r.states);
  const v = $('[data-veredicto="revocacion"]');
  v.textContent = r.ok ? "Alcanza: el INE verifica las firmas y convoca." : "No alcanza: hacen falta las dos condiciones.";
  v.classList.toggle("is-ok", r.ok);
}
share.addEventListener("input", drawRevocacion);
states.addEventListener("input", drawRevocacion);
drawRevocacion();

// ¿Cuenta el resultado?
const part = $("#part");
$(".umbral").style.setProperty("left", `${RULES.participation * 100}%`);
function drawParticipacion() {
  const p = Number(part.value) / 100;
  $('[data-out="part"]').textContent = pct(p);
  $(".lleno").style.setProperty("width", `${p * 100}%`);
  const ok = cuenta(p);
  const v = $('[data-veredicto="participacion"]');
  v.textContent = ok
    ? "Cuenta: la consulta obliga al Ejecutivo y al Legislativo federales, y la revocación es válida."
    : `No cuenta: hace falta que vote al menos el ${pct(RULES.participation)} de la lista.`;
  v.classList.toggle("is-ok", ok);
}
part.addEventListener("input", drawParticipacion);
drawParticipacion();
