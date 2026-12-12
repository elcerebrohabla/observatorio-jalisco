// «¿Qué no se vale en una elección?»: una situación a la vez. La persona dice si se vale o no;
// la tarjeta muestra el veredicto (delito, falta o se vale) con su artículo y lleva la cuenta
// de aciertos. Los textos ya vienen en la página; aquí solo se muestran y se ocultan.

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const cards = $$(".caso");
const answers = new Map();
let at = 0;

function score() {
  const done = answers.size;
  const hits = [...answers.values()].filter(Boolean).length;
  $("[data-marcador]").textContent = done ? `Acertaste ${hits} de ${done}` : "";
  if (done === cards.length) document.dispatchEvent(new CustomEvent("resultado", { detail: { text: `Acerté ${hits} de ${done} situaciones` } }));
}

function go(i) {
  at = Math.max(0, Math.min(cards.length - 1, i));
  cards.forEach((c, j) => { c.hidden = j !== at; });
  $$("[data-go]").forEach((b, j) => b.setAttribute("aria-current", j === at ? "step" : "false"));
  $("[data-prev]").disabled = at === 0;
  $("[data-next]").textContent = at === cards.length - 1 ? "Volver al inicio" : "Siguiente";
}

function answer(card, guess) {
  const i = +card.dataset.caso;
  const ok = (guess === "vale") === (card.dataset.verdict === "vale");
  answers.set(i, ok);
  $$(".opcion", card).forEach((b) => {
    b.disabled = true;
    b.classList.toggle("is-picked", b.dataset.guess === guess);
  });
  $("[data-acierto]", card).textContent = ok ? "Acertaste." : "No era así.";
  $(".caso-respuesta", card).hidden = false;
  $(`[data-go="${i}"]`).classList.add(ok ? "is-ok" : "is-miss");
  score();
}

cards.forEach((c) => $$(".opcion", c).forEach((b) => b.addEventListener("click", () => answer(c, b.dataset.guess))));
$$("[data-go]").forEach((b) => b.addEventListener("click", () => go(+b.dataset.go)));
$("[data-prev]").addEventListener("click", () => go(at - 1));
$("[data-next]").addEventListener("click", () => go(at === cards.length - 1 ? 0 : at + 1));

go(0);
score();
