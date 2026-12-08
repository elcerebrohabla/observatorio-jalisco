// Maqueta de «¿Cómo se reparte el poder?»: una retícula de tres por tres sobre un tablero.
// Filas, de atrás hacia adelante: federal, estatal y municipal (cada nivel un poco más
// chico). Columnas, de izquierda a derecha: Ejecutivo, Legislativo y Judicial. En el
// municipio el lote del Judicial queda vacío, con su contorno punteado: no existe.
// Todo se dibuja una vez en el build con el kit de anatomy.
//
// Mundo: x a lo largo de las columnas, y hacia el frente (filas), z arriba; ~1 px.

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { edificios } from "../lib/edificios.mjs";

export const WIDTH = 760;
export const HEIGHT = 470;

const BOARD = { x: -186, y: -136, w: 372, d: 274, r: 10 };
const BOARD_H = 10;
const FOOT_H = 5;
export const COLS = { ejecutivo: -112, legislativo: 0, judicial: 112 };
export const ROWS = { federal: -84, estatal: 4, municipal: 88 };
const SCALE = { federal: 1, estatal: 0.82, municipal: 0.66 };
const LOT = { w: 92, d: 70 };

const extremes = [...k.boxCorners(BOARD, -BOARD_H - FOOT_H, 0), [0, ROWS.federal - 20, 60], [-112, ROWS.federal - 20, 50]];
export const P = k.fitProjection(extremes, WIDTH, HEIGHT, { pad: 16, azimuth: 58, elevation: 33 });

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const at = (p) => k.iso(p, P);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const plan = (x, y, w, d, r = 1) => ({ x, y, w, d, r });

const { palacio, congreso, tribunal, emptyLot } = edificios(P);

// ------------------------------------------------------------------ tablero

function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, -BOARD_H - FOOT_H, BOARD_H, P)}"/>`];
  for (const [x, y] of k.corners(BOARD, 22).sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]))) {
    out.push(S(k.cylinder(x, y, 7, -BOARD_H - FOOT_H, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.2, -BOARD_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(BOARD, -BOARD_H, BOARD_H, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.sideSeam(BOARD, -BOARD_H / 2, P, 8), { tone: "faint" }));
  // Franjas de cada nivel y calles entre ellas.
  for (const [lv, y] of Object.entries(ROWS)) {
    const band = plan(BOARD.x + 8, y - LOT.d / 2 - 2, BOARD.w - 16, LOT.d + 4, 4);
    out.push(S(k.slabOf(band, 0, 0.5, P, 4), { tone: "lo", crease: "none", className: `band band-${lv}` }));
  }
  // Lotes.
  for (const y of Object.values(ROWS)) for (const x of Object.values(COLS)) {
    out.push(L(k.planOutline(plan(x - LOT.w / 2 + 4, y - LOT.d / 2 + 2, LOT.w - 8, LOT.d - 4, 3), 0.52, P), { tone: "faint" }));
  }
  const screws = k.corners(BOARD, 9);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 14)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  return out.join("");
}

/** Rótulos grabados en el tablero: niveles a la izquierda y poderes al frente. */
function labels(levels, powers) {
  const out = [];
  for (const lv of levels) {
    const m = k.topMatrix([BOARD.x + 6, ROWS[lv.id] + 3.5, 0.6], 0.6, P, "y");
    out.push(`<g class="engrave">${k.faceTextSvg(m, lv.name.toUpperCase(), { size: 7.5, tone: "mid", anchor: "middle" })}</g>`);
  }
  for (const pw of powers) {
    const m = k.topMatrix([COLS[pw.id], BOARD.y + BOARD.d - 5, 0.6], 0.6, P, "x");
    out.push(`<g class="engrave">${k.faceTextSvg(m, pw.name.toUpperCase(), { size: 7.5, tone: "mid", anchor: "middle" })}</g>`);
  }
  return out.join("");
}

/** Dónde se para la figurita frente a cada casilla (coordenadas de pantalla). */
export function spots() {
  const out = {};
  for (const [lv, y] of Object.entries(ROWS)) for (const [pw, x] of Object.entries(COLS)) {
    const [sx, sy] = at([x + 30 * SCALE[lv], y + 30 * SCALE[lv], 0.6]);
    out[`${lv}-${pw}`] = [+sx.toFixed(1), +sy.toFixed(1)];
  }
  return out;
}

export function scene(data) {
  const items = [];
  for (const lv of data.levels) for (const pw of data.powers) {
    const id = `${lv.id}-${pw.id}`;
    const cell = data.cells[id];
    const cx = COLS[pw.id], cy = ROWS[lv.id], s = SCALE[lv.id];
    let svg;
    if (cell.empty) svg = emptyLot(cx, cy, s);
    else if (pw.id === "ejecutivo") svg = palacio(cx, cy, s, { tower: lv.id === "municipal" });
    else if (pw.id === "legislativo") svg = congreso(cx, cy, s, { dome: lv.id !== "municipal" });
    else svg = tribunal(cx, cy, s);
    items.push({ d: depth(cx, cy), svg: `<g class="obj${cell.empty ? " is-empty" : ""}" data-cell="${id}" role="button" tabindex="-1" aria-label="${cell.title}">${svg}</g>` });
  }
  items.sort((a, b) => a.d - b.d);
  const walker = `<g class="walker" data-walker><use href="#figurita" class="fig role-vote" x="-7" y="-18" width="14" height="18"/></g>`;
  return [board(), labels(data.levels, data.powers), ...items.map((i) => i.svg), walker].join("");
}
