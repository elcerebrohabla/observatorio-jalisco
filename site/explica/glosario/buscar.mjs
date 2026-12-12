// Búsqueda del glosario: sin acentos ni mayúsculas, todas las palabras deben aparecer en
// el término o en su definición. Lógica pura, probada en test/kit.test.mjs.

export const fold = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function matches(entry, query) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fold(`${entry.term} ${entry.def}`);
  return words.every((w) => hay.includes(w));
}

/** Letra del índice: la inicial sin acento, en mayúscula. */
export const initial = (term) => fold(term).charAt(0).toUpperCase();
