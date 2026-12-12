// Resuelve los puntos de las fichas del kit (config/kit/kit.json) a su texto exacto.
// Un punto es una referencia «archivo#ruta» dentro de config/ (trae su texto, su cita y
// las fuentes de su archivo) o un texto que aparece tal cual en la página de su pieza.

import { readFileSync } from "node:fs";
import { join } from "node:path";

const cache = new Map();
const readJson = (root, file) => {
  const p = join(root, "config", file);
  if (!cache.has(p)) cache.set(p, JSON.parse(readFileSync(p, "utf8")));
  return cache.get(p);
};

/** Texto visible de una página generada, con los espacios colapsados. */
export function pageText(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<!--[\s\S]*?-->/g, "");
  const un = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  const flat = (sep) => un(body.replace(/<[^>]+>/g, sep)).replace(/\s+/g, " ");
  return `${flat("")}\n${flat(" ")}`;
}

/** Un punto con referencia → { text, cite, sources }. Lanza si la ruta no existe. */
export function resolveRef(root, ref) {
  const [file, path] = ref.split("#");
  const data = readJson(root, file);
  let x = data;
  for (const k of path.match(/[^.[\]]+/g)) {
    if (x == null || !(k in Object(x))) throw new Error(`${ref}: no existe «${k}»`);
    x = x[k];
  }
  if (!x || typeof x.text !== "string" || !Array.isArray(x.cite)) throw new Error(`${ref}: no es un texto con cita`);
  const text = x.label ? `${x.label}: ${x.text}` : x.text;
  return { text, cite: x.cite, sources: data.sources ?? {} };
}

/** Resuelve un punto cualquiera. Los de página usan las fuentes del kit. */
export function resolvePoint(root, point, kitSources) {
  if (point.ref) return { ...resolveRef(root, point.ref), ref: point.ref };
  return { text: point.page, cite: point.cite ?? [], nocite: point.nocite ?? null, sources: kitSources, page: true };
}
