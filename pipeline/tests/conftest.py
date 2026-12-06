"""Fixtures compartidas. Construir el marco y los resultados tarda unos segundos, así
que se hace una sola vez por sesión de pruebas. Requiere haber corrido antes
`uv run python -m pipeline.build` (o al menos la descarga y extracción)."""

from __future__ import annotations

import pytest

from pipeline.build import ELECTION, FRAME, WORK, day_actas
from pipeline.geography import build_frame
from pipeline.results import Election, build


@pytest.fixture(scope="session")
def election() -> Election:
    return Election.load(ELECTION)


@pytest.fixture(scope="session")
def frame(election):
    if not (WORK / "mgs" / "SECCION.shp").exists():
        pytest.skip("Falta la cartografía extraída: correr `uv run python -m pipeline.build`")
    return build_frame(FRAME, day_actas(election))


@pytest.fixture(scope="session")
def results(election, frame):
    return build(election, section_map=frame.section_map)
