# Cambios y correcciones

Toda corrección de datos o de textos publicados se registra aquí y en `site/correcciones.html`.

## [Sin publicar] — 2026-12-05

### Agregado
- Hoja 01: mapa de la elección de ayuntamientos de Jalisco 2024 por sección (3,778 polígonos), con ficha por sección, cuadro por municipio y descarga en CSV.
- Pipeline reproducible (`uv run python -m pipeline.build`) con descarga verificada por SHA-256, reconstrucción del marco seccional de la jornada y pruebas contra cifras conocidas.
- Metodología, página «Sobre» (borrador) y página de correcciones.

### Seguridad y calidad
- Validación y escape de los datos antes de mostrarlos; política de seguridad de contenido y cabeceras para Cloudflare Pages.
- Dependencias con versiones exactas y auditadas; librerías del navegador reproducibles con `npm run vendor`.
- Huellas SHA-256 de los archivos publicados (`site/data/SHA256SUMS`).
- Ruff (incluye reglas de seguridad) y ESLint; integración continua en GitHub Actions; Dependabot.

### Escalabilidad
- Registro de hojas (`config/sheets/`) y contiendas genéricas (municipio o distrito): una hoja nueva es configuración, no código.
- Formato de datos versionado (schema 2), documentado en `docs/data-schema.md`.
- Mapa separado en lógica pura (`core.mjs`, probada en Node) e interfaz compartida (`sheet.mjs`); las páginas de hoja solo declaran su id.
- Pruebas del mapa y contrato JSON ↔ CSV en las 3,775 secciones (`npm test`), en la CI.
- Registro de decisiones (`docs/decisions.md`).

### Correcciones antes de publicar (revisiones de datos, código y seguridad)
- 30 casillas casi vacías y 2 sin votos en ninguna elección del día dejan de publicarse como dato (D-036). Secciones: 3,534 completas, 206 parciales, 35 sin dato.
- Participación por municipio con la misma definición que por sección (D-039); casillas por municipio incluyen las anuladas.
- Sin «segundo lugar» con cero votos (D-040); empates con trama de puntos (D-038); el modo «Porcentaje» abre con el primer partido del orden oficial (D-037).
- La metodología corrige dos afirmaciones: la cifra de secciones que cambian sin agrupar coaliciones es 765 (antes «unas 900») y el cotejo con el tribunal fue manual, no automático.
- Seguridad: todo texto de meta escapado y campos desconocidos rechazados; sin estilos en línea (CSP sin `unsafe-inline`); enlaces con claves inválidas ignorados; descargas con tope de tamaño y solo HTTPS; teselas verificadas por la CI y con huellas publicadas.
- CSV y huellas con saltos de línea LF, para que la CI en Linux reproduzca los mismos archivos.
- Colores de partido con la misma saturación, conservando el tono de cada emblema (D-042).
- Los huecos de la fuente no suman en el total municipal; las secciones sin dato llevan cifras vacías en el CSV (D-041).
