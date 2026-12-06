"""Cifras conocidas de la elección de ayuntamientos de Jalisco 2024.

Cada cifra esperada sale de una fuente externa o de una medición documentada en
site/metodologia/ayuntamientos-2024.html y docs/decisions.md. Si una cambia, primero se
averigua por qué.
"""

import pandas as pd

from pipeline.build import ROOT

OFFICIAL_TOTAL = 3_685_787  # Acuerdo IEPC-ACG-365/2024, Tabla 3
SOURCE_TOTAL = 3_672_683  # suma de TOTAL_VOTOS en el archivo del INE
ANNULLED_TOTAL = 4_969  # votos de las 14 actas anuladas por tribunal


def test_source_total_matches_the_file(results):
    assert results["casillas"]["TOTAL_VOTOS"].sum() == SOURCE_TOTAL


def test_official_total_declared_in_the_sheet(results):
    # El total oficial que muestra el sitio sale de la configuración de la hoja; la
    # fuente publica 13,104 votos menos (-0.36%).
    from pipeline.publish import Sheet

    sheet = Sheet.load(ROOT / "config" / "sheets" / "ayuntamientos-2024.yaml")
    assert sheet.official_total["votes"] == OFFICIAL_TOTAL
    assert OFFICIAL_TOTAL - results["casillas"]["TOTAL_VOTOS"].sum() == 13_104


def test_annulled_actas_are_not_counted(results):
    c = results["casillas"]
    assert c["annulled"].sum() == 14
    assert c.loc[c["annulled"], "TOTAL_VOTOS"].sum() == ANNULLED_TOTAL
    # Tampoco suman las casillas sin dato en la fuente (448 votos en las casi vacías).
    c = results["casillas"]
    gaps = c.loc[c["source_zero"] & ~c["annulled"], "TOTAL_VOTOS"].sum()
    assert gaps == 448
    assert results["contests"]["total_votes"].sum() == SOURCE_TOTAL - ANNULLED_TOTAL - gaps


def test_municipal_total_equals_sections_plus_excluded_casillas(results):
    c = results["casillas"]
    counted = c[~c["annulled"] & ~c["source_zero"]]
    in_sections = counted[counted["in_sections"]]["TOTAL_VOTOS"].sum()
    outside = counted[~counted["in_sections"]]["TOTAL_VOTOS"].sum()
    assert results["sections"]["total_votes"].sum() == in_sections
    # Las casillas sin votos a candidatura pueden traer votos nulos: cuentan en el
    # total municipal, como en la fuente, pero no se pintan en su sección.
    assert in_sections + outside == results["contests"]["total_votes"].sum()


def test_section_counts(results, frame):
    s = results["sections"]
    # 3,783 secciones con actas en la fuente, menos 8 madres absorbidas en bloques.
    assert len(s) == 3_783 - 8
    assert set(s["section"]) <= set(frame.sections["section"])
    painted = set(frame.sections["section"]) - set(s["section"])
    assert painted == {"1665", "1666", "2846"}  # polígonos anómalos, sin actas


def test_sections_without_data(results):
    s = results["sections"]
    no_data = s[s["status"] == "no_data"]
    # 33 secciones con todas sus casillas sin dato en la fuente (29 publicadas en cero,
    # 3 casi vacías y 1 sin votos en ninguna elección del día) + 2 con todas sus casillas
    # anuladas por un tribunal.
    assert len(no_data) == 35
    zero = no_data[no_data["casillas_source_zero"] > 0]
    assert len(zero) == 33
    assert (zero["municipality_name"] == "GUADALAJARA").sum() == 22
    annulled = no_data[no_data["casillas_annulled"] == no_data["casillas"]]
    # Zapotlán el Grande 350 y Yahualica de González Gallo 2871.
    assert sorted(annulled["section"]) == ["0350", "2871"]


def test_casillas_published_as_zero(results):
    c = results["casillas"]
    # 256 sin un solo voto a candidatura (con votos en una elección hermana), 2 sin votos
    # en ninguna elección del día y 30 casi vacías (D-036).
    assert c["source_zero"].sum() == 288
    assert c["near_empty"].sum() == 30
    s = results["sections"]
    assert (s["status"] == "partial").sum() == 206


def test_near_empty_actas_are_not_published_as_data(results):
    # Guadalajara 1443: 1 voto válido frente a 498 en la elección hermana. Antes salía
    # «completa» con un ganador al 100%.
    s = results["sections"].set_index("section")
    for num in ["1443", "1404", "1533", "1907"]:
        assert s.at[num, "status"] == "no_data", num
        assert pd.isna(s.at[num, "winner"]), num


def test_no_runner_up_without_votes(results):
    for table in ("sections", "contests"):
        t = results[table]
        has_runner = t["runner_up"].notna()
        assert (t.loc[has_runner, "runner_up_votes"] > 0).all(), table


def test_contest_casillas_include_annulled(results):
    # Mismo significado que en la sección: total de casillas, con las anuladas.
    g = results["contests"].set_index("municipality_name")
    assert g.at["YAHUALICA DE GONZALEZ GALLO", "casillas"] == 40
    assert g.at["YAHUALICA DE GONZALEZ GALLO", "casillas_annulled"] == 5


def test_turnout_is_never_above_100_percent(results):
    s = results["sections"]
    assert (s["turnout"].dropna() <= 1).all()


def test_winner_is_never_a_raw_coalition_column(results):
    w = results["sections"]["winner"].dropna()
    assert not w.str.contains("_").any()


def test_metro_municipal_winners(results):
    # Ganador por candidatura en los seis municipios metropolitanos según la fuente.
    # TODO(álvaro): cotejar con las constancias de mayoría del IEPC.
    m = results["contests"].set_index("municipality_name")["winner"]
    coalition = "PVEM-PT-MORENA-HAGAMOS-FUTURO"
    assert m["GUADALAJARA"] == "MC"
    assert m["ZAPOPAN"] == "MC"
    assert m["TLAJOMULCO DE ZUÑIGA"] == "MC"
    assert m["SAN PEDRO TLAQUEPAQUE"] == coalition
    assert m["EL SALTO"] == coalition
    assert m["TONALA"] == "MORENA"


def test_section_keys_are_zero_padded_text(results):
    s = results["sections"]
    assert s["section"].str.fullmatch(r"\d{4}").all()
    assert s["municipality_id"].str.fullmatch(r"\d{3}").all()
    assert pd.api.types.is_string_dtype(s["section"])


def test_grouping_changes_765_winners(results):
    # La cifra que cita la metodología: sin agrupar las combinaciones de una coalición,
    # 765 de las 3,722 secciones con ganador cambiarían de ganador.
    from pipeline.build import ELECTION
    from pipeline.results import Election, vote_columns

    election = Election.load(ELECTION)
    c = results["casillas"]
    ok = c[c["in_sections"] & ~c["annulled"] & ~c["source_zero"]]
    raw_top = ok.groupby("section")[vote_columns(c, election)].sum(min_count=1).idxmax(axis=1)
    s = results["sections"].set_index("section")
    s = s[(s["status"] != "no_data") & (s["winner"] != "EMPATE")]
    groups = results["groups"]
    changed = sum(
        groups[s.at[sec, "contest_id"]][raw_top[sec]] != s.at[sec, "winner"] for sec in s.index
    )
    assert (changed, len(s)) == (765, 3722)
