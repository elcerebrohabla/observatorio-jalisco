# Registro de decisiones

Una entrada por decisión que cambia lo que el sitio muestra o cómo se construye. Cada una
dice qué se decidió, por qué, quién y cuándo. Si una decisión se revierte, no se borra:
se marca como reemplazada y se agrega la nueva.

Formato: **D-NNN · título** — fecha · quién decidió.

---

## Alcance y producto

**D-053 · Se retira Hoja 01 y su pipeline; el historial público se reescribe** —
2026-12-07 · Álvaro decidió retirar y reescribir; Claude, el alcance técnico
Sale del sitio y del repositorio el mapa de resultados de ayuntamientos 2024 con todo lo
que solo servía a él: pipeline de Python, teselas, MapLibre, PMTiles y datos por sección.
La CSP se endurece (sin `blob:`) y la CI queda en estilo, pruebas, páginas generadas y
borradores. El historial público se reemplaza por uno nuevo que parte del estado actual;
el anterior queda solo en un respaldo local del autor, fuera del repositorio. «¿Qué voto
donde vivo?» escribirá su propio pipeline con la cartografía vigente para 2027.

**D-047 · El Observatorio pasa a ser solo educación cívica** — 2026-12-07 · Álvaro
Para evitar cualquier conflicto de interés en el ciclo 2026-2027, el sitio se dedica solo
a ayudar a la gente a votar y a entender cómo funciona el sistema político. Reemplaza el enfoque de datos y
mapas de resultados para periodistas (D-002) y deja pendiente de revisión lo que dependa
de él (D-004, D-016). El rediseño se documenta aparte.

**D-048 · El sitio no habla de la actividad política del autor** — 2026-12-07 · Álvaro
Lo que haya que aclarar sobre ella, el autor lo aclara en sus redes. Condición que se
mantiene: el sitio no afirma en ningún lugar que el autor no trabaja para campañas. *Nota de Claude:* un enlace compartido viaja sin
la publicación que lo acompaña; quien llegue al sitio por otra vía no verá la aclaración.

**D-001 · Observatorio solo electoral** — 2026-12-05 · Álvaro
Los mapas de temas de la ciudad siguen en X por separado. El sitio promete una sola cosa:
entender la elección. *Por qué:* que se sepa para qué buscar al autor.

**D-004 · Candidatos: directorio con enlace oficial y ficha mínima uniforme** —
2026-12-05 · Álvaro
Sin comparador de propuestas ni test de afinidad. *Por qué:* resumir propuestas es
interpretar; el riesgo para la neutralidad no cabe en 5 h a la semana.

## Diseño

**D-020 · Identidad propia, firmada por el autor** — 2026-12-05 · Álvaro
Distinta de elcerebrohabla.com. *Por qué:* el blog opina; el Observatorio debe ser citable
por medios de cualquier línea.

**D-021 · Mundo visual «Hoja cartográfica»** — 2026-12-05 · Álvaro, en la página de
decisión
Mapas en 2D. El 3D, solo en la portada y nunca para representar datos.

**D-049 · Primera pieza: plurinominales de la Cámara, con la fórmula legal real** —
2026-12-07 · Álvaro eligió la pieza y la figura («máquina de curules», con la skill
*anatomy*); Claude decidió el método
La figura aplica la fórmula vigente (CPEUM art. 54; LGIPE arts. 15 a 18) a cuatro
escenarios con partidos ficticios A–E, cada uno pensado para mostrar una regla (reparto,
umbral del 3%, tope de 8 puntos, tope de 300). No reparte entre circunscripciones: no
cambia cuántas curules recibe cada partido, y se dice en la página. Las reglas viven en
`config/rules/camara-diputados.json` con su artículo y fecha de consulta.
*La figura fue reemplazada por D-051; el método sigue vigente.*

**D-050 · En las figuras, el color marca funciones, nunca partidos** — 2026-12-07 ·
Álvaro pidió color; Claude propuso la regla
Votos en azul agua, curules de distrito en gris, plurinominales en el magenta de
anotación del sitio y los límites de la ley en la tinta resaltada. *Por qué no un color
por partido ficticio:* los partidos reales ocupan casi todos los tonos y cualquier color
sugeriría uno.

**D-051 · La figura de plurinominales pasa a «Votos contra curules»** — 2026-12-07 ·
Álvaro eligió el formato; Claude, el diseño
Reemplaza la «máquina de curules» de D-049 (misma fórmula y mismas reglas). A Álvaro le
pareció confusa: mostraba todas las piezas a la vez y había que leer la leyenda antes
de entender nada. Ahora son dos barras: arriba el porcentaje de votos, abajo el de la
Cámara, con un interruptor entre «solo distritos» (300) y «con plurinominales» (500).
Mantiene el color por función de D-050. Los escenarios «Reparto» y «Umbral» cambian sus
triunfos de distrito para que el partido más votado gane más distritos que su
proporción, como suele pasar, y se vea qué corrigen las plurinominales. Una vista se
puede compartir con `?escenario=…&vista=completa`. Se retira el kit *anatomy* de
`site/vendor/`.

**D-052 · Elecciones reales en el explicador: 2015, 2018, 2021 y 2024, con las cifras del
INE** — 2026-12-07 · Álvaro pidió ejemplos con partidos y eligió varios años; Claude, el
método
Junto a los ejemplos ficticios, la figura muestra cuatro elecciones con las cifras de los
acuerdos de asignación del INE publicados en el DOF, sin recalcular. *Por qué varios
años:* uno solo se leería como una postura; con varios se ve que la regla actúa con
gobiernos de partidos distintos (el tope de 8 puntos se aplicó al PRI en 2015, al PT en
2018 y a Morena en 2024). Una prueba comprueba que la fórmula del sitio reproduce las 200
plurinominales que asignó el INE en cada año. Los partidos se muestran en el orden de
registro del acuerdo y sin colores propios (D-050). Los distritos que un acuerdo no
desglosa van en «Otros», declarados. Los votos se muestran sobre la votación válida; la
página dice que el tope se mide sobre la votación nacional emitida. Falta 2012 (el
acuerdo del IFE no se encontró en el DOF).

**D-054 · Identidad nueva: «Explicación con figuritas»** — 2026-12-07 · Álvaro eligió la
dirección en /impeccable (segunda tirada, después de descartar «Cordel de papel picado»);
Claude la construyó
Reemplaza «Hoja cartográfica» (D-021 en lo visual), que se parecía a otra aplicación del
autor por el papel y la tinta. Inspirada en las explicaciones interactivas de Nicky Case,
con personajes propios: la gente son figuritas (un frijolito con ojos) que se acomodan
cuando tocas algo. Suelo lavanda pálido, superficies blancas redondeadas, tinta añil,
Gabarito y Atkinson Hyperlegible Next (los dígitos salen de Gabarito, porque el cero de
Atkinson viene tachado). *Por qué así:* Álvaro pidió que quien llega desde WhatsApp se
sienta acompañado y con ganas, sin que parezca gobierno ni campaña. Las figuritas solo
usan los tres colores de función de D-050 (votos menta, distritos lavanda,
plurinominales rosa); el hemiciclo de la portada agrupa por filas (distrito afuera,
plurinominal adentro), nunca por lados, para no sugerir izquierda ni derecha. La figura
de plurinominales dibuja también la Cámara en figuritas (una por cada 5 curules).

**D-056 · Segunda pieza: «¿Qué hace cada cargo?», con una maqueta** — 2026-12-07 ·
Álvaro eligió los cargos (los que se votan en 2027), la maqueta isométrica con la skill
*anatomy* y el contenido de las fichas; Claude, el método
Cuatro edificios en una plaza: Cámara de Diputados, Congreso del Estado, Palacio de
Gobierno y Presidencia municipal. Cada ficha dice primero lo que vale en todo el país
(Constitución federal) y después el detalle de Jalisco, porque el sitio no se limita a
Jalisco. Cada afirmación cita ley y artículo; los textos están en
`config/cargos/cargos.json` y las cifras por estado vienen de la página del INE. Dos
reglas que cambian en 2026-2030 se explican con su transitorio: la reelección todavía se
permite en 2027 y se prohíbe desde 2030, y el tope de quince regidurías aplica desde el
periodo municipal siguiente a abril de 2026. Los sueldos que no tienen fuente oficial
legible se declaran como hueco (diputación local de Jalisco) o se explica quién los fija
(ayuntamientos, gubernaturas). Las figuritas no son a escala y lo dice la página.

**D-057 · Tercera pieza: «¿Cuándo pasa cada cosa?», un camino con estaciones** —
2026-12-07 · Álvaro eligió el camino con estaciones (*anatomy*), los calendarios federal y
de Jalisco y la descarga de los documentos; Claude, el método
Un camino sobre un tablero va del 1 de septiembre de 2026 al 15 de noviembre de 2027 y
cada día ocupa la misma distancia, para no deformar el tiempo (por eso la jornada, la
reflexión y los cómputos quedan juntos, y la página lo explica). Una figurita camina hasta
el día de hoy al abrir la página y hasta el inicio de cada etapa al elegirla. Las fechas
federales vienen del calendario del Tribunal Electoral, que cita la LGIPE y los acuerdos
del INE, y de la página del INE; las de Jalisco, del calendario integral del IEPC. Las
fechas se copian, no se calculan; donde una etapa no tiene fecha de cierre (el fin del
proceso local) se dice. La página aclara que cada estado tiene su propio calendario.

**D-058 · Cuarta pieza: «¿Cómo voto el 6 de junio?», casilla y boleta de práctica** —
2026-12-07 · Álvaro eligió la casilla con figurita y la boleta de práctica, los cuatro
temas (qué llevar y horario, dónde votar, derechos en la casilla, voto desde el
extranjero) y la descarga de la LGIPE; Claude, el método
Una maqueta de casilla en el patio de una escuela: la figurita que vota (menta) recorre
los seis pasos de los artículos 278, 279 y 285 de la LGIPE y la mesa la atienden seis figuritas lavanda
(casilla única: en 2027 las 32 entidades tienen elección local, art. 82, párr. 2). La
boleta de práctica usa cinco partidos ficticios, uno de ellos en coalición ficticia con
otro, y una candidatura independiente; la calificación vive en
`site/explica/como-votar/boleta.mjs`, probada contra los arts. 288, 290 y 291. Cuando
la ley no resuelve un caso (marcar un cuadro y además escribir un nombre) la boleta lo
dice en lugar de adivinar; los criterios del INE para votos dudosos, las boletas locales
en casilla especial y los plazos de registro desde el extranjero que fijen el INE o el
IEPC quedan como huecos declarados (la ley sí fija del 1 de septiembre al 15 de
diciembre, art. 331). El voto desde el extranjero se explica solo para lo que aplica en 2027: nada
en lo federal (art. 329) y diputaciones locales de representación proporcional en
Jalisco (Código Electoral, art. 7).

**D-059 · Quinta pieza: «¿Qué voto donde vivo?», nacional, primero por estado** —
2026-12-08 · Álvaro pidió la pieza nacional y por sección, e investigar Oaxaca; Claude, el
método
La persona elige su estado y ve sus boletas: siempre la diputación federal y, según los
cargos que publica el INE para 2027, gubernatura, diputación local, ayuntamiento, alcaldía
(Ciudad de México) o cuarto orden de gobierno (Campeche y Tlaxcala). Una clave del INE que
el sitio no conoce hace fallar la prueba en lugar de inventar una boleta. Los municipios
sin boleta de ayuntamiento se toman de documentos oficiales de los institutos locales:
Oaxaca (152 por partidos y 418 por sistemas normativos indígenas, del visor del IEEPCO,
igual al conteo del INE), Chiapas (Oxchuc y Belisario Domínguez), Michoacán (Cherán),
Guerrero (Ayutla de los Libres y Ñuu Savi) y Morelos (Xoxocotla, Hueyapan y Coatetelco).
La búsqueda por sección (municipio y distritos federal y local) espera el catálogo de
secciones del INE; su servidor de cartografía no respondía el 8 de diciembre de 2026 y la
página lo declara. Cuando llegue, el cruce de municipios se hace por nombre, porque las
claves del IEEPCO no son las del INE, y se comprueba contra el conteo de presidencias del INE.

**D-060 · Serie «Cómo funciona México»; primera pieza: «¿Cómo se reparte el poder?»** —
2026-12-08 · Álvaro pidió una sección que explique el sistema político y eligió los temas
(poderes y niveles, cómo se hace una ley, Poder Judicial y órganos autónomos), la retícula
de tres por tres, el formato de serie y solo lo nacional; Claude, el método
Una serie de piezas cortas que se construyen una a una. La primera es una maqueta de tres
poderes por tres niveles de gobierno con una ficha por casilla: quién la integra, qué hace
y a quién vigila (los contrapesos se iluminan en rosa sobre la maqueta). Solo lo que la
Constitución federal establece para todos; las constituciones estatales no se resumen. El
municipio no divide su poder en tres: la casilla del Judicial municipal queda vacía y la
página lo explica. Sigue: cómo se hace una ley, Poder Judicial y órganos autónomos.

**D-061 · «Cómo funciona México» 2: «¿Cómo se hace una ley?»** — 2026-12-08 · Álvaro
pidió seguir con la serie; Claude, el método
Una maqueta con el atril de la iniciativa, la Cámara de Diputados, el Senado, la
Presidencia, la imprenta del Diario Oficial y 32 congresos locales sin nombre. Una figurita
lleva el proyecto por cuatro caminos de los artículos 71, 72 y 135 de la Constitución: sin
cambios, con cambios en la cámara revisora, con veto y reforma constitucional (en esta, 17
congresos locales se encienden en un orden fijo y salteado, para no sugerir estados). Los
trámites internos de cada cámara, que fijan la ley orgánica y los reglamentos, no se
describen. Los edificios se comparten con la pieza 1 en `figures/lib/edificios.mjs`.

**D-062 · «¿Dónde te ubicas en política?»: excepción acotada para ubicar partidos** —
2026-12-09 · Álvaro pidió la sección, eligió la excepción acotada, los dos ejes (económico
y social), las fuentes (Chapel Hill América Latina 2020, los documentos básicos y las
plataformas 2024 de cada partido), la rúbrica pública con citas, mostrar cada fuente por
separado, los ocho partidos con registro nacional y 20 preguntas; Claude, el método
Excepción a D-004 (que descartaba un test de afinidad) y a la regla de que los partidos reales aparezcan solo con cifras oficiales (D-052), solo para esta sección; sigue valiendo D-050: sin colores de partido. los partidos reales se ubican en dos
ejes con fuentes académicas y con sus propios documentos, nunca con criterio propio del
sitio. Las calificaciones las hizo inteligencia artificial (Claude) con instrucciones idénticas: un agente por partido y luego un agente por grupo de afirmaciones que leyó juntas las citas de los ocho partidos, para igualar el criterio; solo cuenta lo
escrito, cada calificación lleva cita textual y página, y un tema ausente queda sin
calificar. Cada cita se comprobó por programa contra el texto, y las del programa de acción
del PRI (escaneado) contra la imagen. Chapel Hill se muestra en sus propios ejes; las
fuentes no se promedian ni se comparan en número. La página no dice qué partido se parece
más a la persona ni recomienda voto; todos los partidos son el mismo punto, sin colores,
en el orden de su registro ante el INE. Las respuestas no salen del navegador. Los
documentos del PAN, el PT y el PVEM vienen de copias de los institutos electorales de
Tamaulipas y Guanajuato porque el repositorio del INE bloquea descargas automatizadas.

**D-063 · Tres ejes, versiones de 25 y 50 afirmaciones y resultados para compartir** —
2026-12-10 · Álvaro pidió dos versiones, compartir en redes y más vertientes con
investigación en fuentes confiables, y eligió tres ejes; Claude, el método
Se agrega un eje institucional (contrapesos frente a mando concentrado), la vertiente con
más respaldo para México en la investigación (Moreno 2024, LAPOP 2023, DALP II 2026);
Chapel Hill 2020 lo mide con dos variables que el sitio promedia y lo dice en la página. El
cuestionario completo tiene 50 afirmaciones (17 económicas, 17 sociales y 16
institucionales) y el rápido 25, como parte anidada de la completa, con las direcciones
balanceadas en cada eje y versión. Las 30 afirmaciones nuevas se calificaron por pregunta
con los ocho partidos a la vista. Compartir: todo se calcula en el navegador; el enlace
lleva solo la posición redondeada en el fragmento (#), que no llega al servidor, y la
imagen generada en el teléfono muestra solo a la persona, nunca partidos, porque las
opiniones políticas son datos personales sensibles (LFPDPPP 2025, art. 2 fr. VI). Informe
de la investigación: `reports/Dimensiones ideológicas y VAA.md`.

**D-064 · «Cómo funciona México» 3: «¿Cómo funciona el Poder Judicial?»** — 2026-12-11 ·
Álvaro pidió seguir con la serie; Claude, el método
Una maqueta de cuatro terrazas con los órganos del artículo 94 de la Constitución (Suprema
Corte arriba; Tribunal Electoral, Tribunal de Disciplina y administración judicial;
Tribunales Colegiados y Plenos Regionales; Juzgados de Distrito al frente). Dos modos: tocar
un órgano para ver quién lo integra y qué resuelve, y seguir a una figurita que lleva un
amparo del juzgado a la Corte (art. 107). Un apartado explica la elección judicial (art.
96) y que la siguiente es en 2028, no en 2027 (transitorios del decreto del 2 de junio de
2026). Solo lo que manda la Constitución; la Ley de Amparo y la ley orgánica no se resumen.

**D-065 · «Cómo funciona México» 4: «¿Qué son los órganos autónomos?»** — 2026-12-11 ·
Álvaro pidió seguir con la serie; Claude, el método
Una maqueta con los tres Poderes al fondo y los cinco órganos autónomos que hoy reconoce la
Constitución, cada uno en su terreno: INE (art. 41), Banco de México (art. 28), INEGI (art. 26
apartado B), CNDH (art. 102 apartado B) y Fiscalía General (art. 102 apartado A). Al elegir uno
se tiñen de rosa los Poderes que participan en nombrar a sus integrantes. Un segundo modo
muestra los terrenos vacíos de los cuatro órganos autónomos que extinguió el decreto de
simplificación orgánica (DOF 20-12-2024): INAI, COFECE, IFT y CONEVAL, con qué eran y a dónde
pasaron sus tareas según el texto vigente y sus transitorios. Se describe lo que cambió, sin
valorar la reforma. Solo lo que manda la Constitución; las leyes de cada órgano no se resumen.

**D-066 · «¿Cómo se cuenta y se cuida tu voto?»** — 2026-12-11 · Álvaro eligió la pieza
de la lista de propuestas; Claude, el método
Una maqueta con la casilla, la calle y el consejo distrital, con el centro de acopio del PREP y
la bodega sellada. Una figurita lleva el paquete electoral en nueve pasos, del cierre de la
casilla (art. 285) al cómputo distrital del miércoles siguiente (arts. 309 a 312) y la
asignación de plurinominales (arts. 323 y 327). Tres tarjetas separan el PREP, el conteo rápido
y el cómputo distrital, y solo el último se presenta como resultado que vale. Otra sección
dice quién cuida el voto: funcionarios sorteados, representantes de partidos y observadores.
Las fechas de 2027 salen del art. 22 (primer domingo de junio). En la versión de la Cámara de
la LGIPE, el texto entre corchetes es el que recuperó su vigencia por la acción de
inconstitucionalidad 71/2023 (DOF 24-11-2023); se cita como vigente y la página lo dice. Si
un voto es válido o nulo ya lo explica «¿Cómo voto el 6 de junio?», y aquí se enlaza. El
diseño del conteo rápido (Reglamento de Elecciones) queda declarado como hueco.

**D-067 · «¿Qué no se vale en una elección?»** — 2026-12-11 · Álvaro eligió la pieza de la
lista de propuestas y autorizó descargar la Ley General en Materia de Delitos Electorales;
Claude, el método
Doce situaciones de una en una: la persona dice si se vale o no, y la tarjeta muestra si es
delito (Ley General en Materia de Delitos Electorales, última reforma DOF 20-05-2021), falta
administrativa (LGIPE) o algo permitido, con su artículo. Hay casos de los tres tipos, porque
saber qué sí se vale también protege (la propaganda de salud en campaña, la observación
electoral). Los ejemplos usan «un partido» o «alguien» y nunca un partido real. Un apartado
explica la violencia política contra las mujeres en razón de género (art. 20 Bis) y otro dónde
se denuncia: el Ministerio Público investiga de oficio, en 2027 le toca a la Fiscalía
Especializada en materia de Delitos Electorales de la FGR (arts. 4, 21 y 24), y cualquier
persona puede presentar una queja ante el INE o el instituto del estado (LGIPE art. 465). Los
teléfonos y portales para denunciar no se copian, para no dejar uno desactualizado.

**D-068 · «¿De dónde sale el dinero de los partidos?»** — 2026-12-11 · Álvaro eligió la
pieza de la lista de propuestas; Claude, el método
La fórmula del art. 41, fr. II de la Constitución en lógica pura probada (reparto.mjs): bolsa
ordinaria igual al padrón por el 65 % de la UMA diaria, 30 % en partes iguales y 70 % según
los votos; campañas al 30 % de lo ordinario en año de solo diputaciones (2027) y al 50 % con
Presidencia; actividades específicas al 3 %. Se muestra con los partidos ficticios A a E de
D-050, sin colores propios, y con números de ejemplo declarados como tales (padrón de 100
millones, UMA de 100 pesos): no se muestran cifras de partidos reales, porque D-052 solo
abre esa puerta para la composición de la Cámara. Las reglas del dinero privado van al nivel
de la Constitución y la ley de delitos electorales; lo que fija la Ley General de Partidos
Políticos (quién no puede aportar, partidos nuevos, topes exactos) y las cifras reales de 2027
quedan declarados como huecos.

**D-069 · «¿Cómo participar más allá del voto?»** — 2026-12-11 · Álvaro eligió la pieza de
la lista de propuestas; Claude, el método
Cinco formas de participar con su texto vigente: funcionario de casilla (CPEUM art. 36 fr. V;
LGIPE arts. 8, 81 a 85, 253 y 254), observación electoral (LGIPE arts. 8 y 217), iniciativa
ciudadana (CPEUM arts. 35 fr. VII y 71 fr. IV), consulta popular (art. 35 fr. VIII) y
revocación de mandato (arts. 35 fr. IX y 84). Los umbrales (0.13 %, 2 %, 3 % con 17
entidades y 40 % de participación) van en lógica pura probada (umbrales.mjs) y se muestran
con una lista nominal de ejemplo de 100 millones, declarada como tal. El camino a la casilla
usa las fechas del art. 254 de la LGIPE y marca el paso en el que va el calendario; el
calendario de capacitación del INE para 2026-2027 queda como hueco declarado. Las fechas de
la próxima revocación (votación el 4 de junio de 2028) son una cuenta del sitio con los arts.
35 y 83, y la página lo dice. No se nombra a ninguna persona ni partido. Las leyes
reglamentarias (consulta popular, revocación de mandato, Ley del Congreso) no se consultaron y
quedan como hueco.

**D-070 · Glosario electoral y kit para maestros y periodistas** — 2026-12-11 · Álvaro
eligió la pieza de la lista de propuestas; Claude, el método
El glosario (`config/glosario/glosario.json`) define 52 términos en lenguaje sencillo; cada
definición resume un texto ya verificado de alguna pieza, cita su artículo y enlaza a las
piezas donde se ve, y cada término tiene un ancla propia. El kit (`config/kit/kit.json`) da
una ficha imprimible en A4 por pieza publicada: su resumen, tres textos de la ley y qué
probar en la página. Los puntos de las fichas no se redactan de nuevo: son referencias a
textos exactos de la configuración de cada pieza o frases que aparecen tal cual en su
página, y una prueba lo comprueba, para que una ficha nunca diga algo que la pieza no dice.
La ficha de «¿Dónde te ubicas en política?» solo repite sus dos advertencias de método. No
se incluyen actividades ni planes de clase. Glosario y kit se enlazan desde el pie de todas
las páginas y desde la portada; enlazar términos dentro del texto de cada pieza queda para
después. La cita sugerida es la del archivo LICENSE.

**D-071 · Menú y portada por grupos** — 2026-12-11 · Álvaro pidió agrupar las secciones
porque el menú ya no cabía en una fila; Claude propuso los grupos
Con 14 piezas y dos páginas de consulta, la fila de píldoras de la cabecera se partía en
dos renglones en pantallas anchas. El menú pasa a ser, en todas las anchuras, un botón que
abre un panel con cuatro grupos (en columnas cuando hay espacio): «Tu voto el 6 de junio»
(qué voto donde vivo, calendario, cómo votar, cómo se cuenta, qué no se vale), «Cómo funciona
la elección» (plurinominales, cargos, dinero, participar), «Cómo funciona México» (poderes,
leyes, Poder Judicial, órganos autónomos) y «Herramientas» (dónde te ubicas, glosario y kit).
La portada usa los mismos grupos, con un título y una frase cada uno. Los grupos están en
`GROUPS` de `figures/lib/plaza.mjs`; cambiarlos de nombre o de orden no toca las piezas.

**D-072 · Portada: figuritas vivas y «Solo distritos»** — 2026-12-11 · Álvaro pidió otra
animación, más interactiva, porque la llegada de las figuritas parecía una falla; eligió
combinar dos de las propuestas de Claude
Se quita la llegada revuelta y el botón «Acomodar otra vez». Las figuritas del hemiciclo
parpadean, se mecen y miran hacia el dedo o el cursor; al tocar una, brinca y una nota dice
si es de distrito (300) o plurinominal (200), y dos botones resaltan cada tipo. Un
interruptor «Con plurinominales · 500 / Solo distritos · 300» hace que las 20 figuritas
plurinominales se levanten y salgan caminando por el pasillo del centro, y las regresa. Es
una figura explicativa sin partidos ni resultados: cada figurita sigue valiendo 10
diputaciones (CPEUM arts. 52 a 54). Con movimiento reducido no hay parpadeo, vaivén ni
caminata: el cambio es inmediato.
*Reemplazada por D-073 el mismo día; el parpadeo, la mirada y la nota al tocar siguen.*

**D-073 · Portada: «Del voto a la Cámara»** — 2026-12-11 · Álvaro eligió esta propuesta
en lugar de D-072; Claude, el método
La portada cuenta la elección en cuatro pasos que avanza quien la ve. 1) Una fila de seis
figuritas menta vota: cada una pasa a la mampara y deja su boleta en la urna («Votar» o
«Que voten todos»). 2) «Contar los votos»: aparece un acta y la urna se vacía. 3) Llegan
caminando las 30 figuritas de distrito a sus asientos. 4) Llegan las 20 plurinominales por
el pasillo del centro. Cada paso tiene su texto con artículo (LGIPE arts. 279, 290 y 309;
CPEUM arts. 52 a 54) y la figura dice siempre que es una simplificación: cada figurita de
la fila es mucha gente y un voto no se convierte en un lugar. No hay partidos ni
resultados; las boletas y el acta no tienen marcas. Se conservan de D-072 el parpadeo, el
vaivén, la mirada hacia el cursor y la nota al tocar una figurita de la Cámara; se quita el
interruptor «Solo distritos». El vaivén gira cada figurita sobre sus pies (origen en
coordenadas del viewBox), lo que corrige las filas chuecas de la versión anterior. Sin
JavaScript se ve la Cámara completa.

**D-074 · Verificación completa de la información** — 2026-12-11 · Álvaro pidió
corroborar todo lo que muestra el sitio; Claude, el método
Se volvieron a descargar las cinco fuentes principales y sus huellas coinciden; las páginas
de reformas de la Cámara confirman que no hay versiones más nuevas. Seis auditores de solo
lectura cotejaron unas 1,600 afirmaciones contra el texto de su fuente, sin muestreo. No hubo
números, plazos ni penas equivocados; se corrigieron siete errores de hecho en textos (entre
ellos la regla de precampañas, el origen del sistema normativo de Ñuu Savi, un municipio de
Oaxaca con nombre repetido y los acentos de 32 citas de la plataforma de Morena) y unas
sesenta citas o simplificaciones. Regla que queda: una afirmación solo dice lo que sostiene el
artículo que cita; lo que se deduce, se dice que se deduce. El detalle está en
`docs/audits/2026-12-verificacion.md`, con lo que queda a decisión de Álvaro (neutralidad de
«¿Dónde te ubicas en política?» y texto de «Sobre»).

**D-075 · «¿Dónde te ubicas en política?»: ajustes de trato parejo** — 2026-12-11 · los
encontró la verificación (D-074); Álvaro decidió cada uno
Una sola vara en i4 e i12 (los mecanismos de democracia directa en una lista valen 7.5 para
todos; se quita de la rúbrica una frase de un solo documento). La página muestra cuántas
afirmaciones calificadas hay detrás de cada punto y dibuja tenue el que sale de menos de la
mitad de su eje. Diez afirmaciones del cuestionario se reescriben con una sola idea y sin
lenguaje cargado ni nombres propios; s7 (castigo) y s1 (matrimonio) se recalifican con su
regla nueva, y lo que hablaba solo de policía o fuerzas armadas queda sin calificar. Se quita
la comparación propia entre fuentes. Regla que queda: una afirmación del cuestionario tiene
una sola idea, y su rúbrica no reproduce el texto de un partido. El antes y el después están
en `docs/audits/2026-12-verificacion.md`.

**D-076 · El sitio es nacional** — 2026-12-11 · decisión de Álvaro
Se retira la capa de Jalisco: el calendario local del IEPC, las fichas del Congreso y los
ayuntamientos de Jalisco, y las notas de Jalisco en «¿Cómo voto el 6 de junio?», con sus
fuentes (Constitución y Código Electoral de Jalisco, ley municipal, calendario del IEPC).
Reemplaza la «capa de Jalisco» del diseño v2. En su lugar, las piezas con parte local
(calendario, cargos, cómo votar y ¿Qué voto donde vivo?) llevan el bloque «¿Y en tu estado?»,
con el sitio del instituto electoral de cada una de las 32 entidades y la página del INE sobre
su elección local; los enlaces se copian de las páginas del INE y el sitio no escribe el
nombre oficial de cada instituto. El sitio no describe leyes estatales: dice lo que fija la
Constitución federal para todos los estados y remite a cada instituto para el detalle. El
proyecto se llama «Observatorio electoral 2027» en la licencia, la cita sugerida, el paquete
y los documentos. Queda a cargo de Álvaro renombrar el repositorio de GitHub y, cuando exista,
el proyecto de Cloudflare.

**D-077 · Mejoras didácticas: la figura primero y un cierre común** — 2026-12-11 · Álvaro
eligió el orden, el vocabulario, el alcance y el contenido nuevo; Claude, la estructura
Cada pieza abre con su figura. Siguen «En 30 segundos» (tres frases, cada una con su
artículo) y, después de la figura, «Lo básico». Termina con «Comprueba lo que aprendiste»
(dos o tres preguntas con su artículo; la página no guarda las respuestas), «Sigue con»
hacia la siguiente pieza del orden de los grupos, y las fuentes plegadas en «Fuentes y cómo
se verificó». No se quitó texto: lo secundario va en temas plegables. La primera aparición
de cada término del glosario enlaza a su definición; el enlace se pone al generar la página.
Vocabulario: «lugares (curules)» y «veda». Las etapas del calendario se nombran en llano,
con el término legal entre paréntesis. Contenido nuevo: «Tus fechas» en el calendario,
enlaces a la Fiscalía Especializada en materia de Delitos Electorales y al INE en «¿Qué no
se vale?» (tomados de la página del INE; sin teléfonos copiados), un ejemplo inventado de
amparo, pendiente de la revisión de Álvaro, y actividades de clase en el kit para las cinco
piezas de «Tu voto el 6 de junio». Se quita el antetítulo de serie sobre el título: el grupo
lo dice el cierre.

**D-078 · Compartir: vista previa, botones, resultados y tarjetas** — 2026-12-12 · Álvaro
eligió las cuatro formas de compartir y aprobó instalar resvg y la Gabarito estática; Claude,
el método
La dirección del sitio vive solo en `config/site.json`; mientras sea `null`, las páginas no
llevan canonical, og:url ni og:image, porque las redes piden direcciones absolutas y el sitio
no inventa una. Cada pieza termina con «Compártelo»: enlaces simples a WhatsApp, Telegram, X y
Facebook, el menú del teléfono y «Copiar enlace», con la dirección de la página abierta; no se
carga nada de terceros. Al terminar las preguntas, el texto lleva solo el puntaje, nunca las
respuestas. La boleta de práctica no comparte su resultado. Las imágenes de vista previa
(1200×630) y las tarjetas cuadrada y vertical se generan con `@resvg/resvg-js` y las fuentes del
sitio; las tarjetas copian tal cual «En 30 segundos» con su artículo, y las figuritas son
decoración, no datos (regla 7). Sin partidos en ninguna imagen.

## Técnica y seguridad

**D-055 · No se publica hasta terminar todo el proyecto** — 2026-12-07 · Álvaro
Nada se sube a Cloudflare ni a otro hospedaje mientras no estén terminadas todas las
piezas previstas. Reemplaza el criterio de publicar cada pieza en cuanto esté lista. El
repositorio en GitHub sigue al día; el job de despliegue de la CI queda sin uso hasta
entonces.

**D-030 · Sitio estático, Python para datos, MapLibre para mapas** — 2026-12-05 · Álvaro
eligió el camino; herramientas propuestas por Claude.
*Python, MapLibre y PMTiles salieron con D-053; vuelven si una pieza los necesita.*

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

## Reemplazadas: datos y mapa de resultados de 2024

Retiradas con Hoja 01 por D-047 y D-053. Se conservan como historial.

**D-002 · Dos públicos en secuencia** — 2026-12-05 · Álvaro
Periodistas de diciembre a febrero (datos y mapas por sección), votantes de marzo a junio
(qué se elige, cómo cuenta el voto, quiénes compiten). *Por qué:* los datos históricos
existen ya; las candidaturas no hasta marzo.

**D-003 · Territorio** — 2026-12-05 · Álvaro
Datos, mapas y directorio de candidatos: todo Jalisco. Ficha propia de candidatos: solo
la zona metropolitana. Explicadores: federal y Jalisco. Lo nacional, después de la
elección.

**D-005 · Sin conteo en vivo la noche electoral** — 2026-12-05 · propuesta de Claude, no
objetada
Los mapas se actualizan con los cómputos oficiales la semana siguiente.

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

**D-046 · Las teselas se verifican por contenido, no byte a byte** — 2026-12-06 · Claude
GDAL escribe bytes distintos en Linux y en Windows con la misma geometría. La CI comprueba
que cada polígono publicado lleve el número de sección, el tipo y la ubicación que dicen
los datos (`pipeline/tests/test_tiles.py`).

**D-045 · Espejo de la cartografía del INE en el repositorio** — 2026-12-06 · Álvaro
El portal de cartografía del INE no responde desde los servidores de GitHub. Se publica
una copia sin modificar del archivo original como adjunto de la versión `fuentes-2024`
del repositorio; la descarga intenta primero el INE y verifica cualquier copia con la
misma huella SHA-256.
