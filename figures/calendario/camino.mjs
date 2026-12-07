// Maqueta de «¿Cuándo pasa cada cosa?»: un camino sobre un tablero que va del 1 de
// septiembre de 2026 al 15 de noviembre de 2027, en tres tramos que serpentean. La
// distancia sobre el camino es tiempo: cada día ocupa lo mismo. En cada etapa hay una
// estación (un arco al inicio, postes con letrero, un templete de campaña, una urna en la
// jornada, una mesa de cómputo y un edificio para la toma de posesión). Hay dos juegos
// de estaciones, federal y Jalisco, y la página muestra uno a la vez.
//
// Mundo: x a lo largo de la plaza, y hacia el frente, z arriba; unidades de ~1 px.

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";

export const WIDTH = 760;
export const HEIGHT = 360;

const BOARD = { x: -250, y: -104, w: 500, d: 208, r: 8 };
const BOARD_H = 10;
const FOOT_H = 5;

// El camino: tres hileras unidas por vueltas en U.
const ROWS = [-66, 0, 66];
const X0 = -200, X1 = 200;
const TURN_R = 33;
const ROAD_W = 16;

export const P = k.fitProjection(
  [...k.boxCorners(BOARD, -BOARD_H - FOOT_H, 0), [0, -90, 40]],
  WIDTH, HEIGHT, { pad: 20, azimuth: 62, elevation: 38 },
);

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const at = (p) => k.iso(p, P);
const plan = (x, y, w, d, r = 1) => ({ x, y, w, d, r });
const byDepth = (items) => [...items].sort((a, b) => k.depthOf([a.x, a.y, 0], P) - k.depthOf([b.x, b.y, 0], P));

// ------------------------------------------------------------------ la línea central

/** La línea central del camino como lista densa de puntos [x, y]. */
function centerline() {
  const pts = [];
  const straight = (xa, xb, y) => { const n = 120; for (let i = 0; i <= n; i++) pts.push([xa + ((xb - xa) * i) / n, y]); };
  const uturn = (x, y0, dir) => {
    const cy = y0 + TURN_R; const n = 40;
    for (let i = 1; i < n; i++) { const a = -Math.PI / 2 + (Math.PI * i) / n; pts.push([x + dir * TURN_R * Math.cos(a), cy + TURN_R * Math.sin(a)]); }
  };
  straight(X0, X1, ROWS[0]); uturn(X1, ROWS[0], 1);
  straight(X1, X0, ROWS[1]); uturn(X0, ROWS[1], -1);
  straight(X0, X1, ROWS[2]);
  // Longitud acumulada.
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, acc, total: acc[acc.length - 1] };
}
const LINE = centerline();

/** Punto del camino a la fracción t (0–1) de su longitud. */
export function pointAt(t) {
  const target = Math.max(0, Math.min(1, t)) * LINE.total;
  let i = LINE.acc.findIndex((a) => a >= target);
  if (i <= 0) return LINE.pts[0];
  const a0 = LINE.acc[i - 1], a1 = LINE.acc[i];
  const f = (target - a0) / (a1 - a0 || 1);
  return [LINE.pts[i - 1][0] + (LINE.pts[i][0] - LINE.pts[i - 1][0]) * f, LINE.pts[i - 1][1] + (LINE.pts[i][1] - LINE.pts[i - 1][1]) * f];
}

/** Fracción del camino que corresponde a una fecha ISO dentro del rango. */
export const fraction = (iso, range) => {
  const day = 86400000;
  const s = Date.parse(range.start + "T12:00:00Z"), e = Date.parse(range.end + "T12:00:00Z");
  return (Date.parse(iso + "T12:00:00Z") - s) / (e - s || day);
};

// ------------------------------------------------------------------ tablero y camino

const ROAD_Z = 0.8;

function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, -BOARD_H - FOOT_H, BOARD_H, P)}"/>`];
  const feet = k.corners(BOARD, 20).sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P));
  for (const [x, y] of feet) {
    out.push(S(k.cylinder(x, y, 7, -BOARD_H - FOOT_H, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.2, -BOARD_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(BOARD, -BOARD_H, BOARD_H, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.sideSeam(BOARD, -BOARD_H / 2, P, 8), { tone: "faint" }));
  const screws = k.corners(BOARD, 9);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 14)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // Placa de lámina al frente.
  const label = plan(BOARD.x + BOARD.w - 72, BOARD.y + BOARD.d - 12, 58, 8, 1);
  out.push(S(k.slabOf(label, 0, 0.6, P, 2), { tone: "lo", crease: "none" }));
  out.push(L([2.4, 4, 5.6].map((dy) => k.lineOnTop([label.x + 4, label.y + dy], [label.x + label.w - (dy > 5 ? 24 : 4), label.y + dy], 0.6, P)).join(""), { tone: "faint", free: true }));
  out.push(D([at([label.x + 1.6, label.y + 4, 0.6]), at([label.x + label.w - 1.6, label.y + 4, 0.6])], { size: 0.4 }));
  return out.join("");
}

/** El camino: banda elevada con borde, línea central y marcas de mes. */
function road(range) {
  const out = [];
  const half = ROAD_W / 2;
  // Tramos rectos como losas y vueltas como medios anillos de losas cortas.
  const pieces = [];
  ROWS.forEach((y) => pieces.push({ kind: "s", plan: plan(X0 - half, y - half, X1 - X0 + ROAD_W, ROAD_W, 2) }));
  const turns = [[X1, ROWS[0], 1], [X0, ROWS[1], -1]];
  for (const [x, y0, dir] of turns) {
    const cy = y0 + TURN_R; const n = 12;
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + (Math.PI * i) / n, a1 = -Math.PI / 2 + (Math.PI * (i + 1)) / n;
      const ring = [
        [x + dir * (TURN_R - half) * Math.cos(a0), cy + (TURN_R - half) * Math.sin(a0)],
        [x + dir * (TURN_R + half) * Math.cos(a0), cy + (TURN_R + half) * Math.sin(a0)],
        [x + dir * (TURN_R + half) * Math.cos(a1), cy + (TURN_R + half) * Math.sin(a1)],
        [x + dir * (TURN_R - half) * Math.cos(a1), cy + (TURN_R - half) * Math.sin(a1)],
      ];
      pieces.push({ kind: "t", ring: dir < 0 ? ring.reverse() : ring, depth: k.depthOf([x + dir * TURN_R * Math.cos((a0 + a1) / 2), cy + TURN_R * Math.sin((a0 + a1) / 2), 0], P) });
    }
  }
  const drawn = pieces.map((p) => ({
    depth: p.depth ?? k.depthOf([0, p.plan.y + half, 0], P),
    svg: p.kind === "s" ? S(k.slabOf(p.plan, 0, ROAD_Z, P, 3, 0.2), { tone: "lo", crease: "none", className: "road" })
      : S(k.extrude(p.ring, 0, ROAD_Z, P, { convex: true }), { tone: "lo", crease: "none", className: "road" }),
  })).sort((a, b) => a.depth - b.depth);
  out.push(...drawn.map((d) => d.svg));
  // Línea central discontinua (trazos cortos que empiezan y terminan dentro del camino).
  const dashes = [];
  for (let t = 0.004; t < 0.996; t += 0.012) {
    const a = pointAt(t), b = pointAt(t + 0.005);
    dashes.push(k.lineOnTop(a, b, ROAD_Z, P));
  }
  out.push(L(dashes.join(""), { tone: "faint" }));
  // Marcas de mes: un trazo corto que cruza el borde del camino el día 1 de cada mes.
  const ticks = [];
  const months = [];
  const NAMES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
  const s = new Date(range.start + "T12:00:00Z");
  for (let m = 0; m < 15; m++) {
    const d = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + m, 1, 12));
    const t = fraction(d.toISOString().slice(0, 10), range);
    if (t < 0 || t > 1) continue;
    const c = pointAt(t), n = pointAt(Math.min(1, t + 0.001));
    const dx = n[0] - c[0], dy = n[1] - c[1], len = Math.hypot(dx, dy) || 1;
    const ox = (-dy / len) * half, oy = (dx / len) * half;
    ticks.push(k.lineOnTop([c[0] + ox * 0.55, c[1] + oy * 0.55], [c[0] + ox, c[1] + oy], ROAD_Z, P));
    ticks.push(k.lineOnTop([c[0] - ox * 0.55, c[1] - oy * 0.55], [c[0] - ox, c[1] - oy], ROAD_Z, P));
    // Inicial del mes grabada en el tablero, del lado de enfrente del camino.
    const side = oy > 0 ? 1 : -1;
    const lx = c[0] + side * ox * 1.9, ly = c[1] + side * oy * 1.9;
    months.push(k.faceTextSvg(k.topMatrix([lx, ly], 0, P, "x"), NAMES[d.getUTCMonth()] + (d.getUTCMonth() === 0 ? " " + d.getUTCFullYear() : ""), { size: 4.2, tone: "mid", anchor: "middle" }));
  }
  out.push(L(ticks.join(""), { tone: "mid" }));
  out.push(`<g class="months">${months.join("")}</g>`);
  return out.join("");
}

/** Banda de una etapa sobre el camino (se enciende con CSS). */
function stageBand(t0, t1) {
  const pts = [];
  const n = Math.max(2, Math.ceil((t1 - t0) * 400));
  for (let i = 0; i <= n; i++) pts.push(at([...pointAt(t0 + ((t1 - t0) * i) / n), ROAD_Z + 0.05]));
  return k.pathOf(pts);
}

// ------------------------------------------------------------------ estaciones

/** Desplaza una estación al borde del camino, del lado de atrás. */
function besideRoad(t, off = 15) {
  const c = pointAt(t), n = pointAt(Math.min(1, t + 0.002)), p = pointAt(Math.max(0, t - 0.002));
  const dx = n[0] - p[0], dy = n[1] - p[1], len = Math.hypot(dx, dy) || 1;
  let ox = -dy / len, oy = dx / len;
  if (oy > 0) { ox = -ox; oy = -oy; } // siempre del lado de atrás (y menor)
  return [c[0] + ox * off, c[1] + oy * off];
}

function post([x, y], h = 22) {
  return [
    S(k.cylinder(x, y, 2.2, 0, 1, P, 12), { tone: "lo" }),
    S(k.cylinder(x, y, 0.7, 1, h, P, 8), { tone: "mid", crease: "none" }),
    S(k.slabOf(plan(x - 7, y - 0.8, 14, 1.6, 0.4), h - 7, 7, P, 2, 0.3), { tone: "hi", className: "sign" }),
    L([2.2, 3.8, 5.4].map((dz) => k.segment([x - 5, y + 0.8, h - dz], [x + (dz > 5 ? 1 : 5), y + 0.8, h - dz], P)).join(""), { tone: "faint", free: true }),
    D([at([x, y, h + 0.3])], { size: 0.5, tone: "mid" }),
  ].join("");
}

function arco([x, y]) {
  const out = [];
  for (const dx of [-10, 10]) out.push(S(k.slabOf(plan(x + dx - 1.6, y - 1.6, 3.2, 3.2, 0.5), 0, 22, P, 2, 0.3), { tone: "mid" }));
  out.push(S(k.slabOf(plan(x - 13, y - 2.4, 26, 4.8, 0.8), 22, 3, P, 3, 0.4), { tone: "hi", className: "sign" }));
  out.push(L(k.segment([x - 9, y + 2.4, 23.5], [x + 9, y + 2.4, 23.5], P), { tone: "faint", free: true }));
  return out.join("");
}

function templete([x, y]) {
  const out = [];
  out.push(S(k.slabOf(plan(x - 12, y - 7, 24, 14, 1), 0, 4, P, 3, 0.4), { tone: "mid" }));
  out.push(S(k.slabOf(plan(x - 3, y + 2, 6, 3, 0.6), 4, 8, P, 2, 0.3), { tone: "hi" }));   // atril
  for (const dx of [-10, 10]) out.push(S(k.cylinder(x + dx, y - 5, 0.8, 4, 16, P, 8), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf(plan(x - 12, y - 7, 24, 3, 0.6), 20, 1.6, P, 2, 0.3), { tone: "hi", className: "sign" }));
  return out.join("");
}

function urna([x, y]) {
  const out = [];
  out.push(S(k.slabOf(plan(x - 8, y - 6, 16, 12, 1), 0, 6, P, 3, 0.4), { tone: "mid" }));   // mesa
  out.push(S(k.slabOf(plan(x - 6, y - 4, 12, 9, 0.8), 6, 12, P, 3, 0.5), { tone: "hi", className: "sign" }));
  out.push(L(k.lineOnTop([x - 3, y + 0.5], [x + 3, y + 0.5], 18, P), { tone: "hi" }));      // ranura
  out.push(S(k.slabOf(plan(x - 2.5, y - 0.1, 5, 0.4, 0.1), 18, 5, P, 2), { tone: "hi" }));   // boleta entrando
  return out.join("");
}

function mesa([x, y]) {
  const out = [];
  for (const [dx, dy] of [[-9, -4], [9, -4], [-9, 4], [9, 4]]) out.push(S(k.cylinder(x + dx, y + dy, 0.7, 0, 8, P, 8), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf(plan(x - 11, y - 6, 22, 12, 0.8), 8, 1.4, P, 3, 0.3), { tone: "hi", className: "sign" }));
  // Paquetes electorales apilados sobre la mesa.
  out.push(S(k.slabOf(plan(x - 7, y - 3, 6, 5, 0.4), 9.4, 3, P, 2, 0.2), { tone: "hi" }));
  out.push(S(k.slabOf(plan(x - 6.5, y - 2.5, 5, 4, 0.4), 12.4, 2.6, P, 2, 0.2), { tone: "hi" }));
  out.push(S(k.slabOf(plan(x + 1, y - 2, 6, 4, 0.4), 9.4, 2.4, P, 2, 0.2), { tone: "hi" }));
  return out.join("");
}

function edificio([x, y]) {
  const out = [];
  out.push(S(k.slabOf(plan(x - 13, y - 9, 26, 18, 1.2), 0, 2, P, 3, 0.4), { tone: "mid" }));
  out.push(S(k.slabOf(plan(x - 11, y - 8, 22, 12, 1), 2, 15, P, 3, 0.5), { tone: "hi", className: "sign" }));
  for (const dx of [-7, -2.5, 2.5, 7]) out.push(S(k.cylinder(x + dx, y + 6, 1.1, 2, 13, P, 10), { tone: "hi", crease: "none" }));
  out.push(S(k.slabOf(plan(x - 12, y - 9, 24, 17, 1), 17, 2, P, 3, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(x + 8, y - 5, 0.4, 19, 12, P, 6), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf(plan(x + 8.4, y - 5.3, 7, 0.5, 0.1), 26, 4.5, P, 2), { tone: "hi" }));
  return out.join("");
}

const STATIONS = { arco, poste: post, templete, urna, mesa, edificio };

/** Escena completa. Devuelve el SVG y la muestra de puntos de pantalla del camino. */
export function scene(data) {
  const { range } = data;
  const items = [];
  for (const layer of ["federal", "jalisco"]) {
    for (const st of data.stages) {
      const t = fraction(st[layer].start, range);
      const spot = besideRoad(t, st.station === "poste" ? 14 : 21);
      items.push({ x: spot[0], y: spot[1], svg: `<g class="station layer-${layer}" data-stage="${st.id}" role="button" tabindex="-1" aria-label="${st.name}">${STATIONS[st.station](spot)}</g>` });
    }
  }
  const bands = ["federal", "jalisco"].map((layer) => `<g class="bands layer-${layer}">${data.stages.map((st) => {
    const t0 = fraction(st[layer].start, range), t1 = Math.max(t0 + 0.006, fraction(st[layer].end, range));
    return `<path class="band" data-stage="${st.id}" d="${stageBand(t0, t1)}"/>`;
  }).join("")}</g>`).join("");
  // Muestra del camino: un punto de pantalla por día, para mover a la figurita.
  const days = Math.round((Date.parse(range.end) - Date.parse(range.start)) / 86400000);
  const samples = [];
  for (let d = 0; d <= days; d++) { const [sx, sy] = at([...pointAt(d / days), ROAD_Z]); samples.push(`${sx.toFixed(1)},${sy.toFixed(1)}`); }
  const svg = [board(), road(range), bands, `<path class="traveled" data-traveled d=""/>`, ...byDepth(items).map((i) => i.svg),
    `<use href="#figurita" class="walker role-pr" data-walker x="-8" y="-20.8" width="16" height="20.8"/>`].join("");
  return { svg, samples: samples.join(" ") };
}
