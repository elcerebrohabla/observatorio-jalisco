# Datos

Toda cifra del sitio sale de un documento oficial citado aquí y en la página donde aparece. Las descargas originales no se guardan en el repositorio; cada una lleva su SHA-256.

## Reglas legales (`config/rules/`)
`camara-diputados.json`: integración de la Cámara de Diputados y fórmula de representación proporcional. CPEUM arts. 52 a 54 y LGIPE arts. 14 a 20, texto vigente consultado el 7 de diciembre de 2026 en diputados.gob.mx; cada valor cita su artículo.

## Asignación oficial de la Cámara de Diputados (`config/history/camara-diputados.json`)
Cifras copiadas de los acuerdos de asignación del Consejo General del INE publicados en el Diario Oficial; no se calculan. Consultados el 7 de diciembre de 2026 (versión Word del DOF; su SHA-256 está en el archivo).

| Elección | Acuerdo | DOF |
|---|---|---|
| 2015 | INE/CG804/2015 | 2 de septiembre de 2015 (código 5406021) |
| 2018 | INE/CG1181/2018 | 12 de septiembre de 2018 (código 5537707) |
| 2021 | INE/CG1443/2021 | 1 de septiembre de 2021 (código 5628464) |
| 2024 | INE/CG2129/2024 | 2 de septiembre de 2024 (código 5737808) |

Votos: cómputo total de la elección de representación proporcional. Distritos: integración de la Cámara con las constancias de mayoría (2021 y 2024) o la tabla de verificación de topes (2015 y 2018, que no publican integración aparte). Huecos declarados: en 2015 el acuerdo no desglosa 8 distritos y en 2018, 58; la figura los agrupa en «Otros». 2012 no está: el acuerdo CG582/2012 del IFE no se encontró en el DOF. Las cifras no incluyen cambios posteriores por sentencias del Tribunal Electoral.

## Cargos que se votan en 2027 (`config/cargos/`)
`cargos.json`: qué hace cada cargo, con ley y artículo por afirmación. Fuentes: CPEUM (texto vigente con reformas al DOF del 7 de octubre de 2026), decretos de reforma del 10 de febrero de 2014, 1 de abril de 2025 y 23 de abril de 2026 y Presupuesto de Egresos de la Federación 2026 (DOF 21-11-2025; el de 2027 no estaba publicado al 7 de diciembre de 2026). Cada documento descargado lleva su SHA-256 en el archivo. `ine-2027.json`: cargos por entidad copiados de la página del INE del Proceso Electoral Concurrente 2026-2027, consultada el 7 de diciembre de 2026. El detalle de cada estado (cuántas diputaciones locales, cuánto ganan) no se cubre: remite a su instituto electoral (D-076).

## Calendario del proceso 2026-2027 (`config/calendario/`)
`calendario.json`: nueve etapas de la elección federal, cada una con su fuente: Calendario Electoral Federal 2026-2027 del Tribunal Electoral (PDF creado el 3 de septiembre de 2026, con LGIPE y acuerdos INE/CG478/2026 e INE/CG479/2026 citados por etapa), página del INE del Proceso Electoral Concurrente y resolución INE/CG478/2026. Consultados el 7 de diciembre de 2026; cada PDF lleva su SHA-256. Los calendarios locales no se cubren: los publica el instituto electoral de cada estado.

## Cómo votar (`config/como-votar/`)
`como-votar.json`: los seis pasos en la casilla, las reglas de la boleta de práctica y los temas del día de la elección, con ley y artículo por afirmación. Fuentes: Ley General de Instituciones y Procedimientos Electorales (texto vigente, última reforma DOF 02-06-2026, PDF de la Cámara de Diputados), CPEUM (reformas al DOF del 7 de octubre de 2026) y página del INE de cargos por entidad 2027. Consultados el 7 de diciembre de 2026; cada documento descargado lleva su SHA-256 en el archivo. Los partidos de la boleta son ficticios. Huecos declarados: los criterios del INE para calificar votos dudosos, qué boletas locales se dan en una casilla especial y si los acuerdos del INE o de cada instituto local fijan para 2027 plazos de registro desde el extranjero distintos a los de la LGIPE (art. 331).

## Qué voto donde vivo (`config/donde-vivo/`)
`donde-vivo.json`: texto de cada boleta, con los cargos por entidad del INE (página del Proceso Electoral Concurrente 2026-2027, consultada el 7 de diciembre de 2026) y la CPEUM. `municipios.json`: municipios sin boleta de ayuntamiento el 6 de junio. Oaxaca: los 152 municipios del régimen de partidos y los 418 de sistemas normativos indígenas del visor de fichas 2025-2026 del IEEPCO, con el acuerdo IEEPCO-CG-SNI-17/2025; Chiapas: convocatoria 2026-2027 del IEPC; Michoacán: acuerdo IEM-CG-13/2026, nota 1; Guerrero: memoria 2024 del IEPC sobre Ayutla de los Libres y Ñuu Savi; Morelos: informes del IMPEPAC sobre Xoxocotla, Hueyapan y Coatetelco. Consultados el 8 de diciembre de 2026; originales en `data/raw/donde-vivo/` con su SHA-256 en el archivo. Las claves municipales del IEEPCO no son las del INE. Huecos declarados: el catálogo de secciones 2027 del INE (servidor de cartografía sin respuesta el 8 de diciembre de 2026) y la situación de Tetelcingo, Morelos.

## Cómo se reparte el poder (`config/poderes/`)
`poderes.json`: las nueve casillas de poderes por niveles de gobierno, con artículo de la CPEUM por afirmación (texto vigente con reformas al DOF del 7 de octubre de 2026, consultado el 7 de diciembre de 2026, SHA-256 en el archivo). Solo lo que la Constitución federal establece para todos los estados y municipios.

## Cómo se hace una ley (`config/leyes/`)
`leyes.json`: quién puede proponer, los pasos de cuatro caminos de un proyecto y otras reglas, con artículo de la CPEUM (arts. 71, 72, 74 y 135; texto vigente con reformas al DOF del 7 de octubre de 2026, SHA-256 en el archivo).

## Dónde te ubicas en política (`config/ideologia/`)
`preguntas.json`: las 50 afirmaciones en tres ejes, su dirección, cuáles forman la versión rápida de 25 y la rúbrica. `ches.json`: posiciones de seis partidos en la Chapel Hill Expert Survey América Latina 2020 (archivo agregado v01, SHA-256 c2e12e0a…bc923bcf), copiadas sin recalcular; el eje institucional es el promedio simple, calculado por el sitio, de hor_accountability y people_vs_elite. `partidos.json`: 547 calificaciones de documentos básicos y plataformas 2024 de los ocho partidos con registro nacional, cada una con cita textual, archivo y página, y la procedencia y SHA-256 de cada documento. Consultados el 9 de diciembre de 2026; originales en `data/raw/ideologia/`. Huecos declarados: SOMOS y PAZ no tienen datos de Chapel Hill ni plataforma 2024; la plataforma 2027 se agrega cuando el INE la publique.

## Poder Judicial (`config/judicial/`)
`judicial.json`: los órganos del Poder Judicial de la Federación, el camino de un amparo y la elección judicial, con artículo de la CPEUM (arts. 94 a 107; texto vigente con reformas al DOF del 7 de octubre de 2026, SHA-256 en el archivo) y los transitorios del decreto del 2 de junio de 2026.

## Órganos autónomos (`config/autonomos/`)
`autonomos.json`: los cinco órganos autónomos vigentes y los cuatro extinguidos en 2024, con artículo de la CPEUM (arts. 6o., 26, 28, 41, 93, 102, 105 y 110; texto vigente con reformas al DOF del 7 de octubre de 2026, SHA-256 en el archivo) y los transitorios de los decretos del 11 de junio y 20 de diciembre de 2013, 7 y 10 de febrero de 2014 y 20 de diciembre de 2024, que vienen en ese mismo texto.

## Cómo se cuenta el voto (`config/conteo/`)
`conteo.json`: el recorrido del paquete electoral, el PREP, el conteo rápido, el cómputo distrital y quién vigila, con artículo de la LGIPE (texto vigente, última reforma DOF 02-06-2026, SHA-256 en el archivo; el texto entre corchetes de la versión de la Cámara es el que recuperó su vigencia por la acción de inconstitucionalidad 71/2023) y de la CPEUM (art. 41).

## Qué no se vale (`config/no-se-vale/`)
`no-se-vale.json`: doce situaciones con su veredicto (delito, falta o se vale) y dónde se denuncia, con artículo de la Ley General en Materia de Delitos Electorales (texto vigente, última reforma DOF 20-05-2021; versión de la Cámara de Diputados descargada el 11 de diciembre de 2026, SHA-256 9e8c5600d8747b4b1db2f9591ba40210d444040cb46fd1ad7732b6bd0e0ad56b), de la LGIPE y de la CPEUM (arts. 41 y 134).

## Dinero de los partidos (`config/dinero/`)
`dinero.json`: la fórmula del financiamiento público (CPEUM art. 41, fr. II) con escenarios de partidos ficticios y números de ejemplo (padrón de 100 millones, UMA de 100 pesos), que no son cifras reales; y las reglas del dinero con artículo de la CPEUM y de la Ley General en Materia de Delitos Electorales. La cuenta está en `site/explica/dinero/reparto.mjs` y se prueba en `test/dinero.test.mjs`.

## Participar más allá del voto (`config/participar/`)
`participar.json`: cinco formas de participar con artículo de la CPEUM y de la LGIPE (consultadas el 11 de diciembre de 2026, con sus huellas SHA-256), los porcentajes de firmas y de participación, y el camino a la casilla con las fechas del art. 254 de la LGIPE. La lista nominal de 100 millones es un número de ejemplo, no una cifra real. Los umbrales están en `site/explica/participar/umbrales.mjs` y se prueban en `test/participar.test.mjs`.

## Glosario y kit (`config/glosario/`, `config/kit/`)
`glosario.json`: 52 términos con su definición, el artículo de su fuente (CPEUM, LGIPE, Ley General en Materia de Delitos Electorales, calendario del Tribunal Electoral y decreto del DOF del 1 de abril de 2025) y las piezas donde se ven; consultados el 11 de diciembre de 2026. `kit.json`: una ficha por pieza, cuyos puntos son referencias a textos de la configuración de cada pieza o frases exactas de su página; `test/kit.test.mjs` comprueba que existan tal cual.

## Institutos electorales de los estados (`config/institutos/`)
`institutos.json`: por cada una de las 32 entidades, el sitio de su instituto electoral y la página que el INE dedica a su elección local, copiados de las 32 páginas del INE del Proceso Electoral Concurrente 2026-2027 (consultadas el 11 de diciembre de 2026). El sitio no escribe el nombre oficial de cada instituto. `test/site.test.mjs` comprueba que estén los 32 estados y que los enlaces sean http(s).
