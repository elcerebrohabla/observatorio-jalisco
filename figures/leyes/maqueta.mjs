// Maqueta de «¿Cómo se hace una ley?»: al frente a la izquierda, el atril donde se presenta
// la iniciativa; en medio, la Cámara de Diputados, el Senado y la Presidencia; atrás, los 32
// congresos locales (bloques sin nombre: ninguno representa a un estado en particular); al
// frente a la derecha, la imprenta del Diario Oficial. Una calle une todo: la figurita que
// lleva el proyecto camina por ella. Se dibuja una vez en el build con el kit de anatomy.
//
// Mundo: x de izquierda a derecha, y hacia el frente, z arriba; ~1 px.

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { edificios } from "../lib/edificios.mjs";

export const WIDTH = 760;
export const HEIGHT = 430;

const BOARD = { x: -204, y: -132, w: 408, d: 222, r: 10 };
const BOARD_H = 10;
const FOOT_H = 5;
const STREET_Y = 14;

const extremes = [...k.boxCorners(BOARD, -BOARD_H - FOOT_H, 0), [-95, -52, 48], [25, -52, 48]];
export const P = k.fitProjection(extremes, WIDTH, HEIGHT, { pad: 16, azimuth: 58, elevation: 33 });

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const at = (p) => k.iso(p, P);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const plan = (x, y, w, d, r = 1) => ({ x, y, w, d, r });
const { palacio, congreso } = edificios(P);

/** Dónde se para la figurita en cada parada (mundo). */
const STOPS = {
  iniciativa: [-122, 50],
  origen: [-95, -2],
  congreso: [-35, -2],
  revisora: [25, -2],
  ejecutivo: [140, -2],
  legislaturas: [-35, -74],
  dof: [112, 56],
};
const LEGS = Array.from({ length: 32 }, (_, i) => [-171 + (i % 16) * 22.8, i < 16 ? -114 : -98]);

// ------------------------------------------------------------------ piezas

function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, -BOARD_H - FOOT_H, BOARD_H, P)}"/>`];
  for (const [x, y] of k.corners(BOARD, 22).sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]))) {
    out.push(S(k.cylinder(x, y, 7, -BOARD_H - FOOT_H, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.2, -BOARD_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(BOARD, -BOARD_H, BOARD_H, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.sideSeam(BOARD, -BOARD_H / 2, P, 8), { tone: "faint" }));
  // Calle principal y el ramal hacia los congresos locales.
  const street = plan(BOARD.x + 12, STREET_Y - 9, BOARD.w - 24, 18, 4);
  out.push(S(k.slabOf(street, 0, 0.5, P, 4), { tone: "lo", crease: "none", className: "street" }));
  const branch = plan(-44, -84, 18, STREET_Y - 9 + 84, 3);
  out.push(S(k.slabOf(branch, 0, 0.5, P, 3), { tone: "lo", crease: "none", className: "street" }));
  const dashes = [];
  for (let x = street.x + 8; x < street.x + street.w - 8; x += 14) dashes.push(k.lineOnTop([x, STREET_Y], [x + 7, STREET_Y], 0.52, P));
  out.push(L(dashes.join(""), { tone: "faint" }));
  // Explanada de los congresos locales.
  out.push(S(k.slabOf(plan(BOARD.x + 14, -124, BOARD.w - 28, 38, 3), 0, 0.5, P, 3), { tone: "lo", crease: "none", className: "plaza-legs" }));
  const screws = k.corners(BOARD, 9);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 14)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  return out.join("");
}

/** Un congreso local: bloque pequeño con frontón plano. Todos iguales. */
function legislatura([x, y], i) {
  const b = plan(x - 7, y - 4.5, 14, 9, 0.8);
  return `<g class="leg" data-leg="${i}">${S(k.slabOf(b, 0.5, 7, P, 2, 0.3), { tone: "hi", className: "obj-body" })}${S(k.slabOf(k.insetPlan(b, -0.8), 7.5, 1.2, P, 2, 0.2), { tone: "mid" })}</g>`;
}

/** Atril de la iniciativa con cuatro figuritas: quienes pueden proponer. */
function atril() {
  const out = [];
  const base = plan(-178, 34, 46, 30, 3);
  out.push(S(k.slabOf(base, 0, 2, P, 3, 0.5), { tone: "mid" }));
  out.push(S(k.slabOf(plan(-160, 38, 10, 6, 0.6), 2, 9, P, 2, 0.3), { tone: "hi", className: "obj-body" }));
  out.push(S(k.slabOf(plan(-161.5, 37, 13, 8, 0.8), 11, 1.4, P, 2, 0.3), { tone: "mid" }));
  return out.join("");
}

/** Imprenta del Diario Oficial: casita con una pila de hojas a un lado. */
function imprenta() {
  const out = [];
  const b = plan(124, 40, 44, 30, 1.5);
  out.push(S(k.slabOf(k.insetPlan(b, -3), 0, 2, P, 3, 0.5), { tone: "mid" }));
  out.push(S(k.slabOf(b, 2, 16, P, 3, 0.5), { tone: "hi", crease: "lo", className: "obj-body" }));
  out.push(S(k.slabOf(k.insetPlan(b, -1), 18, 1.6, P, 3, 0.3), { tone: "mid" }));
  out.push(S(k.slabOf(plan(140, 69.5, 12, 0.5, 0.2), 2, 9, P, 2), { tone: "lo", crease: "none" }));
  for (let i = 0; i < 6; i++) out.push(S(k.slabOf(plan(170 - (i % 2) * 0.6, 48 + (i % 2) * 0.4, 14, 18, 0.4), 0.5 + i * 1.2, 1.1, P, 2, 0.1), { tone: "hi", crease: "none", className: "hojas" }));
  return out.join("");
}

function engrave(text, x, y, size = 6.5) {
  const m = k.topMatrix([x, y, 0.6], 0.6, P, "x");
  return `<g class="engrave">${k.faceTextSvg(m, text, { size, tone: "mid", anchor: "middle" })}</g>`;
}

/** Puntos de pantalla de cada parada y de su entrada a la calle, para la figurita. */
export function spots() {
  const scr = ([x, y]) => at([x, y, 0.6]).map((v) => +v.toFixed(1));
  const out = {};
  for (const [id, p] of Object.entries(STOPS)) out[id] = { at: scr(p), street: scr([p[0], STREET_Y]) };
  return out;
}

export function scene() {
  const items = [];
  const add = (x, y, svg) => items.push({ d: depth(x, y), svg });
  LEGS.forEach((p, i) => add(p[0], p[1], legislatura(p, i)));
  add(-95, -44, `<g class="obj" data-obj="origen">${congreso(-95, -44, 0.86)}</g>`);
  add(25, -44, `<g class="obj" data-obj="revisora">${congreso(25, -44, 0.86)}</g>`);
  add(140, -44, `<g class="obj" data-obj="ejecutivo">${palacio(140, -44, 0.86)}</g>`);
  add(-155, 49, `<g class="obj" data-obj="iniciativa">${atril()}</g>`);
  add(146, 55, `<g class="obj" data-obj="dof">${imprenta()}</g>`);
  items.sort((a, b) => a.d - b.d);
  const labels = [
    engrave("DIPUTADOS", -95, -8), engrave("SENADO", 25, -8), engrave("PRESIDENCIA", 140, -8),
    engrave("INICIATIVA", -155, 72), engrave("DIARIO OFICIAL", 146, 80), engrave("CONGRESOS DE LOS ESTADOS", 0, -80, 6),
  ].join("");
  const walker = `<g class="walker" data-walker><use href="#figurita" class="fig role-vote" x="-7.7" y="-20" width="15.4" height="20"/><rect class="papers" x="4.2" y="-11.5" width="6.6" height="8.2" rx="1"/><path class="papers-line" d="M5.4 -9.2h4.2M5.4 -7h4.2"/></g>`;
  const people = [[-170, 56], [-160, 58], [-150, 56], [-140, 58]].map(([x, y]) => {
    const [sx, sy] = at([x, y, 2]);
    return `<use href="#figurita" class="fig role-district proponentes" x="${(sx - 5.4).toFixed(1)}" y="${(sy - 14).toFixed(1)}" width="10.8" height="14"/>`;
  }).join("");
  return [board(), labels, ...items.map((i) => i.svg), people, walker].join("");
}
