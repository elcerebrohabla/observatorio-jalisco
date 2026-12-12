# Verificación de la información · 11 de diciembre de 2026

Primera fase de la revisión a fondo del sitio (plan aprobado por Álvaro el 11 de diciembre de
2026). Objetivo: que cada afirmación del sitio coincida con el texto vigente de su fuente.

## Qué se revisó y contra qué

**Fuentes.** Se volvieron a descargar y sus huellas SHA-256 coinciden con las registradas en
`config/`: la Constitución (CPEUM.doc), la LGIPE, la Ley General en Materia de Delitos
Electorales, el Calendario Electoral Federal del TEPJF y la resolución INE/CG478/2026. Las
páginas de reformas de la Cámara de Diputados dan como última reforma de la Constitución la
del DOF del 7 de octubre de 2026 y de la LGIPE la del 2 de junio de 2026: las mismas versiones.
La tabla de cargos por entidad (`config/cargos/ine-2027.json`) coincide, en los 32 estados, con
la página del INE consultada el 11 de diciembre; también sus fechas clave (jornada el 6 de
junio, cómputos distritales el 9 y cómputo plurinominal el 13).

**Afirmaciones.** Seis auditores de solo lectura cotejaron, sin muestreo:

| Parte | Afirmaciones | Con hallazgo |
|---|---|---|
| Poderes, órganos autónomos, cómo se hace una ley, Poder Judicial | 166 | 14 |
| Cómo votar, cómo se cuenta el voto, participar | 113 | 8 |
| Qué no se vale, dinero, glosario, fórmula de plurinominales | 117 | 13 |
| Cargos, calendario federal, ¿Qué voto donde vivo? | 73 | 11 |
| Textos escritos en el código (portada, descripciones, notas) | ≈160 | 16 |
| Ideología (Chapel Hill, 598 citas de partidos) e historia de la Cámara | ≈960 | 14 |

Ningún número, plazo, pena, porcentaje ni mayoría resultó equivocado. Los hallazgos fueron
errores de hecho en textos (5), afirmaciones que su artículo no sostenía, citas incompletas o
desfasadas, y simplificaciones que podían confundir.

## Errores corregidos

1. **Precampañas.** Decía que los precandidatos «solo pueden dirigirse a su militancia». La
   LGIPE (art. 227) les permite dirigirse a afiliados, simpatizantes y al electorado en general.
2. **Ñuu Savi, Guerrero.** Se atribuía su sistema normativo al acuerdo 108/SE/04-11-2023 del
   IEPC Guerrero; ese acuerdo lo dejaba en partidos y fue revocado por la sentencia
   SCM-JDC-348/2023, que es la que lo reconoció.
3. **San Pedro Mixtepec, Oaxaca.** Dos municipios llevan ese nombre (316 por partidos, 317 por
   sistemas normativos). La búsqueda por nombre respondía «tendrás boleta» a los dos; ahora
   explica el caso y hay una prueba.
4. **Órganos «que se extinguieron en 2024».** La reforma de diciembre de 2024 sujetó la
   extinción a las leyes secundarias; se cambió a «los que extinguió la reforma de diciembre de
   2024». También se corrigió un «Qué no cubre» que negaba datos que la página sí da.
5. **Citas de la plataforma 2024 de Morena.** 32 citas estaban sin acentos (la capa de texto del
   PDF los pierde); se restituyeron contra la imagen del documento, sin cambiar otra cosa.
6. **Chapel Hill, PRI.** El eje institucional es 2.32, no 2.33 (se habían promediado valores ya
   redondeados).
7. **Boleta de práctica.** Dos partidos que no van juntos más un nombre escrito es voto nulo
   (LGIPE art. 288); la página decía que la ley no lo menciona.

## Precisiones y citas corregidas

- **Constitución, art. 134.** La promoción personalizada ya no está en el «párrafo octavo»: con
  las adiciones de 2024 y 2026 es el décimo.
- **Delitos electorales.** La inhabilitación de servidores públicos es obligatoria («se le
  inhabilita»), no opcional; las prohibiciones de los observadores son cuatro, no dos.
- **Violencia política de género y faltas.** Se citan los arts. 442 Bis y 442 a 449 de la
  LGIPE; el mitin en veda cita ahora el art. 443 que lo vuelve infracción.
- **Poderes.** Excepciones del art. 49; la Ciudad de México en el art. 124; qué dice y qué no
  el art. 116 sobre tribunales locales; no hay poder judicial municipal (art. 115).
- **Leyes.** Se quitó «la ley ya puede aplicarse» al publicarse; nota del art. 70 (la ley del
  Congreso no pasa por el Ejecutivo); la publicación tras un veto cita el apartado C.
- **Órganos autónomos.** La CNDH conoce de actos «administrativos»; el CONEVAL existía desde
  2005; la frase sobre personalidad jurídica ya incluye al Banco de México (art. 28).
- **Cómo votar y conteo.** «Fuerzas de seguridad pública» en lugar de «militares»; la segunda
  publicación de casillas es «si hay ajustes»; representantes de partido para elección federal
  y local; citas completas del voto desde el extranjero y del cómputo distrital.
- **Participar.** Fechas límite del art. 254; art. 8o. en el derecho de petición; la consulta
  obliga al Ejecutivo y al Legislativo, no a «los poderes federales».
- **Cargos.** Condiciones de la reelección (mismo partido, tope federal que cada estado
  concreta, ayuntamientos de hasta tres años); aviso de que el INE reporta más de una
  sindicatura por municipio en cuatro estados; «cuánto ganan» solo donde hay cifra oficial.
- **Calendario.** El periodo de reflexión (3 a 5 de junio) se cuenta con la ley y así se dice.
- **Plurinominales.** El resumen usa la votación nacional emitida; cuando el INE revisó el tope
  con otro conteo de distritos, se dice; se declara el criterio del INE sobre candidaturas no
  registradas y la lectura de la fracción V; «así quedó» pasó a «según el acuerdo del INE».
- **Glosario.** Siete definiciones o citas ajustadas (consulta, revocación con 17 entidades,
  conteo rápido, distrito, lista nominal, propaganda, violencia política).
- **¿Qué voto donde vivo?** Ya no cuenta «boletas» (el INE publica cargos, no boletas); el
  mensaje de Oaxaca afirma solo lo comprobado.
- **Ideología.** Se quitó la causa no documentada de que SOMOS y PAZ no tengan datos; «casi la
  mitad» de las afirmaciones por lado, con sus números; se dice que en la versión rápida los
  partidos se ubican con las 50.

## Decisiones de Álvaro sobre neutralidad (11 de diciembre, D-075)

Estos hallazgos no eran errores de dato; tocaban el trato parejo de «¿Dónde te ubicas en
política?» (D-062). Álvaro decidió y se aplicó:

1. **Una sola vara en i4 e i12.** Los ocho documentos apoyan los mecanismos de democracia
   directa en una lista, así que todos quedan en 7.5 en i4 (Morena y PT bajaron de 10; PAZ sigue
   en 5 porque defiende además al Congreso). En i12 se quitó de la rúbrica una frase tomada del
   documento de un solo partido y el PT bajó de 10 a 7.5 en documentos básicos.
2. **Cuántas afirmaciones hay detrás de cada punto.** La página lista, por partido y por eje,
   «n de 17» o «n de 16», y dibuja tenue el punto que sale de menos de la mitad de las
   afirmaciones de su eje (hoy: PVEM y Morena en el institucional; PVEM en el social de sus
   documentos básicos).
3. **Diez afirmaciones reescritas** con una sola idea y lenguaje neutro (i14, i16, e13, s13,
   s1, s7, s14, e1, i1, e16). La de drogas (s14) cambió de sentido: estar de acuerdo mueve
   ahora hacia el extremo 0. La de crimen (s7) ya solo trata del castigo: PAN plataforma pasó
   de 5 a 7.5, MC plataforma de 0 a 2.5 con otra cita, y quedaron sin calificar los textos que
   hablaban solo de policía civil o de fuerzas armadas (PRI en sus dos fuentes, PT plataforma y
   SOMOS). La de matrimonio (s1) ya no cuenta otros derechos como petición de matrimonio: MC
   pasó de 0 a 2.5 en sus dos fuentes y PAN documentos básicos de 5 a 2.5.
4. **Se quitó la frase comparativa** escrita a mano entre fuentes.
5. **PRI, i8.** La cita trae ya la frase que le da sentido, y la regla del 0 ya no exige además
   defender la selección por méritos (aplicaba igual a las dos fuentes del PRI).

Queda pendiente el texto de **«Sobre»**, que solo aprueba Álvaro: dos de sus reglas ya no
describen el sitio tal como quedó con D-062 («no publica encuestas», «partidos reales solo con
cifras oficiales»). Se propone redacción en la fase 2.

## Huecos que siguen declarados

- Tres citas de partidos cruzan de página y citan solo la primera (PRI i16, PT s12, MC i13).
- `dof_date` y `dof_url` de los acuerdos de 2018, 2021 y 2024, y el orden de registro de los
  partidos, no se pudieron cotejar sin sus páginas del DOF y del INE.
- No se revisó si cada una de las 547 calificaciones es la que la rúbrica asigna a su cita;
  solo que la cita exista en su documento y página.
- El régimen de reelección de cada estado, el total de municipios de Michoacán, Guerrero,
  Chiapas y Morelos, y las boletas que imprime cada instituto local no tienen fuente local.
- La maestría del autor («Sobre») la aprueba él.
- Una reforma publicada en el DOF después de la última actualización de las páginas de la
  Cámara (30 de octubre de 2026) no se detectaría con este método.

Los informes completos de los auditores y los scripts de cotejo quedaron fuera del repositorio.
