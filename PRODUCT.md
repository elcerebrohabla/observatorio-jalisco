# Product

<!-- impeccable:product-schema 1 -->

Fuente de verdad: el diseño v2 (`docs/design/2026-12-07-educacion-civica-design.md`).
Este archivo resume lo que importa para decisiones de interfaz.

## Platform

web

## Stack

Sitio estático: HTML, CSS y JavaScript sin framework, sin librerías de terceros en el
navegador. Figuras en HTML, CSS y SVG generadas por scripts de Node. Fuentes copiadas en
`site/assets/fonts/`. Publicación en Cloudflare Pages. Cada pieza es una página que
funciona sola y se puede incrustar en elcerebrohabla.com.

## Users

**Votantes que quieren entender antes de decidir.** Llegan desde un enlace en X, WhatsApp
o un medio, casi siempre en el teléfono. No dominan la jerga electoral (sección, distrito,
representación proporcional) y no van a leer una metodología. Quieren respuestas cortas y
verificables.

Público secundario: maestros, periodistas y organizaciones civiles que usan las piezas
para explicar.

## Product Purpose

Que la gente vote el 6 de junio de 2027 sabiendo qué elige, qué hace cada cargo y cómo
cuenta su voto. El éxito es que organizaciones de cualquier línea compartan y citen las
piezas, no las vistas.

## Positioning

Explicaciones interactivas con la ley vigente citada por artículo y cifras oficiales con
su documento. El sitio es nacional (D-076): explica lo que vale para todo
el país y, para el detalle de cada estado, remite a su instituto electoral.

## Operating Context

- Se comparte en X y WhatsApp; la primera impresión es la vista previa del enlace o una
  captura de la figura. Cada vista de una figura tiene su propio enlace.
- Teléfono en vertical para la mayoría de visitas.

## Capabilities and Constraints

- Explica 01: plurinominales de la Cámara («Votos contra curules»), con ejemplos ficticios
  y las elecciones de 2015 a 2024.
- Sin servidor, sin rastreo, sin recursos de terceros.
- Fuera de alcance: resultados por sección o territorio, encuestas, pronósticos,
  comparación de propuestas.

## Brand Commitments

- Identidad propia, distinta de elcerebrohabla.com. Sobria, de institución.
- Firma visible: «por Álvaro López Sánchez · elcerebrohabla».
- Nombre de trabajo: «Observatorio electoral» (nombre y dominio sin decidir).
- **Neutralidad estricta:** el color marca funciones, nunca partidos (D-050); los partidos
  reales, solo con cifras oficiales y en el orden del documento (D-052).
- El 3D se reserva para la portada y nunca representa un dato.
- Voz: directa, sin adjetivos, honesta sobre lo que el dato no dice.

## Evidence on Hand

- Reglas en `config/rules/` y cifras oficiales en `config/history/`, con sus fuentes.
- No hay logotipo, testimonios, prensa ni métricas. No se inventan.
