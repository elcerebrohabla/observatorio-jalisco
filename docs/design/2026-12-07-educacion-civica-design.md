# Observatorio electoral de Jalisco 2027 · Diseño v2: educación cívica

Fecha: 7 de diciembre de 2026 · Autor: Álvaro López Sánchez (elcerebrohabla) · Estado: **pendiente de aprobación**

Reemplaza el alcance de `2026-12-05-observatorio-design.md` (que se conserva como historial). Lo que no contradiga este documento sigue vigente: identidad visual «Hoja cartográfica» (`DESIGN.md`), arquitectura estática, seguridad, CI y reglas de datos.

## 1. Para qué existe

Ayudar a la gente de Jalisco a **votar el 6 de junio de 2027 sabiendo qué elige, qué hace cada cargo y cómo cuenta su voto**.

*Por qué cambia:* para evitar cualquier conflicto de interés en el ciclo 2026-2027 (D-047). El sitio no publica nada que sirva como insumo de campaña: ni resultados por sección, ni encuestas, ni análisis de partidos o candidaturas.

**Éxito:** que alguien que no sabe qué es un diputado plurinominal lo entienda en dos minutos; que una persona encuentre sus boletas con el número de su credencial; que maestros, medios o asociaciones civiles compartan las piezas. Las vistas importan menos que las citas y los enlaces de organizaciones de cualquier línea.

## 1 bis. Alcance territorial: dos capas *(decisión de Álvaro, 7 de diciembre; reemplazada el 11 de diciembre por D-076: el sitio es nacional y no tiene capa de Jalisco)*

- **Capa nacional:** todo lo federal (qué hace una diputación federal, plurinominales de la Cámara, cómo votar, línea de tiempo del INE) y «¿Qué voto donde vivo?» para todo el país: boletas y distritos de cualquier sección, con las elecciones locales concurrentes de cada estado según el acuerdo del INE.
- **Capa de Jalisco:** el detalle local (Congreso de Jalisco y sus plurinominales, ayuntamientos), con enlaces al instituto electoral de cada estado para quien viva fuera.
- **Por qué no todo nacional:** el detalle local exige verificar 32 constituciones y leyes electorales; no cabe antes de junio sin arriesgar citas mal hechas.
- **Restricción técnica:** la capa nacional de secciones (~180 MB) no cabe en un archivo de Cloudflare (máximo 25 MiB): se parte en un archivo por estado.

## 2. Para quién

**Votantes de Jalisco que quieren entender antes de decidir.** Llegan desde un enlace en X, WhatsApp o un medio, casi siempre en el teléfono. No dominan la jerga electoral: no saben qué es una sección, un distrito o la representación proporcional, y no van a leer una metodología. Quieren respuestas cortas y verificables.

Público secundario: maestros, periodistas y organizaciones civiles que usan las piezas para explicar.

## 3. Qué es y qué no es

**Metas**
- Cada pieza responde una pregunta concreta de un votante, en lenguaje llano, y se puede compartir sola.
- Toda regla legal sale del texto vigente, con artículo y ley, y vive en `config/`.
- Funciona en el teléfono como caso principal.

**Fuera de alcance**
- Resultados electorales por sección o territorio, mapas de quién ganó, márgenes, participación. *Excepción acotada (D-052):* la composición oficial de la Cámara por partido en elecciones pasadas, solo nacional, para ilustrar la regla de plurinominales.
- Encuestas, pronósticos, comparación de propuestas, test de afinidad.
- Fichas propias de candidatos o cualquier texto que describa a un partido o candidatura.
- Contenido para análisis de campaña o insumos «para periodistas».

**Lo que haría fracasar el proyecto aunque funcione**
- Cualquier dato, ejemplo o elección de palabras que favorezca a un partido.
- Una regla legal mal citada.
- Que el sitio diga algo falso sobre su autor (por ejemplo, que no trabaja para campañas).

## 4. Las piezas

Cada pieza es una página independiente con la misma identidad visual.

### 4.1 ¿Qué voto donde vivo? *(pieza 2, nacional)*
La persona escribe el número de sección de su credencial (o toca el mapa) y ve:
- qué boletas recibe el 6 de junio de 2027 (ayuntamiento, diputación local, diputación federal; y cualquier otra que confirme el calendario oficial);
- su municipio, su distrito local y su distrito federal;
- un enlace a «qué hace cada cargo» por cada boleta;
- un enlace a la ubicación oficial de su casilla (servicio del INE, cuando lo publique).

**No muestra resultados de ninguna elección anterior.**

Necesita la cartografía **vigente para 2027** (el INE modificó secciones en 2025 y 2026; la del proyecto es de junio de 2024) con distrito local y federal por sección. *Decisión de Claude:* si en diciembre el INE no ha confirmado el corte de la jornada, se publica con el corte más reciente disponible y un aviso visible («cartografía de [mes y año]; si tu sección no aparece, consulta al INE»). El marco se declara en `config/` para cambiar de corte sin tocar código; el cambio se registra en correcciones.

### 4.2 Qué hace cada cargo
Presidencia municipal y cabildo (regidurías, sindicatura), diputación local y diputación federal: qué decide, cuánto dura, si hay reelección, cuántos hay en Jalisco. Cada afirmación con su artículo (CPEUM, Constitución de Jalisco, LGIPE, Código Electoral de Jalisco, Ley del Gobierno y la Administración Pública Municipal de Jalisco). *Decisión de Claude:* Claude coteja cada cita contra el texto publicado en el DOF o en el Periódico Oficial de Jalisco y anota la fecha de consulta; Álvaro revisa la página antes de publicar. Se publica la ley vigente; si hay una reforma en curso, se dice en la página y se actualiza cuando se publique.

### 4.3 Cómo funcionan los plurinominales *(pieza 1, decisión de Álvaro)*
Una figura interactiva que compara votos y curules (primero fue una «máquina de curules» isométrica con la skill *anatomy*; se reemplazó por dos barras, D-051). Dos variantes: Cámara de Diputados (300 de mayoría + 200 por lista en 5 circunscripciones) y Congreso de Jalisco (20 + 18). Con un ejemplo **ficticio** de partidos «A, B, C», nunca con partidos reales, para no sugerir resultados. *Decisión de Claude:* la figura aplica la fórmula legal real (umbral, límites de sobrerrepresentación, cociente y resto mayor) a los votos ficticios que la persona mueve, con cada regla en `config/` y pruebas con casos conocidos. Primero la Cámara de Diputados (febrero); Jalisco, después. *Anatomy* es la skill de figuras isométricas interactivas que el proyecto ya tiene disponible.

### 4.4 Línea de tiempo del proceso
De las precampañas a la toma de protesta, con las fechas del calendario oficial del IEPC y del INE, y qué puede y qué no puede pasar en cada etapa (veda, conteo rápido, cómputos). Fechas en `config/` con su acuerdo de origen.

### 4.5 Cómo votar
Qué llevar, qué hacer si la credencial venció o se perdió, cómo marcar la boleta para que el voto cuente (incluidas las coaliciones), voto anticipado y en el extranjero, qué pasa con el voto nulo. Con fuente oficial en cada punto.

### 4.6 Quiénes compiten *(desde abril)*
Solo enlaces: por cada boleta de la sección, el enlace al buscador oficial de candidaturas (INE «Conóceles», IEPC) ya filtrado por cargo y distrito o municipio, cuando el servicio lo permita. *Decisión de Claude:* no se arma ni se mantiene una lista propia (miles de registros con sustituciones y riesgo de error público); si algún día se lista, va en el orden de la boleta, que es el oficial.

## 5. Qué se retira y qué se reutiliza

| | |
|---|---|
| **Se retira del sitio y del repositorio** | La Hoja 01 (mapa de resultados de ayuntamientos 2024), sus CSV y JSON, la metodología de resultados, `results.py` y sus pruebas, la regla de color por partido en el mapa. **El historial público se reescribe** para que tampoco quede ahí, junto con la frase de «Sobre» que ya no es cierta (decisión de Álvaro). El historial completo se conserva solo en la computadora del autor |
| **Se reutiliza** | Identidad visual y componentes (marco, cuadros al margen, ficha), buscador por sección, mapa MapLibre y teselas, pipeline de cartografía y descarga verificada, CI, seguridad, CSP, publicación en Cloudflare |
| **Se rehace** | El marco geográfico: cartografía vigente para 2027 en lugar de la reconstrucción de la jornada de 2024 |

## 6. Reglas de credibilidad (v2)
1. **Neutralidad.** Ningún texto propio describe a un partido o candidatura. Ejemplos con partidos ficticios; los partidos reales aparecen solo con cifras oficiales y su fuente, mismo trato y sin colores propios (D-052). En el directorio, solo nombres oficiales y enlaces.
2. **Cada regla legal con artículo, ley y fecha de consulta**, en `config/` y visible en la página.
3. **Cada fecha con su acuerdo oficial.**
4. **Correcciones públicas.**
5. **El sitio no afirma nada sobre la actividad política del autor.** «Sobre» presenta solo su formación (datos, CIDE) y las reglas del sitio, sin mencionar consultorías pasadas ni presentes, para que no haya omisión que malinterpretar (decisión de Álvaro). Lo que haya que aclarar sobre el autor, lo aclara en sus redes (D-048).
6. **Veda** del 3 al 5 de junio de 2027: no se publican cambios.

## 7. Diseño visual
Se conserva «Hoja cartográfica» (`DESIGN.md`). Cambios:
- El mapa de la pieza 1 no usa colores de partido: secciones en tinta y papel, la sección elegida en el magenta de anotación, y los distritos con línea.
- La portada pasa a ser un índice de preguntas de votante («¿Qué voto donde vivo?», «¿Qué hace un diputado?»…), y es el lugar del elemento 3D previsto (nunca un dato).
- La figura de plurinominales usa colores neutros para los partidos ficticios.

## 7 bis. Implicaciones para el stack

- **Sin framework nuevo.** Un script de Node (`figures/<pieza>/build.mjs`) genera la página de cada figura; la lógica de la figura es un módulo puro probado en Node, y el navegador solo dibuja. Las figuras son HTML, CSS y SVG sin librerías.
- **Se respeta la CSP.** No se usa la función de la skill que incrusta estilos y scripts en la página: el SVG va en el HTML de la hoja y el código en un `.mjs` aparte. Dos usos de atributos de estilo del kit (gradientes) se pasan a atributos SVG.
- **La fórmula legal es lógica pura** en un módulo probado en Node (`rp.mjs`), con las reglas en `config/rules/*.json` y su artículo citado.
- **three.js no hace falta** para esta pieza: añadiría unos 600 KB y WebGL sin una función que lo justifique. Queda como opción para la portada 3D.
- **El pipeline de Python se retiró con Hoja 01** (D-053); «¿Qué voto donde vivo?» escribe el suyo con la cartografía vigente para 2027.

## 8. Orden de entregas
Una sesión ≈ 5 horas de Álvaro.

| Cuándo | Entrega | Sesiones |
|---|---|---|
| Diciembre | **Plurinominales de la Cámara (figura interactiva)** · retirar Hoja 01 y reescribir el historial · «Sobre» corregido · primera publicación | 3–4 |
| Enero | **¿Qué voto donde vivo?** nacional, con cartografía vigente 2027 | 3–4 |
| Febrero | Qué hace cada cargo (federal y Jalisco, con citas verificadas) · plurinominales del Congreso de Jalisco · portada con 3D | 3–4 |
| Marzo | Línea de tiempo · Cómo votar | 3 |
| Abril–mayo | Quiénes compiten (directorio con enlaces oficiales) · ubicación de casilla | 2–3 |
| 3–5 de junio | Veda | — |

## 9. Lo que hay que verificar antes de construir
- **Cartografía 2027:** qué corte del INE será el vigente el 6 de junio de 2027 y si trae distrito local y federal por sección. La Base Geográfica Digital de diciembre de 2025 es candidata; hay que confirmarlo.
- **Qué se elige en Jalisco en 2027:** ayuntamientos, diputaciones locales y federales; confirmar en el acuerdo del IEPC que no hay otra elección concurrente (la judicial quedó para 2028 según fuentes secundarias).
- **Textos legales vigentes** para cada cargo y para la representación proporcional (federal y de Jalisco), incluidas reformas de 2025–2026.
- **Servicio oficial de ubicación de casilla** y si permite enlazar por sección.

## 10. Decisiones de Álvaro
1. Aprobar este alcance. *(pendiente)*
2. Hoja 01: se retira y **se reescribe el historial público** del repositorio. *(decidido el 7 de diciembre)*
3. «Sobre»: solo formación y reglas del sitio; Claude propone el texto y Álvaro lo aprueba. *(decidido el 7 de diciembre)*

## 11. A criterio de quien construya
- Estructura interna de las nuevas páginas.
- Formato de los archivos de reglas legales en `config/`.
- Cómo se resuelve una sección que cambió entre la credencial y el corte vigente (aviso y enlace al servicio del INE).
