# Observatorio electoral de Jalisco 2027 · Diseño

Fecha: 5 de diciembre de 2026 · Autor del proyecto: Álvaro López Sánchez (elcerebrohabla) · Estado: reemplazado por `2026-12-07-educacion-civica-design.md` (D-047); se conserva como historial

## 1. Para qué existe

Ayudar a la gente de Jalisco a votar informada el **6 de junio de 2027**, y darle a periodistas y líderes de opinión datos electorales por sección que puedan citar.

Para Álvaro, el proyecto convierte lo que sabe en obra visible y citable, construye reputación por contribución y sirve de portafolio. La medida de éxito es que medios y periodistas lo citen o usen sus datos, no las vistas.

## 2. Para quién

| Público | Qué necesita | Cuándo |
|---|---|---|
| **Periodistas y líderes de opinión** | Mapas y datos por sección, descargables, con metodología verificable | Diciembre a febrero |
| **Votantes que quieren tomar una decisión** | Saber qué se elige donde viven, qué hace cada cargo, cómo cuenta su voto y quiénes compiten | Marzo a junio |

La primera etapa alimenta a la segunda: los periodistas que ya citan el Observatorio son el canal hacia el público.

## 3. Qué es y qué no es

**Metas**
- Cada pieza se puede citar, enlazar y compartir sola.
- Todos los datos son abiertos y reproducibles.
- Se publica en piezas pequeñas, una a la vez.

**Fuera de alcance**
- Mapas de temas no electorales de la ciudad. Siguen saliendo en X por su cuenta.
- Comparador de propuestas y test de afinidad.
- Pronósticos y agregación de encuestas.
- Cobertura nacional de datos y candidatos. Solo los explicadores valen para todo el país.
- Conteo en vivo la noche de la elección *(propuesta mía: es mucho trabajo para un solo día; en su lugar, los mapas se actualizan con los cómputos oficiales la semana siguiente)*.

**Lo que haría fracasar el proyecto aunque funcione**
- Un error de datos sin corregir.
- Cualquier apariencia de sesgo hacia un partido.
- Datos llamativos pero frágiles.
- Que se quede en infraestructura y no publique.

## 4. Alcance territorial

| Contenido | Cobertura |
|---|---|
| Datos, mapas y descargas | Todo Jalisco (125 municipios) |
| Directorio de candidatos con enlace oficial | Todo Jalisco, si el IEPC publica el registro en archivo descargable |
| Ficha propia de candidatos (mínima y uniforme) | Solo zona metropolitana: Guadalajara, Zapopan, Tlaquepaque, Tonalá, Tlajomulco y El Salto |
| Explicadores | Federal y Jalisco |
| Publicación y difusión | Empieza por Guadalajara y se extiende |

## 5. Estructura del sitio

```
Observatorio electoral de Jalisco
├─ Datos y mapas      resultados por sección · descargas · metodología
├─ Cómo funciona      qué hace cada cargo · plurinominales · línea de tiempo
└─ Tu voto            qué se elige donde vives · quiénes compiten
```

Cada pieza es una página independiente. Las tres partes no se construyen a la vez.

### Datos y mapas
- Mapa interactivo en 2D por sección: buscar una sección o municipio, ver el dato al pasar el cursor, cambiar de elección y de año.
- Qué muestra cada mapa *(decisión mía)*: por defecto, la fuerza con más votos en cada sección; con un selector, el porcentaje de cualquier partido y la participación. Todos los partidos usan la misma escala.
- Junto a cada mapa: tabla alternativa, descarga en CSV, fuente, fecha de corte y una nota de método.
- Kit para periodistas: archivos listos, metodología y cómo citar.

### Cómo funciona
- Qué hace cada cargo: diputación federal, diputación local, ayuntamiento.
- Plurinominales: una figura interactiva hecha con la skill *anatomy* (una máquina que reparte curules). Es la única figura de este tipo al inicio; las siguientes se deciden según cómo le vaya.
- Línea de tiempo del proceso electoral.

### Tu voto
- **Qué se elige donde vives:** la persona escribe su número de sección (viene en la credencial) o toca el mapa, y ve sus boletas, su distrito local, su distrito federal y su municipio. Sin geolocalización ni servidor.
- **Quiénes compiten:** directorio por sección con enlace a la ficha oficial. En la zona metropolitana, además, una ficha propia con los mismos tres o cuatro campos para todos, solo de fuentes oficiales.

## 6. Reglas de credibilidad

1. **Neutralidad.** Mismo trato, mismos criterios y mismo nivel de color para todos los partidos. Nunca se recomienda un voto.
2. **Cada número lleva fuente y fecha de corte**, visibles en la página.
3. **Las reglas legales no se escriben de memoria.** Se busca el texto vigente, se cita artículo y ley, y viven en archivos de configuración separados del código.
4. **Correcciones públicas.** Todo error corregido queda registrado en una página de correcciones.
5. **Transparencia del autor.** *(Reemplazada: ver D-048 y el diseño v2. El sitio no afirma nada sobre la actividad política del autor.)*
6. **Veda.** Del 3 al 5 de junio no se publican cambios en «Tu voto».
7. **El 3D nunca representa un dato electoral.**

## 7. Diseño visual

- **Identidad propia**, sobria, de institución de datos. Cada página lleva la firma «por Álvaro López Sánchez · elcerebrohabla».
- **Moderno e interactivo.** Un elemento 3D fuerte en la portada (se elige viendo dos o tres opciones en el navegador) más la figura de plurinominales.
- **Reglas del 3D:** no tapa ni retrasa el contenido; en celulares modestos o con animaciones desactivadas se muestra una imagen fija.
- El diseño se trabaja con la skill */impeccable* **una vez**, en la primera pieza: tipografía, colores, mapa, leyenda, móvil y modo oscuro. Las demás piezas lo reutilizan.
- Accesible: buen contraste, navegable con teclado, tabla alternativa a cada mapa.

## 8. Cómo se construye

### Caminos considerados

| Camino | A favor | En contra |
|---|---|---|
| **1. Sitio estático en repositorio público** *(elegido)* | Piezas independientes; el repositorio es a la vez datos abiertos, metodología y portafolio; aguanta picos de tráfico sin costo | La navegación y el diseño común se arman una vez |
| 2. Observable Framework | Gráficas más rápidas de escribir | Convenciones que aprender; los mapas por sección caben peor; dependencia de terceros |
| 3. Dentro de elcerebrohabla.com | Aprovecha la audiencia actual | Limita lo interactivo; sin identidad propia citable |

Álvaro eligió el camino 1. Cada pieza se puede incrustar en una entrada del blog.

### Decisiones técnicas *(mías, corregibles)*
- HTML, CSS y JavaScript sin framework pesado. Sin servidor ni base de datos.
- **Python** (pandas, geopandas) para descargar y limpiar datos, reproducible con un solo comando.
- **MapLibre GL JS** para los mapas, con archivos precalculados y simplificados (menos de 1.5 MB por capa). Mapa base gratuito y sin llave; se define en la primera pieza.
- Publicación en **GitHub Pages**.
- Textos del sitio en español de México; código y nombres de archivo en inglés.
- Claves geográficas como texto con ceros a la izquierda.

### Estructura del repositorio
```
/config     reglas legales y parámetros, con cita
/data/raw   descargas originales, sin editar
/data/clean datos procesados que consume el sitio
/pipeline   scripts de descarga y limpieza
/site       páginas, estilos y scripts
/docs       diseño y metodología pública
CHANGELOG.md
```

## 9. Lo que verifiqué y lo que falta verificar

### Verificado en fuentes secundarias *(falta confirmarlo en el acuerdo oficial del IEPC antes de publicarlo)*
- Jornada: domingo 6 de junio de 2027.
- En Jalisco se eligen 125 ayuntamientos, 38 diputaciones locales (20 de mayoría y 18 plurinominales) y 20 diputaciones federales de mayoría, más las plurinominales de la primera circunscripción. La gubernatura no se renueva.
- Precampañas del 13 de diciembre de 2026 al 21 de enero de 2027. Campañas del 4 de abril al 2 de junio. Cómputos a partir del 9 de junio.
- Registro de candidaturas locales en marzo de 2027. Las fuentes no coinciden en los días exactos.
- La elección judicial no se hace en 2027; quedó para 2028. No encontré la publicación oficial.

### Resuelto con una reconstrucción previa del autor
Álvaro ya había descargado y contrastado contra el cómputo oficial los mismos datos públicos en un trabajo anterior:
- **Resultados locales de Jalisco por sección y casilla:** ayuntamientos y diputaciones locales de 2018, 2021 y 2024; gubernatura de 2018 y 2024. Fuente: Sistema de Consulta de la Estadística de las Elecciones del INE (sicee.ine.mx), descarga directa.
- **Cartografía de secciones** de 2018, 2021 y 2024. Fuente: portal de cartografía del INE (cartografia.ine.mx), descarga directa.
- **Equivalencias** entre las secciones de 2018 y 2021 y las de 2024.
- **Procedencia** de cada archivo: dirección, fecha de descarga y huella SHA-256.
- **Colores de partido** medidos contra los emblemas oficiales.

**Cómo se reutiliza.** No se copia su código. El Observatorio lleva un script propio y corto que baja los mismos archivos públicos y arma la tabla por sección; la reconstrucción previa sirve solo como comprobación: el resultado debe coincidir. Así el repositorio público se reproduce solo. De ella sí se toman, como referencia, las direcciones de descarga, las equivalencias, los colores y la lista de trampas de los datos.

### Falta
- **Resultados federales** (diputaciones federales 2018, 2021, 2024) por sección. La misma fuente del INE los publica; falta bajarlos.
- **2015.** Queda fuera de la primera versión.
- **Registro de candidaturas del IEPC en archivo descargable.** Se verifica en marzo.

### Reglas de datos que el script debe respetar
- **El ganador de una sección se decide agrupando por candidatura.** La fuente publica una columna por cada combinación de emblemas de una coalición. Sin sumarlas, en ayuntamientos 2024 cambian de ganador 765 de 3,722 secciones.
- **Los votos de coalición se muestran como los reporta la autoridad.** Repartirlos entre partidos es otra operación, con regla legal, y no entra en la pieza 1.
- **Un acta se identifica por sección y etiqueta del acta**, no por tipo y número de casilla.
- **Cada año va sobre su propia cartografía.** Comparar años pasa por la tabla de equivalencias.
- **La clave municipal del INE no es la del INEGI.**
- **El INE volvió a modificar secciones** en El Salto, Tlajomulco y Tlaquepaque en 2025 y 2026. Para 2027 hará falta la cartografía vigente.

### Otros proyectos parecidos
- **electoral.mx** es un sitio nacional independiente, con buen calendario, fuentes declaradas y resultados 2024 por distrito. No le vi mapas por sección ni directorio de candidatos. La diferencia del Observatorio es el detalle por sección en Jalisco, el directorio por sección y los explicadores visuales. El calendario se enlaza, no se duplica.

## 10. Orden de entregas

Una sesión equivale a unas 5 horas de Álvaro.

| Cuándo | Entrega | Sesiones |
|---|---|---|
| Diciembre | **Pieza 1:** mapa de la elección de ayuntamientos 2024 en todo Jalisco por sección, con CSV y metodología. Incluye el diseño base del sitio. Se difunde empezando por Guadalajara | 2 |
| Enero | Diputaciones locales 2024; agregar 2021 y 2018 con comparación entre años; diputaciones federales; kit para periodistas | 3–4 |
| Febrero | Figura de plurinominales + qué hace cada cargo + portada con el elemento 3D | 4 |
| Marzo | Línea de tiempo + «qué se elige donde vives» | 3 |
| Abril | Directorio de candidatos de todo Jalisco (las campañas empiezan el 4 de abril) | 3 |
| Mayo | Fichas propias de la zona metropolitana; revisión general | 3–4 |
| 3–5 de junio | Veda: «Tu voto» congelado | — |
| Junio | Resultados 2027 en los mapas, con los cómputos oficiales | 2–3 |

**La pieza 1 arranca con el script de datos y su comprobación contra la reconstrucción previa**, y sigue con el diseño de la página del mapa.

## 11. Cuándo está terminada una pieza
- Datos reproducibles desde `pipeline/` y fuentes citadas.
- Cifras cotejadas contra un total oficial conocido (por ejemplo, el resultado municipal publicado).
- Revisada en celular (390 px) y escritorio, en modo claro y oscuro.
- Sin errores en la consola del navegador.
- Metodología pública de una página.
- Entrada en `CHANGELOG.md`.

## 12. Decisiones que le tocan a Álvaro
1. **Nombre público y dirección del sitio.** Propuesta: «Observatorio electoral de Jalisco», en una dirección propia o como subdominio de elcerebrohabla.com. No frena la pieza 1.
2. **Licencia.** Propuesta: datos con atribución obligatoria (CC BY 4.0) y código con licencia MIT.
3. **Dejar fuera el conteo en vivo de la noche electoral.**
4. **Repositorio público desde el primer día**, o privado hasta publicar la pieza 1.

## 13. Lo que queda a criterio de quien construya
- Mapa base y forma de servir las capas.
- Organización interna de estilos y scripts.
- Qué escala de color usa cada mapa, respetando la regla de neutralidad.
- Elemento 3D de la portada: se proponen opciones y Álvaro elige.
