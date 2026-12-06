// Lógica pura de las hojas de mapa: validación de datos, candidaturas, colores y cifras.
// Sin DOM ni MapLibre, para poder probarla en Node (test/core.test.mjs).

export const SCHEMA = 2;

// ---------------------------------------------------------------- texto seguro

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

/**
 * Valida el JSON de una hoja y escapa sus textos. Lanza un error si algo no tiene el
 * formato esperado: un archivo malformado o alterado se rechaza entero, nunca llega a
 * la página. Devuelve el mismo objeto, ya seguro para innerHTML.
 */
const META_TEXT = [
  "sheet", "number", "title", "election_day", "contest_label", "contest_label_plural",
  "source", "source_url", "source_retrieved", "official_total_source", "sections_tiles",
];
const META_INT = ["schema", "official_total_votes", "source_total_votes"];
const CONTEST_KINDS = new Set(["municipality", "local_district", "federal_district"]);
const own = (o, k) => o != null && Object.hasOwn(o, k);

export function sanitize(d) {
  const fail = (what) => { throw new Error("Datos inválidos: " + what); };
  const isInt = (x) => Number.isInteger(x) && x >= 0;
  const isColor = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);
  const isBounds = (b) => Array.isArray(b) && b.length === 4 && b.every(Number.isFinite);

  if (!d || typeof d !== "object") fail("no es un objeto");
  if (!d.meta || d.meta.schema !== SCHEMA) fail("versión de formato");
  // meta: solo campos conocidos; los textos se escapan y los enteros se validan.
  for (const k of Object.keys(d.meta)) {
    if (!META_TEXT.includes(k) && !META_INT.includes(k) && k !== "contest_kind") fail("campo de meta " + k);
  }
  for (const k of META_INT) if (!isInt(d.meta[k])) fail("meta." + k);
  if (!CONTEST_KINDS.has(d.meta.contest_kind)) fail("tipo de contienda");
  if (!/^tiles\/[a-z0-9-]+\.pmtiles$/.test(d.meta.sections_tiles)) fail("teselas");
  for (const k of META_TEXT) d.meta[k] = esc(d.meta[k] ?? "");

  if (!Array.isArray(d.candidacies) || !Array.isArray(d.colors) || !Array.isArray(d.leads)) fail("candidaturas");
  if (d.colors.length !== d.candidacies.length || d.leads.length !== d.candidacies.length) fail("candidaturas");
  if (!d.colors.every(isColor)) fail("colores");
  d.candidacies = d.candidacies.map(esc);
  d.leads = d.leads.map(esc);
  d.raw_columns = d.raw_columns.map(esc);
  if (!d.party_names || typeof d.party_names !== "object") fail("nombres de partido");
  d.party_names = Object.fromEntries(Object.entries(d.party_names).map(([k, v]) => [esc(k), esc(v)]));

  for (const [mid, m] of Object.entries(d.municipalities)) {
    if (!/^\d{3}$/.test(mid) || !isBounds(m.b)) fail("municipio " + mid);
    m.name = esc(m.name);
  }
  for (const [gid, g] of Object.entries(d.contests)) {
    if (!/^\d{2,3}$/.test(gid) || !isBounds(g.b)) fail("contienda " + gid);
    g.name = esc(g.name);
    if (!g.candidacies.every((i) => isInt(i) && i < d.candidacies.length)) fail("contienda " + gid);
    if (g.votes.length !== g.candidacies.length || !g.votes.every(isInt)) fail("contienda " + gid);
    if (![g.nominal_list, g.total_votes, g.null_votes, g.casillas, g.casillas_annulled,
      g.casillas_source_zero, g.turnout_votes, g.turnout_nominal].every(isInt)) fail("contienda " + gid);
    if (!(g.winner === null || g.winner === "TIE" || (isInt(g.winner) && g.winner < d.candidacies.length))) fail("contienda " + gid);
  }
  const STATUS = new Set(["complete", "partial", "no_data"]);
  const KIND = new Set(["section", "rebuilt", "block", "anomalous"]);
  for (const [num, s] of Object.entries(d.sections)) {
    if (!/^\d{4}$/.test(num) || !own(d.municipalities, s.m) || !own(d.contests, s.g)) fail("sección " + num);
    if (!STATUS.has(s.st) || !KIND.has(s.k) || !isBounds(s.b)) fail("estado de la sección " + num);
    if (![s.ln, s.t, s.n, s.c, s.cd, s.ca, s.cz].every(isInt)) fail("cifras de la sección " + num);
    if (s.v.length !== d.contests[s.g].candidacies.length || !s.v.every(isInt)) fail("votos de la sección " + num);
    if (!(s.w === null || s.w === "TIE" || (isInt(s.w) && s.w < d.candidacies.length))) fail("ganador de la sección " + num);
    if (!s.raw.every(([i, v]) => isInt(i) && i < d.raw_columns.length && isInt(v))) fail("votos crudos de " + num);
  }
  for (const [num, ms] of Object.entries(d.blocks)) {
    if (!/^\d{4}$/.test(num) || !ms.every((x) => /^\d{4}$/.test(x))) fail("bloque " + num);
  }
  return d;
}

// ---------------------------------------------------------------- candidaturas

const PARTY_LABEL = {
  PAN: "PAN", PRI: "PRI", PRD: "PRD", PVEM: "PVEM", PT: "PT", MC: "MC",
  MORENA: "Morena", HAGAMOS: "Hagamos", FUTURO: "Futuro",
};
export const PARTY_FULL = {
  PAN: "PAN", PRI: "PRI", PRD: "PRD", PVEM: "Partido Verde", PT: "PT",
  MC: "Movimiento Ciudadano", MORENA: "Morena", HAGAMOS: "Hagamos", FUTURO: "Futuro",
  IND: "Candidaturas independientes",
};

export function candidacyName(d, i) {
  const c = d.candidacies[i];
  if (d.leads[i] === "IND") return "Candidatura independiente " + (c.match(/\d+$/) || [""])[0];
  return c.split("-").map((p) => PARTY_LABEL[p] || p).join(" · ");
}

/** Bloque con el que abre el modo «Porcentaje»: el primero en el orden oficial de
 * registro de los partidos (el de la boleta), no el que más ganó (D-037). */
export function defaultBloc(d, blocs) {
  const keys = new Set(blocs.map((b) => b.key));
  return Object.keys(d.party_names).find((k) => keys.has(k)) || blocs[0].key;
}

/** Un bloque por partido líder (su color): el partido solo y las coaliciones que encabeza. */
export function buildBlocs(d) {
  const map = new Map();
  d.candidacies.forEach((c, i) => {
    const lead = d.leads[i];
    if (!map.has(lead)) map.set(lead, { key: lead, color: d.colors[i], members: [] });
    map.get(lead).members.push(i);
  });
  for (const b of map.values()) {
    const solo = b.members.some((i) => !d.candidacies[i].includes("-"));
    const coal = b.members.some((i) => d.candidacies[i].includes("-"));
    const name = PARTY_FULL[b.key] || (d.party_names && d.party_names[b.key]) || b.key;
    b.label = b.key === "IND" ? name
      : solo && coal ? `${name}, solo o en coalición`
      : coal ? `Coalición encabezada por ${name}` : name;
    b.short = b.key === "IND" ? "Independientes" : name;
  }
  return [...map.values()];
}

// ---------------------------------------------------------------- cifras

export const sum = (xs) => xs.reduce((a, b) => a + b, 0);

/** Candidaturas de una contienda ordenadas por votos: [[índice, votos], ...]. */
export function ranked(candidacies, votes) {
  return candidacies.map((ci, k) => [ci, votes[k]]).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
}

/** Participación de una sección: votos entre lista nominal de las casillas con dato. */
export const turnout = (s) => (s.ln > 0 ? s.t / s.ln : null);

/** Participación de una contienda con la misma definición que la de la sección. */
export const contestTurnout = (g) => (g.turnout_nominal > 0 ? g.turnout_votes / g.turnout_nominal : null);

/** Lookup seguro: solo claves propias (evita `constructor`, `__proto__`...). */
export const get = (obj, key) => (own(obj, key) ? obj[key] : undefined);

/** Porcentaje de los votos a candidaturas que obtuvo un bloque en una sección. */
export function blocShare(d, s, blocKey) {
  const present = d.contests[s.g].candidacies;
  const total = sum(s.v);
  if (!total || !present.some((ci) => d.leads[ci] === blocKey)) return null;
  let v = 0;
  present.forEach((ci, k) => { if (d.leads[ci] === blocKey) v += s.v[k]; });
  return v / total;
}

// ---------------------------------------------------------------- color

export const SHARE_BREAKS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
export const TURNOUT_BREAKS = [0.4, 0.5, 0.55, 0.6, 0.65, 0.7];

export function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, k) => Math.round(v + (y[k] - v) * t).toString(16).padStart(2, "0")).join("");
}
export const ramp = (paper, color) => [0.08, 0.22, 0.38, 0.54, 0.7, 0.85, 1].map((t) => mix(paper, color, t));
export function classify(x, breaks) { let k = 0; while (k < breaks.length && x >= breaks[k]) k++; return k; }

/**
 * Color de relleno de una sección en el modo dado, o null si no se pinta.
 * `theme` trae los colores de la interfaz: { paper, tie, ink2 }.
 */
export function sectionColor(d, s, mode, blocKey, blocs, theme) {
  if (s.st === "no_data") return null;
  if (mode === "winner") {
    // El empate no lleva color: se dibuja con una trama de puntos aparte.
    if (s.w == null || s.w === "TIE") return null;
    return d.colors[s.w];
  }
  if (mode === "share") {
    const share = blocShare(d, s, blocKey);
    if (share == null) return sum(s.v) ? theme.tie : null;
    return ramp(theme.paper, blocs.find((b) => b.key === blocKey).color)[classify(share, SHARE_BREAKS)];
  }
  const t = turnout(s);
  return t == null ? null : ramp(theme.paper, theme.ink2)[classify(t, TURNOUT_BREAKS)];
}

// ---------------------------------------------------------------- formato

const fmtInt = new Intl.NumberFormat("es-MX");
export const fmt = (n) => fmtInt.format(n);
export const pct = (x, digits = 1) => (x == null || !isFinite(x) ? "—" : (x * 100).toFixed(digits) + "%");

/** Coordenada en grados y minutos, con O para el oeste. */
export function dms(v, pos, neg) {
  const a = Math.abs(v), d = Math.floor(a + 1e-9), m = Math.round((a - d) * 60);
  const [dd, mm] = m === 60 ? [d + 1, 0] : [d, m];
  return `${dd}°${String(mm).padStart(2, "0")}′ ${v >= 0 ? pos : neg}`;
}
