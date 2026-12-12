// «¿Cómo participar más allá del voto?»: los umbrales de la Constitución para proponer
// una ley, pedir una consulta popular o pedir la revocación de mandato, y el de
// participación para que el resultado cuente. Lógica pura, probada en test/participar.test.mjs.

export const RULES = Object.freeze({
  iniciativa: 0.0013, // art. 71 fr. IV
  consulta: 0.02, // art. 35 fr. VIII, apartado 1o., inciso c)
  revocacion: 0.03, // art. 35 fr. IX, apartado 1o.
  revocacionStates: 17, // ídem
  states: 32,
  participation: 0.4, // art. 35 fr. VIII, apartado 2o.; fr. IX, apartado 4o.
});

/** Firmas mínimas: «al menos» el porcentaje de la lista nominal, hacia arriba. */
export function firmas(lista, rate) {
  if (!(lista > 0) || !(rate > 0)) throw new Error("lista y porcentaje deben ser positivos");
  return Math.ceil(Math.round(lista * rate * 1e6) / 1e6);
}

/** Figuritas para dibujar n personas, cada una vale `per`; al menos una. */
export const figures = (n, per) => Math.max(1, Math.ceil(n / per));

/** ¿Alcanza la solicitud de revocación? share: firmas / lista del país;
 *  states: entidades con al menos el 3 % de su propia lista. */
export function revocacion({ share, states }) {
  if (!Number.isInteger(states) || states < 0 || states > RULES.states) throw new Error("entidades fuera de rango");
  const total = share >= RULES.revocacion;
  const enough = states >= RULES.revocacionStates;
  return { total, states: enough, ok: total && enough };
}

/** ¿Cuenta el resultado? participation: votantes / lista nominal. */
export const cuenta = (participation) => participation >= RULES.participation;

/** Índice del paso del camino a la casilla en el que va el calendario (fechas AAAA-MM-DD):
 *  el primero que aún no termina; -1 si ya pasó la jornada. */
export const currentStep = (steps, today) => steps.findIndex((s) => s.until >= today);
