// Asignación de las diputaciones de representación proporcional de la Cámara de
// Diputados, a nivel nacional. Lógica pura, sin DOM, probada en test/rp.test.mjs.
//
// Sigue CPEUM art. 54 y LGIPE arts. 15 a 18 (reglas y citas en
// config/rules/camara-diputados.json). No reparte entre las cinco circunscripciones
// (LGIPE arts. 17.3, 18.2 y 19): eso decide de qué lista sale cada persona, no cuántas
// diputaciones recibe cada partido.
//
// Entrada:
//   parties: [{ id, votes, majority }]   votos a listas y triunfos de mayoría relativa
//   nullVotes, unregisteredVotes, independentVotes: enteros (opcionales)
//   rules: el JSON de reglas
// Salida: { valid, national, quotient, parties: [{ id, share, qualifies, majority,
//           prNatural, prRemainder, cap, capped, pr, total }], steps: [...] }

const sum = (xs) => xs.reduce((a, b) => a + b, 0);

/** Cociente natural y resto mayor: reparte `seats` en proporción a `votes`. */
export function largestRemainder(entries, seats) {
  const total = sum(entries.map((e) => e.votes));
  if (seats <= 0 || total <= 0) return entries.map((e) => ({ id: e.id, whole: 0, remainder: 0, seats: 0 }));
  const quotient = total / seats;
  const rows = entries.map((e) => {
    const whole = Math.floor(e.votes / quotient);
    return { id: e.id, whole, rest: e.votes - whole * quotient, remainder: 0 };
  });
  let left = seats - sum(rows.map((r) => r.whole));
  // Resto mayor en orden decreciente; empate improbable: se rompe por más votos y luego por id.
  const order = [...rows].sort((a, b) => b.rest - a.rest
    || entries.find((e) => e.id === b.id).votes - entries.find((e) => e.id === a.id).votes
    || String(a.id).localeCompare(String(b.id)));
  for (const r of order) { if (left <= 0) break; r.remainder = 1; left--; }
  return rows.map((r) => ({ id: r.id, whole: r.whole, remainder: r.remainder, seats: r.whole + r.remainder, quotient }));
}

export function allocate({ parties, nullVotes = 0, unregisteredVotes = 0, independentVotes = 0 }, rules) {
  const total = sum(parties.map((p) => p.votes)) + nullVotes + unregisteredVotes + independentVotes;
  const valid = total - nullVotes - unregisteredVotes;                         // LGIPE 15.1
  const threshold = rules.threshold.value * valid;                              // CPEUM 54 II
  const PR = rules.seats_pr.value, SEATS = rules.seats_total.value;
  const steps = [];

  const rows = parties.map((p) => ({
    id: p.id, votes: p.votes, majority: p.majority,
    qualifies: p.votes >= threshold, share: 0,
    prNatural: 0, prRemainder: 0, cap: null, capped: false, pr: 0, total: p.majority,
  }));
  const eligible = rows.filter((r) => r.qualifies);
  const national = sum(eligible.map((r) => r.votes));                          // LGIPE 15.2
  for (const r of rows) r.share = r.qualifies && national ? r.votes / national : 0;
  steps.push({ step: "threshold", valid, threshold, eligible: eligible.map((r) => r.id) });

  // 1) Reparto puro de las 200 (LGIPE 16 y 17.1).
  const first = largestRemainder(eligible, PR);
  for (const a of first) {
    const r = rows.find((x) => x.id === a.id);
    r.prNatural = a.whole; r.prRemainder = a.remainder; r.pr = a.seats;
  }
  const quotient = national / PR;
  steps.push({ step: "pure", quotient, seats: first.map((a) => ({ id: a.id, seats: a.seats })) });

  // 2) Límites (CPEUM 54 IV y V; LGIPE 17.2) y reasignación (CPEUM 54 VI; LGIPE 18.1).
  //    Se repite por si al reasignar otro partido cruza su propio límite.
  const capped = new Set();
  for (let round = 0; round < rows.length; round++) {
    let changed = false;
    for (const r of eligible) {
      if (capped.has(r.id)) continue;
      const byPoints = Math.floor((r.share + rules.overrepresentation_points.value) * SEATS);
      // La base V no se aplica a quien la supera solo con triunfos de mayoría.
      const pointsApply = r.majority <= byPoints;
      const cap = Math.min(rules.max_seats_per_party.value, pointsApply ? byPoints : Infinity);
      if (r.majority + r.pr > cap) {
        r.cap = cap;
        r.capped = true;
        r.pr = Math.max(0, cap - r.majority);
        capped.add(r.id);
        changed = true;
      }
    }
    if (!changed) break;
    const fixed = sum(eligible.filter((r) => capped.has(r.id)).map((r) => r.pr));
    const others = eligible.filter((r) => !capped.has(r.id));
    const redo = largestRemainder(others, PR - fixed);                         // votación nacional efectiva
    for (const a of redo) rows.find((x) => x.id === a.id).pr = a.seats;
    steps.push({ step: "cap", capped: [...capped], reassigned: redo.map((a) => ({ id: a.id, seats: a.seats })) });
  }

  for (const r of rows) r.total = r.majority + r.pr;
  return { total, valid, national, quotient, threshold, parties: rows, steps };
}
