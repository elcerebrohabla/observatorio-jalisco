"""Cartografía de secciones de la jornada y de municipios, en WGS 84.

Reconstruye el territorio del 2 de junio de 2024 a partir del marco seccional del INE
de junio de 2024 (ver config/frames/jalisco-2024-jornada.yaml). El emparejamiento se
deduce de los datos y se compara con lo declarado: si no coincide, se detiene.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import geopandas as gpd
import pandas as pd
import pyogrio
import yaml

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "data" / "work"


class FrameError(RuntimeError):
    pass


@dataclass
class Frame:
    sections: gpd.GeoDataFrame  # una fila por sección pintable (section, municipality_id, kind)
    municipalities: gpd.GeoDataFrame
    section_map: dict[str, str]  # sección de la fuente -> sección del mapa
    blocks: dict[str, list[str]]  # sección del mapa -> madres que reúne (si son varias)


def read_layer(name: str, entity: int, mgs_dir: Path) -> gpd.GeoDataFrame:
    gdf = pyogrio.read_dataframe(mgs_dir / f"{name}.shp", where=f"ENTIDAD={entity}")
    if gdf.crs is None:
        raise FrameError(f"{name}.shp no declara proyección")
    return gdf


def build_frame(
    config_path: Path,
    casillas: pd.DataFrame,
    mgs_dir: Path = WORK / "mgs",
) -> Frame:
    """`casillas` son todas las actas del día (las tres elecciones), con columnas
    section, municipality_id, local_district, nominal_list."""
    cfg = yaml.safe_load(config_path.read_text(encoding="utf-8"))
    entity = cfg["entity"]

    sec = read_layer("SECCION", entity, mgs_dir)
    sec["section"] = sec["SECCION"].astype(int).astype(str).str.zfill(4)
    sec["municipality_id"] = sec["MUNICIPIO"].astype(int).astype(str).str.zfill(3)
    sec["local_district"] = sec["DISTRITO_L"].astype(int).astype(str).str.zfill(2)
    if sec["section"].duplicated().any():
        raise FrameError("Secciones duplicadas en el marco del INE")

    voted = casillas[casillas["section"] != "0000"]
    # Lista nominal de cada sección: la de una sola elección, sin casillas especiales.
    ln = (
        voted.drop_duplicates(["section", "acta"])
        .groupby("section")
        .agg(
            nominal_list=("nominal_list", "sum"),
            municipality_id=("municipality_id", "first"),
            local_district=("local_district", "first"),
        )
    )

    anomalous = {str(s).zfill(4) for s in cfg["anomalous"]}
    polys = set(sec["section"])
    children = sorted(polys - set(ln.index) - anomalous)
    mothers = sorted(set(ln.index) - polys)

    # --- Hijas que se unen a una sección que sobrevivió.
    survivor = {str(m["child"]).zfill(4): str(m["into"]).zfill(4) for m in cfg["survivor_merges"]}
    for child, into in survivor.items():
        if child not in children or into not in polys:
            raise FrameError(f"Unión declarada {child}->{into} no se sostiene en los datos")
    children = [c for c in children if c not in survivor]

    # --- Racimos: (municipio, distrito local).
    sec_idx = sec.set_index("section")
    racimos: dict[tuple[str, str], dict[str, list[str]]] = {}
    for ch in children:
        key = (sec_idx.at[ch, "municipality_id"], sec_idx.at[ch, "local_district"])
        racimos.setdefault(key, {"children": [], "mothers": []})["children"].append(ch)
    for m in mothers:
        key = (ln.at[m, "municipality_id"], ln.at[m, "local_district"])
        if key not in racimos:
            raise FrameError(f"Madre {m} sin hijas en su racimo {key}")
        racimos[key]["mothers"].append(m)

    section_map: dict[str, str] = {}
    blocks: dict[str, list[str]] = {}
    absorptions_found: dict[str, str] = {}
    child_target: dict[str, str] = dict(survivor)
    lo, hi = cfg["electors_per_child_min"], cfg["electors_per_child_max"]
    for key, r in racimos.items():
        if not r["mothers"]:
            raise FrameError(f"Racimo {key} con hijas y sin madre: {r['children']}")
        ms = sorted(r["mothers"], key=int)
        per_child = ln.loc[ms, "nominal_list"].sum() / len(r["children"])
        if not lo <= per_child <= hi:
            raise FrameError(
                f"Racimo {key}: {per_child:.0f} electores por hija, fuera de [{lo}, {hi}]"
            )
        dest = ms[0]
        for m in ms[1:]:
            absorptions_found[m] = dest
            section_map[m] = dest
        if len(ms) > 1:
            blocks[dest] = ms
        for ch in r["children"]:
            child_target[ch] = dest

    declared = {str(a["mother"]).zfill(4): str(a["into"]).zfill(4) for a in cfg["absorptions"]}
    if absorptions_found != declared:
        raise FrameError(f"Absorciones deducidas {absorptions_found} != declaradas {declared}")

    # --- Geometría: se unen las hijas en su destino.
    sec["target"] = sec["section"].map(child_target).fillna(sec["section"])
    sec = sec.to_crs(4326)
    merged = sec.dissolve(by="target", aggfunc={"municipality_id": "first"}).reset_index()
    merged = merged.rename(columns={"target": "section"})
    # El municipio de un destino es el de la madre, no el de sus hijas.
    merged["municipality_id"] = (
        merged["section"]
        .map(lambda s: ln.at[s, "municipality_id"] if s in ln.index else None)
        .fillna(merged["municipality_id"])
    )
    merged["kind"] = "section"
    merged.loc[merged["section"].isin(blocks), "kind"] = "block"
    merged.loc[merged["section"].isin(set(child_target.values()) - set(blocks)), "kind"] = "rebuilt"
    merged.loc[merged["section"].isin(anomalous), "kind"] = "anomalous"
    merged["geometry"] = merged.geometry.make_valid()

    if len(merged) != cfg["expected_sections"]:
        raise FrameError(f"{len(merged)} secciones, se esperaban {cfg['expected_sections']}")
    missing = set(ln.index) - set(merged["section"]) - set(section_map)
    if missing:
        raise FrameError(f"Secciones con votos sin polígono: {sorted(missing)[:10]}")

    mun = read_layer("MUNICIPIO", entity, mgs_dir).to_crs(4326)
    mun["municipality_id"] = mun["MUNICIPIO"].astype(int).astype(str).str.zfill(3)
    mun = mun.rename(columns={"NOMBRE": "municipality_name"})[
        ["municipality_id", "municipality_name", "geometry"]
    ]

    return Frame(
        sections=merged[["section", "municipality_id", "kind", "geometry"]],
        municipalities=mun,
        section_map=section_map,
        blocks=blocks,
    )
