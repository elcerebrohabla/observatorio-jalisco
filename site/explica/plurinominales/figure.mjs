// Figura «Votos contra curules»: arriba cómo votó la gente, abajo cómo queda la Cámara.
// Dos fuentes: ejemplos con partidos ficticios (calculados con rp.mjs) y elecciones
// reales (cifras oficiales del INE, sin recalcular). Las cifras salen de bars.mjs, lógica
// pura probada en test/bars.test.mjs. Los anchos se ponen por CSSOM: la CSP del sitio no
// permite estilos en línea en el HTML.

import { bars, compute, crowd, fromElection, MODES, summary } from "./bars.mjs";
import { SCENARIOS } from "./scenarios.mjs";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const pct = (x) => (x * 100).toFixed(1) + "%";
const round = (x) => Math.round(x * 100) + "%";
const fmt = new Intl.NumberFormat("es-MX");
const date = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const load = (path) => fetch(new URL(path, import.meta.url)).then((r) => r.json());
const [rules, hist] = await Promise.all([load("../../data/rules/camara-diputados.json"), load("../../data/history/camara-diputados.json")]);
const ELECTIONS = hist.elections;

const isElection = (id) => ELECTIONS.some((e) => String(e.year) === id);
const state = { source: SCENARIOS[0].id, mode: MODES.districts, shareA: null };

// Una vista se puede compartir: ?escenario=tope8&vista=completa. Solo valores conocidos.
const params = new URLSearchParams(location.search);
const wanted = params.get("escenario");
if (SCENARIOS.some((s) => s.id === wanted) || isElection(wanted)) state.source = wanted;
if (params.get("vista") === "completa") state.mode = MODES.full;

function syncUrl() {
  const q = new URLSearchParams({ escenario: state.source, vista: state.mode === MODES.full ? "completa" : "distritos" });
  history.replaceState(null, "", "?" + q);
}

function current() {
  const e = ELECTIONS.find((x) => String(x.year) === state.source);
  if (e) return { res: fromElection(e), election: e, title: `Cámara ${e.period}, según el acuerdo de asignación del INE` };
  const s = SCENARIOS.find((x) => x.id === state.source);
  return { res: compute(s, rules, state.shareA), election: null, title: s.title };
}

// Los segmentos se crean según los partidos de la vista; si son los mismos, solo cambian
// de ancho y se animan.
function segments(bar, ids, chamber) {
  const el = $(`[data-bar="${bar}"]`);
  const key = ids.join("|");
  if (el.dataset.key !== key) {
    el.dataset.key = key;
    const segs = ids.map((id, i) => {
      const seg = document.createElement("div");
      seg.className = `seg ${chamber ? "seg-seats" : "seg-vote"}`;
      seg.dataset.i = String(i);
      if (chamber) {
        const parts = document.createElement("span");
        parts.className = "parts";
        parts.append(Object.assign(document.createElement("span"), { className: "part-district" }), Object.assign(document.createElement("span"), { className: "part-pr" }));
        seg.append(parts);
      }
      seg.append(Object.assign(document.createElement("span"), { className: "seg-id" }), Object.assign(document.createElement("span"), { className: "seg-val" }));
      return seg;
    });
    const majority = $(".majority", el);
    el.replaceChildren(...segs, ...(majority ? [majority] : []));
    const svg = $("[data-bands]");
    svg.replaceChildren(...ids.map(() => document.createElementNS("http://www.w3.org/2000/svg", "polygon")));
  }
  return $$(".seg", el);
}

function render() {
  const { res, election, title } = current();
  const b = bars(res, state.mode);
  const ids = b.rows.map((r) => r.id);

  segments("votes", ids, false).forEach((seg, i) => {
    const r = b.rows[i];
    seg.style.width = (r.votes * 100) + "%";
    label(seg, r.id, round(r.votes), r.votes);
    seg.classList.toggle("is-out", !r.qualifies);
    seg.classList.toggle("is-other", r.other);
  });

  segments("chamber", ids, true).forEach((seg, i) => {
    const r = b.rows[i];
    seg.style.width = (r.chamber * 100) + "%";
    $(".part-district", seg).style.width = r.seats ? (r.majority / r.seats * 100) + "%" : "0";
    $(".part-pr", seg).style.width = r.seats ? (r.pr / r.seats * 100) + "%" : "0";
    label(seg, r.id, round(r.chamber), r.chamber);
    seg.classList.toggle("is-other", r.other);
  });

  // Bandas que unen a cada partido entre las dos barras.
  let v = 0, c = 0;
  $$("[data-bands] polygon").forEach((band, i) => {
    const r = b.rows[i];
    band.setAttribute("points", `${v * 100},0 ${(v + r.votes) * 100},0 ${(c + r.chamber) * 100},10 ${c * 100},10`);
    v += r.votes; c += r.chamber;
  });

  $("[data-majority-label]").textContent = `Mayoría: ${b.majority} de ${b.seatsTotal}`;
  $("[data-chamber-title]").textContent = state.mode === MODES.districts
    ? "Cámara si solo contaran los 300 distritos"
    : "Cámara completa: 300 de distrito + 200 plurinominales";
  $("[data-summary]").textContent = summary(res, state.mode);
  $("[data-note]").textContent = election
    ? "Cifras oficiales del INE. «Otros» reúne a los partidos sin plurinominales, las candidaturas independientes y los distritos que el acuerdo no desglosa por partido. Los votos se muestran sobre la votación válida; el tope de 8 puntos se mide sobre la votación nacional emitida, que no cuenta a los partidos sin plurinominales ni a las candidaturas independientes. Los colores marcan qué es cada pieza, no partidos."
    : "Los colores marcan qué es cada pieza, no partidos: los partidos A a E son ficticios y los números ilustran la regla, no una elección.";
  $("[data-scenario-title]").textContent = title;
  $$("[data-scenario]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.scenario === state.source)));
  $$("[data-mode]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.mode === state.mode)));

  const slider = $("#votes-a");
  $(".slider").hidden = Boolean(election);
  if (!election) {
    slider.value = String(Math.round(res.parties[0].votes / res.valid * 1000) / 10);
    $("#votes-a-out").textContent = pct(res.parties[0].votes / res.valid);
  }
  renderCrowd(res);
  renderTable(res);
  renderSource(election);
}

// Etiqueta dentro del segmento: se oculta la cifra, y luego el nombre, si no cabe en el
// ancho final del segmento (no en el de la animación).
function label(seg, id, value, share) {
  $(".seg-id", seg).textContent = id;
  $(".seg-val", seg).textContent = value;
  const px = seg.parentElement.clientWidth * share;
  seg.classList.toggle("is-narrow", px < 40);
  seg.classList.toggle("is-tiny", px < id.length * 9 + 6);
}

function renderTable(res) {
  // Se arma con nodos y textContent, nunca con innerHTML.
  const tbody = $("[data-seats] tbody");
  tbody.replaceChildren(...res.parties.map((p) => {
    const tr = document.createElement("tr");
    if (p.capped || !p.qualifies) tr.className = "is-focus";
    if (p.other) tr.classList.add("is-other");
    const limit = !p.qualifies ? ["No llega al 3%", "−3%"] : p.capped ? (p.cap === 300 ? ["Tope de 300", "Tope 300"] : ["Tope de 8 puntos", "Tope 8"]) : null;
    const name = res.election ? p.name : `Partido ${p.id}`;
    const cells = [["th", name], ["td", pct(p.votes / res.valid)], ["td", p.majority], ["td", p.other ? "—" : p.pr], ["td", p.total], ["td", pct(p.total / 500)], ["td", limit ? limit[0] : ""]];
    cells.forEach(([tag, text], k) => {
      const el = document.createElement(tag);
      if (k === 6 && limit) {
        // En el teléfono, la versión corta; la larga queda en el título.
        el.append(Object.assign(document.createElement("span"), { className: "name-long", textContent: limit[0] }),
          Object.assign(document.createElement("abbr"), { className: "name-short", textContent: limit[1], title: limit[0] }));
      } else if (k === 0 && res.election && !p.other) {
        // En el teléfono, siglas; el nombre completo queda en el título.
        const long = Object.assign(document.createElement("span"), { className: "name-long", textContent: name });
        const short = Object.assign(document.createElement("abbr"), { className: "name-short", textContent: p.id, title: name });
        el.append(long, short);
      } else el.textContent = String(text);
      if (tag === "th") el.scope = "row";
      if (k > 0 && k < 6) el.className = "num";
      tr.append(el);
    });
    return tr;
  }));
}

// La Cámara en figuritas, agrupadas por partido: primero las de distrito (lavanda) y
// luego las plurinominales (rosa). Cada cambio las vuelve a sentar con un brinco.
const still = matchMedia("(prefers-reduced-motion: reduce)");
function renderCrowd(res) {
  const box = $("[data-crowd]");
  const groups = crowd(res, state.mode).filter((g) => g.district + g.pr > 0);
  // Solo se vuelven a sentar si cambió algo (no al cambiar el tamaño de la ventana).
  const key = groups.map((g) => `${g.id}:${g.district}:${g.pr}`).join("|");
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  let n = 0;
  box.replaceChildren(...groups.map((g) => {
    const group = Object.assign(document.createElement("div"), { className: `crowd-group${g.other ? " is-other" : ""}` });
    group.append(Object.assign(document.createElement("span"), { className: "crowd-id", textContent: g.id }));
    const figs = Object.assign(document.createElement("div"), { className: "crowd-figs" });
    const roles = [...Array(g.district).fill("role-district"), ...Array(g.pr).fill("role-pr")];
    figs.append(...roles.map((role) => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 20 26");
      svg.setAttribute("class", `figurita ${role}${g.other ? " is-other" : ""}`);
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#figurita");
      svg.append(use);
      if (!still.matches) svg.style.animationDelay = `${Math.min(n++ * 6, 600)}ms`;
      return svg;
    }));
    group.append(figs);
    return group;
  }));
}

function renderSource(e) {
  const box = $("[data-source]");
  box.hidden = !e;
  if (!e) return;
  const p = document.createElement("p");
  p.append("Fuente: INE, acuerdo ");
  const a = document.createElement("a");
  a.textContent = e.agreement;
  if (/^https:\/\/dof\.gob\.mx\//.test(e.dof_url)) a.href = e.dof_url;
  p.append(a, `, publicado en el Diario Oficial el ${date.format(new Date(e.dof_date))}. Votación válida: ${fmt.format(e.valid_votes)} votos.`);
  const ul = document.createElement("ul");
  ul.append(...e.notes.map((n) => Object.assign(document.createElement("li"), { textContent: n })));
  box.replaceChildren(p, ul);
}

$$("[data-scenario]").forEach((btn) => btn.addEventListener("click", () => {
  state.source = btn.dataset.scenario;
  state.shareA = null;
  render();
  syncUrl();
}));
$$("[data-mode]").forEach((btn) => btn.addEventListener("click", () => {
  state.mode = btn.dataset.mode;
  render();
  syncUrl();
}));
$("#votes-a").addEventListener("input", (e) => {
  state.shareA = +e.target.value / 100;
  render();
});

render();
let resizeTimer = 0;
addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(render, 150); });
document.documentElement.classList.add("figure-ready");
