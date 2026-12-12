// Glosario: filtra los términos mientras se escribe. Muestra u oculta nodos ya escritos en
// la página; no inserta HTML.

import { matches } from "./buscar.mjs";

const input = document.querySelector("#buscar");
const items = [...document.querySelectorAll("[data-termino]")].map((el) => ({
  el,
  term: el.querySelector("dt").textContent,
  def: el.querySelector("dd p").textContent,
}));
const letras = [...document.querySelectorAll("[data-letra]")];
const cuenta = document.querySelector("[data-cuenta]");
const vacio = document.querySelector("[data-vacio]");

function filter() {
  let n = 0;
  for (const it of items) {
    const on = matches(it, input.value);
    it.el.hidden = !on;
    if (on) n += 1;
  }
  for (const L of letras) L.hidden = !L.querySelector("[data-termino]:not([hidden])");
  cuenta.textContent = n === 1 ? "1 término" : `${n} términos`;
  vacio.hidden = n > 0;
}
input.addEventListener("input", filter);

// Si alguien llega con un ancla, se marca el término.
function mark() {
  for (const it of items) it.el.classList.toggle("is-on", `#${it.el.id}` === location.hash);
}
addEventListener("hashchange", mark);
mark();
