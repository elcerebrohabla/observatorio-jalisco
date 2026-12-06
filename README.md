# Observatorio electoral de Jalisco 2027

Datos electorales de Jalisco por sección, con fuentes y metodología públicas, rumbo a la elección del 6 de junio de 2027. Por Álvaro López Sánchez ([@elcerebrohabla](https://x.com/elcerebrohabla)).

## Reproducir los datos

```
uv sync
uv run python -m pipeline.build     # descarga, verifica, reconstruye y escribe site/ y data/clean/
uv run pytest                        # pruebas contra cifras conocidas
```

El mapa base (`site/tiles/osm-jalisco.pmtiles`) se genera aparte; ver `pipeline/basemap.py`.

## Ver el sitio en local

```
npm install
npx http-server site -p 8080
```

## Licencias
Datos y textos: CC BY 4.0. Código: MIT. Ver `LICENSE`.
