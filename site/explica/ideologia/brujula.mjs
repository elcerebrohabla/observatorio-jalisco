// Posición en el cuadrante: lógica pura, probada en Node (test/ideologia.test.mjs).
// Persona y partidos se miden con las mismas preguntas y el mismo método: cada respuesta o
// calificación es un punto de 0 a 10 en el eje de su pregunta, y la posición en cada eje es
// el promedio de las preguntas contestadas. Chapel Hill trae sus propios ejes (lrecon y
// galtan), que se muestran tal como los publica.

/** Convierte una respuesta (0 a 1, de «muy en desacuerdo» a «muy de acuerdo») en punto del eje. */
export const toAxis = (q, v) => (q.agree_to === 10 ? v * 10 : (1 - v) * 10);

const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);

/**
 * @param {Record<string, number>} answers  id de pregunta → valor de 0 a 1 (sin contestar: ausente)
 * @param {{id:string, axis:"econ"|"social", agree_to:0|10}[]} questions
 * @returns {{ econ: number|null, social: number|null, n: {econ:number, social:number} }}
 */
export function personPosition(answers, questions) {
  const by = { econ: [], social: [] };
  for (const q of questions) if (answers[q.id] != null) by[q.axis].push(toAxis(q, answers[q.id]));
  return { econ: mean(by.econ), social: mean(by.social), n: { econ: by.econ.length, social: by.social.length } };
}

/**
 * Posición de un partido según sus documentos, para una fuente («basicos» o «plataforma2024»).
 * Un eje con menos de minItems preguntas calificadas queda sin posición.
 */
export function docPosition(items, questions, source, minItems = 3) {
  const by = { econ: [], social: [] };
  for (const q of questions) {
    const s = items[q.id]?.[source]?.score;
    if (s != null) by[q.axis].push(s);
  }
  const pick = (xs) => (xs.length >= minItems ? mean(xs) : null);
  return { econ: pick(by.econ), social: pick(by.social), n: { econ: by.econ.length, social: by.social.length } };
}

/** Distancia entre dos posiciones en el plano (solo si ambas tienen los dos ejes). */
export function distance(a, b) {
  if ([a.econ, a.social, b.econ, b.social].some((v) => v == null)) return null;
  return Math.hypot(a.econ - b.econ, a.social - b.social);
}
