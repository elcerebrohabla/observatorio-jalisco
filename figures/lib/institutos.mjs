// Directorio de institutos electorales (D-076): el sitio es nacional y no describe las
// leyes de cada estado; para lo local remite al instituto electoral de cada entidad y a la
// página que el INE le dedica. Los enlaces salen de config/institutos/institutos.json
// (copiados de las 32 páginas del INE) y se validan aquí antes de escribirse.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Solo http(s), sin usuario ni contraseña; la página del INE, solo en www.ine.mx. */
export function safeLink(url, host = null) {
  const u = new URL(url);
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) throw new Error(`Enlace no permitido: ${url}`);
  if (host && u.hostname !== host) throw new Error(`Se esperaba ${host}: ${url}`);
  return u.href;
}

export function loadInstitutos(root) {
  const file = join(root, "config", "institutos", "institutos.json");
  const D = JSON.parse(readFileSync(file, "utf8"));
  mkdirSync(join(root, "site", "data", "institutos"), { recursive: true });
  copyFileSync(file, join(root, "site", "data", "institutos", "institutos.json"));
  return D;
}

/** Bloque «¿Y en tu estado?»: una frase y la lista de los 32 estados, plegada. */
export function institutos(root, { texto, titulo = "¿Y en tu estado?" }) {
  const D = loadInstitutos(root);
  const items = Object.entries(D.estados).map(([estado, v]) => `<li><b>${esc(estado)}</b><span><a href="${esc(safeLink(v.instituto))}" rel="noopener noreferrer" aria-label="Instituto electoral de ${esc(estado)}">Instituto electoral</a> · <a href="${esc(safeLink(v.ine, "www.ine.mx"))}" rel="noopener noreferrer" aria-label="Página del INE sobre ${esc(estado)}">Página del INE</a></span></li>`).join("");
  return `<section class="institutos" aria-labelledby="institutos-h">
    <h2 id="institutos-h">${esc(titulo)}</h2>
    <p>${esc(texto)}</p>
    <details>
      <summary>Busca tu estado</summary>
      <ul class="institutos-lista">${items}</ul>
      <p class="institutos-fuente">Enlaces tomados de: ${esc(D.source.name)}, ${esc(D.source.version)}. Se abren en el sitio de cada institución.</p>
    </details>
  </section>`;
}
