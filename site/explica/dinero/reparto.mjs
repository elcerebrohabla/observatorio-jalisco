// Fórmula del financiamiento público de los partidos políticos nacionales (CPEUM art. 41,
// fr. II, incisos a, b y c). Lógica pura: la prueba la corre en Node y el navegador solo
// dibuja. Las cantidades del ejemplo no salen de ningún acuerdo real.

export const RULES = Object.freeze({
  umaShare: 0.65, // padrón × 65 % de la UMA diaria (inciso a)
  equal: 0.3, // 30 % en partes iguales (incisos a y c)
  byVote: 0.7, // 70 % según el porcentaje de votos de la elección de diputados anterior
  campaign: { intermedia: 0.3, general: 0.5 }, // inciso b
  specific: 0.03, // inciso c
});

/** Bolsa anual de actividades ordinarias: padrón × 65 % del valor diario de la UMA. */
export const ordinaryTotal = (padron, umaDaily) => padron * umaDaily * RULES.umaShare;

/**
 * Reparte una bolsa: 30 % en partes iguales y 70 % según el porcentaje de votos.
 * `parties` es [{ id, share }] con share entre 0 y 1; las participaciones deben sumar 1.
 */
export function split(total, parties) {
  const n = parties.length;
  if (!n) return [];
  const sum = parties.reduce((s, p) => s + p.share, 0);
  if (Math.abs(sum - 1) > 1e-9) throw new Error(`los porcentajes suman ${sum}, no 1`);
  return parties.map((p) => {
    const equal = (total * RULES.equal) / n;
    const byVote = total * RULES.byVote * p.share;
    return { id: p.id, share: p.share, equal, byVote, total: equal + byVote };
  });
}

/**
 * Las tres bolsas de un año. `kind` es "intermedia" (solo diputaciones, como 2027) o
 * "general" (con Presidencia y Senado). La de campaña es un porcentaje de lo ordinario de
 * cada partido; la de actividades específicas, el 3 % del total ordinario, repartido igual
 * que lo ordinario.
 */
export function bolsas(padron, umaDaily, parties, kind = "intermedia") {
  const rate = RULES.campaign[kind];
  if (rate === undefined) throw new Error(`tipo de año desconocido: ${kind}`);
  const ordTotal = ordinaryTotal(padron, umaDaily);
  const ordinary = split(ordTotal, parties);
  const campaign = ordinary.map((p) => ({ id: p.id, total: p.total * rate }));
  const specific = split(ordTotal * RULES.specific, parties);
  return {
    ordinary: { total: ordTotal, parties: ordinary },
    campaign: { total: ordTotal * rate, rate, parties: campaign },
    specific: { total: ordTotal * RULES.specific, parties: specific },
  };
}

/** Qué parte de la bolsa ordinaria recibe cada partido, frente a su parte de los votos. */
export const moneyShare = (ordinary) => ordinary.parties.map((p) => ({ id: p.id, votes: p.share, money: p.total / ordinary.total }));
