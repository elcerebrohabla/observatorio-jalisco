// Copia al sitio las librerías y fuentes instaladas con npm (versiones fijas en
// package.json) y escribe site/vendor/VERSIONS.json con versión y SHA-256 de cada
// archivo. El sitio no carga nada de un CDN.
//
//   npm ci --ignore-scripts && npm run vendor

import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const nm = (p) => join(root, "node_modules", p);
const pkgVersion = (name) => JSON.parse(readFileSync(nm(`${name}/package.json`), "utf8")).version;

const files = [
  { pkg: "maplibre-gl", from: "maplibre-gl/dist/maplibre-gl.js", to: "site/vendor/maplibre-gl.js" },
  { pkg: "maplibre-gl", from: "maplibre-gl/dist/maplibre-gl.css", to: "site/vendor/maplibre-gl.css" },
  { pkg: "maplibre-gl", from: "maplibre-gl/LICENSE.txt", to: "site/vendor/maplibre-LICENSE.txt" },
  { pkg: "pmtiles", from: "pmtiles/dist/pmtiles.js", to: "site/vendor/pmtiles.js" },
  ...[500, 600, 700].map((w) => ({
    pkg: "@fontsource/barlow-condensed",
    from: `@fontsource/barlow-condensed/files/barlow-condensed-latin-${w}-normal.woff2`,
    to: `site/assets/fonts/barlow-condensed-latin-${w}-normal.woff2`,
  })),
  ...[400, 500, 600].map((w) => ({
    pkg: "@fontsource/barlow-semi-condensed",
    from: `@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-${w}-normal.woff2`,
    to: `site/assets/fonts/barlow-semi-condensed-latin-${w}-normal.woff2`,
  })),
];

const manifest = {};
for (const f of files) {
  const dest = join(root, f.to);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(nm(f.from), dest);
  const sha256 = createHash("sha256").update(readFileSync(dest)).digest("hex");
  manifest[f.to] = { package: f.pkg, version: pkgVersion(f.pkg), sha256 };
  console.log(`${basename(dest).padEnd(46)} ${f.pkg}@${manifest[f.to].version}`);
}
writeFileSync(join(root, "site/vendor/VERSIONS.json"), JSON.stringify(manifest, null, 2) + "\n");
