// Maqueta de «¿Cómo funciona el Poder Judicial?»: cuatro terrazas que suben hacia el fondo.
// Arriba, la Suprema Corte; en la segunda, el Tribunal Electoral, el Tribunal de Disciplina y
// la administración judicial; en la tercera, los Tribunales Colegiados; al frente, los
// Juzgados de Distrito. Una escalinata al centro une las terrazas: por ahí sube la figurita
// que lleva un amparo. Se dibuja una vez en el build con el kit de anatomy.
//
// Mundo: x de izquierda a derecha, y hacia el frente, z arriba; ~1 px.

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { edificios } from "../lib/edificios.mjs";

export const WIDTH = 760;
export const HEIGHT = 470;

const BOARD = { x: -200, y: -136, w: 400, d: 246, r: 10 };
const BOARD_H = 10, FOOT_H = 5;
// Terrazas: [planta, altura de su piso].
const TIERS = {
  1: { plan: { x: -118, y: -128, w: 236, d: 64, r: 4 }, z: 24 },
  2: { plan: { x: -186, y: -72, w: 372, d: 62, r: 4 }, z: 16 },
  3: { plan: { x: -190, y: -14, w: 380, d: 52, r: 4 }, z: 8 },
};

const extremes = [...k.boxCorners(BOARD, -BOARD_H - FOOT_H, 0), [0, -96, 24 + 50]];
export const P = k.fitProjection(extremes, WIDTH, HEIGHT, { pad: 16, azimuth: 74, elevation: 36 });

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const at = (p) => k.iso(p, P);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const plan = (x, y, w, d, r = 1) => ({ x, y, w, d, r });
// Edificios sobre una terraza: la misma proyección con el origen subido z unidades.
const raised = (z) => { const { cosE, k: kk } = k.cameraOf(P); return { ...P, origin: [P.origin[0], P.origin[1] - z * cosE * kk] }; };
const B = { 0: edificios(P), 8: edificios(raised(8)), 16: edificios(raised(16)), 24: edificios(raised(24)) };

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

/** Terraza con su borde y, al frente, la escalinata que baja al nivel siguiente. */
function terrace(n) {
  const t = TIERS[n];
  const below = n === 3 ? 0 : TIERS[n + 1].z;
  const out = [S(k.slabOf(t.plan, below, t.z - below, P, 4, 0.6), { tone: "mid", className: "terraza" })];
  // Escalinata central: cuatro peldaños hacia el frente.
  const front = t.plan.y + t.plan.d;
  const rise = (t.z - below) / 4;
  for (let i = 0; i < 4; i++) {
    out.push(S(k.slabOf(plan(-16, front + i * 3, 32, 3.2, 0.3), below, t.z - below - (i + 1) * rise + rise, P, 2, 0.2), { tone: "lo", crease: "none" }));
  }
  return out.join("");
}

/** Casita de juzgado: bloque bajo con puerta y frontón plano. */
function juzgado(cx, cy) {
  const b = plan(cx - 13, cy - 9, 26, 18, 1);
  return [
    S(k.slabOf(k.insetPlan(b, -2), 0, 1.6, P, 3, 0.3), { tone: "mid" }),
    S(k.slabOf(b, 1.6, 12, P, 3, 0.4), { tone: "hi", crease: "lo", className: "obj-body" }),
    S(k.slabOf(k.insetPlan(b, -1), 13.6, 1.6, P, 3, 0.3), { tone: "mid" }),
    S(k.slabOf(plan(cx - 3, cy + 8.6, 6, 0.6, 0.2), 1.6, 7, P, 2), { tone: "lo", crease: "none" }),
  ].join("");
}

// Paradas de la figurita (mundo, con z) y los caminos entre ellas.
const STOPS = {
  persona: [0, 96, 0],
  juzgados: [-58, 88, 0],
  colegiados: [-58, 28, 8],
  scjn: [0, -69, 24],
  tepjf: [-128, -4, 16], tdj: [-42, -4, 16], oaj: [118, -4, 16],
};
const WAY = {
  "persona>juzgados": [STOPS.persona, STOPS.juzgados],
  "juzgados>colegiados": [STOPS.juzgados, [0, 56, 0], [0, 36, 8], STOPS.colegiados],
  "colegiados>scjn": [STOPS.colegiados, [0, 28, 8], [0, 4, 8], [0, -12, 16], [0, -50, 16], [0, -66, 24], STOPS.scjn],
};

export function paths() {
  const scr = (p) => at(p).map((v) => +v.toFixed(1));
  const out = {};
  for (const [k2, pts] of Object.entries(WAY)) out[k2] = pts.map(scr);
  out.spots = Object.fromEntries(Object.entries(STOPS).map(([id, p]) => [id, scr(p)]));
  return out;
}

export function scene(organs) {
  const name = Object.fromEntries(organs.map((o) => [o.id, o.short]));
  const obj = (id, svg) => `<g class="obj" data-organ="${id}" role="button" tabindex="-1" aria-label="${name[id]}">${svg}</g>`;
  const byTier = { 1: [], 2: [], 3: [], 4: [] };
  byTier[1].push({ d: depth(0, -96), svg: obj("scjn", B[24].tribunal(0, -98, 0.95)) });
  byTier[2].push({ d: depth(-128, -42), svg: obj("tepjf", B[16].tribunal(-128, -44, 0.56)) });
  byTier[2].push({ d: depth(-42, -42), svg: obj("tdj", B[16].tribunal(-42, -44, 0.5)) });
  byTier[2].push({ d: depth(118, -42), svg: obj("oaj", B[16].palacio(118, -44, 0.55)) });
  byTier[3].push({ d: depth(0, 10), svg: obj("colegiados", B[8].tribunal(-104, 10, 0.44) + B[8].tribunal(104, 10, 0.44)) });
  byTier[4].push({ d: depth(0, 64), svg: obj("juzgados", [-158, -104, 104, 158].map((x) => juzgado(x, 64)).join("")) });
  const walker = `<g class="walker" data-walker><use href="#figurita" class="fig role-vote" x="-7.7" y="-20" width="15.4" height="20"/><rect class="papers" x="4.2" y="-11.5" width="6.6" height="8.2" rx="1"/><path class="papers-line" d="M5.4 -9.2h4.2M5.4 -7h4.2"/></g>`;
  const parts = [board()];
  for (const n of [1, 2, 3, 4]) {
    if (n < 4) parts.push(terrace(n));
    parts.push(...byTier[n].sort((a, b) => a.d - b.d).map((i) => i.svg));
  }
  parts.push(walker);
  return parts.join("");
}
