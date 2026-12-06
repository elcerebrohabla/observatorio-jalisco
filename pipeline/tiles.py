"""Teselas vectoriales PMTiles escritas con GDAL (viene con pyogrio).

Las teselas llevan solo geometría y claves. Los valores viajan aparte, en JSON, y el
navegador los une por número de sección: así una sola generación sirve para cualquier
elección que use el mismo marco.
"""

from __future__ import annotations

from pathlib import Path

import geopandas as gpd
import pyogrio


def write_pmtiles(
    gdf: gpd.GeoDataFrame,
    path: Path,
    layer: str,
    minzoom: int,
    maxzoom: int,
    simplification: float = 1.0,
) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        path.unlink()
    pyogrio.write_dataframe(
        gdf.to_crs(4326),
        path,
        driver="PMTiles",
        layer=layer,
        dataset_options={
            "MINZOOM": str(minzoom),
            "MAXZOOM": str(maxzoom),
            # Tolerancia en unidades de tesela; 1.0 es casi imperceptible y reduce peso.
            "SIMPLIFICATION": str(simplification),
            "SIMPLIFICATION_MAX_ZOOM": str(simplification / 2),
            "NAME": layer,
        },
    )
