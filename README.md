# Observatorio electoral 2027

Educación cívica rumbo a la elección del 6 de junio de 2027: qué se elige, qué hace cada cargo, cómo cuenta tu voto y qué dice la ley, con fuentes oficiales a la vista. Por Álvaro López Sánchez ([@elcerebrohabla](https://x.com/elcerebrohabla)).

## Ver el sitio en local

```
npm ci --ignore-scripts
npm run build:figures   # regenera las páginas de figuras desde config/
npm test
npm run serve           # http://localhost:8080
```

Las reglas legales están en `config/rules/` (con artículo y fecha de consulta) y las cifras oficiales de elecciones pasadas en `config/history/` (con su acuerdo). Decisiones en `docs/decisions.md`.

## Licencias
Datos y textos: CC BY 4.0. Código: MIT. Ver `LICENSE`.
