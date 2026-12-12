// «¿Qué voto donde vivo?»: eliges tu estado y aparecen tus boletas, como un abanico en la
// mano de la figurita. Todo el texto viene de los datos y se pone con textContent.

import { ballots, municipalCase, norm } from "./boletas.mjs";

const $ = (s, el = document) => el.querySelector(s);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

const [data, mun, ine] = await Promise.all([
  fetch(new URL("../../data/donde-vivo/donde-vivo.json", import.meta.url)).then((r) => r.json()),
  fetch(new URL("../../data/donde-vivo/municipios.json", import.meta.url)).then((r) => r.json()),
  fetch(new URL("../../data/cargos/ine-2027.json", import.meta.url)).then((r) => r.json()),
]);

const SHORT = { "INE-2027": "INE", CPEUM: "Constitución" };
const shortOf = (src) => SHORT[src] ?? mun.sources[src]?.name.split(",")[0] ?? src;
const citeText = (list) => list.map(([s, a]) => `${shortOf(s)}, ${a}`).join(" · ");
const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const bySlug = Object.fromEntries(Object.keys(ine.entidades).map((s) => [slug(s), s]));
const fill = (text, counts) => text.replace(/\{([^}]+)\}/g, (_, k) => (counts[k] ?? 0).toLocaleString("es-MX"));
const num = ["Una", "Dos", "Tres", "Cuatro", "Cinco", "Seis"];

const select = $("[data-estado]");
const title = $("[data-title]");
const list = $("[data-boletas]");
const fan = $("[data-abanico]");
const ex = $("[data-excepciones]");

function render(state) {
  list.replaceChildren();
  fan.replaceChildren();
  ex.replaceChildren();
  ex.hidden = true;
  if (!state) { title.textContent = "Elige tu estado para ver tus boletas."; return; }
  const bs = ballots(ine.entidades[state]);
  // El INE publica cargos por entidad, no boletas: cuántas boletas imprime cada estado lo
  // decide su instituto electoral, así que aquí se cuentan elecciones.
  title.textContent = `En ${state} hay ${num[bs.length - 1]?.toLowerCase() ?? bs.length} elecciones el 6 de junio.`;
  bs.forEach((b, i) => {
    const info = data.ballots[b.id];
    fan.append(el("span", `carta carta-${i + 1} de-${bs.length}`, info.name));
    const li = el("li", "boleta");
    li.append(el("span", "boleta-n", String(i + 1)));
    const body = el("div", "boleta-body");
    body.append(el("h3", null, info.name), el("p", null, fill(info.text, b.counts)), el("span", "cite", citeText(info.cite)));
    if (info.link) {
      const a = el("a", "boleta-link", "Qué hace este cargo");
      a.href = `../cargos/#${info.link}`;
      body.append(a);
    }
    li.append(body);
    list.append(li);
  });
  renderExceptions(state, bs.some((b) => b.id === "ayuntamiento"));
}

function renderExceptions(state, hasAyto) {
  const r = mun.states[state];
  if (!r || !hasAyto) return;
  ex.hidden = false;
  ex.append(el("h3", null, "Municipios sin boleta de ayuntamiento"));
  if (r.partidos) {
    ex.append(el("p", null, r.text), el("span", "cite", citeText(r.cite)));
    const id = "municipio";
    const lab = el("label", "mun-label", "¿Tu municipio vota ayuntamiento por partidos?");
    lab.htmlFor = id;
    const input = el("input", "mun-input");
    Object.assign(input, { id, type: "text", autocomplete: "off", placeholder: "Escribe tu municipio" });
    input.setAttribute("list", "municipios-pp");
    const dl = el("datalist");
    dl.id = "municipios-pp";
    for (const p of r.partidos) { const o = el("option"); o.value = p.nombre; dl.append(o); }
    const out = el("p", "mun-out");
    out.setAttribute("aria-live", "polite");
    input.addEventListener("input", () => {
      const v = input.value.trim();
      if (norm(v).length < 3) { out.textContent = ""; out.removeAttribute("data-kind"); return; }
      const c = municipalCase(state, v, mun.states);
      if (c.reason === "homonimo") { out.textContent = c.text; out.dataset.kind = "no"; }
      else if (c.ballot) { out.textContent = `${v} elige ayuntamiento por partidos: el 6 de junio tendrás boleta de ayuntamiento.`; out.dataset.kind = "si"; }
      else { out.textContent = `No encontramos ese nombre entre los ${r.partidos.length} municipios que eligen por partidos según el IEEPCO. Si tu municipio no está en la lista, elige a su ayuntamiento por sistemas normativos y el 6 de junio no hay esa boleta. Si crees que es un error de nombre, elige tu municipio de la lista.`; out.dataset.kind = "no"; }
    });
    ex.append(lab, input, dl, out);
    return;
  }
  const ul = el("ul", "ex-list");
  for (const x of r.sin_boleta) {
    const li = el("li");
    li.append(el("b", null, x.nombre), document.createTextNode(`. ${x.text}`), el("span", "cite", citeText(x.cite)));
    ul.append(li);
  }
  ex.append(el("p", null, "En estos municipios no hay boleta de ayuntamiento el 6 de junio."), ul);
}

select.addEventListener("change", () => {
  const s = bySlug[select.value];
  render(s);
  history.replaceState(null, "", s ? `#${select.value}` : location.pathname);
});

const fromHash = location.hash.slice(1);
if (bySlug[fromHash]) { select.value = fromHash; render(bySlug[fromHash]); }
