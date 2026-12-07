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
