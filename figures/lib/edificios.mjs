// Edificios de maqueta compartidos por las piezas de «Cómo funciona México»: palacio
// (Ejecutivo), recinto con domo (Legislativo), tribunal (Judicial) y lote vacío. Cada pieza
// tiene su propia proyección, así que los edificios se crean para una proyección dada.

import * as k from "../../site/vendor/anatomy/iso-kit.mjs";

export function edificios(P) {
  const S = (paths, style) => k.solidSvg(paths, style);
  const L = (d, style) => k.lineSvg(d, style);
  const D = (points, style) => k.dotsSvg(points, style);
  const at = (p) => k.iso(p, P);
  const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
  const plan = (x, y, w, d, r = 1) => ({ x, y, w, d, r });
  const front = (p) => p.y + p.d;
  const BODY = "obj-body";

  function columnsRow(xs, y, z, h, r) {
    const out = [];
    for (const x of [...xs].sort((a, b) => depth(a, y) - depth(b, y))) {
      out.push(S(k.cylinder(x, y, r + 0.6, z, 1, P, 14), { tone: "mid" }));
      out.push(S(k.cylinder(x, y, r, z + 1, h - 2, P, 14), { tone: "hi", crease: "none" }));
      out.push(S(k.cylinder(x, y, r + 0.6, z + h - 1, 1, P, 14), { tone: "mid" }));
    }
    return out.join("");
  }

  function windows(p, z, rows, cols, { w = 4.5, h = 5.5, inset = 6, gap = 4.5 } = {}) {
    const y = front(p) + 0.02;
    const segs = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x0 = p.x + inset + ((p.w - inset * 2 - w) * c) / Math.max(1, cols - 1);
      const z0 = z + r * (h + gap);
      segs.push(k.segment([x0, y, z0], [x0 + w, y, z0], P), k.segment([x0 + w, y, z0], [x0 + w, y, z0 + h], P),
        k.segment([x0 + w, y, z0 + h], [x0, y, z0 + h], P), k.segment([x0, y, z0 + h], [x0, y, z0], P));
    }
    return L(segs.join(""), { tone: "lo" });
  }

  function flag(x, y, z, h) {
    return [
      S(k.cylinder(x, y, 0.5, z, h, P, 8), { tone: "mid", crease: "none" }),
      S(k.slabOf(plan(x + 0.5, y - 0.3, 10, 0.6, 0.2), z + h - 6.5, 6, P, 2), { tone: "hi", crease: "none" }),
      D([at([x, y, z + h + 0.5])], { size: 0.6 }),
    ].join("");
  }

  function steps(cx, w, y, n, rise = 1.4, run = 2.6) {
    const out = [];
    for (let i = 0; i < n; i++) out.push(S(k.slabOf(plan(cx - w / 2 + i * 1.2, y + (n - 1 - i) * run, w - i * 2.4, run * (i + 1), 0.5), i * rise, rise, P, 2, 0.2), { tone: "mid", crease: "none" }));
    return out.join("");
  }

  // ------------------------------------------------------------------ edificios
  // Cada uno se dibuja centrado en (cx, cy) con escala s.

  /** Ejecutivo: palacio de dos pisos con balcón central y bandera. */
  function palacio(cx, cy, s, { tower = false } = {}) {
    const out = [];
    const w = 70 * s, d = 34 * s, h = 24 * s;
    const base = plan(cx - w / 2 - 3, cy - d / 2 - 3, w + 6, d + 6, 2);
    out.push(S(k.slabOf(base, 0, 2.4, P, 4, 0.5), { tone: "mid" }));
    const body = plan(cx - w / 2, cy - d / 2, w, d, 1.6);
    out.push(S(k.slabOf(body, 2.4, h, P, 4, 0.5), { tone: "hi", crease: "lo", className: BODY }));
    out.push(L(k.segment([body.x + 0.5, front(body) + 0.02, 2.4 + h * 0.5], [body.x + w - 0.5, front(body) + 0.02, 2.4 + h * 0.5], P), { tone: "faint" }));
    out.push(windows(body, 5 * s + 2.4, 2, 6, { w: 4.4 * s, h: 5.4 * s, inset: 6 * s, gap: 6.4 * s }));
    out.push(S(k.slabOf(k.insetPlan(body, -1), 2.4 + h, 1.8, P, 4, 0.4), { tone: "mid" }));
    // Balcón y puerta.
    const by = front(body);
    out.push(S(k.slabOf(plan(cx - 9 * s, by - 0.5, 18 * s, 5 * s, 0.8), 2.4 + h * 0.5 - 0.4, 1.2, P, 3, 0.3), { tone: "mid" }));
    out.push(S(k.slabOf(plan(cx - 4.5 * s, by - 0.3, 9 * s, 0.5, 0.2), 2.4, 9 * s, P, 2), { tone: "lo", crease: "none" }));
    out.push(steps(cx, 22 * s, by + 0.5, 2));
    if (tower) {
      const t = plan(cx - 6 * s, cy - 4 * s, 12 * s, 12 * s, 1);
      out.push(S(k.slabOf(t, 4.2 + h, 14 * s, P, 3, 0.4), { tone: "hi", crease: "lo", className: BODY }));
      const c = [cx, front(t) + 0.02, 4.2 + h + 9 * s];
      const ringPts = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return at([c[0] + Math.cos(a) * 3 * s, c[1], c[2] + Math.sin(a) * 3 * s]); });
      out.push(L(k.pathOf(ringPts, true), { tone: "mid" }));
      out.push(S(k.slabOf(k.insetPlan(t, -0.8), 4.2 + h + 14 * s, 1.4, P, 3, 0.3), { tone: "mid" }));
    } else {
      out.push(flag(cx, cy, 4.2 + h, 18 * s));
    }
    return out.join("");
  }

  /** Legislativo: recinto ancho con pórtico de columnas y un domo. */
  function congreso(cx, cy, s, { dome = true } = {}) {
    const out = [];
    const w = 74 * s, d = 30 * s, h = 20 * s;
    out.push(S(k.slabOf(plan(cx - w / 2 - 3, cy - d / 2 - 3, w + 6, d + 14 * s, 2), 0, 2.4, P, 4, 0.5), { tone: "mid" }));
    const body = plan(cx - w / 2, cy - d / 2, w, d, 1.6);
    out.push(S(k.slabOf(body, 2.4, h, P, 4, 0.5), { tone: "hi", crease: "lo", className: BODY }));
    out.push(windows(body, 5 * s + 2.4, 1, 7, { w: 4 * s, h: 7 * s, inset: 6 * s }));
    out.push(S(k.slabOf(k.insetPlan(body, -1), 2.4 + h, 1.8, P, 4, 0.4), { tone: "mid" }));
    if (dome) {
      const dz = 4.2 + h, dy = cy;
      out.push(S(k.cylinder(cx, dy, 12 * s, dz, 3 * s, P, 36, 0.4), { tone: "mid" }));
      out.push(S(k.cylinder(cx, dy, 10 * s, dz + 3 * s, 3 * s, P, 36, 0.5), { tone: "hi", className: BODY }));
      out.push(S(k.cylinder(cx, dy, 7 * s, dz + 6 * s, 2.4 * s, P, 30, 0.5), { tone: "hi", className: BODY }));
      out.push(S(k.cylinder(cx, dy, 3.6 * s, dz + 8.4 * s, 2 * s, P, 20, 0.5), { tone: "hi", className: BODY }));
      out.push(S(k.cylinder(cx, dy, 1.4, dz + 10.4 * s, 2.4, P, 12), { tone: "mid" }));
    }
    // Pórtico.
    const py = front(body) + 6 * s;
    const n = s > 0.9 ? 6 : 4;
    const xs = Array.from({ length: n }, (_, i) => cx - 24 * s + (48 * s * i) / (n - 1));
    out.push(columnsRow(xs, py, 2.4, h - 3, 1.7 * s));
    out.push(S(k.slabOf(plan(cx - 29 * s, front(body) - 1, 58 * s, 10 * s, 1), h - 0.6, 3, P, 3, 0.4), { tone: "mid" }));
    return out.join("");
  }

  /** Judicial: tribunal sobre basamento, con columnas y frontón triangular. */
  function tribunal(cx, cy, s) {
    const out = [];
    const w = 62 * s, d = 36 * s, h = 18 * s;
    out.push(S(k.slabOf(plan(cx - w / 2 - 4, cy - d / 2 - 4, w + 8, d + 8, 1.5), 0, 2, P, 3, 0.4), { tone: "mid" }));
    out.push(S(k.slabOf(plan(cx - w / 2 - 2, cy - d / 2 - 2, w + 4, d + 4, 1.2), 2, 2, P, 3, 0.4), { tone: "mid" }));
    const body = plan(cx - w / 2 + 6 * s, cy - d / 2, w - 12 * s, d - 10 * s, 1);
    out.push(S(k.slabOf(body, 4, h, P, 3, 0.4), { tone: "hi", crease: "lo", className: BODY }));
    // Columnas del frente y laterales.
    const fy = cy + d / 2 - 4 * s;
    const n = s > 0.9 ? 6 : 5;
    out.push(columnsRow(Array.from({ length: n }, (_, i) => cx - w / 2 + 5 * s + ((w - 10 * s) * i) / (n - 1)), fy, 4, h, 1.6 * s));
    // Entablamento y frontón (prisma triangular a lo largo de y).
    const top = 4 + h;
    out.push(S(k.slabOf(plan(cx - w / 2 + 2 * s, cy - d / 2, w - 4 * s, d, 0.6), top, 2.6, P, 2, 0.3), { tone: "mid", className: BODY }));
    const tri = [[cx - w / 2 + 1 * s, top + 2.6], [cx + w / 2 - 1 * s, top + 2.6], [cx, top + 2.6 + 9 * s]];
    // El frontón: dos caras inclinadas como prisma sobre la planta.
    const y0 = cy - d / 2, y1 = cy + d / 2;
    const roofL = [[tri[0][0], y0, tri[0][1]], [tri[2][0], y0, tri[2][1]], [tri[2][0], y1, tri[2][1]], [tri[0][0], y1, tri[0][1]]].map(at);
    const roofR = [[tri[2][0], y0, tri[2][1]], [tri[1][0], y0, tri[1][1]], [tri[1][0], y1, tri[1][1]], [tri[2][0], y1, tri[2][1]]].map(at);
    const gable = [[tri[0][0], y1, tri[0][1]], [tri[1][0], y1, tri[1][1]], [tri[2][0], y1, tri[2][1]]].map(at);
    out.push(`<g class="iso-solid ${BODY}"><path class="iso-shade" data-shade="2" d="${k.pathOf(roofL, true)}"/><path class="iso-top" d="${k.pathOf(roofR, true)}"/><path class="iso-fill" d="${k.pathOf(gable, true)}"/><path class="iso-line iso-edge" data-tone="hi" d="${k.pathOf(roofL, true)}${k.pathOf(roofR, true)}${k.pathOf(gable, true)}"/></g>`);
    out.push(steps(cx, 34 * s, cy + d / 2 + 4, 3, 1.3, 2.2));
    return out.join("");
  }

  /** Lote vacío: contorno punteado y un letrero sin texto. */
  function emptyLot(cx, cy, s) {
    const p = plan(cx - 34 * s, cy - 20 * s, 68 * s, 40 * s, 3);
    return [
      `<path class="lot-empty" d="${k.planOutline(p, 0.05, P)}"/>`,
      S(k.cylinder(cx - 18 * s, cy + 12 * s, 0.6, 0, 12, P, 8), { tone: "mid", crease: "none" }),
      S(k.slabOf(plan(cx - 26 * s, cy + 11.6 * s, 16 * s, 0.8, 0.2), 8, 7, P, 2), { tone: "hi", className: "letrero" }),
    ].join("");
  }


  return { palacio, congreso, tribunal, emptyLot, steps, windows, flag, columnsRow };
}
