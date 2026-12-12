// Modelo de la figura «Votos contra curules». Lógica pura, sin DOM: la usan la página
// (figure.mjs) y las pruebas (test/bars.test.mjs). Todo número sale de allocate()
// (rp.mjs), que sigue la ley citada en config/rules/camara-diputados.json.

import { allocate } from "../../assets/js/rp.mjs";
import { nullVotesOf } from "./scenarios.mjs";

export const MODES = { districts: "districts", full: "full" };

/** Reparto de un escenario. `shareA` (0–1) mueve los votos de A; los demás conservan su
 *  proporción entre sí y los triunfos de distrito no cambian. */
export function compute(scenario, rules, shareA = null) {
  let parties = scenario.parties;
  if (shareA != null) {
    const total = parties.reduce((a, p) => a + p.votes, 0);
    const rest = total - parties[0].votes;
    const a = Math.round(shareA * total);
    parties = parties.map((p, i) => (i === 0 ? { ...p, votes: a } : { ...p, votes: Math.round(p.votes * (total - a) / rest) }));
  }
  return allocate({ parties, nullVotes: nullVotesOf(scenario) }, rules);
}

/** Una elección real (config/history/camara-diputados.json) con la forma de allocate():
 *  los partidos con plurinominales y un renglón «Otros» con los votos y distritos del
 *  resto (partidos sin derecho a plurinominales, independientes y distritos que el
 *  acuerdo no desglosa). Los distritos son las constancias; nada se recalcula. */
export function fromElection(e) {
  const withPr = e.parties.filter((p) => p.pr != null);
  const parties = withPr.map((p) => ({
    id: p.id, name: p.name, votes: p.votes, majority: p.majority, pr: p.pr, total: p.majority + p.pr,
    qualifies: true, capped: Boolean(p.capped), cap: p.cap ?? null, share: p.votes / e.national_votes,
    // Distritos que el INE contó para revisar el tope, cuando difieren de las constancias.
    forCaps: p.majority_for_caps != null && p.majority_for_caps !== p.majority ? p.majority_for_caps : null,
  }));
  const votes = parties.reduce((a, p) => a + p.votes, 0);
  const majority = parties.reduce((a, p) => a + p.majority, 0);
  parties.push({
    id: "Otros", name: "Otros", other: true, votes: e.valid_votes - votes, majority: 300 - majority, pr: 0,
    total: 300 - majority, qualifies: true, capped: false, cap: null, share: 0,
  });
  return { valid: e.valid_votes, parties, election: e };
}

/** Las dos barras: votos (% de la votación válida) y Cámara (% de curules).
 *  En modo «districts» la Cámara son solo las 300 de distrito. */
export function bars(res, mode) {
  const seatsTotal = mode === MODES.districts ? 300 : 500;
  const rows = res.parties.map((p) => {
    const seats = mode === MODES.districts ? p.majority : p.total;
    const pr = mode === MODES.districts ? 0 : p.pr;
    return {
      id: p.id,
      other: Boolean(p.other),
      votes: p.votes / res.valid,
      seats,
      majority: p.majority,
      pr,
      chamber: seats / seatsTotal,
      qualifies: p.qualifies,
      capped: mode === MODES.full && p.capped,
      cap: p.cap,
    };
  });
  const gap = Math.max(...rows.filter((r) => !r.other).map((r) => Math.abs(r.chamber - r.votes)));
  return { seatsTotal, majority: Math.floor(seatsTotal / 2) + 1, rows, gap };
}

const pt = (x) => Math.round(x * 100);

/** Una o dos frases que dicen qué se ve. */
export function summary(res, mode) {
  const d = bars(res, MODES.districts);
  const f = bars(res, MODES.full);
  // El partido más sobrerrepresentado con solo distritos: es el que cuenta la historia.
  const over = (r) => (r.other ? -Infinity : r.chamber - r.votes);
  const i = d.rows.reduce((best, r, k) => (over(r) > over(d.rows[best]) ? k : best), 0);
  const rd = d.rows[i], rf = f.rows[i];
  if (res.election) {
    if (mode === MODES.districts) {
      return `Si solo contaran los distritos, ${rd.id} tendría el ${pt(rd.chamber)}% de la Cámara con el ${pt(rd.votes)}% de los votos. La distancia más grande entre votos y Cámara es de ${pt(d.gap)} puntos.`;
    }
    let text = `Con las plurinominales, ${rf.id} queda con el ${pt(rf.chamber)}% de la Cámara.`;
    for (const p of res.parties.filter((x) => x.capped)) {
      text += p.cap === 300
        ? ` ${p.id} recibió menos plurinominales por el tope de 300 lugares (CPEUM art. 54 fr. IV).`
        : ` ${p.id} recibió menos plurinominales por el tope de 8 puntos: ${(p.share * 100).toFixed(1)}% de la votación nacional emitida más 8 puntos (CPEUM art. 54 fr. V).`;
      // Si el INE revisó el tope con otro conteo de distritos, se dice: explica por qué la
      // barra queda por debajo del tope.
      if (p.forCaps != null) text += ` Para revisar el tope, el INE contó ${p.forCaps} distritos según la afiliación de cada candidatura; la Cámara muestra ${p.majority} por constancias.`;
    }
    text += ` La distancia más grande entre votos y Cámara pasa de ${pt(d.gap)} a ${pt(f.gap)} puntos.`;
    return text;
  }
  if (mode === MODES.districts) {
    return `Si solo contaran los distritos, ${rd.id} tendría el ${pt(rd.chamber)}% de la Cámara con el ${pt(rd.votes)}% de los votos. La distancia más grande entre votos y Cámara es de ${pt(d.gap)} puntos.`;
  }
  let text = `Con las plurinominales, ${rf.id} pasa del ${pt(rd.chamber)}% al ${pt(rf.chamber)}% de la Cámara.`;
  if (rf.capped && rf.cap === 300) text += " Se detiene en el tope de 300 lugares (CPEUM art. 54 fr. IV).";
  else if (rf.capped) text += ` Se detiene en el tope: ${(res.parties[i].share * 100).toFixed(1)}% de la votación nacional emitida más 8 puntos (CPEUM art. 54 fr. V).`;
  const out = f.rows.find((r) => !r.qualifies);
  if (out) text += ` ${out.id} no llega al 3% y no recibe plurinominales (CPEUM art. 54 fr. II).`;
  text += ` La distancia más grande entre votos y Cámara baja de ${pt(d.gap)} a ${pt(f.gap)} puntos.`;
  return text;
}

// Reparto de enteros por resto mayor: `values` reales que deben sumar `total`.
function apportion(values, total) {
  const floors = values.map(Math.floor);
  let left = total - floors.reduce((a, x) => a + x, 0);
  const order = values.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of order) { if (left <= 0) break; floors[i]++; left--; }
  return floors;
}

export const SEATS_PER_FIGURE = 5;

/** La Cámara en figuritas: cada una son 5 diputaciones. Distritos y plurinominales se
 *  reparten por separado (resto mayor) para que sumen 60 y 40 exactas. */
export function crowd(res, mode) {
  const district = apportion(res.parties.map((p) => p.majority / SEATS_PER_FIGURE), 300 / SEATS_PER_FIGURE);
  const pr = mode === MODES.full ? apportion(res.parties.map((p) => p.pr / SEATS_PER_FIGURE), 200 / SEATS_PER_FIGURE) : res.parties.map(() => 0);
  return res.parties.map((p, i) => ({ id: p.id, other: Boolean(p.other), district: district[i], pr: pr[i] }));
}
