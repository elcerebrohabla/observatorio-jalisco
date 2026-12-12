// «Compártelo» (D-078): arma los enlaces a cada red con la dirección de la página abierta y
// el título de la pieza. Sin scripts ni recursos de terceros: son enlaces normales.
// La lógica de las URL está en share-urls.mjs, probada en Node.

import { shareUrl } from "./share-urls.mjs";

for (const box of document.querySelectorAll("[data-compartir]")) {
  const text = box.dataset.text;
  const url = location.origin + location.pathname;
  let current = text;
  const arma = (t) => {
    current = t;
    for (const a of box.querySelectorAll("[data-red]")) a.href = shareUrl(a.dataset.red, url, t);
  };
  arma(text);

  const aviso = box.querySelector("[data-aviso]");
  const say = (msg) => { aviso.textContent = msg; };

  const nativo = box.querySelector("[data-nativo]");
  if (navigator.share) {
    nativo.hidden = false;
    nativo.addEventListener("click", () => navigator.share({ title: text, text: current, url }).catch(() => {}));
  }

  box.querySelector("[data-copiar]").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(url);
      say("Enlace copiado.");
    } catch {
      say(`Copia este enlace: ${url}`);
    }
  });

  // Compartir un resultado: repaso.mjs y las piezas con preguntas avisan con «resultado»;
  // el texto lleva solo el puntaje, nunca las respuestas.
  document.addEventListener("resultado", (ev) => {
    const t = `${ev.detail.text} en «${text}». ¿Cuántas aciertas tú?`;
    arma(t);
    say(`Si compartes, va tu resultado: ${t}`);
  });

  box.hidden = false;
}
