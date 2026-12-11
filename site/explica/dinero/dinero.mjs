// «¿De dónde sale el dinero de los partidos?»: dibuja el reparto que calcula reparto.mjs.
// Los anchos de las barras van por CSSOM; los textos, con textContent.

import { bolsas, moneyShare } from "./reparto.mjs";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const D = await fetch(new URL("../../data/dinero/dinero.json", import.meta.url)).then((r) => r.json());
const pct = (x) => `${(x * 100).toLocaleString("es-MX", { maximumFractionDigits: 1 })}\u00a0%`;
const mdp = (x) => `${Math.round(x / 1e6).toLocaleString("es-MX")} millones de pesos`;

let scenario = D.scenarios[0].id, kind = "intermedia";

function draw() {
  const sc = D.scenarios.find((s) => s.id === scenario);
  const b = bolsas(D.example.padron, D.example.uma, sc.parties, kind);
  const max = Math.max(...b.ordinary.parties.map((p) => p.total));
  const shares = moneyShare(b.ordinary);

  $("[data-titulo]").textContent = sc.title;
  for (const p of b.ordinary.parties) {
    const row = $(`.fila[data-party="${p.id}"]`);
    $(".igual", row).style.setProperty("width", `${(p.equal / max) * 100}%`);
    $(".votos", row).style.setProperty("width", `${(p.byVote / max) * 100}%`);
    const s = shares.find((x) => x.id === p.id);
    $("[data-votes]", row).textContent = `${pct(s.votes)} de los votos`;
    $("[data-money]", row).textContent = `${pct(s.money)} del dinero`;
  }
  const small = shares.reduce((a, x) => (x.votes < a.votes ? x : a));
  const big = shares.reduce((a, x) => (x.votes > a.votes ? x : a));
  $("[data-hallazgo]").textContent = `El Partido ${small.id} tuvo ${pct(small.votes)} de los votos y recibe ${pct(small.money)} del dinero ordinario; el Partido ${big.id} tuvo ${pct(big.votes)} y recibe ${pct(big.money)}.`;

  $('[data-bolsa="ordinary"] [data-monto]').textContent = mdp(b.ordinary.total);
  $('[data-bolsa="campaign"] [data-monto]').textContent = `${mdp(b.campaign.total)} (${pct(b.campaign.rate)} de lo ordinario)`;
  $('[data-bolsa="specific"] [data-monto]').textContent = mdp(b.specific.total);

  $$("[data-scenario]").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.scenario === scenario)));
  $$("[data-kind]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.kind === kind)));
}

$$("[data-scenario]").forEach((x) => x.addEventListener("click", () => { scenario = x.dataset.scenario; draw(); }));
$$("[data-kind]").forEach((x) => x.addEventListener("click", () => { kind = x.dataset.kind; draw(); }));
draw();
