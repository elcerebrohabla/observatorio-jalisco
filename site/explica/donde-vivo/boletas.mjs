// Qué boletas recibe quien vota en un estado el 6 de junio de 2027: lógica pura, probada en
// Node (test/donde-vivo.test.mjs). Parte de los cargos por entidad que publica el INE
// (config/cargos/ine-2027.json) y de los municipios sin boleta de ayuntamiento
// (config/donde-vivo/municipios.json). Aquí no se inventa ningún cargo: una clave del INE
// que no se conoce hace fallar la prueba.

/** Cómo se agrupan las claves del INE en boletas. */
export const GROUPS = {
  Gubernatura: "gubernatura",
  "Diputaciones MR": "congreso",
  "Diputaciones RP": "congreso",
  "Presidencias M": "ayuntamiento",
  Sindicaturas: "ayuntamiento",
  "Regidurías": "ayuntamiento",
  "Alcaldías": "alcaldia",
  Consejales: "alcaldia",
  "Cuarto Orden de Gobierno": "cuarto",
};

const ORDER = ["camara", "gubernatura", "congreso", "ayuntamiento", "alcaldia", "cuarto"];

/**
 * @param {Record<string, number>} cargos  cargos del INE para el estado
 * @returns {{ id: string, counts: Record<string, number> }[]}  boletas en el orden del sitio
 */
export function ballots(cargos) {
  const out = new Map([["camara", { id: "camara", counts: {} }]]);
  for (const [key, n] of Object.entries(cargos)) {
    const id = GROUPS[key];
    if (!id) throw new Error(`Clave del INE sin boleta conocida: ${key}`);
    if (!out.has(id)) out.set(id, { id, counts: {} });
    out.get(id).counts[key] = n;
  }
  return [...out.values()].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
}

/** Quita acentos y signos para comparar nombres de municipio entre instituciones. */
export const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9Ñ ]/g, " ").replace(/\s+/g, " ").trim();

/**
 * ¿Hay boleta de ayuntamiento en este municipio? Devuelve null si el estado no tiene
 * excepciones documentadas, o el caso que aplica.
 * @param {string} state  nombre del estado como en ine-2027.json
 * @param {string} municipio  nombre del municipio
 * @param {object} rules  config/donde-vivo/municipios.json → states
 */
export function municipalCase(state, municipio, rules) {
  const r = rules[state];
  if (!r) return null;
  const m = norm(municipio);
  if (r.partidos) {
    // Un nombre que llevan dos municipios, uno de cada régimen: no se puede decidir por nombre.
    const twin = (r.homonimos ?? []).find((x) => norm(x.nombre) === m);
    if (twin) return { ballot: null, reason: "homonimo", text: twin.text, cite: twin.cite };
    const hit = r.partidos.some((p) => norm(p.nombre) === m);
    return hit ? { ballot: true } : { ballot: false, reason: "sni" };
  }
  const ex = (r.sin_boleta ?? []).find((x) => norm(x.nombre) === m);
  return ex ? { ballot: false, reason: "excepcion", text: ex.text, cite: ex.cite } : { ballot: true };
}
