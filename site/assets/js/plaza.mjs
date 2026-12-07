// Portada: las figuritas llegan revueltas a la plaza y se acomodan en el hemiciclo.
// Solo decoración explicativa: posiciones finales escritas en el HTML; aquí solo se
// anima la llegada (CSSOM, sin estilos en línea en el HTML).

const seats = [...document.querySelectorAll(".plaza .seat")];
const still = matchMedia("(prefers-reduced-motion: reduce)");

// Posiciones de salida pseudoaleatorias pero fijas, para que cada visita se vea igual.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function arrive() {
  if (still.matches) return;
  seed = 7;
  seats.forEach((s) => {
    s.style.transition = "none";
    s.style.transform = `translate(${(rand() - 0.5) * 260}px, ${90 + rand() * 60}px)`;
    s.style.opacity = "0";
  });
  // Un cuadro después, cada una camina a su lugar con un pequeño retraso.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    seats.forEach((s, i) => {
      // Primero se sientan las de distrito; tras una pausa, las plurinominales.
      const delay = i * 16 + (s.classList.contains("role-pr") ? 350 : 0);
      s.style.transition = `transform 0.9s cubic-bezier(0.34, 1.4, 0.64, 1) ${delay}ms, opacity 0.3s ease-out ${delay}ms`;
      s.style.transform = "translate(0, 0)";
      s.style.opacity = "1";
    });
  }));
}

document.querySelector("[data-replay]")?.addEventListener("click", arrive);
arrive();
