// Copia al sitio las fuentes instaladas con npm (versiones fijas en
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
  { pkg: "@fontsource-variable/gabarito", from: "@fontsource-variable/gabarito/files/gabarito-latin-wght-normal.woff2", to: "site/assets/fonts/gabarito-latin-wght-normal.woff2" },
  { pkg: "@fontsource-variable/gabarito", from: "@fontsource-variable/gabarito/LICENSE", to: "site/assets/fonts/OFL-gabarito.txt" },
  ...["400-normal", "400-italic", "700-normal"].map((v) => ({
    pkg: "@fontsource/atkinson-hyperlegible-next",
    from: `@fontsource/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-${v}.woff2`,
    to: `site/assets/fonts/atkinson-hyperlegible-next-latin-${v}.woff2`,
  })),
  { pkg: "@fontsource/atkinson-hyperlegible-next", from: "@fontsource/atkinson-hyperlegible-next/LICENSE", to: "site/assets/fonts/OFL-atkinson-hyperlegible-next.txt" },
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
