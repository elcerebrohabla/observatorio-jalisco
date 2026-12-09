---
name: Observatorio electoral de Jalisco
description: Las reglas de la elección de 2027 explicadas con figuritas que se acomodan cuando tocas algo.
colors:
  ground: "#f4f2fc"
  surface: "#ffffff"
  ink: "#252338"
  ink-2: "#4a4763"
  ink-3: "#66637f"
  line: "#e2dff2"
  f-vote: "#3cc49b"
  f-district: "#9a96cf"
  f-pr: "#f2629a"
  on-fill: "#1d1b2e"
  pr-ink: "#b0255c"
  focus: "#6d55e8"
typography:
  display:
    fontFamily: "Cifras, Gabarito, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 1.4rem + 3.4vw, 4rem)"
    fontWeight: 850
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Cifras, Gabarito, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.45rem, 1.15rem + 1.2vw, 2rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Cifras, Gabarito, Segoe UI, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  numeral:
    fontFamily: "Cifras, Gabarito, Segoe UI, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 850
    lineHeight: 1
  lede:
    fontFamily: "Cifras, Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.1rem, 1rem + 0.4vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Cifras, Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Cifras, Gabarito, Segoe UI, system-ui, sans-serif"
    fontSize: "0.98rem"
    fontWeight: 800
    lineHeight: 1.1
  note:
    fontFamily: "Cifras, Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  focus: "8px"
  bar: "14px"
  card: "20px"
  pill: "999px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "72px"
components:
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "24px"
  nav-pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
  nav-pill-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  button-go:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 18px"
  chip-scenario:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
  chip-scenario-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  mode-switch:
    backgroundColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    padding: "6px"
  mode-option:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    padding: "10px 8px"
  mode-option-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "7px 12px"
  figure-bar:
    backgroundColor: "{colors.ground}"
    rounded: "{rounded.bar}"
    height: "56px"
---

# Design System: Observatorio electoral de Jalisco

## Overview

**Creative North Star: "Explicación con figuritas"**

Las reglas se entienden moviendo gente. Los votantes y las curules son figuritas propias del Observatorio, un frijolito con dos ojos y una sonrisa, dibujado una sola vez como símbolo SVG y repetido donde haga falta: en la marca, en el hemiciclo de la portada, en la multitud de la figura y en la lista de piezas. Cuando la persona toca algo, las figuritas se acomodan; esa respuesta es la explicación. El mundo viene de las explicaciones interactivas en la línea de Nicky Case, con personajes propios (D-054).

El suelo es lavanda pálido y el contenido vive en superficies blancas redondeadas con una sombra suave. La tinta es un añil casi negro; los botones son píldoras, y la opción elegida se llena de tinta. El único color que lleva significado es el de las tres funciones de las figuras: votos en menta, curules de distrito en lavanda, plurinominales en rosa. La letra de títulos, botones y cifras es Gabarito, gorda y amable; el texto de lectura es Atkinson Hyperlegible Next. La densidad es baja: una pregunta grande, una figura que se mueve, pocos controles y prosa corta.

Rechazos confirmados (THESIS): la hoja de papel y tinta del mundo anterior («Hoja cartográfica») y el aspecto institucional de gobierno.

**Key Characteristics:**
- Figuritas propias como unidad visual: una figurita es gente (votos) o una curul.
- Tres colores de función y ninguno más con significado; ningún color de partido en ninguna parte.
- Suelo lavanda, superficies blancas de 20 px de radio, una sola sombra suave.
- Píldoras de tinta para navegación, botones, escenarios e interruptor.
- Gabarito para la voz gorda y las cifras; Atkinson Hyperlegible Next para leer.
- Estados marcados por forma (rayado, punteado, tenue), nunca por un tono nuevo.
- Movimiento con rebote al acomodarse; todo se apaga con `prefers-reduced-motion`.
- Modo claro y oscuro por `prefers-color-scheme`, con valores propios para cada token.

## Colors

Lavanda pálido de fondo, blanco de superficie, tinta añil y tres colores de función saturados que solo significan qué parte de la regla es cada figurita.

### Primary
- **Menta de votos** (f-vote): votos y votantes. Segmentos de la barra de votos, figuritas de votantes, pasos 2 a 4 del explicador, pulgar del deslizador (`accent-color`).
- **Lavanda de distrito** (f-district): curules de mayoría relativa. Parte de distrito en la barra de curules, figuritas de las dos filas exteriores del hemiciclo, paso 1, color por omisión de una figurita.
- **Rosa plurinominal** (f-pr): curules de representación proporcional. Parte plurinominal de la barra, filas interiores del hemiciclo, pasos 5 a 7, figurita de la marca, viñetas de lista, subrayado de enlaces, cursor de texto y `::selection` (al 35 %).

### Secondary
- **Rosa para texto** (pr-ink): la versión legible del rosa (5:1 sobre el suelo). La palabra «electoral» de la marca y el hover de las píldoras de navegación.
- **Violeta de foco** (focus): anillo de foco de 3 px con 3 px de separación en todo elemento enfocable. No es un color de dato.

### Neutral
- **Suelo lavanda** (ground): fondo de página, pista de la barra, fondo del interruptor, texto sobre píldoras de tinta.
- **Superficie** (surface): tarjetas, figura, tabla, píldoras de navegación y escenarios en reposo; filete de 2 px entre segmentos de la barra.
- **Tinta** (ink): texto principal, píldoras elegidas y botón «Ver la pieza», línea punteada de mayoría, bandas que unen las dos barras (al 6 y 12 %).
- **Tinta segunda** (ink-2): lede, texto secundario, opciones del interruptor en reposo, rótulos de grupo.
- **Tinta tercera** (ink-3): notas, citas, encabezados de tabla, piezas pendientes, pie de página.
- **Filete** (line): divisores de tabla y de controles, borde de 2 px de escenarios y del botón «Acomodar otra vez», borde superior del pie.
- **Tinta sobre relleno** (on-fill): ojos y sonrisa de la figurita y cifras sobre los segmentos de color.

Los valores de modo oscuro (suelo #17152a, superficie #221f39, funciones algo más claras) están en `site/assets/site.css` y en `.impeccable/design.json`.

### Named Rules
**The Three Functions Rule.** Menta, lavanda y rosa son los únicos colores de dato, y significan votos, distrito y plurinominal, siempre los mismos en todas las piezas. Nunca representan a un partido. No hay colores de partido en ninguna parte del sitio (D-050): los partidos se nombran con texto, todos con la misma tinta, el mismo tamaño y el mismo trato.

**The Form Not Hue Rule.** Un estado se marca con forma, nunca con un tono nuevo. «Otros» va rayado a 135° (color de función mezclado con superficie, franjas de 4 px) y sus figuritas al 45 % de opacidad; la mitad más una es una línea punteada de 3 px en tinta; un partido que no llega al umbral queda en menta mezclada al 45 % con la superficie; una pieza pendiente lleva su figurita en lavanda mezclada al 45 % con el suelo.

**The Pink Ink Rule.** El rosa de relleno no se usa para texto sobre el suelo; el texto rosa usa la tinta rosa.

## Typography

**Display Font:** Gabarito (variable, 400 a 900, autoalojada), con Segoe UI y system-ui
**Body Font:** Atkinson Hyperlegible Next (400, 400 itálica, 700, autoalojada), con Segoe UI y system-ui
**Digits:** «Cifras», una cara de Gabarito limitada a U+0030-0039 que va primero en ambas pilas

**Character:** Gabarito es gorda, redonda y amable: hace la pregunta en voz alta y pone las cifras. Atkinson Hyperlegible Next es para leer sin esfuerzo, pensada para baja visión. Juntas suenan a alguien que explica, no a una ventanilla.

### Hierarchy
- **Display** (850, clamp 2.2 a 4rem, 1): la pregunta de la página, máximo 16ch en la portada y 20ch en un explicador, `text-wrap: balance`.
- **Headline** (800, clamp 1.45 a 2rem, 1.08): h2 de secciones; en la lista de piezas, clamp 1.25 a 1.6rem.
- **Title** (800, 1.2rem, 1.2): h3 y títulos menores; el título de la figura sube a 850 y 1.35rem.
- **Numeral** (850, 1.25rem, 1): la lectura del deslizador y las siglas sobre los segmentos (1.05rem).
- **Lede** (400, clamp 1.1 a 1.3rem, 1.55): entrada bajo la pregunta, 48ch en portada y 60ch en un explicador, tinta segunda.
- **Body** (400, 1.125rem, 1.6): prosa a 760 px; pasos a 66ch; resumen de la figura a 1.1rem.
- **Label** (800, 0.98rem, 1.1): botones, escenarios, interruptor, rótulos de grupo; navegación a 700 y 0.92rem. Sin mayúsculas sostenidas ni tracking abierto.
- **Note** (400, 0.85 a 0.95rem): notas de la figura, citas legales, pie, piezas pendientes.

### Named Rules
**The Gabarito Digits Rule.** Todo dígito sale de Gabarito por la cara «Cifras», también dentro del texto de Atkinson, porque el cero de Atkinson viene tachado. Las tablas además usan `tabular-nums lining-nums` y alinean cifras a la derecha.

**The Two Voices Rule.** Gabarito para lo que se dice fuerte (preguntas, títulos, botones, cifras); Atkinson para lo que se lee de corrido. No entra una tercera familia.

## Layout

Columna única centrada de 1040 px como máximo, con margen lateral `clamp(16px, 4vw, 40px)`; los explicadores se estrechan a 820 px y la prosa a 760 px. La cabecera es una fila flexible: marca a la izquierda, píldoras de piezas a la derecha. Hasta 1180 px de ancho las píldoras se esconden tras un botón «Menú» en píldora (hamburguesa de tres rayas que se vuelve X); al abrirlo, la lista baja a todo lo ancho como una tarjeta de renglones de 48 px, con «aquí estás» en la pieza actual. Se cierra con Escape, al tocar fuera o al ensanchar la pantalla; sin JavaScript la lista se ve completa (`site/assets/js/menu.mjs`).

La portada pone texto y hemiciclo lado a lado (columnas 1 : 1.05, 32 px de separación, centrados en vertical); por debajo de 820 px se apilan y las píldoras se alinean a la izquierda. En un explicador la figura va enseguida de la pregunta y la entrada, dentro de una sola tarjeta con relleno `clamp(16px, 4vw, 28px)`; luego la tabla, los pasos y el colofón (retícula `auto-fit` de 260 a 300 px mínimo, que nunca rebasa el ancho disponible: `minmax(min(280px, 100%), 1fr)`).

Nada se corta ni se desplaza de lado a 320 px. Por debajo de 520 px las filas de fichas (etapas del calendario, pasos de la casilla) pasan a dos columnas completas en lugar de desplazarse de lado. Por debajo de 520 px: la lista de piezas aprieta su separación a 4 px y su relleno a 16 px, la barra baja de 56 a 48 px, la tabla usa nombres cortos y el deslizador pasa a dos columnas. Desde 600 px la multitud de figuritas crece de 15 a 19 px y de 8 a 10 por renglón.

Ritmo de espaciado en la escala s-1 a s-8 (4 a 72 px): s-4/s-5 dentro de tarjetas, s-7 entre secciones, s-8 al final de la página.

## Elevation & Depth

Capas tonales con una sola sombra. El suelo lavanda es el plano de abajo; las superficies blancas flotan con una sombra difusa que cae hacia abajo y casi no se extiende a los lados. La selección baja de nivel: una píldora elegida se llena de tinta y pierde la sombra. El hover de una tarjeta de pieza la sube 2 px.

### Shadow Vocabulary
- **Sombra de superficie** (`box-shadow: 0 14px 32px -20px rgb(37 35 56 / 0.45)`; en oscuro `0 14px 32px -18px rgb(0 0 0 / 0.7)`): tarjetas de pieza, figura, tabla, tarjeta del hemiciclo y píldoras de navegación en reposo.

### Named Rules
**The One Soft Shadow Rule.** Hay una sola sombra y es difusa. Nada lleva sombra dura desplazada ni contorno grueso de tinta; lo elegido se distingue por relleno de tinta, no por más sombra.

## Shapes

Todo es redondo. Tarjetas a 20 px, barras a 14 px, píldoras a 999 px, anillo de foco a 8 px. La figurita es la forma madre: un frijol de 20 × 26 con la parte de abajo un poco más ancha, y su silueta se repite en las muestras de la leyenda (12 × 15 px, radios 7/7/6/6), en las claves del pie del hemiciclo y en los números de los pasos (40 × 50 px, radios 20/20/17/17). Los filetes son de 1 px en `line` para tablas y separadores, y de 2 px para bordes de botón sin relleno.

## Components

### Figurita
La unidad del mundo. Símbolo SVG `#figurita` (cuerpo en `currentColor`, ojos y sonrisa en tinta sobre relleno), repetido con `<use>`. El color lo pone la clase de función (`role-vote`, `role-district`, `role-pr`, `role-soon`), nunca un atributo. Tamaños observados: 15 a 19 px en la multitud, 16 × 21 en el hemiciclo, 22 px en navegación pendiente, 26 px en la marca, 34 px en la tarjeta de pieza. Respuesta: la de la marca se ladea (−3 px, −6°) en hover; la de una pieza da un brinco de 8 px.

### Hemiciclo de la portada
Cincuenta figuritas, cada una 10 diputaciones, en cuatro filas concéntricas (9, 11, 14, 16): las dos de afuera son las 30 de distrito y las dos de adentro las 20 plurinominales. Al cargar llegan revueltas desde abajo y se sientan en su lugar (0.9 s con rebote, 16 ms entre una y otra, primero distrito y 350 ms después las plurinominales); el botón fantasma «Acomodar otra vez» repite la llegada. Las posiciones finales están en el HTML; el script solo anima.

**The Row Not Side Rule.** El hemiciclo agrupa por fila, nunca por lado: ninguna función ni grupo ocupa la izquierda o la derecha, para que no se lea como espectro político.

### Figura «Votos contra curules»
- **Tarjeta:** superficie, radio 20 px, sombra de superficie.
- **Interruptor de vista:** una píldora en suelo con dos mitades; la elegida en tinta con texto suelo, la otra en tinta segunda. Cada opción lleva una línea pequeña en Atkinson.
- **Barras:** 56 px de alto, radio 14 px, pista en suelo; un segmento por partido o grupo, separado por un filete de superficie de 2 px; la de curules divide cada segmento en distrito (lavanda) y plurinominal (rosa). Siglas en Gabarito 850, valor en Atkinson; se ocultan si el segmento es angosto. Los anchos cambian en 0.7 s con rebote.
- **Bandas:** polígonos en tinta al 6 y 12 % que unen cada segmento de votos con su segmento de curules.
- **Mayoría:** línea punteada vertical de 3 px en tinta, a la mitad de la barra.
- **Multitud:** un grupo de figuritas por partido bajo sus siglas; al cambiar algo se sientan con `sentar` (0.55 s, 6 ms de retraso escalonado, tope 600 ms). «Otros» tenue.
- **Leyenda:** muestras con silueta de figurita y la línea punteada de mayoría.

### Buttons
- **Shape:** píldora (999 px).
- **Primario («Ver la pieza»):** tinta con texto suelo, Gabarito 800 a 0.98rem, 12 × 18 px.
- **Fantasma («Acomodar otra vez»):** sin relleno, borde de 2 px en filete; en hover el borde pasa a rosa.
- **Press:** el interruptor se encoge a 0.97; las transiciones de color duran 0.2 a 0.25 s con la curva suave.

### Chips (escenarios)
- **Style:** píldora en superficie, borde de 2 px en filete, Gabarito 800, 10 × 16 px.
- **State:** hover sube 2 px y el borde pasa a rosa; elegido (`aria-pressed="true"`) en tinta con texto suelo. Agrupados por fuente (ejemplos y elecciones reales) con un rótulo encima.

### Inputs / Fields
- **Deslizador:** nativo con `accent-color` menta; rótulo en Gabarito 800 y lectura a la derecha en numeral, 5ch mínimo.

### Cards / Containers
- **Corner Style:** 20 px.
- **Background:** superficie; el colofón usa superficie al 60 % sobre el suelo, sin sombra.
- **Shadow Strategy:** sombra de superficie (ver Elevation & Depth).
- **Internal Padding:** 24 px; tarjetas de pieza 24 px en escritorio y 16 px en teléfono.

### Navigation
- **Marca:** figurita rosa de 26 px y «Observatorio **electoral**» en Gabarito 800 1.15rem, con «electoral» en tinta rosa.
- **Píldoras de piezas:** superficie con sombra, Gabarito 700 a 0.92rem, 7 × 14 px; la página actual en tinta sin sombra; hover en tinta rosa. Las piezas que aún no existen son texto en tinta tercera con «pronto» pequeño, sin enlace.

### Lista de piezas
La pieza que existe es una tarjeta con figurita de 34 px, título, descripción y el botón primario; las pendientes son renglones compactos en una línea, sin superficie, para que mande la que ya existe.

### Pasos
Lista ordenada donde cada número va dentro de una silueta de figurita de 40 × 50 px, coloreada por lo que trata el paso: 1 distritos, 2 a 4 votos, 5 a 7 plurinominales. La cita legal va debajo en nota.

## Do's and Don'ts

### Do:
- **Do** tomar todo color, tipo, radio, espacio y curva de los tokens de `site/assets/site.css`; una pieza nueva solo agrega su propio CSS.
- **Do** representar gente y curules con la figurita del símbolo `#figurita`, coloreada por clase de función.
- **Do** usar menta para votos, lavanda para distrito y rosa para plurinominal, igual en todas las piezas.
- **Do** marcar estados con forma: rayado para «Otros», punteado para la mayoría, opacidad o mezcla al 45 % para lo que queda fuera.
- **Do** acomodar el hemiciclo por filas.
- **Do** poner cada valor dinámico (anchos, retrasos, posiciones) por CSSOM desde un módulo; la CSP es estricta (`style-src 'self'`) y no hay estilos en línea en el HTML.
- **Do** apagar transiciones y animaciones de figuritas con `prefers-reduced-motion: reduce`.
- **Do** revisar cada pieza en claro y oscuro; el modo oscuro va por `prefers-color-scheme` con sus propios valores de token.
- **Do** escribir la interfaz en español de México y los identificadores en inglés.

### Don't:
- **Don't** usar un color de partido, ni uno parecido, en ninguna parte; los partidos se distinguen por nombre.
- **Don't** agregar un cuarto color de dato ni un tono nuevo para un estado.
- **Don't** acomodar figuritas o curules por lado (izquierda contra derecha).
- **Don't** volver al papel y la tinta, a los filetes de carta técnica ni al aspecto institucional de gobierno.
- **Don't** usar sombras duras desplazadas ni más de una sombra.
- **Don't** dejar que un dígito salga de Atkinson.
- **Don't** usar la palabra «jugar» en los textos.
- **Don't** cargar fuentes ni librerías de un CDN.
