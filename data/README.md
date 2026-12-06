# Datos

## Fuentes y fechas de corte

| Id | Qué | Fuente | Corte / consulta |
|---|---|---|---|
| `sicee-jalisco-2024-pel` | Resultados locales de Jalisco 2024 por casilla | INE, SICEE | Consultado 2026-08-02 |
| `ine-mgs-nacional-jun2024` | Secciones, municipios y distritos | INE, Marco Geográfico Seccional | Junio de 2024 |
| `osm-jalisco-protomaps` | Mapa base | © OpenStreetMap (ODbL), compilación de Protomaps | 2026-08-13 |

Direcciones y huellas SHA-256 en `sources.yaml`. Total oficial de contraste: acuerdo IEPC-ACG-365/2024, Tabla 3 (3,685,787 votos).

## Archivos públicos (`clean/`, licencia CC BY 4.0)

### `ayuntamientos-2024-secciones.csv`
Una fila por polígono del mapa con datos (3,775 filas).

| Columna | Qué es |
|---|---|
| `municipio_id` | Clave municipal del INE, texto de 3 dígitos (no es la del INEGI) |
| `municipio` | Nombre oficial del INE |
| `distrito_local` | Distrito local, texto de 2 dígitos |
| `seccion` | Sección electoral, texto de 4 dígitos |
| `tipo_poligono` | `seccion`, `reconstruida` (dividida después de la jornada), `bloque` (varias secciones que no se pueden separar) |
| `estado_dato` | `completa`, `parcial` (le falta alguna casilla), `sin_dato_fuente` |
| `casillas`, `casillas_con_dato`, `casillas_anuladas`, `casillas_en_cero_fuente` | Conteo de casillas |
| `lista_nominal_con_dato` | Lista nominal de las casillas con dato |
| `votos_totales`, `votos_nulos`, `votos_no_registrados` | De las casillas con dato |
| `participacion` | `votos_totales / lista_nominal_con_dato` |
| `ganador`, `segundo` | Candidatura (partidos unidos por «-»), agrupando las combinaciones de una coalición. `ganador` vale `empate` si dos candidaturas tienen los mismos votos (entonces `segundo` nombra a una de ellas). `segundo` va vacío si nadie más tuvo votos |
| `margen` | Diferencia entre ganador y segundo, entre los votos a candidaturas |
| `votos_<candidatura>` | Votos de cada candidatura; vacío si no estaba en la boleta de ese municipio |

### `ayuntamientos-2024-municipios.csv`
Una fila por municipio (125). `votos_totales`, `votos_nulos` y los votos por candidatura incluyen casillas especiales y voto anticipado, y excluyen las anuladas y las que no tienen dato en la fuente. `casillas` es el total, con anuladas. `participacion` = `votos_casillas_con_dato / lista_nominal_casillas_con_dato`, solo con casillas ordinarias con dato, igual que por sección.

En el CSV por sección, las filas `sin_dato_fuente` llevan vacías sus cifras: no son cero votos.

## Lo que no se rellena
288 casillas no tienen dato en la fuente: 256 sin votos a candidatura aunque tienen votos en otra elección del mismo día, 2 sin votos en ninguna elección del día y 30 casi vacías (menos del 10% de lo que tuvieron en la elección hermana con menos votos). 14 actas fueron anuladas por un tribunal. Ninguna se estima. Ver `site/metodologia/ayuntamientos-2024.html` y `docs/decisions.md` (D-013, D-036).

`site/data/SHA256SUMS` y `site/tiles/SHA256SUMS` tienen la huella de cada archivo publicado (`sha256sum -c SHA256SUMS`).
