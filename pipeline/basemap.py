"""Mapa base de calles: recorte de OpenStreetMap (compilación de Protomaps) hasta zoom 12.

El archivo de origen no se descarga en este pipeline: pesa 70 MB y se obtiene con

    pmtiles extract https://build.protomaps.com/20260813.pmtiles osm-14.pmtiles \
        --bbox=-105.6971,18.92,-101.5129,22.7505 --minzoom=5 --maxzoom=14

(ver data/sources.yaml, id osm-jalisco-protomaps). Este script lo recorta a zoom 12
para que el sitio pese poco; MapLibre amplía las teselas más allá de ese zoom.

Datos © colaboradores de OpenStreetMap, licencia ODbL. La atribución es obligatoria y
la muestra el mapa.

    uv run python -m pipeline.basemap <ruta/a/osm-14.pmtiles>
"""

from __future__ import annotations

import sys
from pathlib import Path

from pmtiles.reader import MmapSource, Reader, all_tiles
from pmtiles.tile import zxy_to_tileid
from pmtiles.writer import Writer

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site" / "tiles" / "osm-jalisco.pmtiles"
MAX_ZOOM = 12


def clip(src: Path, dest: Path = OUT, max_zoom: int = MAX_ZOOM) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    with src.open("rb") as f:
        reader = Reader(MmapSource(f))
        header = reader.header()
        metadata = reader.metadata()
        tiles = sorted(
            (
                (zxy_to_tileid(z, x, y), data)
                for (z, x, y), data in all_tiles(reader.get_bytes)
                if z <= max_zoom
            ),
            key=lambda t: t[0],
        )
    with dest.open("wb") as out:
        writer = Writer(out)
        for tile_id, data in tiles:
            writer.write_tile(tile_id, data)
        header = dict(header)
        header["max_zoom"] = max_zoom
        metadata = dict(metadata)
        metadata["description"] = (
            f"Recorte a zoom {max_zoom} de una compilación de Protomaps (OpenStreetMap)."
        )
        writer.finalize(header, metadata)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    clip(Path(sys.argv[1]))
    print(f"{OUT}  {OUT.stat().st_size / 1e6:.1f} MB")
