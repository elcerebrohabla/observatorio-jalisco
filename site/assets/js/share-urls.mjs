// Direcciones para compartir en cada red (D-078). Lógica pura: la usan el navegador
// (compartir.mjs) y el build (plaza.mjs), y la prueba test/compartir.test.mjs.

export const REDES = [
  { id: "whatsapp", name: "WhatsApp" },
  { id: "telegram", name: "Telegram" },
  { id: "x", name: "X" },
  { id: "facebook", name: "Facebook" },
];

const e = encodeURIComponent;

export function shareUrl(red, url, text) {
  if (!/^https?:\/\//.test(url)) throw new Error("shareUrl: la dirección debe ser http(s)");
  switch (red) {
    case "whatsapp": return `https://wa.me/?text=${e(`${text} ${url}`)}`;
    case "telegram": return `https://t.me/share/url?url=${e(url)}&text=${e(text)}`;
    case "x": return `https://x.com/intent/post?text=${e(text)}&url=${e(url)}`;
    case "facebook": return `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`;
    default: throw new Error(`shareUrl: red desconocida ${red}`);
  }
}
