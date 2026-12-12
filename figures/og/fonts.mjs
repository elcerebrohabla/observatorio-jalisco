// Fuentes para las imágenes de vista previa (D-078). resvg solo lee TTF/OTF; las fuentes del
// sitio vienen en WOFF, que es el mismo archivo con cada tabla comprimida con zlib. Aquí se
// descomprimen y se lee el ancho de cada carácter para cortar renglones con la medida real.

import { inflateSync } from "node:zlib";

/** WOFF 1.0 → sfnt (TTF u OTF). Especificación: https://www.w3.org/TR/WOFF/ */
export function woffToSfnt(buf) {
  if (buf.toString("ascii", 0, 4) !== "wOFF") throw new Error("no es WOFF 1.0");
  const flavor = buf.readUInt32BE(4);
  const n = buf.readUInt16BE(12);
  const tables = [];
  for (let i = 0; i < n; i++) {
    const o = 44 + i * 20;
    const tag = buf.toString("ascii", o, o + 4);
    const off = buf.readUInt32BE(o + 4), comp = buf.readUInt32BE(o + 8), orig = buf.readUInt32BE(o + 12), sum = buf.readUInt32BE(o + 16);
    const raw = buf.subarray(off, off + comp);
    const data = comp < orig ? inflateSync(raw) : raw;
    if (data.length !== orig) throw new Error(`tabla ${tag}: tamaño inesperado`);
    tables.push({ tag, data, sum });
  }
  tables.sort((a, b) => (a.tag < b.tag ? -1 : 1));
  let entry = 1, log = 0;
  while (entry * 2 <= n) { entry *= 2; log++; }
  const head = Buffer.alloc(12 + 16 * n);
  head.writeUInt32BE(flavor, 0);
  head.writeUInt16BE(n, 4);
  head.writeUInt16BE(entry * 16, 6);
  head.writeUInt16BE(log, 8);
  head.writeUInt16BE(n * 16 - entry * 16, 10);
  const parts = [head];
  let offset = head.length;
  tables.forEach((t, i) => {
    const o = 12 + i * 16;
    head.write(t.tag, o, "ascii");
    head.writeUInt32BE(t.sum, o + 4);
    head.writeUInt32BE(offset, o + 8);
    head.writeUInt32BE(t.data.length, o + 12);
    const pad = (4 - (t.data.length % 4)) % 4;
    parts.push(t.data, Buffer.alloc(pad));
    offset += t.data.length + pad;
  });
  return Buffer.concat(parts);
}

function tableOf(font, tag) {
  const n = font.readUInt16BE(4);
  for (let i = 0; i < n; i++) {
    const o = 12 + i * 16;
    if (font.toString("ascii", o, o + 4) === tag) return font.subarray(font.readUInt32BE(o + 8), font.readUInt32BE(o + 8) + font.readUInt32BE(o + 12));
  }
  throw new Error(`falta la tabla ${tag}`);
}

/** Medidor de ancho: devuelve (texto, tamaño) → píxeles, con cmap (formato 4) y hmtx. */
export function measurer(font) {
  const head = tableOf(font, "head"), hhea = tableOf(font, "hhea"), hmtx = tableOf(font, "hmtx"), cmap = tableOf(font, "cmap");
  const upem = head.readUInt16BE(18);
  const nMetrics = hhea.readUInt16BE(34);
  let sub = null;
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const o = 4 + i * 8;
    const pid = cmap.readUInt16BE(o), eid = cmap.readUInt16BE(o + 2), off = cmap.readUInt32BE(o + 4);
    if (pid === 3 && eid === 1 && cmap.readUInt16BE(off) === 4) sub = cmap.subarray(off);
  }
  if (!sub) throw new Error("sin cmap Unicode de formato 4");
  const segs = sub.readUInt16BE(6) / 2;
  const glyph = (cp) => {
    for (let s = 0; s < segs; s++) {
      const end = sub.readUInt16BE(14 + s * 2);
      if (cp > end) continue;
      const start = sub.readUInt16BE(16 + segs * 2 + s * 2);
      if (cp < start) return 0;
      const delta = sub.readInt16BE(16 + segs * 4 + s * 2);
      const roOff = 16 + segs * 6 + s * 2, ro = sub.readUInt16BE(roOff);
      if (!ro) return (cp + delta) & 0xffff;
      const g = sub.readUInt16BE(roOff + ro + (cp - start) * 2);
      return g ? (g + delta) & 0xffff : 0;
    }
    return 0;
  };
  const adv = (g) => hmtx.readUInt16BE(Math.min(g, nMetrics - 1) * 4);
  return (text, size) => [...text].reduce((w, ch) => w + adv(glyph(ch.codePointAt(0))), 0) * size / upem;
}

/** Corta un texto en renglones que caben en `width`. */
export function wrap(text, measure, size, width) {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (measure(next, size) <= width || !line) line = next;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  return lines;
}
