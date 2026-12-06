---
name: Observatorio electoral de Jalisco
description: Hojas cartográficas de datos electorales por sección, con fuente a la vista.
colors:
  paper: "#fbfaf7"
  paper-2: "#f2f0ea"
  ink: "#151515"
  ink-2: "#4a4945"
  ink-3: "#6b6a64"
  rule: "#8a8a84"
  rule-soft: "#d9d6cd"
  annot: "#b0367c"
  annot-ink: "#8f2563"
  water: "#cfdde3"
  earth: "#efede6"
  tie: "#d8d5cc"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.6rem, 1.1rem + 2vw, 2.6rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.01em"
  figure:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "3.1rem"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 600
    lineHeight: 1.05
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 600
    lineHeight: 1.15
  body:
    fontFamily: "Barlow Semi Condensed, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "\"tnum\" 1, \"lnum\" 1"
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.08em"
  tick:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "10.5px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.02em"
rounded:
  none: "0px"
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
  box:
    backgroundColor: "{colors.paper}"
    padding: "16px 24px"
  mode-option:
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    padding: "9px 4px"
    rounded: "{rounded.none}"
  mode-option-checked:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  search-input:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "10px 0 8px"
    rounded: "{rounded.none}"
  select:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "8px 10px"
    rounded: "{rounded.none}"
  notice:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "8px 12px 8px 40px"
    rounded: "{rounded.none}"
  table-row-hover:
    backgroundColor: "{colors.paper-2}"
---

# Design System: Observatorio electoral de Jalisco

## Overview

**Creative North Star: "Hoja cartográfica"**

Cada pieza es una hoja impresa de levantamiento, en la tradición de las cartas del INEGI y los planos por sección del INE: papel, tinta, filetes de 1 px, un marco con coordenadas, cuadros al margen y un pie de carta con fuente, método, datos y autor. La hoja se numera («Hoja 01 · Ayuntamientos 2024») y cada hoja nueva hereda el mismo marco.

La densidad es de documento técnico, no de tablero: el mapa ocupa la mancha, el margen lleva buscador, modo, ficha y leyenda, y el cuadro (tabla) va debajo como alternativa completa al mapa. El único color de interfaz es el magenta de anotación; todo lo demás es tinta sobre papel. Los colores de partido son datos, no decoración.

Rechazo confirmado (THESIS de la Hoja 01): el panel lateral de «noche electoral» con barras de colores.

**Key Characteristics:**
- Papel y tinta, sin esquinas redondeadas ni sombras de reposo.
- Filetes de 1 px en tinta para estructura; filetes suaves para subdivisiones.
- Marco del mapa con marcas de grado que se recalculan al mover el mapa.
- Rotulación condensada (Barlow Condensed) para rótulos y cifras; texto en Barlow Semi Condensed.
- Magenta de anotación como único acento: selección, foco, cursor, hover de enlace.
- Estados del dato con trama y forma de línea, nunca con más tonos.
- Modo claro y oscuro por `prefers-color-scheme`; los mismos nombres de token.

## Colors

Papel cálido casi blanco, tinta casi negra y una sola tinta de anotación magenta; los colores de partido viven fuera del sistema de interfaz.

### Primary
- **Magenta de anotación** (annot): selección en el mapa (contorno de sección y municipio), anillo de foco de 2 px, `::selection`, cursor del buscador, borde inferior del buscador con foco. No pertenece a ningún partido.
- **Magenta de anotación, tinta** (annot-ink): color de texto en hover de enlaces, del botón «cerrar» y de los resúmenes desplegables; la variante legible del acento sobre papel.

### Neutral
- **Papel** (paper): fondo de página, cuadros, avisos, menús; halo de rótulos del mapa; base de las rampas de color.
- **Papel segundo** (paper-2): hover de filas y opciones, pista de barras, fondo del mapa base, `code`.
- **Tinta** (ink): texto, filetes estructurales (cabecera, marco, pie, cuadros), opción de modo activa, límites municipales.
- **Tinta segunda** (ink-2): texto secundario, rótulos de marcas, línea del polígono sin actas, base de la rampa de participación.
- **Tinta tercera** (ink-3): placeholders y texto de «próximamente».
- **Filete** (rule): subrayado de enlaces en reposo, trama de «sin dato», scrollbar.
- **Filete suave** (rule-soft): divisores entre cuadros, filas de tabla y opciones de lista.
- **Agua** (water) y **Tierra** (earth): capas del mapa base, siempre apagadas bajo los datos.
- **Empate** (tie): relleno de secciones empatadas y de candidaturas que no aparecen en la boleta.

Los valores de modo oscuro están en `site/assets/site.css` y en `.impeccable/design.json`.

### Colores de partido (datos, no interfaz)
Viven en `config/parties.json`, medidos sobre los emblemas oficiales del INE, con fuente por color; partidos locales sin emblema e independientes en gris declarado. Todos se pintan con la misma opacidad (0.86 en el relleno de sección) y las coaliciones toman el color del integrante con más votos propios en el estado, misma regla para todas. Las rampas de porcentaje mezclan papel con el color del partido en siete pasos idénticos para todos.

### Named Rules
**The One Accent Rule.** El magenta es el único color de interfaz. Ningún botón, rótulo ni fondo usa un color de partido, y el magenta nunca representa un dato.

**The Same Ink For All Rule.** Ningún partido recibe más saturación, grosor, orden o realce que otro. Un color de partido nuevo entra solo por `config/parties.json` con su fuente.

**The Pattern Not Hue Rule.** Los estados del dato se distinguen por trama y forma de línea: parcial = trama diagonal papel/tinta encima del color del ganador; sin dato en la fuente = cuadrícula cruzada en filete sobre papel; bloque = línea doble; sin actas = línea discontinua. Nunca un tono nuevo.

## Typography

**Display Font:** Barlow Condensed (con Arial Narrow), autoalojada, pesos 500/600/700
**Body Font:** Barlow Semi Condensed (con Segoe UI), autoalojada, pesos 400/500/600

**Character:** Rotulación de carta técnica: condensada, firme, sin adorno. Todas las cifras en numerales tabulares y de caja alta (`tnum`, `lnum` en `body`), para que las columnas alineen.

### Hierarchy
- **Display**: la pregunta de la hoja en la cabecera, máximo 28ch, `text-wrap: balance`.
- **Figure**: el folio de la ficha (número de sección); en ficha municipal baja a 2.2rem.
- **Headline**: títulos de bloque de página (cuadro por municipio); el resumen estatal usa 1.4rem.
- **Title**: h2 de páginas de texto (metodología, sobre, correcciones).
- **Body**: texto corrido; prosa a 70ch, descripción de cabecera a 62ch. Tamaños secundarios: 0.95rem tabla, 0.85-0.9rem notas y avisos, 0.82rem pie de ficha.
- **Label**: títulos de cuadro, encabezados de tabla, encabezados del pie, identificador de hoja; mayúsculas, 0.06-0.09em de tracking.
- **Tick**: marcas de coordenadas del marco y barra de escala.

### Named Rules
**The Condensed Lettering Rule.** Rótulos, cifras y títulos van en Barlow Condensed; el texto que se lee de corrido va en Barlow Semi Condensed. No se agregan otras familias.

**The Tabular Figures Rule.** Toda cifra se compone en numerales tabulares; las columnas numéricas se alinean a la derecha.

## Layout

Hoja de dos columnas en escritorio: mapa flexible a la izquierda y margen de 360 px a la derecha, separados por un filete de tinta. La hoja ocupa exactamente la altura bajo la cabecera (`100svh` menos la altura medida de la cabecera, mínimo 560 px), de modo que el marco cierra dentro de la primera pantalla; el margen hace scroll propio. Debajo: el cuadro por municipio y el pie de carta.

El marco reserva 22 px por lado para las marcas de grado; el mapa lleva su propio contorno de tinta dentro. Estado de carga arriba a la izquierda y barra de escala abajo a la izquierda, ambos dentro del marco.

Por debajo de 900 px: una columna, mapa arriba a 68svh (mínimo 420 px), marco de 16 px, sin marcas laterales, y una tira de leyenda compacta sobre el mapa; los cuadros siguen en orden buscador, ficha, modo, leyenda. Por debajo de 640 px la cabecera pasa a una columna y los rellenos bajan de 24 a 16 px.

Ritmo de espaciado en la escala s-1 a s-8 (4 a 72 px). Cabecera, cuadros y pie usan s-4/s-5 de relleno; el pie es una retícula `auto-fit` de columnas de 240 px mínimo.

## Elevation & Depth

Plano por definición. La profundidad se expresa con filetes y con el orden de capas del mapa (base apagada, relleno de sección, tramas, límites, selección con halo de papel de 7 px bajo el contorno magenta). Los controles de MapLibre se aplanan al idioma de la hoja: sin radio, sin sombra, filete de tinta.

### Shadow Vocabulary
- **Menú desplegable** (`box-shadow: 0 8px 18px -10px rgb(0 0 0 / 0.35)`): solo para la lista de resultados del buscador, que flota sobre el margen.

### Named Rules
**The Paper Has No Lift Rule.** Ninguna superficie se levanta en reposo ni en hover. La única sombra es la de una lista que de verdad flota sobre otro contenido.

## Shapes

Esquinas rectas en todo (0 px), incluidos campos, selects y controles del mapa. Filetes de 1 px (`--hair`): tinta para estructura (cabecera, marco, pie, contorno de cuadros y de la opción de modo), filete suave para subdivisiones, discontinuo para separar las claves de estado en la leyenda, punteado en la tabla de datos crudos. Las muestras de leyenda son rectángulos de 18 × 12 px con borde de tinta al 45 %.

## Components

### Cabecera de hoja
Pregunta en display a la izquierda; a la derecha el identificador de hoja en label (nombre del observatorio en negrita y «Hoja NN · tema»). Cierra con filete de tinta. Es el bloque de título de la carta, no un kicker.

### Cuadros al margen
- **Estructura:** relleno 16 × 24 px, separados por filete suave; título en label.
- **Notas:** 0.85rem en tinta segunda debajo del control.

### Buscador
- **Style:** sin caja; solo un filete inferior de 2 px en tinta, texto 1.05rem peso 500, cursor magenta.
- **Focus:** el filete inferior cambia a magenta; sin contorno adicional.
- **Resultados:** lista con filete de tinta (sin borde superior), filas separadas por filete suave, fila activa en papel segundo, tipo de resultado en label a la derecha.

### Selector de modo
Tres opciones iguales dentro de un contorno de tinta, divididas por filetes. Activa: tinta llena con texto papel. Hover: papel segundo. Foco: anillo magenta de 2 px hacia dentro. Transición de color 140 ms ease-out.

### Ficha
Folio (número grande en figure) con municipio y distrito a la derecha; veredicto en una frase; barras por candidatura con pista de 6 px en papel segundo y relleno del color de partido; porcentaje en Barlow Condensed 600; el ganador lleva el sufijo «· ganó» en label. Datos en lista de definición alineada a la derecha y tabla cruda desplegable.

### Aviso de estado
Caja de filete de tinta sobre papel con la muestra de la trama correspondiente a la izquierda (18 × 12 px) y la explicación en texto. La misma trama que el mapa y la leyenda: el aviso nombra el estado con su forma, no con color.

### Leyenda
Lista de candidaturas con muestra, nombre y conteo de secciones; rampa de siete pasos con extremos rotulados en modo porcentaje o participación; claves de estado separadas por filete discontinuo.

### Cuadro (tabla)
Encabezados en label dentro de botones de ordenación, fijos arriba; flecha de orden dibujada con dos filetes. Filas con filete suave, hover en papel segundo, cifras a la derecha. Ancho mínimo 760 px con scroll horizontal en móvil.

### Pie de carta
Cuatro columnas fijas: Fuente, Método, Datos y cita, Autor. Encabezados en label, texto a 0.88rem en tinta segunda, filete de tinta arriba. Toda hoja lo lleva.

### Marco con marcas de grado
Rótulos de coordenadas en tick con un trazo de 1 × 6 px hacia el mapa; laterales rotados 90°. Se recalculan al mover el mapa y aparecen con 160 ms de opacidad. Barra de escala alterna tinta y papel.

## Do's and Don'ts

### Do:
- **Do** tomar todo color, tipo y espacio de los tokens de `site/assets/site.css`; una hoja nueva solo agrega su propio CSS de pieza.
- **Do** dar a cada hoja cabecera con número de hoja, marco, cuadros al margen, tabla alternativa y pie de carta con fuente, método, datos y autor.
- **Do** leer los colores de partido de `config/parties.json` y aplicarles la misma opacidad y la misma rampa.
- **Do** marcar estados del dato con trama o forma de línea, repetida igual en mapa, leyenda y aviso.
- **Do** usar el magenta solo para selección, foco y respuesta de hover.
- **Do** escribir la interfaz en español de México y los identificadores de código en inglés.

### Don't:
- **Don't** usar un color de partido, ni uno parecido, para la interfaz.
- **Don't** agregar un tono nuevo para un estado del dato.
- **Don't** redondear esquinas ni poner sombras en cuadros, botones o fichas.
- **Don't** cargar fuentes de un CDN; las fuentes y las librerías se autoalojan.
- **Don't** construir el panel de «noche electoral» con barras de colores que la Hoja 01 rechazó.

### Pendientes conocidos (no son reglas)
- La rotulación del mapa aún usa glifos Noto Sans Medium; falta generar glifos condensados para que el mapa hable el mismo idioma que la hoja.
- Falta la imagen de vista previa para X (`twitter:card` sigue en `summary` sin imagen).
