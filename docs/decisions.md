# Registro de decisiones

Una entrada por decisión que cambia lo que el sitio muestra o cómo se construye. Cada una
dice qué se decidió, por qué, quién y cuándo. Si una decisión se revierte, no se borra:
se marca como reemplazada y se agrega la nueva.

Formato: **D-NNN · título** — fecha · quién decidió.

---

## Alcance y producto

**D-001 · Observatorio solo electoral** — 2026-12-05 · Álvaro
Los mapas de temas de la ciudad siguen en X por separado. El sitio promete una sola cosa:
entender la elección. *Por qué:* que se sepa para qué buscar al autor.

**D-002 · Dos públicos en secuencia** — 2026-12-05 · Álvaro
Periodistas de diciembre a febrero (datos y mapas por sección), votantes de marzo a junio
(qué se elige, cómo cuenta el voto, quiénes compiten). *Por qué:* los datos históricos
existen ya; las candidaturas no hasta marzo.

**D-003 · Territorio** — 2026-12-05 · Álvaro
Datos, mapas y directorio de candidatos: todo Jalisco. Ficha propia de candidatos: solo
la zona metropolitana. Explicadores: federal y Jalisco. Lo nacional, después de la
elección.

**D-004 · Candidatos: directorio con enlace oficial y ficha mínima uniforme** —
2026-12-05 · Álvaro
Sin comparador de propuestas ni test de afinidad. *Por qué:* resumir propuestas es
interpretar; el riesgo para la neutralidad no cabe en 5 h a la semana.

**D-005 · Sin conteo en vivo la noche electoral** — 2026-12-05 · propuesta de Claude, no
objetada
Los mapas se actualizan con los cómputos oficiales la semana siguiente.

## Datos

**D-010 · Script de datos propio; una reconstrucción previa del autor solo como
comprobación** — 2026-12-05 · Álvaro
No se copia su código. *Por qué:* el repositorio público debe reproducirse solo y la
metodología ser verificable.

**D-011 · Ganador por candidatura, agrupando combinaciones de coalición por contienda** —
2026-12-05 · Claude, según el cómputo oficial
Las columnas de una coalición se suman para decidir quién ganó. En ayuntamientos la
contienda es el municipio. Los votos de coalición no se reparten entre partidos.

**D-012 · Casillas anuladas por un tribunal no cuentan** — 2026-12-05 · Claude, presentado
a Álvaro en el punto de control de cifras
La fuente conserva sus votos (14 actas, 4,969 votos en ayuntamientos 2024); se excluyen.

**D-013 · Casillas publicadas sin votos: se marcan, no se rellenan** — 2026-12-05 ·
Claude, presentado a Álvaro
Una casilla sin votos a candidatura cuya misma casilla tiene votos en otra elección del
mismo día se marca «sin dato en la fuente». No se estima ni se afirma que el cómputo
oficial la contó.

**D-036 · También son hueco de la fuente las casillas casi vacías y las vacías en todo el
día** — 2026-12-05 · Claude, a partir de la auditoría de datos; presentado a Álvaro
Amplía D-013. Una casilla sin votos a candidatura y con lista nominal es hueco aunque la
elección hermana también esté en cero (2 casillas). Una casilla con menos del 10% de los
votos que tuvo en la elección hermana con menos votos plausibles (mayores que cero y no
mayores que su lista nominal) también lo es (30 casillas). *Por qué el 10%:* las 30
quedan bajo el 9% y la siguiente casilla tiene 12%. *Por qué la hermana con menos
votos:* algunas actas de recuento agrupan varias casillas y quedarían infladas.

**D-014 · Secciones parciales: ganador con trama encima** — 2026-12-05 · Álvaro
En vez de gris. *Por qué:* el ganador de las casillas con dato suele ser representativo;
la trama evita leerlo como dato completo.

**D-015 · Marco de la jornada reconstruido** — 2026-12-05 · Claude, método de la
reconstrucción previa del autor
Las secciones divididas después de la elección se reúnen; donde no se pueden separar,
se pintan como bloque. Se detiene si la banda de electores por sección nueva no cuadra.

**D-016 · Elección de la pieza 1: ayuntamientos 2024 con huecos declarados** —
2026-12-05 · Álvaro

**D-039 · Participación de una contienda con la misma definición que la de la sección** —
2026-12-05 · Claude, por la auditoría de datos
Votos entre lista nominal de las casillas ordinarias con dato. Antes la tabla dividía
entre toda la lista nominal y sumaba casillas especiales sin lista, y leía como
abstención las casillas sin dato.

**D-041 · Un hueco de la fuente no suma votos en ningún nivel** — 2026-12-05 · Claude,
por la segunda auditoría
Las casillas sin dato tampoco cuentan en el total del municipio (448 votos de casillas
casi vacías; no cambia ningún ganador). En el CSV por sección, las cifras de una sección
sin dato van vacías, no en cero.

**D-040 · Sin segundo lugar cuando nadie más tuvo votos** — 2026-12-05 · Claude
Evita nombrar un «segundo» por orden alfabético entre ceros. En los empates, el CSV
nombra en `segundo` a una de las candidaturas empatadas; la ficha y el mapa dicen
«empate».

## Diseño

**D-020 · Identidad propia, firmada por el autor** — 2026-12-05 · Álvaro
Distinta de elcerebrohabla.com. *Por qué:* el blog opina; el Observatorio debe ser citable
por medios de cualquier línea.

**D-021 · Mundo visual «Hoja cartográfica»** — 2026-12-05 · Álvaro, en la página de
decisión
Mapas en 2D. El 3D, solo en la portada y nunca para representar datos.

**D-037 · El modo «Porcentaje» abre con el primer partido del orden oficial** —
2026-12-05 · Claude, por la auditoría de datos
El orden de registro de los partidos (el de la boleta: PAN, PRI, PRD, PVEM, PT, MC,
Morena…), no el que más ganó. Antes abría con MC, fijo en el código.

**D-038 · El empate se marca con trama de puntos, no con un gris** — 2026-12-05 · Claude
El gris se confundía con los partidos locales sin emblema y con las independientes.

**D-022 · Color de coalición = color de su partido con más votos propios en el estado** —
2026-12-05 · propuesta de Claude, confirmada por Álvaro el mismo día
Consecuencia: Morena sola y su coalición comparten color (igual el PAN). La leyenda y la
ficha lo aclaran.

**D-042 · Misma saturación para todos los partidos** — 2026-12-05 · Álvaro
Los colores medidos en los emblemas tenían intensidades muy distintas (el naranja de MC
casi duplicaba la saturación del azul del PAN y dominaba el mapa). En OKLCH, cada partido
conserva el tono de su emblema, todos reciben la misma saturación (0.13) y la luminosidad
se comprime a una banda (0.46–0.80) conservando el orden. *Por qué no igualar también la
luminosidad:* PT y Morena, y PRI y PVEM, tienen tonos casi iguales y se volverían
indistinguibles. Lo calcula `pipeline/colors.py` y lo prueba `test_colors.py`; el color
medido del emblema sigue en `config/parties.json`.

## Técnica y seguridad

**D-030 · Sitio estático, Python para datos, MapLibre para mapas** — 2026-12-05 · Álvaro
eligió el camino; herramientas propuestas por Claude.

**D-031 · Hospedaje en Cloudflare Pages, sin dominio propio por ahora** — 2026-12-05 ·
Álvaro
Primera publicación en la dirección gratuita del proveedor (`*.pages.dev`); el nombre y
el dominio se deciden después. *Por qué Cloudflare:* el plan gratuito no tiene tope de
transferencia, y un pico de 100 mil visitas puede pasar de 300 GB (GitHub Pages y el plan
gratuito de Vercel rondan 100 GB al mes).

**D-043 · Se publica solo desde la CI y solo si todo pasa** — 2026-12-05 · Claude
El despliegue a Cloudflare es un job de GitHub Actions que depende de `lint`, `data` y
`ready` (sin borradores pendientes), y corre solo con cambios en `main`. No se usa la
integración Git de Cloudflare, que publica aunque la CI falle y crea vistas previas
públicas de cada rama.

**D-034 · Repositorio público** — 2026-12-05 · Álvaro
Datos, código y metodología verificables por cualquiera.

**D-044 · El repositorio vive en una cuenta personal de GitHub de Álvaro** — 2026-12-05 ·
Álvaro
No en una cuenta de trabajo, para no mezclar el Observatorio con otros proyectos.

**D-035 · La página «Sobre» la revisa Álvaro antes de publicar** — 2026-12-05 · Álvaro
El sitio no se publica hasta que la apruebe.

**D-032 · Sin recursos de terceros en el navegador** — 2026-12-05 · Claude
Librerías, fuentes y mapa base servidos desde el sitio. CSP que solo permite el propio
origen. Datos validados y escapados antes de mostrarse.

**D-033 · Escalabilidad, seguridad y calidad de código antes de compartir** — 2026-12-05 ·
Álvaro
Trabajo acotado a dos sesiones; termina en publicación.
