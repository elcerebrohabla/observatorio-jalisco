// Kit: imprimir una ficha o todas. Para una sola, marca la ficha y deja que la hoja de
// estilos de impresión oculte las demás; al terminar, quita la marca.

const root = document.documentElement;

function clear() {
  delete root.dataset.imprimir;
  for (const el of document.querySelectorAll(".ficha.is-print")) el.classList.remove("is-print");
}

for (const btn of document.querySelectorAll("[data-imprimir]")) {
  btn.addEventListener("click", () => {
    clear();
    const id = btn.dataset.imprimir;
    if (id !== "todas") {
      root.dataset.imprimir = "una";
      document.querySelector(`[data-ficha="${CSS.escape(id)}"]`)?.classList.add("is-print");
    }
    window.print();
  });
}
addEventListener("afterprint", clear);
