// Menú (D-071): en todas las anchuras, un botón abre el panel con las piezas por grupo. Sin
// JavaScript, el panel se ve abierto; con él, la cabecera queda en data-menu="closed" y el
// botón lo abre y lo cierra. Se cierra con Escape o al tocar fuera.

const head = document.querySelector("[data-menu]");
const btn = head?.querySelector(".menu-btn");
const nav = head?.querySelector(".pieces-nav");

if (head && btn && nav) {
  const set = (open) => {
    head.dataset.menu = open ? "open" : "closed";
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".menu-label").textContent = open ? "Cerrar" : "Menú";
  };
  btn.hidden = false;
  set(false);
  btn.addEventListener("click", () => set(head.dataset.menu !== "open"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && head.dataset.menu === "open") { set(false); btn.focus(); }
  });
  document.addEventListener("click", (e) => { if (head.dataset.menu === "open" && !head.contains(e.target)) set(false); });
}
