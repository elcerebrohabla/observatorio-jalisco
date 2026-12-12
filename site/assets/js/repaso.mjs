// «Comprueba lo que aprendiste» (D-077): al tocar una opción se marca si es correcta y se
// abre la explicación con su artículo. Sin JavaScript, cada respuesta queda en un
// desplegable. No se guarda nada.

const box = document.querySelector("[data-repaso]");

if (box) {
  box.classList.add("is-js");
  const preguntas = [...box.querySelectorAll(".pregunta")];
  const cuenta = box.querySelector("[data-repaso-cuenta]");
  let hechas = 0, bien = 0;

  for (const p of preguntas) {
    const answer = Number(p.dataset.answer);
    const porque = p.querySelector(".porque");
    const buttons = [...p.querySelectorAll("[data-opt]")];
    for (const b of buttons) {
      b.addEventListener("click", () => {
        const ok = Number(b.dataset.opt) === answer;
        for (const x of buttons) {
          x.disabled = true;
          if (Number(x.dataset.opt) === answer) x.classList.add("is-ok");
        }
        b.setAttribute("aria-pressed", "true");
        if (!ok) b.classList.add("is-no");
        const v = document.createElement("p");
        v.className = ok ? "veredicto is-ok" : "veredicto is-no";
        v.textContent = ok ? "Correcto." : "No exactamente.";
        porque.prepend(v);
        porque.open = true;
        p.classList.add("is-done");
        hechas += 1;
        if (ok) bien += 1;
        if (hechas === preguntas.length) {
          cuenta.textContent = `Acertaste ${bien} de ${preguntas.length}.`;
          document.dispatchEvent(new CustomEvent("resultado", { detail: { text: `Acerté ${bien} de ${preguntas.length} preguntas` } }));
        }
      }, { once: true });
    }
  }
}
