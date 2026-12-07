Fuentes copiadas de node_modules para servir el sitio sin CDN. Versiones fijas en
package.json; versión y SHA-256 de cada archivo en VERSIONS.json.

    npm ci --ignore-scripts && npm run vendor

- anatomy/ — núcleo del kit de figuras isométricas de la skill *anatomy* (`iso-kit.mjs`, `iso.css`), licencia MIT (anatomy/LICENSE). Copiado a mano; no está en npm. Lo usa la maqueta de «¿Qué hace cada cargo?».
- Gabarito (variable) y Atkinson Hyperlegible Next, vía @fontsource — SIL Open Font License 1.1, en `site/assets/fonts/` con su licencia. El sitio no usa librerías de JavaScript de terceros.
