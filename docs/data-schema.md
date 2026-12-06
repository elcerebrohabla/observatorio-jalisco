# Formato de datos de una hoja (schema 2)

`site/data/<hoja>.json` es lo único que lee el mapa. Lo escribe `pipeline/publish.py` y lo
valida `sanitize()` en `site/assets/js/core.mjs`, que rechaza el archivo entero si algo no
cumple este formato. Si cambias el formato, sube `SCHEMA` en los dos lados.

## `meta`
| Campo | Tipo | Qué es |
|---|---|---|
| `schema` | entero | Versión del formato (2) |
| `sheet`, `number` | texto | Id y número de la hoja |
| `title`, `election_day` | texto | Elección y fecha de la jornada (AAAA-MM-DD) |
| `contest_kind` | texto | `municipality`, `local_district` o `federal_district`: la lógica del mapa compara contra este campo, nunca contra la etiqueta |
| `contest_label`, `contest_label_plural` | texto | Cómo se llama la contienda en pantalla: «Municipio» / «municipios», «Distrito local» / … |
| `source`, `source_url`, `source_retrieved` | texto | Fuente de resultados y fecha de consulta |
| `official_total_votes`, `official_total_source` | entero, texto | Total oficial de contraste |
| `source_total_votes` | entero | Suma de votos en el archivo de la fuente |
| `sections_tiles` | texto | Ruta relativa de las teselas de secciones (`tiles/….pmtiles`) |

## Listas paralelas
`candidacies[i]` (partidos unidos por «-», o `CAND_IND1`…), `colors[i]` (#rrggbb) y
`leads[i]` (partido que da el color, `IND` para independientes) describen la candidatura
`i`. `raw_columns[j]` son las columnas de voto de la fuente. `party_names` da el nombre
de cada partido (clave del INE → nombre), en el orden oficial de registro; `IND` es el de
las candidaturas independientes.

`sanitize()` rechaza cualquier campo de `meta` que no esté en esta tabla.

## `municipalities` · clave: municipio INE, 3 dígitos
`{ name, b }` — nombre legible y encuadre `[oeste, sur, este, norte]`.

## `contests` · clave: contienda (municipio o distrito)
| Campo | Qué es |
|---|---|
| `name` | Nombre legible |
| `candidacies`, `votes` | Índices de candidatura en la boleta de esa contienda y sus votos (mismo orden) |
| `winner` | Índice de la candidatura ganadora, `"TIE"` o `null` |
| `nominal_list`, `total_votes`, `null_votes` | Todas las casillas, sin anuladas |
| `casillas`, `casillas_annulled`, `casillas_source_zero` | Conteos; `casillas` es el total, con anuladas (igual que `c` en la sección) |
| `turnout_votes`, `turnout_nominal` | Votos y lista nominal de las casillas ordinarias con dato: la participación de la contienda, con la misma definición que la de la sección |
| `b` | Encuadre |

## `sections` · clave: sección, 4 dígitos
| Campo | Qué es |
|---|---|
| `m`, `g` | Municipio y contienda |
| `st` | `complete`, `partial` o `no_data` |
| `k` | `section`, `rebuilt`, `block` o `anomalous` |
| `ln`, `t`, `n` | Lista nominal, votos totales y nulos de las casillas con dato |
| `c`, `cd`, `ca`, `cz` | Casillas: total, con dato, anuladas, sin dato en la fuente (sin votos o casi vacías) |
| `v` | Votos por candidatura, alineados con `contests[g].candidacies` |
| `w` | Ganador: índice, `"TIE"` o `null` |
| `raw` | `[[índice de raw_columns, votos], …]`, solo las columnas con votos |
| `b` | Encuadre |

## `blocks`
`{ "<sección del mapa>": ["<sección de la jornada>", …] }` para los polígonos que reúnen
varias secciones.

El contrato con los CSV (`<hoja>-secciones.csv`) se prueba en `test/core.test.mjs`: cada
sección del JSON debe decir lo mismo que su fila del CSV.
