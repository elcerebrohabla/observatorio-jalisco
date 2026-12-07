// Escenarios de la figura. Partidos ficticios A–E: ningún número sale de una elección
// real. Cada escenario está elegido para que se vea una regla de la ley.
// Votos sobre una votación válida de 60 millones; 2% de votos nulos.

const VALID = 60_000_000;
const party = (id, share, majority) => ({ id, votes: Math.round(share * VALID), majority });

export const SCENARIOS = [
  {
    id: "proporcional",
    label: "Reparto",
    title: "Sin topes: las 200 se reparten según los votos",
    parties: [party("A", 0.30, 120), party("B", 0.26, 95), party("C", 0.20, 55), party("D", 0.14, 25), party("E", 0.10, 5)],
  },
  {
    id: "umbral",
    label: "Umbral",
    title: "Quien no llega al 3% no recibe plurinominales",
    parties: [party("A", 0.34, 130), party("B", 0.28, 100), party("C", 0.22, 50), party("D", 0.135, 20), party("E", 0.025, 0)],
  },
  {
    id: "tope8",
    label: "Tope de 8 puntos",
    title: "Nadie puede tener 8 puntos más de Cámara que de votos",
    parties: [party("A", 0.40, 200), party("B", 0.27, 60), party("C", 0.18, 25), party("D", 0.10, 10), party("E", 0.05, 5)],
  },
  {
    id: "tope300",
    label: "Tope de 300",
    title: "Con muchos distritos, el límite es 300 curules",
    parties: [party("A", 0.45, 275), party("B", 0.25, 15), party("C", 0.15, 7), party("D", 0.10, 3), party("E", 0.05, 0)],
  },
];

export const NULL_SHARE = 0.02;
export const nullVotesOf = (s) => Math.round(s.parties.reduce((a, p) => a + p.votes, 0) * NULL_SHARE / (1 - NULL_SHARE));
