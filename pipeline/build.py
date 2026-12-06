"""Corre el pipeline completo: todas las hojas declaradas en config/sheets/.

    uv run python -m pipeline.build [carpeta-con-copias-locales ...]

1. Descarga (o reutiliza, si su SHA-256 coincide) las fuentes de data/sources.yaml.
2. Las extrae a data/work/.
3. Reconstruye cada marco geográfico una sola vez.
4. Por cada hoja: calcula resultados y escribe site/data/<hoja>.json y sus CSV en
   data/clean/ (con copia en site/data/).
5. Escribe las teselas de cada marco y las huellas SHA-256 de lo publicado.
"""

from __future__ import annotations

import shutil
import sys
import zipfile
from pathlib import Path

import pandas as pd
import py7zr
import shapely

from pipeline import download
from pipeline.geography import Frame, build_frame
from pipeline.publish import (
    Sheet,
    all_sheets,
    payload,
    title_name,
    write_checksums,
    write_csvs,
    write_json,
)
from pipeline.results import Election, build
from pipeline.tiles import write_pmtiles

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "data" / "work"
CLEAN = ROOT / "data" / "clean"
SITE = ROOT / "site"

# Atajos usados por las pruebas (la hoja de referencia del proyecto).
ELECTION = ROOT / "config" / "elections" / "jalisco-2024-ayuntamientos.yaml"
FRAME = ROOT / "config" / "frames" / "jalisco-2024-jornada.yaml"


def extract(paths: dict[str, Path]) -> None:
    sicee = WORK / "sicee"
    if not (sicee / "JAL_PEL_2024").exists():
        with zipfile.ZipFile(paths["sicee-jalisco-2024-pel"]) as z:
            z.extractall(sicee, members=[n for n in z.namelist() if n.endswith("_CAS.csv")])
    mgs = WORK / "mgs"
    if not (mgs / "SECCION.shp").exists():
        with py7zr.SevenZipFile(paths["ine-mgs-nacional-jun2024"]) as a:
            a.extractall(mgs)


def day_actas(election: Election) -> pd.DataFrame:
    """Actas de todas las elecciones del día, para reconstruir el marco."""
    c = election.columns
    frames = []
    for f in [election.file, *election.siblings]:
        x = pd.read_csv(WORK / "sicee" / f, encoding=election.encoding, dtype=str)
        x = x[x[c["casilla_type"]] != "S"]  # especiales: sin lista nominal propia
        frames.append(
            pd.DataFrame(
                {
                    "section": x[c["section"]].str.zfill(4),
                    "acta": x[c["acta"]],
                    "municipality_id": x[c["municipality_id"]].str.zfill(3),
                    "local_district": x[c["local_district"]].str.zfill(2),
                    "nominal_list": pd.to_numeric(x[c["nominal_list"]]),
                }
            )
        )
    return pd.concat(frames).drop_duplicates(["section", "acta"])


def frame_tiles(frame_id: str, frame: Frame) -> None:
    write_pmtiles(
        frame.sections, SITE / "tiles" / f"secciones-{frame_id}.pmtiles", "sections", 5, 13
    )
    write_pmtiles(
        frame.municipalities[["municipality_id", "geometry"]],
        SITE / "tiles" / "municipios.pmtiles",
        "municipalities",
        5,
        12,
    )
    labels = frame.municipalities.copy()
    # Redondeo a 5 decimales (~1 m): el archivo debe salir idéntico en cualquier sistema,
    # porque la CI lo compara byte a byte con lo publicado.
    points = labels.to_crs(6372).representative_point().to_crs(4326)
    labels["geometry"] = shapely.set_precision(points.values, 1e-5)
    labels["name"] = labels["municipality_name"].map(title_name)
    (SITE / "data" / "municipios-etiquetas.geojson").write_text(
        labels[["municipality_id", "name", "geometry"]].to_json(drop_id=True),
        encoding="utf-8",
        newline="\n",
    )


def frame_id(sheet: Sheet) -> str:
    return sheet.frame.stem.replace("jalisco-", "")


def build_sheet(sheet: Sheet, frame: Frame, sources: list[dict]) -> None:
    election = Election.load(sheet.election)
    res = build(election, section_map=frame.section_map)
    data = payload(res, frame, election, sheet, sources)
    data["meta"]["sections_tiles"] = f"tiles/secciones-{frame_id(sheet)}.pmtiles"
    write_json(data, SITE / "data" / f"{sheet.id}.json")
    for path in write_csvs(res, frame, sheet, data["candidacies"], CLEAN):
        shutil.copyfile(path, SITE / "data" / path.name)


def main(argv: list[str] | None = None) -> int:
    reuse = [Path(a) for a in (argv if argv is not None else sys.argv[1:])]
    sources = download.load_sources()
    paths = {s["id"]: download.ensure(s, reuse) for s in sources if not s.get("manual")}
    extract(paths)

    frames: dict[Path, Frame] = {}
    for sheet in all_sheets():
        print(f"Hoja {sheet.number} · {sheet.short_title}")
        if sheet.frame not in frames:
            print("  marco de la jornada...")
            frames[sheet.frame] = build_frame(sheet.frame, day_actas(Election.load(sheet.election)))
            frame_tiles(frame_id(sheet), frames[sheet.frame])
        print("  resultados y archivos públicos...")
        build_sheet(sheet, frames[sheet.frame], sources)

    write_checksums(SITE / "data")
    write_checksums(SITE / "tiles")
    print("Listo.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
