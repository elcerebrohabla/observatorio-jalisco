// Maqueta de «¿Cómo voto el 6 de junio?»: una casilla en el patio de una escuela, sobre un
// tablero de maqueta. Una figurita (menta: quien vota) recorre los seis pasos de la LGIPE:
// fila, mesa directiva (credencial y boletas), mampara, urnas y de vuelta a la mesa por la
// tinta. La mesa la atienden figuritas lavanda. Todo se dibuja una vez en el build con el
// kit de anatomy; el navegador solo mueve a la figurita por la muestra de puntos.
//
// Mundo: x a lo ancho del patio (izquierda a derecha), y hacia el frente, z arriba; ~1 px.

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";

export const WIDTH = 760;
export const HEIGHT = 350;

const BOARD = { x: -198, y: -78, w: 384, d: 130, r: 8 };
const BOARD_H = 10;
const FOOT_H = 5;
const FLOOR_Z = 0.6;
const WALL = { x: -190, y: -74, w: 380, d: 8, r: 0.6 };
const WALL_H = 36;

const extremes = [...k.boxCorners(BOARD, -BOARD_H - FOOT_H, 0), [WALL.x, WALL.y, WALL_H + 6], [WALL.x + WALL.w, WALL.y, WALL_H + 6]];
export const P = k.fitProjection(extremes, WIDTH, HEIGHT, { pad: 18, azimuth: 62, elevation: 32 });

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const at = (p) => k.iso(p, P);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const plan = (x, y, w, d, r = 1) => ({ x, y, w, d, r });
const front = (p) => p.y + p.d;

// Dónde se para la figurita en cada paso, y por dónde camina entre uno y otro.
export const SPOTS = {
  fila: [-122, 26],
  credencial: [-34, -8],
  boletas: [-12, -8],
  mampara: [128, -34],
  urnas: [97, 34],
  tinta: [30, -8],
};
const ROUTE = [
  ["fila"], [-80, 8], ["credencial"], ["boletas"], [62, -12], ["mampara"], [138, -12], [138, 34], ["urnas"], [60, 36], ["tinta"],
];

const MESA = plan(-60, -32, 120, 13, 1.2);
const URNAS = plan(68, 8, 58, 14, 1);
const MAMPARAS = [118, 142];
const MAMPARA_Y = -56;

// ------------------------------------------------------------------ el tablero y la escuela

function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, -BOARD_H - FOOT_H, BOARD_H, P)}"/>`];
  const feet = k.corners(BOARD, 20).sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]));
  for (const [x, y] of feet) {
    out.push(S(k.cylinder(x, y, 7, -BOARD_H - FOOT_H, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.2, -BOARD_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(BOARD, -BOARD_H, BOARD_H, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.sideSeam(BOARD, -BOARD_H / 2, P, 8), { tone: "faint" }));
  // Piso del patio, con juntas.
  const floor = plan(BOARD.x + 8, WALL.y + WALL.d, BOARD.w - 16, BOARD.d - 18, 3);
  out.push(S(k.slabOf(floor, 0, FLOOR_Z, P, 4), { tone: "lo", crease: "none", className: "patio" }));
  const joints = [];
  for (let x = floor.x + 16; x < floor.x + floor.w - 4; x += 16) joints.push(k.lineOnTop([x, floor.y], [x, floor.y + floor.d], FLOOR_Z, P));
  for (let y = floor.y + 16; y < floor.y + floor.d - 4; y += 16) joints.push(k.lineOnTop([floor.x, y], [floor.x + floor.w, y], FLOOR_Z, P));
  out.push(L(joints.join(""), { tone: "faint" }));
  // Tornillos y placa del tablero.
  const screws = k.corners(BOARD, 8);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 14)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  return out.join("");
}

/** Fachada de la escuela al fondo: muro, ventanas, puerta y la lona de la casilla. */
function school() {
  const out = [];
  out.push(S(k.slabOf(WALL, 0, WALL_H, P, 2, 0.5), { tone: "hi", crease: "lo" }));
  out.push(S(k.slabOf(plan(WALL.x - 1, WALL.y - 1, WALL.w + 2, WALL.d + 2, 0.6), WALL_H, 2.2, P, 2, 0.4), { tone: "mid" }));
  const y = front(WALL) + 0.02;
  out.push(L(k.segment([WALL.x + 0.6, y, 4], [WALL.x + WALL.w - 0.6, y, 4], P), { tone: "lo" }));
  // Ventanas en dos tramos, con un hueco para la puerta.
  const win = [];
  const xs = [-176, -150, -124, -98, -72, 84, 110, 136, 162];
  for (const x0 of xs) {
    for (const [z0, h] of [[12, 12]]) {
      const w = 16;
      win.push(k.segment([x0, y, z0], [x0 + w, y, z0], P), k.segment([x0 + w, y, z0], [x0 + w, y, z0 + h], P),
        k.segment([x0 + w, y, z0 + h], [x0, y, z0 + h], P), k.segment([x0, y, z0 + h], [x0, y, z0], P),
        k.segment([x0 + w / 2, y, z0], [x0 + w / 2, y, z0 + h], P));
    }
  }
  out.push(L(win.join(""), { tone: "lo" }));
  // Puerta doble.
  const door = plan(-14, front(WALL) - 0.4, 28, 0.8, 0.2);
  out.push(S(k.slabOf(door, FLOOR_Z, 24, P, 2), { tone: "lo", crease: "none" }));
  out.push(L(k.segment([0, front(door) + 0.02, FLOOR_Z], [0, front(door) + 0.02, 24.6], P), { tone: "mid" }));
  // Lona sobre la puerta: un rectángulo con tres renglones grabados (sin letras ni colores).
  const lona = plan(-40, front(WALL), 80, 0.6, 0.2);
  out.push(S(k.slabOf(lona, 26.5, 8, P, 2), { tone: "hi", className: "lona" }));
  const ly = front(lona) + 0.03;
  out.push(L([32.6, 30.5, 28.6].map((z, i) => k.segment([-30 + i * 4, ly, z], [30 - i * 4, ly, z], P)).join(""), { tone: "lo", free: true }));
  return out.join("");
}

// ------------------------------------------------------------------ el mobiliario

/** Mesa de la mesa directiva: tablero largo sobre cuatro patas. */
function mesa() {
  const out = [];
  const legs = k.corners(MESA, 3).sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]));
  for (const [x, y] of legs) out.push(S(k.slabOf(plan(x - 0.8, y - 0.8, 1.6, 1.6, 0.3), FLOOR_Z, 7.4, P, 2), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf(MESA, 8, 1.4, P, 4, 0.4), { tone: "hi", className: "obj-body" }));
  // Faldón del frente y, encima, la lista nominal y la caja de sellos.
  out.push(S(k.slabOf(plan(MESA.x + 1, front(MESA) - 0.6, MESA.w - 2, 0.6, 0.1), 3, 5, P, 2), { tone: "hi", crease: "none", className: "obj-body" }));
  out.push(S(k.slabOf(plan(-40, -28, 16, 9, 0.4), 9.4, 0.6, P, 2), { tone: "hi" }));
  out.push(L([1.6, 3.2, 4.8, 6.4].map((dy) => k.lineOnTop([-38, -28 + dy + 0.6], [-27, -28 + dy + 0.6], 10, P)).join(""), { tone: "faint", free: true }));
  out.push(S(k.slabOf(plan(-8, -29, 12, 8, 0.4), 9.4, 2.4, P, 2, 0.2), { tone: "mid" }));
  out.push(S(k.slabOf(plan(22, -28, 10, 7, 0.4), 9.4, 1.2, P, 2, 0.2), { tone: "lo" }));
  out.push(S(k.cylinder(40, -25, 1.4, 9.4, 3.2, P, 12), { tone: "mid" }));
  return out.join("");
}

/** Una mampara: mesita con tres paneles; el panel del lado lleva la leyenda grabada. */
function mampara(x) {
  const out = [];
  const t = plan(x - 9, MAMPARA_Y, 18, 11, 0.6);
  for (const [lx, ly] of k.corners(t, 1.6).sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]))) {
    out.push(S(k.slabOf(plan(lx - 0.6, ly - 0.6, 1.2, 1.2, 0.2), FLOOR_Z, 9.4, P, 2), { tone: "mid", crease: "none" }));
  }
  out.push(S(k.slabOf(t, 10, 1, P, 2, 0.3), { tone: "hi", className: "obj-body" }));
  out.push(S(k.slabOf(plan(t.x, t.y - 0.8, t.w, 0.8, 0.2), 11, 12, P, 2), { tone: "hi", crease: "none", className: "obj-body" }));
  out.push(S(k.slabOf(plan(t.x - 0.8, t.y - 0.8, 0.8, t.d + 0.8, 0.2), 11, 12, P, 2), { tone: "hi", crease: "none", className: "obj-body" }));
  const side = plan(t.x + t.w, t.y - 0.8, 0.8, t.d + 0.8, 0.2);
  out.push(S(k.slabOf(side, 11, 12, P, 2), { tone: "hi", crease: "none", className: "obj-body" }));
  // «El voto es libre y secreto»: dos renglones grabados por fuera del panel derecho.
  const sx = side.x + side.w + 0.03;
  out.push(L([18.6, 16].map((z, i) => k.segment([sx, t.y + 1.5 + i, z], [sx, t.y + t.d - 1.5 - i * 2, z], P)).join(""), { tone: "lo", free: true }));
  return out.join("");
}

/** Mesita con tres urnas transparentes, una por elección. */
function urnas() {
  const out = [];
  for (const [x, y] of k.corners(URNAS, 2).sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]))) {
    out.push(S(k.slabOf(plan(x - 0.7, y - 0.7, 1.4, 1.4, 0.2), FLOOR_Z, 6.4, P, 2), { tone: "mid", crease: "none" }));
  }
  out.push(S(k.slabOf(URNAS, 7, 1.2, P, 3, 0.3), { tone: "mid" }));
  for (const x of [72, 90, 108]) {
    const u = plan(x, URNAS.y + 1.5, 14, 11, 0.8);
    out.push(S(k.slabOf(u, 8.2, 13, P, 2, 0.4), { tone: "hi", className: "obj-body urna" }));
    out.push(L(k.lineOnTop([x + 3.5, u.y + u.d / 2], [x + u.w - 3.5, u.y + u.d / 2], 21.2, P), { tone: "hi" }));
    // Franja de la elección: un renglón grabado en el frente.
    out.push(L(k.segment([x + 3, front(u) + 0.03, 17.5], [x + u.w - 3, front(u) + 0.03, 17.5], P), { tone: "lo", free: true }));
  }
  return out.join("");
}

/** Postes con cordón que marcan la fila. */
function stanchions() {
  const out = [];
  const posts = [[-176, 18], [-148, 18], [-120, 18], [-104, 18]];
  for (const [x, y] of posts) {
    out.push(S(k.cylinder(x, y, 2.2, FLOOR_Z, 0.8, P, 14), { tone: "mid" }));
    out.push(S(k.cylinder(x, y, 0.6, FLOOR_Z + 0.8, 10, P, 8), { tone: "mid", crease: "none" }));
    out.push(S(k.cylinder(x, y, 1, FLOOR_Z + 10.8, 1, P, 10), { tone: "hi" }));
  }
  const rope = [];
  for (let i = 0; i < posts.length - 1; i++) {
    const [x0, y0] = posts[i], [x1] = posts[i + 1];
    const pts = Array.from({ length: 9 }, (_, j) => { const t = j / 8; return at([x0 + (x1 - x0) * t, y0, 10.6 - Math.sin(Math.PI * t) * 2.4]); });
    rope.push(k.pathOf(pts));
  }
  out.push(L(rope.join(""), { tone: "mid" }));
  return out.join("");
}

/** Marca de piso de cada paso: un aro que se enciende al elegirlo. */
function pad(id) {
  const [x, y] = SPOTS[id];
  return `<g class="pad" data-step="${id}">${L(k.ring(x, y, 7, FLOOR_Z + 0.02, P, 32), { tone: "lo" })}<path class="pad-fill" d="${k.ring(x, y, 7, FLOOR_Z + 0.02, P, 32)}"/></g>`;
}

const fig = (x, y, cls, h = 13) => {
  const [sx, sy] = at([x, y, FLOOR_Z]);
  const w = h * (20 / 26);
  return `<use href="#figurita" class="fig ${cls}" x="${(sx - w / 2).toFixed(1)}" y="${(sy - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h}"/>`;
};

// ------------------------------------------------------------------ la escena

/** Puntos del recorrido en el mundo, uno por unidad, y el índice de cada paso. */
function route() {
  const pts = ROUTE.map((p) => (typeof p[0] === "string" ? SPOTS[p[0]] : p));
  const out = [], stops = {};
  ROUTE.forEach((p, i) => {
    if (typeof p[0] === "string") stops[p[0]] = out.length;
    if (i === pts.length - 1) { out.push(pts[i]); return; }
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let j = 0; j < n; j++) out.push([x0 + ((x1 - x0) * j) / n, y0 + ((y1 - y0) * j) / n]);
  });
  stops.tinta = out.length - 1;
  return { pts: out, stops };
}

export function scene(steps) {
  const items = [];
  const add = (x, y, svg) => items.push({ d: depth(x, y), svg });
  add(0, MESA.y + MESA.d / 2, `<g class="obj" data-obj="mesa">${mesa()}</g>`);
  // Seis personas en la mesa (casilla única): de pie detrás del tablero.
  [-50, -30, -10, 10, 30, 50].forEach((x) => add(x, -40, fig(x, -40, "role-district staff", 19)));
  MAMPARAS.forEach((x) => add(x, MAMPARA_Y + 5, `<g class="obj" data-obj="mampara">${mampara(x)}</g>`));
  add(URNAS.x + URNAS.w / 2, URNAS.y + URNAS.d / 2, `<g class="obj" data-obj="urnas">${urnas()}</g>`);
  add(-140, 18, `<g class="obj" data-obj="fila">${stanchions()}</g>`);
  // Quienes esperan detrás, en la fila.
  [-140, -156, -172].forEach((x) => add(x, 26, fig(x, 26, "role-vote waiting", 18)));
  items.sort((a, b) => a.d - b.d);

  const { pts, stops } = route();
  const samples = pts.map(([x, y]) => { const [sx, sy] = at([x, y, FLOOR_Z]); return `${sx.toFixed(1)},${sy.toFixed(1)},${depth(x, y).toFixed(2)}`; }).join(" ");
  const pads = steps.map((s) => pad(s.id)).join("");
  const layered = items.map((i) => `<g data-depth="${i.d.toFixed(2)}">${i.svg}</g>`).join("");
  // La figurita que vota: la menta del sitio, con sus boletas en la mano cuando las trae.
  const walker = `<g class="walker" data-walker><use href="#figurita" class="fig role-vote" x="-8.1" y="-21" width="16.2" height="21"/><rect class="papers" x="4.6" y="-12" width="6.8" height="8.4" rx="1"/><path class="papers-line" d="M5.9 -9.6h4.2M5.9 -7.2h4.2"/></g>`;
  const svg = [board(), school(), pads, `<g data-layers>${layered}${walker}</g>`].join("");
  return { svg, samples, stops };
}
