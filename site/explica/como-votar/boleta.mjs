// Calificación de una boleta de práctica: lógica pura, probada en Node (test/como-votar.test.mjs).
// Sigue la LGIPE: arts. 288, párr. 2 y 3; 290, párr. 2, y 291. Los textos con su artículo
// viven en config/como-votar/como-votar.json; aquí solo se decide qué caso es.

/**
 * @param {string[]} marks  ids de los cuadros marcados
 * @param {{ parties: {id:string, independent?:boolean}[], coalitions: {id:string, members:string[]}[] }} boleta
 * @param {boolean} writeIn  si se escribió un nombre en el espacio de candidatura no registrada
 * @returns {{ outcome: "empty"|"valid"|"independent"|"coalition"|"multi"|"writein"|"mixed", to?: string }}
 */
export function judge(marks, boleta, writeIn = false) {
  const known = new Set(boleta.parties.map((p) => p.id));
  const set = [...new Set(marks)].filter((m) => known.has(m));
  // Dos o más cuadros de partidos que no van juntos anulan el voto, se escriba o no un
  // nombre (art. 288, párr. 2, inciso b)). «mixed» queda para lo que la ley no menciona:
  // una marca válida más un nombre escrito.
  const coalition = boleta.coalitions.find((co) => set.every((m) => co.members.includes(m)));
  if (set.length > 1 && !coalition) return { outcome: "multi" };
  if (writeIn) return set.length ? { outcome: "mixed" } : { outcome: "writein" };
  if (set.length === 0) return { outcome: "empty" };
  if (set.length === 1) {
    const p = boleta.parties.find((x) => x.id === set[0]);
    return { outcome: p.independent ? "independent" : "valid", to: p.id };
  }
  // Dos o más cuadros: vale solo si todos son partidos de una misma coalición.
  const c = boleta.coalitions.find((co) => set.every((m) => co.members.includes(m)));
  return c ? { outcome: "coalition", to: c.id } : { outcome: "multi" };
}
