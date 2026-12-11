// Posición en los ejes: lógica pura, probada en Node (test/ideologia.test.mjs).
// Persona y partidos se miden con las mismas afirmaciones y el mismo método: cada respuesta o
// calificación es un punto de 0 a 10 en el eje de su afirmación, y la posición en cada eje es
// el promedio de las afirmaciones contestadas. Chapel Hill trae sus propias escalas, que se
// muestran aparte.

export const AXES = ["econ", "social", "inst"];

/** Convierte una respuesta (0 a 1, de «muy en desacuerdo» a «muy de acuerdo») en punto del eje. */
export const toAxis = (q, v) => (q.agree_to === 10 ? v * 10 : (1 - v) * 10);

const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
const empty = () => Object.fromEntries(AXES.map((a) => [a, []]));
const counts = (by) => Object.fromEntries(AXES.map((a) => [a, by[a].length]));

/** Las afirmaciones de una versión del cuestionario: «short» (25) o «full» (50). */
export const versionQuestions = (questions, version) => (version === "short" ? questions.filter((q) => q.short) : questions);

/**
 * @param {Record<string, number>} answers  id → valor de 0 a 1 (sin contestar: ausente)
 * @returns {{ econ, social, inst: number|null, n: Record<string, number> }}
 */
export function personPosition(answers, questions, minItems = 3) {
  const by = empty();
  for (const q of questions) if (answers[q.id] != null) by[q.axis].push(toAxis(q, answers[q.id]));
  const out = Object.fromEntries(AXES.map((a) => [a, by[a].length >= minItems ? mean(by[a]) : null]));
  return { ...out, n: counts(by) };
}

/** Posición de un partido según sus documentos, para una fuente («basicos» o «plataforma2024»). */
export function docPosition(items, questions, source, minItems = 3) {
  const by = empty();
  for (const q of questions) {
    const s = items[q.id]?.[source]?.score;
    if (s != null) by[q.axis].push(s);
  }
  const out = Object.fromEntries(AXES.map((a) => [a, by[a].length >= minItems ? mean(by[a]) : null]));
  return { ...out, n: counts(by) };
}

/** Posición de un partido en Chapel Hill 2020, en sus propias escalas. */
export const chesPosition = (c) => (c ? { econ: c.lrecon, social: c.galtan, inst: c.inst } : null);

// ------------------------------------------------------------------ resultado compartido
// Solo viaja la posición redondeada a una décima, en el fragmento (#) de la dirección, que el
// navegador no envía al servidor. Nunca viajan las respuestas.

/** Codifica una posición como «r=2.5_3.0_7.1_25». Ejes sin posición van como «x». */
export function encodeResult(pos, version) {
  const f = (v) => (v == null ? "x" : (Math.round(v * 10) / 10).toFixed(1));
  return `r=${AXES.map((a) => f(pos[a])).join("_")}_${version === "short" ? 25 : 50}`;
}

/** Lee un resultado compartido; devuelve null si no es válido. */
export function decodeResult(hash) {
  const m = /^#?r=((?:\d{1,2}\.\d|x)_(?:\d{1,2}\.\d|x)_(?:\d{1,2}\.\d|x))_(25|50)$/.exec(hash ?? "");
  if (!m) return null;
  const vals = m[1].split("_").map((v) => (v === "x" ? null : Number(v)));
  if (vals.some((v) => v != null && (v < 0 || v > 10))) return null;
  if (vals.every((v) => v == null)) return null;
  return { pos: Object.fromEntries(AXES.map((a, i) => [a, vals[i]])), version: m[2] === "25" ? "short" : "full" };
}
