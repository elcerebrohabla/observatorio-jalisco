# Observatorio electoral de Jalisco 2027

Sitio estático de referencia electoral para Jalisco rumbo a la elección del **6 de junio de 2027**. Lo publica Álvaro López Sánchez (elcerebrohabla). El diseño aprobado está en `docs/design/2026-12-05-observatorio-design.md`: léelo antes de proponer cambios de alcance.

**Decisiones:** `docs/decisions.md` registra cada decisión que cambia lo que el sitio muestra o cómo se construye, con fecha y quién la tomó. Toda decisión nueva se agrega ahí; una revertida se marca como reemplazada, no se borra.

## Para quién
- **Periodistas y líderes de opinión** (diciembre a febrero): mapas y datos por sección, descargables, con metodología.
- **Votantes que quieren tomar una decisión** (marzo a junio): qué se elige donde viven, qué hace cada cargo, cómo cuenta su voto y quiénes compiten.

## Reglas de credibilidad (no negociables)
1. **Neutralidad.** Mismo trato, mismos criterios y mismo nivel de color para todos los partidos. Nunca se recomienda un voto.
2. **Cada número lleva fuente y fecha de corte**, visibles en la página y en `data/README.md`.
3. **Las reglas legales no se escriben de memoria.** Texto vigente, con artículo y ley, en `config/`.
4. **Correcciones públicas** en `CHANGELOG.md` y en `site/correcciones.html`.
5. **Transparencia del autor** en `site/sobre.html`: consultorías electorales de 2021 y 2024; no trabaja para campañas de Jalisco en el ciclo 2026-2027.
6. **Veda:** del 3 al 5 de junio de 2027 no se publican cambios en «Tu voto».
7. **El 3D nunca representa un dato electoral.**
8. **No se inventan datos.** Un hueco se declara; no se rellena.

## Reglas de datos (sus errores no truenan: producen cifras verosímiles y falsas)
- **El ganador de una sección se decide agrupando por candidatura.** La fuente publica una columna por cada combinación de emblemas de una coalición (`PT_MORENA`, `PVEM_PT_MORENA`…). Sin sumarlas, en Jalisco 2024 unas 900 secciones cambian de ganador.
- **En ayuntamientos, las coaliciones cambian de un municipio a otro.** La agrupación se hace por municipio.
- **Los votos de coalición se muestran como los reporta la autoridad.** Repartirlos entre partidos es otra operación, con regla legal.
- **Un acta se identifica por sección y etiqueta del acta** (`ACTA_CASILLA-MEC` en 2024), no por tipo y número de casilla.
- **`CAND_IND1` es una posición en la boleta, no una persona.** Solo se suma dentro de un municipio.
- **Cada año va sobre su propia cartografía.** Comparar años exige tabla de equivalencias.
- **La clave municipal del INE no es la del INEGI** (Guadalajara: 41 INE, 39 INEGI).
- **Claves geográficas como texto con ceros a la izquierda.**
- **`data/raw/` no se edita nunca.** Toda corrección es código en `pipeline/` o una declaración en `config/`.

## Estructura
```
config/sheets/     una hoja (página de mapa) por archivo: el registro del sitio
config/elections/  columnas y contienda de cada elección
config/frames/     marcos geográficos reconstruidos
config/parties.json colores de partido con su fuente
data/              sources.yaml (procedencia), raw/ (fuera de git), clean/ (CSV públicos)
pipeline/          results.py (cifras) · geography.py (marco) · publish.py (JSON y CSV) · build.py
site/assets/js/    core.mjs (lógica pura, probada en Node) · sheet.mjs (mapa e interfaz)
site/mapas/<hoja>/ solo index.html con <body data-sheet="<hoja>">
test/              pruebas del mapa y contrato JSON ↔ CSV (`npm test`)
docs/              diseño, decisiones, formato de datos (data-schema.md)
```

## Agregar una hoja
1. `config/elections/<eleccion>.yaml` con sus columnas y `contest` (municipio o distrito).
2. `config/sheets/<hoja>.yaml` con título, elección, marco y total oficial.
3. `site/mapas/<hoja>/index.html`: copia de una hoja existente con su `data-sheet` y sus textos.
4. Pruebas de cifras conocidas en `pipeline/tests/` y entrada en `docs/decisions.md` si hay reglas nuevas.

Límite actual: el pipeline solo extrae el paquete local 2024 del INE y la cartografía de junio de 2024 (`build.extract`, `geography.build_frame`), y `municipios.pmtiles` es uno solo. Una hoja de otro año necesita antes generalizar la extracción por fuente y nombrar las teselas por marco.

## Comandos
```
uv run python -m pipeline.build     # datos de punta a punta
uv run pytest                        # pruebas de cifras
uv run ruff check pipeline           # estilo y seguridad en Python
npm run lint                         # ESLint en el sitio
npm test                             # pruebas del mapa y contrato JSON ↔ CSV
npm run vendor                       # recopiar librerías fijas a site/vendor
npm run serve                        # sitio en http://localhost:8080
```
La CI (`.github/workflows/ci.yml`) corre todo lo anterior y falla si una cifra publicada no coincide con la reconstrucción. Publica en Cloudflare Pages solo desde `main` y solo si todo pasa, incluido que ninguna página tenga el comentario `BORRADOR` (ver `docs/publishing.md`).

## Seguridad
- Sin scripts de terceros: todo se sirve desde `site/`. La CSP está en `site/_headers` y en cada página; una página nueva copia la etiqueta.
- Todo texto de los datos pasa por `esc()` y `sanitize()` (en `site/assets/js/core.mjs`) antes de llegar a `innerHTML`; `sanitize()` valida claves, cifras, colores y la ruta de teselas. No uses `innerHTML` con datos sin pasar por ahí.
- Ver `SECURITY.md`.

## Técnica
- HTML, CSS y JS sin framework. Sin servidor ni base de datos. GitHub Pages.
- Python con uv (pandas, geopandas). Mapas con MapLibre GL y teselas PMTiles escritas con GDAL.
- Librerías del navegador copiadas en `site/vendor/`, sin CDN.
- Textos del sitio en español de México; código, archivos e identificadores en inglés.
- Servir en local con soporte de rangos (PMTiles lo exige): `npx http-server site -p 8080`.

## Reconstrucción de referencia
`pipeline/tests/test_crosscheck.py` compara contra una reconstrucción previa del autor que no está en el repositorio. Su ubicación local se indica con `OBSERVATORIO_REFERENCE_DIR` o en `CLAUDE.local.md` (ignorado por Git); sin ella, esas pruebas se omiten. No se copia su código.

## Definición de terminado (por pieza)
- Datos reproducibles desde `pipeline/` y fuentes citadas.
- Cifras cotejadas contra un total oficial conocido.
- Revisada en 390 px y escritorio, modo claro y oscuro. Sin errores en consola.
- Metodología pública de una página. Entrada en `CHANGELOG.md`.

## Forma de trabajo
Álvaro tiene unas 5 h a la semana. Piezas pequeñas y publicables, una a la vez. Si algo ya es publicable, se publica; si una propuesta agrega alcance, se dice cuánto cuesta en horas.
