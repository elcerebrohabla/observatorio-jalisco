# Observatorio electoral 2027

Sitio estático de educación cívica rumbo a la elección del **6 de junio de 2027**: qué se elige, qué hace cada cargo, cómo cuenta el voto y qué reglas aplican. Lo publica Álvaro López Sánchez (elcerebrohabla). El sitio es nacional (D-076): explica lo que vale para todo el país y, para el detalle de cada estado, remite a su instituto electoral con enlaces tomados del INE; no describe leyes estatales. El diseño está en `docs/design/2026-12-07-educacion-civica-design.md`, pendiente de la aprobación formal de Álvaro (el de 2026-12-05 se conserva como historial): léelo antes de proponer cambios de alcance.

**Decisiones:** `docs/decisions.md` registra cada decisión que cambia lo que el sitio muestra o cómo se construye, con fecha y quién la tomó. Toda decisión nueva se agrega ahí; una revertida se marca como reemplazada, no se borra.

## Para quién
Votantes que quieren entender antes de decidir; llegan desde un enlace, casi siempre en el teléfono, y no dominan la jerga electoral. Público secundario: maestros, periodistas y organizaciones civiles que usan las piezas para explicar.

## Fuera de alcance
Resultados electorales por sección o por territorio, mapas de quién ganó, encuestas, pronósticos, comparación de propuestas, fichas propias de candidatos o textos que describan a un partido. Excepciones acotadas: la composición oficial de la Cámara por partido en elecciones pasadas, solo nacional y con las cifras del INE, para ilustrar la regla de plurinominales (D-052); y la ubicación de los partidos con registro nacional en dos ejes en «¿Dónde te ubicas en política?», solo con Chapel Hill y sus propios documentos calificados con rúbrica y citas, sin recomendar voto (D-062).

## Reglas de credibilidad (no negociables)
1. **Neutralidad.** Mismo trato y mismos criterios para todos los partidos. Nunca se recomienda un voto. Los ejemplos usan partidos ficticios; los partidos reales aparecen solo con cifras oficiales, en el orden del documento oficial y sin colores propios (D-050, D-052).
2. **Cada número lleva fuente y fecha de consulta**, visibles en la página y en `data/README.md`.
3. **Las reglas legales no se escriben de memoria.** Texto vigente, con artículo y ley, en `config/rules/`.
4. **Correcciones públicas** en `CHANGELOG.md` y en `site/correcciones.html`.
5. **El sitio no afirma nada sobre la actividad política del autor.** «Sobre» presenta solo su formación y las reglas del sitio (D-048). Nunca escribas que el autor no trabaja para campañas.
6. **Veda:** del 3 al 5 de junio de 2027 no se publican cambios.
7. **El 3D nunca representa un dato electoral.**
8. **No se inventan datos.** Un hueco se declara; no se rellena.

## Reglas de datos
- **Cifras oficiales sin recalcular.** Las elecciones reales se copian de su documento oficial (acuerdo del INE en el DOF) y se cotejan con sus propios totales; el cálculo del sitio sirve para comprobarlas, no para reemplazarlas.
- **Los topes y la representación proporcional se aplican por partido, no por coalición.** Los triunfos de distrito de una coalición se cuentan según su convenio (o según la afiliación efectiva, cuando el INE lo hizo así para revisar topes); di cuál se usa.
- **Claves geográficas como texto con ceros a la izquierda.** La clave municipal del INE no es la del INEGI.
- **Descargas originales fuera de git** (`data/raw/`) y verificadas por SHA-256; no se editan.

## Estructura
```
config/rules/      reglas legales con artículo y fecha de consulta
config/history/    cifras oficiales de elecciones pasadas, con su acuerdo
figures/<pieza>/   build.mjs genera la página de cada figura
site/assets/js/    rp.mjs (fórmula de plurinominales, lógica pura probada en Node)
site/explica/<pieza>/  página generada + módulos de la figura
site/data/         copias de config/ que lee el navegador (las escribe build:figures)
test/              pruebas de reglas, escenarios y cifras oficiales (`npm test`)
docs/              diseño, decisiones, publicación
```
El mapa de resultados de 2024 (Hoja 01) y su pipeline de Python se retiraron (D-053). «¿Qué voto donde vivo?» necesita cartografía vigente para 2027; su pipeline se escribe de nuevo, por estado (cada archivo de Cloudflare < 25 MiB).

## Agregar una pieza
1. Reglas en `config/rules/` con artículo y fecha; cifras oficiales en `config/history/` con su documento y huella.
2. Lógica pura en un `.mjs` probado en `test/`; `figures/<pieza>/build.mjs` genera la página; el navegador solo dibuja.
3. Agrega el script a `build:figures` y la ruta a la comprobación de archivos generados de la CI.
4. Entrada en `docs/decisions.md` si hay reglas nuevas, y en `CHANGELOG.md`.

## Comandos
```
npm run build:figures   # regenera las páginas de figuras y copia config/ a site/data/
npm run lint            # ESLint
npm test                # pruebas
npm run vendor          # recopiar fuentes fijas a site/assets/fonts
npm run serve           # sitio en http://localhost:8080
```
La CI (`.github/workflows/ci.yml`) corre todo lo anterior y falla si una página generada no coincide con su fuente. Publica en Cloudflare Pages solo desde `main` y solo si todo pasa, incluido que ninguna página tenga el comentario `BORRADOR` (ver `docs/publishing.md`).

## Seguridad
- Sin scripts ni recursos de terceros: todo se sirve desde `site/`. La CSP está en `site/_headers` y en cada página; una página nueva copia la etiqueta. Sin estilos ni scripts en línea: los estilos dinámicos van por CSSOM.
- El texto que viene de datos se pone con `textContent` o nodos, nunca con `innerHTML`. Los enlaces que vienen de datos se validan contra el dominio esperado.
- Ver `SECURITY.md`.

## Técnica
- HTML, CSS y JS sin framework. Sin servidor ni base de datos. Cloudflare Pages.
- Identidad «Explicación con figuritas» (D-054): `site/assets/site.css` y `DESIGN.md`. Las páginas se generan con `figures/lib/plaza.mjs` (figurita y armazón común); no edites los HTML de `site/` a mano.
- Fuentes copiadas en `site/assets/fonts/`, sin CDN.
- Textos del sitio en español de México; código, archivos e identificadores en inglés.

## Definición de terminado (por pieza)
- Reglas y cifras con fuente citada y pruebas.
- Revisada en 390 px y escritorio, modo claro y oscuro. Sin errores en consola.
- Entrada en `CHANGELOG.md`.

## Forma de trabajo
Álvaro tiene unas 5 h a la semana. Piezas pequeñas y publicables, una a la vez. Si algo ya es publicable, se publica; si una propuesta agrega alcance, se dice cuánto cuesta en horas.
