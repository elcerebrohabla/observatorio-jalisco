"""Resultados de una elección por sección y por contienda.

Una contienda es la unidad donde compiten las candidaturas: el municipio en
ayuntamientos, el distrito en diputaciones. La declara `contest` en la configuración de
la elección (config/elections/*.yaml).

Lee el archivo por casilla del INE y produce dos tablas:

- `sections`: una fila por sección, con votos por candidatura, ganador, participación
  y las marcas de calidad del dato.
- `contests`: una fila por contienda, con todas sus casillas.

Reglas que este módulo aplica (ver CLAUDE.md, «Reglas de datos»):

1. Las candidaturas se agrupan por contienda. Una columna de coalición presente en una
   contienda une a los partidos que nombra; todas las columnas de ese grupo respaldan a
   la misma candidatura.
2. Los votos de coalición no se reparten entre partidos.
3. Un acta se identifica por (sección, etiqueta del acta).
4. Las casillas anuladas por un tribunal no cuentan.
5. Una casilla se marca «sin dato en la fuente» (no se rellena ni se estima) cuando:
   a) la fuente la publica sin un solo voto a candidatura y tiene lista nominal, o
   b) está casi vacía: sus votos a candidatura son menos de `near_empty_ratio` (10%) de
      los votos que la misma casilla tuvo en la elección hermana con menos votos
      plausibles (mayores que cero y no mayores que su lista nominal). Ver D-013 y D-036.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import pandas as pd
import yaml

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "data" / "work"


@dataclass(frozen=True)
class Election:
    id: str
    title: str
    file: str
    encoding: str
    siblings: list[str]
    columns: dict[str, str]
    excluded_from_sections: list[str]
    parties: list[str]
    independents: list[str]
    # Columna (clave de `columns`) que define la contienda y ancho de su clave.
    contest: str
    contest_width: int
    election_day: str
    source_id: str
    near_empty_ratio: float = 0.10

    @classmethod
    def load(cls, path: Path) -> Election:
        cfg = yaml.safe_load(path.read_text(encoding="utf-8"))
        fields = set(cls.__dataclass_fields__)
        unknown = set(cfg) - fields
        if unknown:
            raise ValueError(f"{path.name}: claves desconocidas {sorted(unknown)}")
        cfg["election_day"] = str(cfg["election_day"])
        if cfg["contest"] not in cfg["columns"]:
            raise ValueError(f"{path.name}: contest={cfg['contest']!r} no está en columns")
        return cls(**cfg)


# --- Candidaturas ---------------------------------------------------------------------


def option_parties(column: str, election: Election) -> list[str] | None:
    """Partidos que respalda una columna de votos, o None si no es de partido."""
    if column in election.independents:
        return None
    parts = column.split("_")
    if all(p in election.parties for p in parts):
        return parts
    return None


def group_candidacies(columns: list[str], election: Election) -> dict[str, str]:
    """Columna -> nombre de la candidatura que respalda, dentro de una contienda.

    `columns` son las columnas de voto que existen en esa contienda, en el orden de la
    fuente. El nombre de cada candidatura son sus partidos unidos por «-», en el orden
    en que aparecen en la fuente.
    """
    parent: dict[str, str] = {}

    def find(x: str) -> str:
        while parent.setdefault(x, x) != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    order: list[str] = []
    for col in columns:
        parties = option_parties(col, election)
        if parties is None:
            continue
        for p in parties:
            if p not in order:
                order.append(p)
            parent.setdefault(p, p)
        for p in parties[1:]:
            ra, rb = find(parties[0]), find(p)
            if ra != rb:
                parent[rb] = ra

    members: dict[str, list[str]] = {}
    for p in order:
        members.setdefault(find(p), []).append(p)
    names = {root: "-".join(ps) for root, ps in members.items()}

    mapping: dict[str, str] = {}
    for col in columns:
        parties = option_parties(col, election)
        mapping[col] = col if parties is None else names[find(parties[0])]
    return mapping


# --- Lectura --------------------------------------------------------------------------


def vote_columns(df: pd.DataFrame, election: Election) -> list[str]:
    return [
        c
        for c in df.columns
        if c in election.independents or option_parties(c, election) is not None
    ]


def read_casillas(election: Election, work: Path = WORK / "sicee") -> pd.DataFrame:
    c = election.columns
    df = pd.read_csv(work / election.file, encoding=election.encoding, dtype=str)
    votes = vote_columns(df, election)
    numeric = votes + [
        c["nominal_list"],
        c["total_votes"],
        c["valid_votes"],
        c["null_votes"],
        c["unregistered"],
    ]
    for col in numeric:
        # Celda vacía = la opción no estaba en la boleta de esa contienda.
        df[col] = pd.to_numeric(df[col], errors="raise")

    df["municipality_id"] = df[c["municipality_id"]].str.zfill(3)
    df["contest_id"] = df[c[election.contest]].str.zfill(election.contest_width)
    df["section"] = df[c["section"]].str.zfill(4)
    df["acta"] = df[c["acta"]]
    df["annulled"] = df[c["tribunal"]].fillna("").str.strip().eq("Anulada")
    df["in_sections"] = ~df[c["casilla_type"]].isin(election.excluded_from_sections)

    sibling = read_sibling_totals(election, work)
    df = df.merge(sibling, on=["section", "acta"], how="left")

    # Si las actas de las elecciones hermanas no casan con estas, la detección de huecos
    # no serviría y los huecos pasarían por ceros reales: mejor detenerse.
    matched = df.loc[df["in_sections"], "sibling_total"].notna().mean()
    if matched < 0.95:
        raise ValueError(f"Solo {matched:.0%} de las casillas tiene pareja en las hermanas")

    valid = df[c["valid_votes"]]
    empty = valid.eq(0) & (df["sibling_total"].fillna(0).gt(0) | df[c["nominal_list"]].gt(0))
    near_empty = (
        valid.gt(0)
        & df["sibling_min"].gt(0)
        & (valid < election.near_empty_ratio * df["sibling_min"])
    )
    df["near_empty"] = df["in_sections"] & near_empty
    df["source_zero"] = df["in_sections"] & (empty | near_empty)
    return df


def read_sibling_totals(election: Election, work: Path) -> pd.DataFrame:
    """Votos de la misma casilla en las elecciones hermanas.

    `sibling_total` es el máximo (¿hubo votos ese día en esa casilla?). `sibling_min` es
    el menor de los totales plausibles, mayores que cero y no mayores que la lista nominal:
    algunas actas de recuento agrupan varias casillas en una y quedarían infladas.
    """
    c = election.columns
    frames = []
    for f in election.siblings:
        s = pd.read_csv(
            work / f,
            encoding=election.encoding,
            dtype=str,
            usecols=[c["section"], c["acta"], c["total_votes"], c["nominal_list"]],
        )
        s["section"] = s[c["section"]].str.zfill(4)
        s["acta"] = s[c["acta"]]
        s["t"] = pd.to_numeric(s[c["total_votes"]])
        s["ln"] = pd.to_numeric(s[c["nominal_list"]])
        frames.append(s[["section", "acta", "t", "ln"]])
    both = pd.concat(frames)
    out = both.groupby(["section", "acta"], as_index=False)["t"].max()
    plausible = both[both["t"].gt(0) & both["t"].le(both["ln"])]
    low = plausible.groupby(["section", "acta"], as_index=False)["t"].min()
    out = out.merge(low.rename(columns={"t": "sibling_min"}), on=["section", "acta"], how="left")
    return out.rename(columns={"t": "sibling_total"})


# --- Agregación -----------------------------------------------------------------------


def candidacy_votes(df: pd.DataFrame, election: Election) -> tuple[pd.DataFrame, dict]:
    """Suma, casilla por casilla, los votos de cada candidatura de su contienda.

    Devuelve un DataFrame largo (índice de casilla, candidatura, votos) y el mapa de
    candidaturas por contienda.
    """
    votes = vote_columns(df, election)
    long_parts = []
    groups: dict[str, dict[str, str]] = {}
    for contest, rows in df.groupby("contest_id", sort=True):
        present = [v for v in votes if rows[v].notna().any()]
        mapping = group_candidacies(present, election)
        groups[contest] = mapping
        m = rows[present].rename(columns=mapping)
        m = m.T.groupby(level=0).sum(min_count=1).T
        m = m.stack().rename("votes").reset_index()
        m.columns = ["row", "candidacy", "votes"]
        long_parts.append(m)
    return pd.concat(long_parts, ignore_index=True), groups


def winner_table(long: pd.DataFrame, key: list[str]) -> pd.DataFrame:
    """Ganador, segundo lugar y margen por la clave dada."""
    agg = long.groupby(key + ["candidacy"], as_index=False)["votes"].sum()
    agg = agg.sort_values(key + ["votes", "candidacy"], ascending=[True] * len(key) + [False, True])
    first = agg.groupby(key).nth(0).set_index(key)
    second = agg.groupby(key).nth(1).set_index(key)
    out = pd.DataFrame(
        {
            "winner": first["candidacy"],
            "winner_votes": first["votes"],
            "runner_up": second["candidacy"],
            "runner_up_votes": second["votes"],
        }
    )
    out["runner_up_votes"] = out["runner_up_votes"].fillna(0)
    # Sin votos no hay segundo lugar (evita nombrar uno por orden alfabético entre ceros).
    out.loc[out["runner_up_votes"].eq(0), "runner_up"] = pd.NA
    # Empate: no hay ganador.
    tie = out["winner_votes"].eq(out["runner_up_votes"]) & out["winner_votes"].gt(0)
    out.loc[tie, "winner"] = "EMPATE"
    out.loc[out["winner_votes"].eq(0), "winner"] = pd.NA
    return out


def build(
    election: Election,
    work: Path = WORK / "sicee",
    section_map: dict[str, str] | None = None,
) -> dict[str, pd.DataFrame]:
    """`section_map` lleva cada sección de la fuente a la sección del mapa (las madres
    absorbidas en un bloque, ver pipeline/geography.py). La sección original se
    conserva en `source_section`."""
    c = election.columns
    df = read_casillas(election, work)
    df["source_section"] = df["section"]
    if section_map:
        df["section"] = df["section"].replace(section_map)
    df["row"] = df.index
    long, groups = candidacy_votes(df, election)
    long = long.merge(
        df[["row", "contest_id", "section", "annulled", "source_zero", "in_sections"]],
        on="row",
    )
    # Cuentan las casillas no anuladas y con dato: un hueco de la fuente no suma votos en
    # ningún nivel, ni en la sección ni en la contienda.
    counted = long[~long["annulled"] & ~long["source_zero"]]

    # --- Secciones: casillas ordinarias, sin anuladas.
    cas = df[df["in_sections"]].copy()
    cas["has_data"] = ~cas["annulled"] & ~cas["source_zero"]
    # En el marco de la jornada cada sección pertenece a un solo municipio y a una sola
    # contienda: la sección sola es la clave.
    sec_key = ["section"]
    unique = cas.groupby("section")[["municipality_id", "contest_id"]].nunique()
    if unique.max().max() != 1:
        raise ValueError("Hay secciones con más de un municipio o contienda")

    def sum_where(col: str, mask: pd.Series) -> pd.Series:
        return cas[col].where(mask, 0).groupby([cas[k] for k in sec_key]).sum()

    sec = pd.DataFrame(
        {
            "municipality_id": cas.groupby(sec_key)["municipality_id"].first(),
            "municipality_name": cas.groupby(sec_key)[c["municipality_name"]].first(),
            "contest_id": cas.groupby(sec_key)["contest_id"].first(),
            "local_district": cas.groupby(sec_key)[c["local_district"]].first().str.zfill(2),
            "casillas": cas.groupby(sec_key).size(),
            "casillas_with_data": cas.groupby(sec_key)["has_data"].sum(),
            "casillas_annulled": cas.groupby(sec_key)["annulled"].sum(),
            "casillas_source_zero": cas.groupby(sec_key)["source_zero"].sum(),
            "nominal_list": sum_where(c["nominal_list"], cas["has_data"]),
            "total_votes": sum_where(c["total_votes"], cas["has_data"]),
            "valid_votes": sum_where(c["valid_votes"], cas["has_data"]),
            "null_votes": sum_where(c["null_votes"], cas["has_data"]),
            "unregistered": sum_where(c["unregistered"], cas["has_data"]),
        }
    )
    sec["status"] = "complete"
    sec.loc[sec["casillas_with_data"] < sec["casillas"], "status"] = "partial"
    sec.loc[sec["casillas_with_data"] == 0, "status"] = "no_data"
    sec["turnout"] = (sec["total_votes"] / sec["nominal_list"]).where(sec["nominal_list"] > 0)

    sec_long = counted[counted["in_sections"] & ~counted["source_zero"]]
    sec_votes = sec_long.pivot_table(
        index=sec_key, columns="candidacy", values="votes", aggfunc="sum"
    )
    sec = sec.join(winner_table(sec_long, sec_key))
    sec.loc[sec["status"] == "no_data", ["winner", "runner_up"]] = pd.NA
    sec["margin"] = ((sec["winner_votes"] - sec["runner_up_votes"]) / sec["valid_votes"]).where(
        sec["valid_votes"] > 0
    )

    # --- Contiendas: todas las casillas, sin anuladas.
    mun_cas = df[~df["annulled"] & ~df["source_zero"]]
    mkey = ["contest_id"]
    mun = mun_cas.groupby(mkey).agg(
        municipality_name=(c["municipality_name"], "first"),
        casillas=("acta", "size"),
        nominal_list=(c["nominal_list"], "sum"),
        total_votes=(c["total_votes"], "sum"),
        valid_votes=(c["valid_votes"], "sum"),
        null_votes=(c["null_votes"], "sum"),
    )
    # `casillas` es el total, con anuladas, igual que en la sección.
    mun["casillas"] = df.groupby(mkey).size()
    mun["casillas_annulled"] = df[df["annulled"]].groupby(mkey).size()
    # Participación declarada en la metodología: votos entre lista nominal de las
    # casillas ordinarias con dato (sin especiales, anuladas ni huecos de la fuente).
    with_data = df[df["in_sections"] & ~df["annulled"] & ~df["source_zero"]]
    mun["turnout_votes"] = with_data.groupby(mkey)[c["total_votes"]].sum()
    mun["turnout_nominal"] = with_data.groupby(mkey)[c["nominal_list"]].sum()
    mun[["turnout_votes", "turnout_nominal"]] = (
        mun[["turnout_votes", "turnout_nominal"]].fillna(0).astype(int)
    )
    mun["casillas_source_zero"] = df[df["source_zero"]].groupby(mkey).size()
    mun[["casillas_annulled", "casillas_source_zero"]] = (
        mun[["casillas_annulled", "casillas_source_zero"]].fillna(0).astype(int)
    )
    mun = mun.join(winner_table(counted, mkey))
    mun_votes = counted.pivot_table(index=mkey, columns="candidacy", values="votes", aggfunc="sum")

    return {
        "casillas": df,
        "sections": sec.reset_index(),
        "section_votes": sec_votes,
        "contests": mun.reset_index(),
        "contest_votes": mun_votes,
        "groups": groups,
    }
