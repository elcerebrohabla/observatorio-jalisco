"""Escribe los archivos públicos de una hoja: el JSON que lee el mapa y los CSV.

Formato del JSON (schema 2), documentado en docs/data-schema.md:

    meta          título, fuentes, fechas, etiqueta de la contienda
    candidacies   nombres de candidatura (partidos unidos por «-»)
    colors/leads  color y partido líder de cada candidatura
    raw_columns   columnas de voto de la fuente, para la ficha
    blocks        secciones del mapa que reúnen varias secciones de la jornada
    municipalities  nombre y encuadre de cada municipio (para el buscador)
    contests      resultado de cada contienda
    sections      resultado de cada sección
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass
from pathlib import Path

import pandas as pd
import yaml

from pipeline.results import Election, vote_columns

ROOT = Path(__file__).resolve().parent.parent
SCHEMA = 2
CONTEST_KINDS = ("municipality", "local_district", "federal_district")


@dataclass(frozen=True)
class Sheet:
    id: str
    number: str
    title: str
    short_title: str
    election: Path
    frame: Path
    contest_kind: str
    contest_label: str
    contest_label_plural: str
    contest_slug: str
    contest_column: str
    official_total: dict

    @classmethod
    def load(cls, path: Path) -> Sheet:
        cfg = yaml.safe_load(path.read_text(encoding="utf-8"))
        unknown = set(cfg) - set(cls.__dataclass_fields__)
        if unknown:
            raise ValueError(f"{path.name}: claves desconocidas {sorted(unknown)}")
        if cfg["contest_kind"] not in CONTEST_KINDS:
            raise ValueError(f"{path.name}: contest_kind debe ser uno de {CONTEST_KINDS}")
        cfg["election"] = ROOT / cfg["election"]
        cfg["frame"] = ROOT / cfg["frame"]
        return cls(**cfg)


def all_sheets() -> list[Sheet]:
    return [Sheet.load(p) for p in sorted((ROOT / "config" / "sheets").glob("*.yaml"))]


def title_name(name: str) -> str:
    """Nombre oficial del INE en mayúsculas -> forma legible. No añade acentos."""
    small = {"de", "del", "la", "las", "los", "el", "y"}
    words = name.lower().split()
    return " ".join(w if (i and w in small) else w.capitalize() for i, w in enumerate(words))


def contest_name(sheet: Sheet, contest_id: str, municipality_name: str) -> str:
    if sheet.contest_kind == "municipality":
        return title_name(municipality_name)
    return f"{sheet.contest_label} {int(contest_id)}"


def _winner_index(winner, cidx: dict) -> int | str | None:
    if pd.isna(winner):
        return None
    return "TIE" if winner == "EMPATE" else cidx[winner]


def payload(res: dict, frame, election: Election, sheet: Sheet, sources: list[dict]) -> dict:
    sec = res["sections"].copy()
    con = res["contests"]
    sec_votes = res["section_votes"]
    con_votes = res["contest_votes"]
    groups = res["groups"]
    casillas = res["casillas"]

    kinds = frame.sections.set_index("section")["kind"].to_dict()
    sec["kind"] = sec["section"].map(kinds).fillna("section")

    raw_cols = vote_columns(casillas, election)
    candidacies = sorted(
        {c for g in groups.values() for c in g.values()}, key=lambda c: (c.count("-"), c)
    )
    cidx = {c: i for i, c in enumerate(candidacies)}
    ridx = {c: i for i, c in enumerate(raw_cols)}

    ok = casillas[casillas["in_sections"] & ~casillas["annulled"] & ~casillas["source_zero"]]
    raw_sec = ok.groupby("section")[raw_cols].sum(min_count=1)

    # Colores: cada partido el suyo; cada coalición, el de su integrante con más votos
    # propios en el estado (config/parties.json, coalition_rule; docs/decisions.md D-022).
    parties_cfg = json.loads((ROOT / "config" / "parties.json").read_text(encoding="utf-8"))
    own = casillas[~casillas["annulled"]][election.parties].sum()

    def lead(name: str) -> str:
        if name in election.independents:
            return "IND"
        return max(name.split("-"), key=lambda p: own[p])

    leads = [lead(c) for c in candidacies]
    colors = [
        parties_cfg["independent"]["color"] if p == "IND" else parties_cfg["parties"][p]["color"]
        for p in leads
    ]

    geo = frame.sections.set_index("section")
    bounds = geo.geometry.bounds.round(5)
    mbounds = frame.municipalities.set_index("municipality_id").geometry.bounds.round(5)
    contest_of = sec.set_index("section")["contest_id"]
    cbounds = geo.join(contest_of, how="inner").dissolve(by="contest_id").geometry.bounds.round(5)

    src = {s["id"]: s for s in sources}
    results_src = src[election.source_id]
    meta = {
        "schema": SCHEMA,
        "sheet": sheet.id,
        "number": sheet.number,
        "title": election.title,
        "election_day": election.election_day,
        "contest_kind": sheet.contest_kind,
        "contest_label": sheet.contest_label,
        "contest_label_plural": sheet.contest_label_plural,
        "source": results_src["publisher"],
        "source_url": results_src["url"],
        "source_retrieved": str(results_src["retrieved"]),
        "official_total_votes": sheet.official_total["votes"],
        "official_total_source": sheet.official_total["source"],
        "source_total_votes": int(casillas[election.columns["total_votes"]].sum()),
    }

    party_names = {k: v["name"] for k, v in parties_cfg["parties"].items()}
    party_names["IND"] = parties_cfg["independent"]["name"]

    municipalities = {
        mid: {"name": title_name(name), "b": mbounds.loc[mid].tolist()}
        for mid, name in frame.municipalities.set_index("municipality_id")[
            "municipality_name"
        ].items()
    }

    contests = {}
    for _, r in con.iterrows():
        gid = r["contest_id"]
        present = sorted({groups[gid][c] for c in groups[gid]}, key=lambda c: cidx[c])
        row = con_votes.loc[gid]
        contests[gid] = {
            "name": contest_name(sheet, gid, r["municipality_name"]),
            "candidacies": [cidx[c] for c in present],
            "votes": [int(row.get(c, 0) or 0) for c in present],
            "winner": _winner_index(r["winner"], cidx),
            "nominal_list": int(r["nominal_list"]),
            "total_votes": int(r["total_votes"]),
            "null_votes": int(r["null_votes"]),
            "casillas": int(r["casillas"]),
            "casillas_annulled": int(r["casillas_annulled"]),
            "casillas_source_zero": int(r["casillas_source_zero"]),
            "turnout_votes": int(r["turnout_votes"]),
            "turnout_nominal": int(r["turnout_nominal"]),
            "b": cbounds.loc[gid].tolist(),
        }

    sections = {}
    for _, r in sec.iterrows():
        s, gid = r["section"], r["contest_id"]
        present = contests[gid]["candidacies"]
        if s in sec_votes.index:
            v = sec_votes.loc[s]
            votes = [int(v.get(candidacies[i], 0) or 0) for i in present]
        else:
            votes = [0] * len(present)
        raw = []
        if s in raw_sec.index:
            rr = raw_sec.loc[s]
            raw = [[ridx[c], int(rr[c])] for c in raw_cols if pd.notna(rr[c]) and rr[c] > 0]
        sections[s] = {
            "m": r["municipality_id"],
            "g": gid,
            "st": r["status"],
            "k": r["kind"],
            "ln": int(r["nominal_list"]),
            "t": int(r["total_votes"]),
            "n": int(r["null_votes"]),
            "c": int(r["casillas"]),
            "cd": int(r["casillas_with_data"]),
            "ca": int(r["casillas_annulled"]),
            "cz": int(r["casillas_source_zero"]),
            "v": votes,
            "w": _winner_index(r["winner"], cidx),
            "raw": raw,
            "b": bounds.loc[s].tolist(),
        }

    return {
        "meta": meta,
        "candidacies": candidacies,
        "colors": colors,
        "leads": leads,
        "party_names": party_names,
        "raw_columns": raw_cols,
        "blocks": frame.blocks,
        "municipalities": municipalities,
        "contests": contests,
        "sections": sections,
    }


STATUS_ES = {"complete": "completa", "partial": "parcial", "no_data": "sin_dato_fuente"}
KIND_ES = {
    "section": "seccion",
    "rebuilt": "reconstruida",
    "block": "bloque",
    "anomalous": "anomala",
}


def write_csvs(res: dict, frame, sheet: Sheet, candidacies: list[str], dest: Path) -> list[Path]:
    """CSV públicos con encabezados en español (documentados en data/README.md)."""
    dest.mkdir(parents=True, exist_ok=True)
    sec = res["sections"].copy()
    sec["kind"] = sec["section"].map(frame.sections.set_index("section")["kind"]).fillna("section")
    csv = sec.set_index("section").join(res["section_votes"].reindex(columns=candidacies))
    csv = csv.reset_index()
    out = pd.DataFrame(
        {
            "municipio_id": csv["municipality_id"],
            "municipio": csv["municipality_name"],
            "distrito_local": csv["local_district"],
            "seccion": csv["section"],
            "tipo_poligono": csv["kind"].map(KIND_ES),
            "estado_dato": csv["status"].map(STATUS_ES),
            "casillas": csv["casillas"],
            "casillas_con_dato": csv["casillas_with_data"],
            "casillas_anuladas": csv["casillas_annulled"],
            "casillas_en_cero_fuente": csv["casillas_source_zero"],
            "lista_nominal_con_dato": csv["nominal_list"],
            "votos_totales": csv["total_votes"],
            "votos_nulos": csv["null_votes"],
            "votos_no_registrados": csv["unregistered"],
            "participacion": csv["turnout"].round(4),
            "ganador": csv["winner"].replace({"EMPATE": "empate"}),
            "segundo": csv["runner_up"],
            "margen": csv["margin"].round(4),
        }
    )
    for c in candidacies:
        out[f"votos_{c}"] = csv[c].astype("Int64")
    # Una sección sin dato no tiene cero votos: sus cifras van vacías, no en 0.
    no_data = out["estado_dato"].eq("sin_dato_fuente")
    for col in ["lista_nominal_con_dato", "votos_totales", "votos_nulos", "votos_no_registrados"]:
        out[col] = out[col].astype("Int64").mask(no_data)
    sections_path = dest / f"{sheet.id}-secciones.csv"
    out.sort_values(["municipio_id", "seccion"]).to_csv(
        sections_path, index=False, encoding="utf-8", lineterminator="\n"
    )

    con = (
        res["contests"]
        .set_index("contest_id")
        .join(res["contest_votes"].reindex(columns=candidacies))
    )
    con = con.reset_index()
    key = sheet.contest_column
    mout = pd.DataFrame(
        {
            f"{key}_id": con["contest_id"],
            key: [
                n if sheet.contest_kind == "municipality" else contest_name(sheet, g, n)
                for g, n in zip(con["contest_id"], con["municipality_name"], strict=True)
            ],
            "casillas": con["casillas"],
            "casillas_anuladas": con["casillas_annulled"],
            "casillas_en_cero_fuente": con["casillas_source_zero"],
            "lista_nominal": con["nominal_list"],
            "votos_totales": con["total_votes"],
            "votos_nulos": con["null_votes"],
            "votos_casillas_con_dato": con["turnout_votes"],
            "lista_nominal_casillas_con_dato": con["turnout_nominal"],
            "participacion": (con["turnout_votes"] / con["turnout_nominal"]).round(4),
            "ganador": con["winner"],
            "segundo": con["runner_up"],
        }
    )
    for c in candidacies:
        mout[f"votos_{c}"] = con[c].astype("Int64")
    contests_path = dest / f"{sheet.id}-{sheet.contest_slug}.csv"
    mout.to_csv(contests_path, index=False, encoding="utf-8", lineterminator="\n")
    return [sections_path, contests_path]


def write_json(data: dict, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    path.write_text(text, encoding="utf-8", newline="\n")


def write_checksums(folder: Path) -> None:
    """SHA-256 de cada archivo de datos publicado, para que cualquiera compruebe que
    lo que descargó es lo que publicó el Observatorio."""
    out = folder / "SHA256SUMS"
    lines = [
        f"{hashlib.sha256(f.read_bytes()).hexdigest()}  {f.name}"
        for f in sorted(folder.glob("*"))
        if f.is_file() and f.name != out.name
    ]
    out.write_text("".join(f"{line}\n" for line in lines), encoding="utf-8", newline="\n")
