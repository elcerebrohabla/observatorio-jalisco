"""Comprobación contra una reconstrucción previa del autor, hecha por otro camino.

Ese proyecto llegó a los mismos datos por otro camino y los contrastó contra el
cómputo oficial. Si esta carpeta no existe (por ejemplo, en un clon público del
repositorio), las pruebas se omiten.
"""

import os
from pathlib import Path

import geopandas as gpd
import pandas as pd
import pytest

# Ubicación local de la reconstrucción de referencia (no está en el repositorio): variable
# OBSERVATORIO_REFERENCE_DIR o archivo .reference-dir en la raíz (ignorado por Git).
_local = Path(__file__).resolve().parents[2] / ".reference-dir"
DASH = Path(
    os.environ.get("OBSERVATORIO_REFERENCE_DIR")
    or (_local.read_text(encoding="utf-8").strip() if _local.exists() else "/nonexistent")
)
PARQUET = DASH / "staging/jalisco-2024-ayuntamientos/jalisco-2024-ayuntamientos.parquet"
FRAME_SHP = DASH / "staging/cartografia-derivada/mgs-jalisco-2024-jornada.shp"

pytestmark = pytest.mark.skipif(not PARQUET.exists(), reason="Sin el proyecto de referencia")


def test_same_votes_per_section(results):
    ref = pd.read_parquet(PARQUET)
    ref = ref[ref["tipo_casilla"] != "S"]
    ref = ref.groupby("seccion")["votos"].sum()
    ref.index = ref.index.astype(str).str.zfill(4)

    c = results["casillas"]
    c = c[c["in_sections"]]
    votes = [
        col
        for col in c.columns
        if col.isupper()
        and (
            col.startswith(
                ("PAN", "PRI", "PRD", "PVEM", "PT", "MC", "MORENA", "HAGAMOS", "FUTURO", "CAND_IND")
            )
            or col in ("NUM_VOTOS_CAN_NREG", "NUM_VOTOS_NULOS")
        )
    ]
    ours = c.groupby("source_section")[votes].sum().sum(axis=1)

    ref = ref.drop(index="0000", errors="ignore")
    diff = (ours - ref).dropna()
    assert len(ours) == len(ref)
    assert (diff == 0).all(), diff[diff != 0].head()


def test_same_reconstructed_geometry(frame):
    ref = gpd.read_file(FRAME_SHP).to_crs(6372)
    ref["section"] = ref["SECCION"].astype(int).astype(str).str.zfill(4)
    ours = frame.sections.to_crs(6372).set_index("section")
    ref = ref.set_index("section")
    assert set(ours.index) == set(ref.index)
    # Áreas iguales con tolerancia de 0.1% (redondeos de reproyección).
    a, b = ours.geometry.area, ref.geometry.area.reindex(ours.index)
    rel = (a - b).abs() / b
    assert (rel < 0.001).all(), rel.sort_values().tail()
