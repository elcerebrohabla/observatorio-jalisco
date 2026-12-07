// Maqueta de «¿Qué hace cada cargo?»: una plaza sobre un tablero de maqueta con cuatro
// edificios, uno por cargo que se vota en 2027. De izquierda a derecha: Cámara de
// Diputados (federal), Congreso del Estado, Palacio de Gobierno y Presidencia municipal.
// Delante de cada edificio, las figuritas del sitio: lavanda = electas por mayoría,
// rosa = plurinominales. Todo se dibuja una vez en el build con el kit de anatomy.
//
// Mundo: x a lo largo de la plaza (de izquierda a derecha), y hacia el frente, z arriba;
// unidades de ~1 px.

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";

export const WIDTH = 760;
export const HEIGHT = 330;

// Tablero
const BOARD = { x: -232, y: -70, w: 464, d: 128, r: 8 };
const BOARD_H = 10;
const FOOT_H = 5;

// Cada edificio: su lote (centro en x), ancho, fondo y altura.
export const LOTS = [
  { id: "camara", cx: -168, w: 96, d: 52, h: 30 },
  { id: "congreso", cx: -62, w: 76, d: 46, h: 26 },
  { id: "gubernatura", cx: 40, w: 74, d: 46, h: 28 },
  { id: "ayuntamiento", cx: 150, w: 82, d: 44, h: 20 },
];
const BACK = -58;            // fachada trasera de todos los lotes
const PLAZA_Y = 24;          // centro de la banqueta donde se paran las figuritas

const extremes = [
  ...k.boxCorners(BOARD, -BOARD_H - FOOT_H, 0),
  [150 + 30, BACK + 12, 72],
  [-168, BACK, 64],
];
export const P = k.fitProjection(extremes, WIDTH, HEIGHT, { pad: 22, azimuth: 62, elevation: 32 });

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const at = (p) => k.iso(p, P);
const byDepth = (items, key) => [...items].sort((a, b) => k.depthOf(key(a), P) - k.depthOf(key(b), P));
const plan = (x, y, w, d, r = 1) => ({ x, y, w, d, r });

// La cara que mira a quien observa: con este azimut se ven el frente (y máx.) y el
// costado derecho (x máx.).
const front = (p) => p.y + p.d;

// ------------------------------------------------------------------ piezas genéricas

/** Escalinata de n peldaños delante de una fachada. */
function steps(cx, w, y, n, rise = 1.6, run = 3) {
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(S(k.slabOf(plan(cx - w / 2 + i * 1.5, y + (n - 1 - i) * run, w - i * 3, run * (i + 1) + 0.01, 0.6), i * rise, rise, P, 2, 0.2), { tone: "mid", crease: "none" }));
  }
  return out.join("");
}

/** Hilera de columnas de fachada, de atrás hacia adelante ya ordenadas por x. */
function columns(xs, y, z, h, r = 2) {
  const out = [];
  for (const x of byDepth(xs, (x) => [x, y, 0])) {
    out.push(S(k.cylinder(x, y, r + 0.8, z, 1.4, P, 16), { tone: "mid" }));
    out.push(S(k.cylinder(x, y, r, z + 1.4, h - 2.8, P, 16), { tone: "hi", crease: "none" }));
    out.push(S(k.cylinder(x, y, r + 0.8, z + h - 1.4, 1.4, P, 16), { tone: "mid" }));
  }
  return out.join("");
}

/** Pilastras y líneas de piso sobre la fachada frontal de un bloque. */
function facade(p, z, h, { floors = [], bays = 0, inset = 4 } = {}) {
  const out = [];
  const y = front(p);
  const seams = floors.map((f) => k.segment([p.x + 0.6, y, z + f], [p.x + p.w - 0.6, y, z + f], P)).join("");
  if (seams) out.push(L(seams, { tone: "lo" }));
  if (bays > 0) {
    const pil = [];
    for (let i = 0; i <= bays; i++) {
      const x = p.x + inset + ((p.w - inset * 2) * i) / bays;
      pil.push(k.segment([x, y, z + 0.6], [x, y, z + h - 0.6], P));
    }
    out.push(L(pil.join(""), { tone: "faint" }));
  }
  return out.join("");
}

/** Ventanas: rectángulos hundidos en la fachada frontal (contornos cerrados). */
function windows(p, z, rows, cols, { w = 5, h = 6, inset = 7, gap = 0 } = {}) {
  const y = front(p) + 0.01;
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = p.x + inset + ((p.w - inset * 2 - w) * c) / Math.max(1, cols - 1);
      const z0 = z + r * (h + 5 + gap);
      out.push(k.segment([x0, y, z0], [x0 + w, y, z0], P), k.segment([x0 + w, y, z0], [x0 + w, y, z0 + h], P),
        k.segment([x0 + w, y, z0 + h], [x0, y, z0 + h], P), k.segment([x0, y, z0 + h], [x0, y, z0], P));
    }
  }
  return L(out.join(""), { tone: "lo" });
}

/** Asta con bandera lisa (sin colores: nada que se lea como emblema). */
function flagpole(x, y, z, h) {
  const out = [];
  out.push(S(k.cylinder(x, y, 1.6, z, 1.2, P, 12), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, 0.55, z + 1.2, h, P, 8), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf(plan(x + 0.6, y - 0.3, 11, 0.6, 0.2), z + h - 7, 6.5, P, 2), { tone: "hi", crease: "none" }));
  out.push(D([at([x, y, z + h + 0.6])], { size: 0.7, tone: "mid" }));
  return out.join("");
}

/** Placa de nombre al pie del lote (tres renglones grabados = el nombre del edificio). */
function plaque(cx, y) {
  const p = plan(cx - 9, y, 18, 6, 1);
  const out = [S(k.slabOf(p, 0, 0.6, P, 2), { tone: "lo", crease: "none" })];
  out.push(L([1.6, 3, 4.4].map((dy) => k.lineOnTop([p.x + 2.5, p.y + dy], [p.x + p.w - (dy > 4 ? 7 : 2.5), p.y + dy], 0.6, P)).join(""), { tone: "faint", free: true }));
  out.push(D([at([p.x + 1.2, p.y + 3, 0.6]), at([p.x + p.w - 1.2, p.y + 3, 0.6])], { size: 0.35 }));
  return out.join("");
}

/** Árbol de maqueta: tronco alto y copa redonda de cinco discos. */
function tree(x, y, s = 1) {
  const out = [];
  out.push(S(k.cylinder(x, y, 2.4 * s, 0, 0.8, P, 14), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, 0.9 * s, 0.8, 8 * s, P, 8), { tone: "mid", crease: "none" }));
  [[4.2, 7.5], [6, 9.5], [6.4, 11.8], [5.4, 14.2], [3.2, 16.4]].forEach(([r, z]) => {
    out.push(S(k.cylinder(x, y, r * s, z * s, 2.4 * s, P, 22, 0.9), { tone: "mid", crease: "none" }));
  });
  return out.join("");
}

/** Farol: poste delgado y linterna. */
function lamp(x, y) {
  return [
    S(k.cylinder(x, y, 1.3, 0, 1, P, 10), { tone: "mid" }),
    S(k.cylinder(x, y, 0.45, 1, 13, P, 8), { tone: "mid", crease: "none" }),
    S(k.slabOf(plan(x - 1.4, y - 1.4, 2.8, 2.8, 0.4), 14, 2.6, P, 2, 0.2), { tone: "hi" }),
    S(k.cylinder(x, y, 1.9, 16.6, 0.7, P, 10), { tone: "mid" }),
  ].join("");
}

/** Banca de plaza. */
function bench(x, y) {
  return [
    S(k.slabOf(plan(x - 6, y, 1.2, 3, 0.2), 0, 2, P, 2), { tone: "mid", crease: "none" }),
    S(k.slabOf(plan(x + 4.8, y, 1.2, 3, 0.2), 0, 2, P, 2), { tone: "mid", crease: "none" }),
    S(k.slabOf(plan(x - 7, y - 0.4, 14, 3.8, 0.4), 2, 0.9, P, 2, 0.2), { tone: "hi" }),
  ].join("");
}

// ------------------------------------------------------------------ el tablero

export function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, -BOARD_H - FOOT_H, BOARD_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(BOARD, 20), ([x, y]) => [x, y, 0])) {
    out.push(S(k.cylinder(x, y, 7, -BOARD_H - FOOT_H, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.2, -BOARD_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(BOARD, -BOARD_H, BOARD_H, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.sideSeam(BOARD, -BOARD_H / 2, P, 8), { tone: "faint" }));
  // Banqueta que une los cuatro lotes y el empedrado de la plaza.
  const walk = plan(BOARD.x + 10, PLAZA_Y - 14, BOARD.w - 20, 30, 3);
  out.push(S(k.slabOf(walk, 0, 0.6, P, 4), { tone: "lo", crease: "none", className: "plaza" }));
  const joints = [];
  for (let x = walk.x + 12; x < walk.x + walk.w - 4; x += 12) joints.push(k.lineOnTop([x, walk.y], [x, walk.y + walk.d], 0.6, P));
  joints.push(k.lineOnTop([walk.x, walk.y + walk.d / 2], [walk.x + walk.w, walk.y + walk.d / 2], 0.6, P));
  out.push(L(joints.join(""), { tone: "faint" }));
  // Regla de escala al frente y tornillos de esquina.
  const strip = plan(BOARD.x + 14, BOARD.y + BOARD.d - 10, 120, 5, 1);
  out.push(S(k.slabOf(strip, 0, 0.5, P, 2), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 3, strip.x + strip.w - 3, 4, 5, strip.y + 0.6, 0.5, [1.6, 3], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  const screws = k.corners(BOARD, 9);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 14)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // Placa del tablero con su número de lámina.
  const label = plan(BOARD.x + BOARD.w - 70, BOARD.y + BOARD.d - 12, 56, 8, 1);
  out.push(S(k.slabOf(label, 0, 0.6, P, 2), { tone: "lo", crease: "none" }));
  out.push(L([2.4, 4, 5.6].map((dy) => k.lineOnTop([label.x + 4, label.y + dy], [label.x + label.w - (dy > 5 ? 22 : 4), label.y + dy], 0.6, P)).join(""), { tone: "faint", free: true }));
  out.push(D([at([label.x + 1.6, label.y + 4, 0.6]), at([label.x + label.w - 1.6, label.y + 4, 0.6])], { size: 0.4 }));
  return out.join("");
}

// ------------------------------------------------------------------ los edificios

const lot = (id) => LOTS.find((l) => l.id === id);
const footprint = (l) => plan(l.cx - l.w / 2, BACK, l.w, l.d, 2);

/** Cámara de Diputados: recinto ancho con pórtico de seis columnas y un domo bajo. */
function camara() {
  const l = lot("camara"); const f = footprint(l); const out = [];
  out.push(S(k.slabOf(k.insetPlan(f, -3), 0, 4, P, 4, 0.6), { tone: "mid" }));
  const body = plan(f.x, f.y, f.w, f.d - 12, 2);
  out.push(S(k.slabOf(body, 4, l.h, P, 4, 0.6), { tone: "hi", crease: "lo", className: "bldg-body" }));
  out.push(facade(body, 4, l.h, { floors: [12, 22], bays: 8 }));
  out.push(windows(body, 7, 2, 7, { w: 5, h: 5, inset: 8 }));
  out.push(S(k.slabOf(k.insetPlan(body, -1.2), 4 + l.h, 2, P, 4, 0.4), { tone: "mid" }));
  out.push(S(k.slabOf(k.insetPlan(body, 3), 6 + l.h, 3, P, 4, 0.4), { tone: "hi", className: "bldg-body" }));
  // Domo de tres anillos sobre un tambor.
  const dx = l.cx, dy = body.y + body.d / 2, dz = 9 + l.h;
  out.push(S(k.cylinder(dx, dy, 15, dz, 4, P, 40, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(dx, dy, 13, dz + 4, 3, P, 40, 0.6), { tone: "hi", className: "bldg-body" }));
  out.push(S(k.cylinder(dx, dy, 10, dz + 7, 2.6, P, 36, 0.6), { tone: "hi", className: "bldg-body" }));
  out.push(S(k.cylinder(dx, dy, 6, dz + 9.6, 2.2, P, 28, 0.6), { tone: "hi", className: "bldg-body" }));
  out.push(S(k.cylinder(dx, dy, 2, dz + 11.8, 2.6, P, 14), { tone: "mid" }));
  // Pórtico: seis columnas, entablamento y escalinata.
  const py = body.y + body.d + 6;
  out.push(columns([-24, -14, -4, 6, 16, 26].map((x) => l.cx + x - 1), py, 4, l.h - 6));
  out.push(S(k.slabOf(plan(l.cx - 32, body.y + body.d - 1, 64, 10, 1), l.h - 2, 4, P, 3, 0.5), { tone: "mid" }));
  out.push(steps(l.cx, 56, body.y + body.d + 9, 2));
  out.push(flagpole(f.x + 6, body.y + 6, 9 + l.h, 26));
  return out.join("");
}

/** Congreso del Estado: bloque con ático escalonado y pórtico de cuatro columnas. */
function congreso() {
  const l = lot("congreso"); const f = footprint(l); const out = [];
  out.push(S(k.slabOf(k.insetPlan(f, -3), 0, 3, P, 4, 0.6), { tone: "mid" }));
  const body = plan(f.x, f.y, f.w, f.d - 10, 2);
  out.push(S(k.slabOf(body, 3, l.h, P, 4, 0.6), { tone: "hi", crease: "lo", className: "bldg-body" }));
  out.push(facade(body, 3, l.h, { floors: [11], bays: 6 }));
  out.push(windows(body, 6, 2, 6, { w: 4.5, h: 5, inset: 7 }));
  out.push(S(k.slabOf(k.insetPlan(body, -1), 3 + l.h, 2, P, 4, 0.4), { tone: "mid" }));
  // Ático en dos escalones centrado sobre la entrada.
  out.push(S(k.slabOf(plan(l.cx - 22, body.y + 6, 44, body.d - 6, 1), 5 + l.h, 5, P, 3, 0.5), { tone: "hi", className: "bldg-body" }));
  out.push(S(k.slabOf(plan(l.cx - 14, body.y + 10, 28, body.d - 10, 1), 10 + l.h, 4, P, 3, 0.5), { tone: "hi", className: "bldg-body" }));
  out.push(L(k.segment([l.cx - 10, body.y + body.d, 12 + l.h], [l.cx + 10, body.y + body.d, 12 + l.h], P), { tone: "faint" }));
  const py = body.y + body.d + 5;
  out.push(columns([-15, -5, 5, 15].map((x) => l.cx + x), py, 3, l.h - 4));
  out.push(S(k.slabOf(plan(l.cx - 20, body.y + body.d - 1, 40, 9, 1), l.h - 1, 3.5, P, 3, 0.5), { tone: "mid" }));
  out.push(steps(l.cx, 40, body.y + body.d + 8, 2));
  out.push(flagpole(l.cx, body.y + 14, 14 + l.h, 18));
  return out.join("");
}

/** Palacio de Gobierno: dos pisos con balcón central y torreones en las esquinas. */
function gubernatura() {
  const l = lot("gubernatura"); const f = footprint(l); const out = [];
  out.push(S(k.slabOf(k.insetPlan(f, -3), 0, 3, P, 4, 0.6), { tone: "mid" }));
  const body = plan(f.x + 6, f.y, f.w - 12, f.d - 8, 2);
  out.push(S(k.slabOf(body, 3, l.h - 4, P, 4, 0.6), { tone: "hi", crease: "lo", className: "bldg-body" }));
  out.push(facade(body, 3, l.h - 4, { floors: [11.5], bays: 5 }));
  out.push(windows(body, 5.5, 2, 5, { w: 5, h: 6, inset: 7 }));
  out.push(S(k.slabOf(k.insetPlan(body, -1), l.h - 1, 2, P, 4, 0.4), { tone: "mid" }));
  // Torreones.
  for (const x of [f.x, f.x + f.w - 12]) {
    const t = plan(x, f.y + 4, 12, f.d - 10, 1.5);
    out.push(S(k.slabOf(t, 3, l.h + 4, P, 3, 0.5), { tone: "hi", crease: "lo", className: "bldg-body" }));
    out.push(S(k.slabOf(k.insetPlan(t, -0.8), 7 + l.h, 1.6, P, 3, 0.3), { tone: "mid" }));
    out.push(windows(t, 8, 2, 1, { w: 4, h: 6, inset: 4 }));
  }
  // Balcón central con barandal y puerta.
  const by = body.y + body.d;
  out.push(S(k.slabOf(plan(l.cx - 10, by - 1, 20, 6, 1), 13, 1.4, P, 3, 0.3), { tone: "mid" }));
  const rail = [];
  for (let x = l.cx - 9; x <= l.cx + 9.01; x += 3) rail.push(k.segment([x, by + 4.6, 14.4], [x, by + 4.6, 18], P));
  out.push(L(rail.join(""), { tone: "lo" }));
  out.push(L(k.segment([l.cx - 9.5, by + 4.6, 18], [l.cx + 9.5, by + 4.6, 18], P), { tone: "mid" }));
  out.push(S(k.slabOf(plan(l.cx - 5, by - 0.4, 10, 0.6, 0.2), 3, 9, P, 2), { tone: "lo", crease: "none" }));
  out.push(steps(l.cx, 24, by + 1, 2));
  out.push(flagpole(l.cx, body.y + 8, l.h + 1, 22));
  return out.join("");
}

/** Presidencia municipal: portales con arcos, un piso arriba y torre del reloj. */
function ayuntamiento() {
  const l = lot("ayuntamiento"); const f = footprint(l); const out = [];
  out.push(S(k.slabOf(k.insetPlan(f, -3), 0, 2, P, 4, 0.6), { tone: "mid" }));
  const body = plan(f.x, f.y, f.w, f.d - 12, 2);
  out.push(S(k.slabOf(body, 2, l.h, P, 4, 0.6), { tone: "hi", crease: "lo", className: "bldg-body" }));
  out.push(facade(body, 2, l.h, { floors: [10] }));
  out.push(windows(body, 12.5, 1, 7, { w: 4.5, h: 5, inset: 6 }));
  // Portales: pilares al frente y techo del portal.
  const py = body.y + body.d + 8;
  const piers = [];
  for (let i = 0; i < 8; i++) piers.push(f.x + 4 + (i * (f.w - 8)) / 7);
  for (const x of byDepth(piers, (x) => [x, py, 0])) out.push(S(k.slabOf(plan(x - 1.5, py - 1.5, 3, 3, 0.4), 2, 9, P, 2, 0.3), { tone: "hi", crease: "none" }));
  out.push(S(k.slabOf(plan(f.x + 1, body.y + body.d - 1, f.w - 2, 11, 1), 11, 2, P, 3, 0.4), { tone: "mid" }));
  out.push(S(k.slabOf(k.insetPlan(body, -1), 2 + l.h, 1.8, P, 4, 0.4), { tone: "mid" }));
  // Torre del reloj sobre el centro.
  const t = plan(l.cx - 7, body.y + 8, 14, 14, 1.2);
  out.push(S(k.slabOf(t, 3.8 + l.h, 20, P, 3, 0.5), { tone: "hi", crease: "lo", className: "bldg-body" }));
  out.push(L(k.sideSeam(t, 3.8 + l.h + 13, P, 3), { tone: "lo" }));
  const clock = [l.cx, front(t) + 0.02, 3.8 + l.h + 8.5];
  const ringPts = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [clock[0] + Math.cos(a) * 3.6, clock[1], clock[2] + Math.sin(a) * 3.6]; });
  out.push(L(k.pathOf(ringPts.map(at), true), { tone: "mid" }));
  out.push(L(k.segment(clock, [clock[0], clock[1], clock[2] + 2.6], P) + k.segment(clock, [clock[0] + 1.8, clock[1], clock[2]], P), { tone: "hi" }));
  out.push(D([at(clock)], { size: 0.5, tone: "hi" }));
  out.push(S(k.slabOf(k.insetPlan(t, -1), 23.8 + l.h, 1.6, P, 3, 0.3), { tone: "mid" }));
  out.push(S(k.slabOf(k.insetPlan(t, 2), 25.4 + l.h, 6, P, 3, 0.4), { tone: "hi", className: "bldg-body" }));
  out.push(S(k.cylinder(l.cx, t.y + 7, 3.2, 31.4 + l.h, 2.4, P, 18, 0.5), { tone: "mid" }));
  out.push(S(k.cylinder(l.cx, t.y + 7, 0.5, 33.8 + l.h, 4, P, 8), { tone: "mid", crease: "none" }));
  out.push(steps(l.cx, 30, body.y + body.d + 12, 1));
  return out.join("");
}

const BUILDERS = { camara, congreso, gubernatura, ayuntamiento };

/** Mobiliario de la plaza, en orden de profundidad. */
function furniture() {
  const items = [];
  for (const l of LOTS) {
    items.push({ x: l.cx + l.w / 2 - 4, y: PLAZA_Y - 16, draw: () => lamp(l.cx + l.w / 2 - 4, PLAZA_Y - 16) });
  }
  // Árboles en los huecos entre lotes y en las dos orillas.
  for (const x of [-222, -114, -11, 91, 205]) items.push({ x, y: -8, draw: () => tree(x, -8, 1.05) });
  items.push({ x: -115, y: PLAZA_Y + 4, draw: () => bench(-115, PLAZA_Y + 4) });
  items.push({ x: 95, y: PLAZA_Y + 4, draw: () => bench(95, PLAZA_Y + 4) });
  return byDepth(items, (i) => [i.x, i.y, 0]);
}

/** Figuritas: posición en pantalla de cada una, para el <use> del sprite. */
export function figures(cargos) {
  const out = {};
  for (const c of cargos) {
    const l = lot(c.id);
    // En una o dos filas, centradas frente a su edificio; la fila de atrás primero.
    const n = c.figures.district + c.figures.pr;
    const perRow = n > 6 ? Math.ceil(n / 2) : n;
    const spacing = 11;
    const list = Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / perRow), col = i % perRow;
      const inRow = row === 0 ? Math.min(perRow, n) : n - perRow;
      const x = l.cx - ((inRow - 1) * spacing) / 2 + col * spacing + (row ? spacing / 2 : 0);
      const [sx, sy] = at([x, PLAZA_Y - 6 + row * 12, 0.6]);
      return { x: sx, y: sy, role: i < c.figures.district ? "role-district" : "role-pr" };
    });
    out[c.id] = list.sort((a, b) => a.y - b.y);
  }
  return out;
}

/** La maqueta completa. Cada edificio va en un grupo que se puede tocar. */
export function scene(cargos) {
  const figs = figures(cargos);
  const items = [];
  for (const l of LOTS) {
    const c = cargos.find((x) => x.id === l.id);
    items.push({ x: l.cx, y: BACK + l.d / 2, html: `<g class="bldg" data-cargo="${l.id}" role="button" tabindex="0" aria-label="${c.building}: ${c.name}">${plaque(l.cx, BACK + l.d + 3)}${BUILDERS[l.id]()}</g>` });
  }
  for (const f of furniture()) items.push({ x: f.x, y: f.y, html: f.draw() });
  const sorted = byDepth(items, (i) => [i.x, i.y, 0]);
  const crowd = LOTS.map((l) => `<g class="crowd" data-cargo="${l.id}" aria-hidden="true">${figs[l.id]
    .map((p) => `<use href="#figurita" class="fig ${p.role}" x="${(p.x - 5).toFixed(1)}" y="${(p.y - 12.5).toFixed(1)}" width="10" height="13"/>`).join("")}</g>`).join("");
  return [board(), ...sorted.map((i) => i.html), crowd].join("");
}
