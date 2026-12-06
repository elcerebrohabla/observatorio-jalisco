# Product

<!-- impeccable:product-schema 1 -->

Fuente de verdad: el diseño aprobado por Álvaro el 5 de diciembre de 2026
(`docs/design/2026-12-05-observatorio-design.md`). Este archivo resume lo que importa
para decisiones de interfaz.

## Platform

web

## Stack

Sitio estático: HTML, CSS y JavaScript sin framework. MapLibre GL para mapas, teselas
PMTiles. Librerías copiadas en `site/vendor/`, sin CDN. Publicación en GitHub Pages.
Cada pieza es una página que funciona sola y se puede incrustar en elcerebrohabla.com.

## Users

**Periodistas y líderes de opinión** (prioridad hasta febrero de 2027). Llegan desde un
enlace en X o en un mensaje, a menudo en el teléfono. Quieren entender rápido qué pasó
en un territorio, tomar una captura limpia, citar la cifra con fuente y bajar los datos.
Saben qué es un municipio; no necesariamente qué es una sección o cómo se agrupan las
coaliciones.

**Votantes que quieren tomar una decisión** (marzo a junio de 2027). Ya quieren votar;
buscan qué se elige donde viven, qué hace cada cargo, cómo cuenta su voto y quiénes
compiten.

## Product Purpose

Ayudar a la gente de Jalisco a votar informada el 6 de junio de 2027 y darle a la prensa
datos electorales por sección que pueda citar. El éxito es que medios lo citen o usen
sus datos, no las vistas.

## Positioning

Detalle por sección electoral en todo Jalisco, con datos abiertos, metodología pública y
los huecos de la fuente declarados a la vista. Autor con formación cuantitativa en
ciencia política que declara su historial. Lo nacional comparable (electoral.mx) no
baja a sección ni tiene directorio de candidatos.

## Operating Context

- Se comparte en X; la primera impresión suele ser una captura del mapa o la vista
  previa del enlace.
- Teléfono en vertical para la mayoría de visitas; escritorio para quien escribe una nota.
- Un periodista necesita: la cifra, la fuente, la fecha de corte y cómo citar.

## Capabilities and Constraints

- Pieza 1: resultados de ayuntamientos 2024 por sección en todo Jalisco (3,778
  polígonos), ganador por candidatura, porcentaje por candidatura, participación,
  ficha por sección, tabla por municipio, descarga CSV.
- Estados del dato que la interfaz debe distinguir: sección completa; **parcial** (faltan
  casillas: se pinta el ganador con una trama encima y aviso en la ficha); **sin dato en
  la fuente** (gris); bloque reconstruido (varias secciones de 2024 en un polígono);
  polígono anómalo; empate.
- Las coaliciones cambian por municipio. La etiqueta legible de una candidatura no
  puede ocultar su composición.
- Sin servidor, sin rastreo de terceros, sin proveedor de mapas externo.

## Brand Commitments

- Identidad propia, distinta de elcerebrohabla.com. Sobria, de institución de datos.
- Firma visible en cada página: «por Álvaro López Sánchez · elcerebrohabla».
- Nombre de trabajo: «Observatorio electoral de Jalisco» (nombre y dominio sin decidir).
- **Neutralidad estricta:** mismo trato, mismo nivel de color para todos los partidos;
  el color de acento de la interfaz no puede ser de ningún partido.
- Colores de partido medidos sobre emblemas oficiales del INE (del proyecto previo,
  con fuente por color). Partidos locales sin emblema oficial: gris declarado.
- Moderno e interactivo; el 3D se reserva para la portada y nunca representa un dato.
- Voz: directa, sin adjetivos, honesta sobre lo que el dato no dice.

## Evidence on Hand

- Datos reales en `site/data/ayuntamientos-2024.json` y `data/clean/*.csv`.
- No hay logotipo, testimonios, prensa ni métricas. No se inventan.

## Product Principles

1. La pregunta antes que el dato: cada vista empieza por lo que alguien quiere saber.
2. Lo que el dato no dice, se dice a la vista, no en una nota al pie.
3. Citable por diseño: cada cifra con fuente y fecha; capturas que se sostienen solas.
4. El teléfono es el caso principal, no la versión reducida.
5. Neutralidad visible: nada en la interfaz favorece a un partido.

## Accessibility & Inclusion

WCAG 2.1 AA; navegable con teclado; tabla alternativa a cada mapa; ninguna información
solo por color (la trama de «parcial» lo cumple); `prefers-reduced-motion`; modo claro y
oscuro según el sistema.
