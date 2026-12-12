// Glosario enlazado (D-077): en cada pieza, la primera aparición de cada término del
// glosario se vuelve un enlace a su definición. Trabaja sobre el HTML generado, en el build:
// solo toca texto dentro de párrafos, viñetas y definiciones, y nunca dentro de títulos,
// enlaces, botones, etiquetas, figuras SVG, citas ni el bloque de fuentes.

const ALLOWED = new Set(["p", "li", "dd", "blockquote", "td"]);
const FORBIDDEN = new Set(["a", "button", "h1", "h2", "h3", "h4", "h5", "h6", "summary", "label", "select", "option", "svg", "script", "style", "code", "nav", "textarea", "title", "figcaption", "dt", "th", "small", "em", "b", "strong"]);
const VOID = new Set(["br", "hr", "img", "input", "meta", "link", "wbr", "use", "source", "path", "rect", "circle", "line", "polygon", "polyline", "ellipse"]);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * @param {string} html   cuerpo de la página
 * @param {{ id: string, match: string[] }[]} terms
 * @param {string} href   ruta al glosario desde la página, p. ej. "../../explica/glosario/"
 * @returns {{ html: string, linked: string[] }}
 */
export function glosar(html, terms, href) {
  const forms = terms.flatMap((t) => t.match.map((f) => ({ id: t.id, f }))).sort((a, b) => b.f.length - a.f.length);
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${forms.map((x) => esc(x.f)).join("|")})(?![\\p{L}\\p{N}])`, "giu");
  const idOf = new Map(forms.map((x) => [x.f.toLocaleLowerCase("es"), x.id]));
  const done = new Set();
  const stack = [];
  const ok = () => stack.some((s) => ALLOWED.has(s.tag)) && !stack.some((s) => s.block);
  const parts = html.split(/(<[^>]+>)/);
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.startsWith("<")) {
      const m = part.match(/^<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>$/);
      if (!m) continue;
      const [, close, rawTag, attrs, selfClose] = m;
      const tag = rawTag.toLowerCase();
      if (close) {
        const k = stack.map((s) => s.tag).lastIndexOf(tag);
        if (k >= 0) stack.length = k;
      } else if (!selfClose && !VOID.has(tag)) {
        const cls = (attrs.match(/class="([^"]*)"/) || [])[1] || "";
        stack.push({ tag, block: FORBIDDEN.has(tag) || /\b(cite|colophon|fuentes|cierre|institutos)\b/.test(cls) });
      }
      continue;
    }
    if (!part.trim() || !ok()) continue;
    parts[i] = part.replace(re, (word) => {
      const id = idOf.get(word.toLocaleLowerCase("es"));
      if (!id || done.has(id)) return word;
      done.add(id);
      return `<a class="glosa" href="${href}#${id}">${word}</a>`;
    });
  }
  return { html: parts.join(""), linked: [...done] };
}
