"""La agrupación por candidatura, sin datos reales."""

from pipeline.results import Election, group_candidacies

E = Election(
    id="t",
    title="t",
    file="",
    encoding="utf-8",
    siblings=[],
    columns={},
    excluded_from_sections=[],
    parties=["PAN", "PRI", "PRD", "PVEM", "PT", "MC", "MORENA"],
    independents=["CAND_IND1"],
    contest="municipality_id",
    contest_width=3,
    election_day="2024-06-02",
    source_id="t",
)


def test_coalition_columns_join_their_parties():
    cols = ["PAN", "PRI", "MC", "PT", "MORENA", "PAN_PRI", "PT_MORENA"]
    g = group_candidacies(cols, E)
    assert g["PAN"] == g["PRI"] == g["PAN_PRI"] == "PAN-PRI"
    assert g["PT"] == g["MORENA"] == g["PT_MORENA"] == "PT-MORENA"
    assert g["MC"] == "MC"


def test_partial_combinations_chain_into_one_candidacy():
    # Ninguna columna nombra a los tres, pero PVEM_PT y PT_MORENA los encadenan.
    g = group_candidacies(["PVEM", "PT", "MORENA", "PVEM_PT", "PT_MORENA"], E)
    assert len({g[c] for c in g}) == 1
    assert g["MORENA"] == "PVEM-PT-MORENA"


def test_party_running_alone_where_no_coalition_column_exists():
    # En un municipio sin columnas de coalición, cada partido es su propia candidatura.
    g = group_candidacies(["PVEM", "PT", "MORENA"], E)
    assert g == {"PVEM": "PVEM", "PT": "PT", "MORENA": "MORENA"}


def test_independent_is_its_own_candidacy():
    g = group_candidacies(["MC", "CAND_IND1"], E)
    assert g["CAND_IND1"] == "CAND_IND1"
