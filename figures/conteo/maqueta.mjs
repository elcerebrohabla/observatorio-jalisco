// Maqueta de «¿Cómo se cuenta y se cuida tu voto?»: a la izquierda, la casilla (una escuela
// con la mesa, las urnas y el cartel de resultados); un camino lleva al consejo distrital, con
// el centro de acopio del PREP y la bodega sellada. La figurita lleva el paquete electoral.
// Se dibuja una vez en el build con el kit de anatomy.
//
// Mundo: x de izquierda a derecha, y hacia el frente, z arriba; ~1 px.

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { edificios } from "../lib/edificios.mjs";

export const WIDTH = 760;
export const HEIGHT = 440;

const BOARD = { x: -212, y: -86, w: 424, d: 182, r: 10 };
const BOARD_H = 10, FOOT_H = 5;
const extremes = [...k.boxCorners(BOARD, -BOARD_H - FOOT_H, 0), [110, -60, 62]];
export const P = k.fitProjection(extremes, WIDTH, HEIGHT, { pad: 16, azimuth: 74, elevation: 36 });

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const at = (p) => k.iso(p, P);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const plan = (x, y, w, d, r = 1) => ({ x, y, w, d, r });
const front = (p) => p.y + p.d;
const B = edificios(P);

const ROAD_Y = 78;

function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, -BOARD_H - FOOT_H, BOARD_H, P)}"/>`];
  for (const [x, y] of k.corners(BOARD, 22).sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]))) {
    out.push(S(k.cylinder(x, y, 7, -BOARD_H - FOOT_H, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.2, -BOARD_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(BOARD, -BOARD_H, BOARD_H, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.sideSeam(BOARD, -BOARD_H / 2, P, 8), { tone: "faint" }));
  const screws = k.corners(BOARD, 9);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 14)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  return out.join("");
}

/** El camino: una calle a lo largo del frente y ramales hacia cada edificio. */
function road() {
  const strips = [
    plan(-200, ROAD_Y - 7, 396, 14, 2),
    plan(-137, 30, 14, ROAD_Y - 30, 1),
    plan(33, 52, 14, ROAD_Y - 52, 1),
    plan(79, -16, 14, ROAD_Y + 16, 1),
    plan(161, 50, 14, ROAD_Y - 50, 1),
  ];
  return strips.map((p) => S(k.slabOf(p, 0, 0.6, P, 2, 0.2), { tone: "lo", crease: "none", className: "street" })).join("")
    + L(k.segment([-196, ROAD_Y, 0.62], [192, ROAD_Y, 0.62], P), { tone: "faint", className: "road-line" });
}

/** Edificio de oficinas: basamento, cuerpo con ventanas, cornisa y puerta. */
function oficina(cx, cy, w, d, floors, { flag = false, body = "obj-body" } = {}) {
  const h = 4 + floors * 9;
  const b = plan(cx - w / 2, cy - d / 2, w, d, 1.2);
  const out = [
    S(k.slabOf(plan(cx - w / 2 - 3, cy - d / 2 - 3, w + 6, d + 6, 1.5), 0, 2, P, 3, 0.4), { tone: "mid" }),
    S(k.slabOf(b, 2, h, P, 3, 0.4), { tone: "hi", crease: "lo", className: body }),
    B.windows(b, 5, floors, Math.max(2, Math.round(w / 11)), { w: 4, h: 5, inset: 5, gap: 4 }),
    S(k.slabOf(k.insetPlan(b, -1), 2 + h, 1.6, P, 3, 0.3), { tone: "mid" }),
    S(k.slabOf(plan(cx - 4, front(b) - 0.3, 8, 0.6, 0.2), 2, 8, P, 2), { tone: "lo", crease: "none" }),
  ];
  if (flag) out.push(B.flag(cx + w / 2 - 6, cy - d / 2 + 4, 3.6 + h, 14));
  return out.join("");
}

/** La casilla: escuela baja, al frente la mesa con urnas y el cartel de resultados. */
function casilla() {
  const cx = -130, cy = -6;
  const out = [oficina(cx, cy, 70, 34, 2)];
  // Mesa y urnas.
  out.push(S(k.slabOf(plan(cx - 24, 22, 30, 10, 0.6), 7, 1.4, P, 2, 0.2), { tone: "mid" }));
  for (const x of [cx - 24 + 2, cx + 6 - 4]) out.push(S(k.cylinder(x, 27, 0.7, 0, 7, P, 8), { tone: "mid", crease: "none" }));
  for (const x of [cx - 18, cx - 8]) out.push(S(k.slabOf(plan(x, 23.5, 7, 7, 0.4), 8.4, 7, P, 2, 0.2), { tone: "hi", className: "urna" }));
  // Cartel en la fachada.
  out.push(S(k.slabOf(plan(cx + 12, cy + 17.2, 16, 0.6, 0.2), 6, 11, P, 2), { tone: "hi", className: "cartel" }));
  return out.join("");
}

/** Centro de acopio del PREP: caseta con una pantalla en la fachada. */
function catd() {
  const cx = 40, cy = 36;
  return [
    S(k.slabOf(plan(cx - 18, cy - 14, 36, 28, 1.5), 0, 2, P, 3, 0.4), { tone: "mid" }),
    S(k.slabOf(plan(cx - 15, cy - 11, 30, 22, 1), 2, 14, P, 3, 0.4), { tone: "hi", crease: "lo", className: "obj-body" }),
    S(k.slabOf(plan(cx - 16.5, cy - 12.5, 33, 25, 1), 16, 1.6, P, 3, 0.3), { tone: "mid" }),
    S(k.slabOf(plan(cx - 10, cy + 11.1, 20, 0.5, 0.2), 6, 8, P, 2), { tone: "lo", crease: "none", className: "pantalla" }),
  ].join("");
}

/** Bodega: bloque cerrado con cortina y un sello sobre la puerta. */
function bodega() {
  const cx = 168, cy = 30;
  const b = plan(cx - 24, cy - 18, 48, 36, 1.2);
  return [
    S(k.slabOf(plan(cx - 27, cy - 21, 54, 42, 1.5), 0, 2, P, 3, 0.4), { tone: "mid" }),
    S(k.slabOf(b, 2, 20, P, 3, 0.4), { tone: "hi", crease: "lo", className: "obj-body" }),
    S(k.slabOf(k.insetPlan(b, -1), 22, 1.6, P, 3, 0.3), { tone: "mid" }),
    S(k.slabOf(plan(cx - 9, front(b) - 0.3, 18, 0.6, 0.2), 2, 13, P, 2), { tone: "lo", crease: "none" }),
    S(k.slabOf(plan(cx - 2, front(b) + 0.2, 4, 0.4, 0.1), 8, 4, P, 2), { tone: "hi", crease: "none", className: "sello" }),
  ].join("");
}

// Paradas de la figurita (mundo) y los caminos entre ellas, siempre por la calle.
const STOPS = {
  casilla: [-130, 36, 0],
  llegada: [86, -6, 0],
  prep: [40, 58, 0],
  bodega: [168, 56, 0],
  sala: [86, -6, 0],
};
const WAY = {
  "casilla>llegada": [STOPS.casilla, [-130, ROAD_Y, 0], [86, ROAD_Y, 0], STOPS.llegada],
  "llegada>prep": [STOPS.llegada, [86, ROAD_Y, 0], [40, ROAD_Y, 0], STOPS.prep],
  "prep>bodega": [STOPS.prep, [40, ROAD_Y, 0], [168, ROAD_Y, 0], STOPS.bodega],
  "bodega>sala": [STOPS.bodega, [168, ROAD_Y, 0], [86, ROAD_Y, 0], STOPS.sala],
};

export function paths() {
  const scr = (p) => at(p).map((v) => +v.toFixed(1));
  const out = {};
  for (const [key, pts] of Object.entries(WAY)) out[key] = pts.map(scr);
  out.spots = Object.fromEntries(Object.entries(STOPS).map(([id, p]) => [id, scr(p)]));
  return out;
}

export function scene() {
  const obj = (place, label, svg) => `<g class="obj" data-place="${place}" aria-label="${label}">${svg}</g>`;
  const items = [
    { d: depth(-130, -6), svg: obj("casilla", "Casilla", casilla()) },
    { d: depth(40, 36), svg: obj("prep", "Centro de acopio del PREP", catd()) },
    { d: depth(100, -40), svg: obj("sala", "Consejo distrital", oficina(100, -38, 92, 40, 3, { flag: true })) },
    { d: depth(168, 30), svg: obj("bodega", "Bodega del consejo", bodega()) },
  ];
  const walker = `<g class="walker" data-walker><use href="#figurita" class="fig role-vote" x="-7.7" y="-20" width="15.4" height="20"/><rect class="paquete" x="3.6" y="-12" width="8.4" height="7.2" rx="0.8"/><path class="paquete-cinta" d="M7.8 -12v7.2M3.6 -8.4h8.4"/></g>`;
  return [board(), road(), ...items.sort((a, b) => a.d - b.d).map((i) => i.svg), walker].join("");
}
