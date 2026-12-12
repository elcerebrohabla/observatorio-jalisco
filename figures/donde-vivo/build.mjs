// Genera site/explica/donde-vivo/index.html: «¿Qué voto donde vivo?». Eliges tu estado y
// ves qué boletas te tocan el 6 de junio de 2027, con los municipios que no tienen boleta
// de ayuntamiento. Los textos salen de config/donde-vivo/; los cargos, del INE
// (config/cargos/ine-2027.json). El navegador solo elige y dibuja.
//
//   node figures/donde-vivo/build.mjs

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { institutos } from "../lib/institutos.mjs";
import { figurita, page } from "../lib/plaza.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "site", "explica", "donde-vivo");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "site", "data", "donde-vivo"), { recursive: true });
for (const f of ["donde-vivo.json", "municipios.json"]) copyFileSync(join(ROOT, "config", "donde-vivo", f), join(ROOT, "site", "data", "donde-vivo", f));

const data = JSON.parse(readFileSync(join(ROOT, "config", "donde-vivo", "donde-vivo.json"), "utf8"));
const mun = JSON.parse(readFileSync(join(ROOT, "config", "donde-vivo", "municipios.json"), "utf8"));
const ine = JSON.parse(readFileSync(join(ROOT, "config", "cargos", "ine-2027.json"), "utf8"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const states = Object.keys(ine.entidades).sort((a, b) => a.localeCompare(b, "es"));
const options = states.map((s) => `<option value="${slug(s)}">${esc(s)}</option>`).join("");
const srcs = [...Object.values(data.sources), ...Object.values(mun.sources)];
const seen = new Set();
const srcList = srcs.filter((s) => !seen.has(s.name) && seen.add(s.name)).map((s) => `<li>${esc(s.name)}, ${esc(s.version)}.</li>`).join("");

const html = page({
  base: "../../",
  active: "donde-vivo",
  title: "¿Qué voto donde vivo? · Observatorio electoral",
  description: "Elige tu estado y mira qué boletas te tocan el 6 de junio de 2027: diputación federal y, según el estado, gubernatura, diputación local, ayuntamiento o alcaldía. Con los cargos que publica el INE.",
  og: { title: "¿Qué voto donde vivo?", description: "Las boletas que te tocan el 6 de junio de 2027 en tu estado, con los cargos del INE." },
  css: ["donde-vivo.css"],
  scripts: ["donde-vivo.mjs"],
  body: `<main class="page donde">
  <h1>¿Qué voto donde vivo?</h1>
  <p class="lede">Elige tu estado y mira qué boletas te tocan el domingo 6 de junio de 2027. Todas las personas votan por una diputación federal; lo demás depende de dónde vivas.</p>

  <section class="donde-wrap" aria-label="Tus boletas">
    <div class="pick">
      <label for="estado">Tu estado</label>
      <div class="select-wrap"><select id="estado" data-estado><option value="">Elige un estado</option>${options}</select></div>
    </div>
    <p class="seccion-soon">${esc(data.seccion.text)}</p>

    <div class="mano" aria-hidden="true">
      ${figurita("role-vote mano-fig")}
      <div class="abanico" data-abanico></div>
    </div>
    <h2 class="donde-title" data-title aria-live="polite">Elige tu estado para ver tus boletas.</h2>
    <ol class="boletas" data-boletas></ol>
    <section class="excepciones" data-excepciones hidden></section>
  </section>

  ${institutos(ROOT, { texto: "El INE publica qué cargos se eligen en cada estado. Tu instituto electoral tiene el detalle: tu distrito local, tu municipio y las fechas de la elección local." })}

  <aside class="colophon" aria-label="Fuentes">
    <div>
      <h2>Fuentes</h2>
      <ul>${srcList}</ul>
      <p>Consultadas el 7 y 8 de diciembre de 2026. Cada documento descargado lleva su huella SHA-256 en <code>config/donde-vivo/</code>.</p>
    </div>
    <div>
      <h2>Cómo se arma</h2>
      <p>Las boletas de cada estado salen de los cargos que el INE publica para el Proceso Electoral Concurrente 2026-2027. Los municipios que eligen a sus autoridades por sistemas normativos propios vienen de los institutos electorales de Oaxaca, Chiapas, Michoacán, Guerrero y Morelos.</p>
      <p>Si tu estado aparece sin excepciones es porque no encontramos un documento oficial que las señale, no porque se haya revisado cada municipio.</p>
    </div>
  </aside>
</main>`,
});

writeFileSync(join(OUT, "index.html"), html, "utf8");
console.log("wrote site/explica/donde-vivo/index.html");
