# Cambios y correcciones

Toda corrección de datos o de textos publicados se registra aquí y en `site/correcciones.html`.

## [Sin publicar] — 2026-12-07

### Agregado
- Explica 01: «¿Cómo se reparten los diputados plurinominales?», con la figura «Votos contra curules»: dos barras (votos y Cámara) y un interruptor entre solo distritos y con plurinominales. Ejemplos con partidos ficticios calculados con la fórmula vigente (CPEUM art. 54; LGIPE arts. 15 a 18, consultadas el 7 de diciembre de 2026) y las elecciones de 2015, 2018, 2021 y 2024 con las cifras de los acuerdos de asignación del INE.
- Reglas de la Cámara de Diputados en `config/rules/camara-diputados.json` y cifras oficiales en `config/history/camara-diputados.json`, con artículo, acuerdo y fecha de consulta. Fórmula en `site/assets/js/rp.mjs`; una prueba comprueba que reproduce las plurinominales asignadas por el INE en los cuatro años.
- Portada, página «Sobre» (borrador) y página de correcciones.

- «¿Qué hace cada cargo?»: maqueta interactiva con cuatro edificios y una ficha por cargo (diputación federal, diputación local, gubernatura y ayuntamiento): qué decide, cuántos son, cuánto duran, reelección, lo que no puede hacer y cuánto gana, con ley y artículo, para todo el país y con detalle de Jalisco (D-056).

- «¿Cuándo pasa cada cosa?»: camino animado con nueve etapas, del arranque del proceso a la toma de posesión, con las fechas oficiales federales (Tribunal Electoral, INE) y de Jalisco (IEPC); una figurita camina hasta el día de hoy (D-057).

- «¿Cómo voto el 6 de junio?»: maqueta de una casilla por la que una figurita recorre los seis pasos (fila, credencial, boletas, mampara, urnas y tinta), boleta de práctica con partidos ficticios que dice si un voto es válido o nulo y por qué artículo, y lo que hay que saber ese día: qué llevar y horario, dónde votar y casillas especiales, derechos en la casilla y voto desde el extranjero. LGIPE vigente (última reforma DOF 02-06-2026) y Código Electoral de Jalisco (D-058).

- «¿Qué voto donde vivo?»: eliges tu estado y aparecen tus boletas del 6 de junio de 2027 con los cargos del INE, y los municipios sin boleta de ayuntamiento por sistemas normativos propios en Oaxaca, Chiapas, Michoacán, Guerrero y Morelos, cada uno con su documento oficial. La búsqueda por sección queda declarada como pendiente del catálogo de secciones del INE (D-059).

- Serie «Cómo funciona México», pieza 1: «¿Cómo se reparte el poder?», maqueta de tres poderes por tres niveles de gobierno; cada casilla dice quién la integra, qué hace y a quién vigila, con artículo de la Constitución (D-060).

- «Cómo funciona México», pieza 2: «¿Cómo se hace una ley?», una figurita lleva un proyecto por las dos cámaras, el Ejecutivo y el Diario Oficial en cuatro caminos (sin cambios, con cambios, con veto y reforma constitucional), con el artículo de la Constitución en cada paso (D-061).

- «¿Dónde te ubicas en política?»: 20 afirmaciones ubican a la persona en un eje económico y uno social, junto a los ocho partidos con registro nacional según tres fuentes separadas: Chapel Hill América Latina 2020, sus documentos básicos y sus plataformas 2024, calificados con una rúbrica pública y una cita textual por calificación (D-062).
- «¿Dónde te ubicas en política?» suma un eje institucional (contrapesos frente a mando concentrado), versiones rápida de 25 y completa de 50 afirmaciones balanceadas por eje, y un botón para compartir que solo envía la posición redondeada y una imagen sin partidos (D-063).
- «Cómo funciona México», pieza 3: «¿Cómo funciona el Poder Judicial?», maqueta escalonada de los tribunales federales con lo que resuelve cada uno, el camino de un amparo del juzgado a la Suprema Corte y cómo se elige a quienes juzgan, con la siguiente elección judicial en 2028 (D-064).
- «Cómo funciona México», pieza 4: «¿Qué son los órganos autónomos?», maqueta con los tres Poderes y los cinco órganos autónomos, qué hace cada uno, quién lo integra y quién participa en nombrarlo, y los cuatro que se extinguieron en 2024 con a dónde pasaron sus tareas (D-065).
- «¿Cómo se cuenta y se cuida tu voto?»: sigue el paquete electoral de la casilla al consejo distrital en nueve pasos, separa el PREP, el conteo rápido y el cómputo distrital, y dice quién cuida el voto, con los artículos de la LGIPE (D-066).
- «¿Qué no se vale en una elección?»: doce situaciones, de la compra de votos a la propaganda de gobierno, para saber si son delito, falta o están permitidas, con la violencia política contra las mujeres y dónde se denuncia cada cosa (D-067).
- «¿De dónde sale el dinero de los partidos?»: la fórmula del financiamiento público de la Constitución con cinco partidos de ejemplo, las tres bolsas y las reglas del dinero privado (D-068).
- «¿Cómo participar más allá del voto?»: funcionario de casilla, observación electoral, iniciativa ciudadana, consulta popular y revocación de mandato, con las firmas que pide cada una, el camino a la casilla y dos comprobadores de umbrales (D-069).
- Glosario electoral con 52 términos, cada uno con su artículo y su enlace propio, y kit para maestros y periodistas con una ficha imprimible por pieza (D-070).
- El menú se abre con un botón en todas las pantallas y muestra las piezas en cuatro grupos; la portada usa los mismos grupos (D-071).
- Portada: las figuritas del hemiciclo parpadean, miran hacia el cursor y explican su tipo al tocarlas; un interruptor saca y regresa caminando a las plurinominales (D-072).
- Portada: «Del voto a la Cámara», en cuatro pasos: una fila vota en la casilla, se cuentan los votos y llegan a la Cámara las figuritas de distrito y las plurinominales; reemplaza el interruptor «Solo distritos» (D-073).
- Verificación completa: se cotejó cada afirmación del sitio contra su fuente vigente y se corrigieron siete errores de hecho en textos y unas sesenta citas y precisiones; el detalle está en `docs/audits/2026-12-verificacion.md` (D-074).
- «¿Dónde te ubicas en política?»: misma vara para todos en dos afirmaciones, diez afirmaciones reescritas con lenguaje neutro, conteo de afirmaciones detrás de cada punto y puntos tenues cuando hay pocas (D-075).
- El sitio es nacional: se retira el detalle de Jalisco y las piezas con parte local remiten al instituto electoral de cada uno de los 32 estados, con enlaces tomados del INE. El proyecto se llama «Observatorio electoral 2027» (D-076).
- Mejoras didácticas en las 14 piezas: la figura primero, «En 30 segundos», «Lo básico», «Comprueba lo que aprendiste», «Sigue con» y fuentes plegadas; términos enlazados al glosario (59 términos); «lugares (curules)» y «veda»; «Tus fechas» en el calendario; enlaces para denunciar en «¿Qué no se vale?»; un ejemplo de amparo; actividades de clase en el kit; frases más cortas y jerga explicada; contraste, áreas táctiles de 44 px y etiquetas accesibles en los enlaces de institutos (D-077).
- Compartir: «Compártelo» en cada pieza (WhatsApp, Telegram, X, Facebook y copiar enlace), puntaje de las preguntas al compartir, imagen de vista previa por página, tarjetas cuadrada y vertical por pieza descargables desde el kit, ícono y manifiesto. La dirección del sitio queda pendiente en `config/site.json` (D-078).
- Ayuntamiento: la ficha explica que parte de las regidurías se reparte por representación proporcional (CPEUM art. 115 fr. VIII), y la leyenda de la figura dice «Por representación proporcional (plurinominales)».
- El menú de hamburguesa se usa hasta 1180 px y, por encima, las píldoras pasan a una segunda fila en lugar de cortarse.

### Diseño
- Adaptación completa a teléfonos: menú de hamburguesa por debajo de 820 px; las etapas del calendario y los pasos de la casilla van en dos columnas en lugar de cortarse en una fila; los cuadros de fuentes y fichas ya no se salen a 320 px; la tabla de plurinominales cabe sin desplazarse.
- Identidad propia «Explicación con figuritas» (D-054): figuritas que se acomodan en la Cámara, suelo lavanda, Gabarito y Atkinson Hyperlegible. Reemplaza el aspecto de papel y tinta. Sistema documentado en `DESIGN.md`.

### Seguridad y calidad
- Sin librerías de terceros en el navegador; política de seguridad de contenido sin `unsafe-inline` ni `blob:`; texto de los datos insertado sin `innerHTML`.
- Dependencias con versiones exactas y auditadas; fuentes reproducibles con `npm run vendor`.
- ESLint, pruebas en Node e integración continua en GitHub Actions; publicación en Cloudflare Pages solo desde la CI y sin borradores pendientes. Dependabot.
- Registro de decisiones (`docs/decisions.md`).
