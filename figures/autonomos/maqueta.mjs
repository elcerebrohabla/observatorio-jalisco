// Maqueta de «¿Qué son los órganos autónomos?»: al fondo, los tres Poderes; al centro, los
// cinco órganos autónomos, cada uno en su propio terreno; al frente, los cuatro terrenos
// vacíos de los órganos que se extinguieron en 2024. Se dibuja una vez en el build.
//
// Mundo: x de izquierda a derecha, y hacia el frente, z arriba; ~1 px.

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";
import { edificios } from "../lib/edificios.mjs";

export const WIDTH = 760;
export const HEIGHT = 460;

const BOARD = { x: -214, y: -122, w: 428, d: 236, r: 10 };
const BOARD_H = 10, FOOT_H = 5;
const extremes = [...k.boxCorners(BOARD, -BOARD_H - FOOT_H, 0), [0, -84, 60]];
export const P = k.fitProjection(extremes, WIDTH, HEIGHT, { pad: 16, azimuth: 74, elevation: 36 });

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const at = (p) => k.iso(p, P);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const plan = (x, y, w, d, r = 1) => ({ x, y, w, d, r });
const front = (p) => p.y + p.d;
const B = edificios(P);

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
  // La franja de los Poderes, un escalón más alta, y la línea que la separa del resto.
  out.push(S(k.slabOf(plan(-204, -114, 408, 64, 4), 0, 3, P, 4, 0.5), { tone: "mid", className: "franja" }));
  return out.join("");
}

/** Edificio de oficinas: basamento, cuerpo con ventanas, cornisa y, si se pide, bandera. */
function oficina(cx, cy, w, d, floors, { flag = false } = {}) {
  const h = 4 + floors * 9;
  const body = plan(cx - w / 2, cy - d / 2, w, d, 1.2);
  const out = [
    S(k.slabOf(plan(cx - w / 2 - 3, cy - d / 2 - 3, w + 6, d + 6, 1.5), 0, 2, P, 3, 0.4), { tone: "mid" }),
    S(k.slabOf(body, 2, h, P, 3, 0.4), { tone: "hi", crease: "lo", className: "obj-body" }),
    B.windows(body, 5, floors, Math.max(2, Math.round(w / 11)), { w: 4, h: 5, inset: 5, gap: 4 }),
    S(k.slabOf(k.insetPlan(body, -1), 2 + h, 1.6, P, 3, 0.3), { tone: "mid" }),
    S(k.slabOf(plan(cx - 3, front(body) - 0.3, 6, 0.6, 0.2), 2, 7, P, 2), { tone: "lo", crease: "none" }),
  ];
  if (flag) out.push(B.flag(cx + w / 2 - 5, cy - d / 2 + 4, 3.6 + h, 14));
  return out.join("");
}

/** Terreno propio: contorno de la parcela de cada órgano autónomo. */
const lot = (cx, cy, w, d) => `<path class="lote" d="${k.planOutline(plan(cx - w / 2, cy - d / 2, w, d, 3), 0.05, P)}"/>`;

// Posiciones: los Poderes al fondo, los autónomos al centro, los extintos al frente.
const PODERES = { legislativo: [-128, -84], ejecutivo: [0, -84], judicial: [128, -84] };
const ORGANOS = { ine: [-164, 8], banxico: [-82, 8], inegi: [0, 8], cndh: [82, 8], fgr: [164, 8] };
const EXTINTOS = { inai: [-126, 84], cofece: [-42, 84], ift: [42, 84], coneval: [126, 84] };

export function scene(A) {
  const name = Object.fromEntries([...A.organs, ...A.gone.organs].map((o) => [o.id, o.short]));
  const PODER = { legislativo: "Poder Legislativo", ejecutivo: "Poder Ejecutivo", judicial: "Poder Judicial" };
  const items = [];
  const push = (x, y, svg) => items.push({ d: depth(x, y), svg });

  const [lx, ly] = PODERES.legislativo, [ex, ey] = PODERES.ejecutivo, [jx, jy] = PODERES.judicial;
  push(lx, ly, `<g class="obj poder" data-poder="legislativo" aria-label="${PODER.legislativo}">${B.congreso(lx, ly, 0.66)}</g>`);
  push(ex, ey, `<g class="obj poder" data-poder="ejecutivo" aria-label="${PODER.ejecutivo}">${B.palacio(ex, ey, 0.66)}</g>`);
  push(jx, jy, `<g class="obj poder" data-poder="judicial" aria-label="${PODER.judicial}">${B.tribunal(jx, jy, 0.62)}</g>`);

  const shapes = {
    ine: (x, y) => oficina(x, y, 54, 30, 2, { flag: true }),
    banxico: (x, y) => B.congreso(x, y, 0.5, { dome: false }),
    inegi: (x, y) => oficina(x, y, 30, 26, 5),
    cndh: (x, y) => oficina(x, y, 46, 28, 2),
    fgr: (x, y) => oficina(x, y, 44, 30, 3, { flag: true }),
  };
  for (const [id, [x, y]] of Object.entries(ORGANOS)) {
    push(x, y - 30, lot(x, y, 76, 64));
    push(x, y, `<g class="obj" data-organ="${id}" role="button" tabindex="-1" aria-label="${name[id]}">${shapes[id](x, y)}</g>`);
  }
  for (const [id, [x, y]] of Object.entries(EXTINTOS)) {
    push(x, y, `<g class="obj gone" data-organ="${id}" role="button" tabindex="-1" aria-label="${name[id]}">${B.emptyLot(x, y, 0.95)}</g>`);
  }
  return [board(), ...items.sort((a, b) => a.d - b.d).map((i) => i.svg)].join("");
}
