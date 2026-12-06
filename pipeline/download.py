"""Descarga verificada de las fuentes declaradas en data/sources.yaml.

Cada archivo se comprueba contra su SHA-256 declarado. Si la fuente publica otro
archivo bajo la misma dirección, la descarga se detiene: preferimos fallar a producir
otro resultado sin darnos cuenta.

Uso:
    uv run python -m pipeline.download
    uv run python -m pipeline.download --reuse F:/ruta/a/copias/locales
"""

from __future__ import annotations

import argparse
import hashlib
import shutil
import sys
from pathlib import Path

import requests
import yaml

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "data" / "sources.yaml"
RAW = ROOT / "data" / "raw"

# El sistema de estadística del INE responde 403 sin cabeceras de navegador.
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/131.0 Safari/537.36"
    ),
    "Accept": "*/*",
}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load_sources() -> list[dict]:
    return yaml.safe_load(SOURCES.read_text(encoding="utf-8"))["sources"]


def raw_path(source: dict) -> Path:
    return RAW / source["file"]


def find_local_copy(source: dict, reuse_dirs: list[Path]) -> Path | None:
    """Busca, por nombre y huella, una copia ya descargada en otra carpeta."""
    name = Path(source["file"]).name
    for base in reuse_dirs:
        for candidate in base.rglob("*"):
            if not candidate.is_file():
                continue
            if candidate.stat().st_size != source["bytes"]:
                continue
            same_kind = candidate.name == name or candidate.suffix == Path(name).suffix
            if same_kind and sha256(candidate) == source["sha256"]:
                return candidate
    return None


def download(source: dict, dest: Path) -> None:
    headers = dict(HEADERS)
    if source.get("referer"):
        headers["Referer"] = source["referer"]
    tmp = dest.with_suffix(dest.suffix + ".part")
    limit = source["bytes"]
    with requests.get(source["url"], headers=headers, stream=True, timeout=(15, 60)) as r:
        r.raise_for_status()
        if not r.url.startswith("https://"):
            raise SystemExit(f"{source['id']}: la descarga terminó fuera de HTTPS ({r.url})")
        written = 0
        with tmp.open("wb") as f:
            for chunk in r.iter_content(1 << 20):
                written += len(chunk)
                if written > limit:
                    tmp.unlink(missing_ok=True)
                    raise SystemExit(f"{source['id']}: la descarga pasa de {limit} bytes")
                f.write(chunk)
    tmp.replace(dest)


def ensure(source: dict, reuse_dirs: list[Path]) -> Path:
    dest = raw_path(source)
    dest.parent.mkdir(parents=True, exist_ok=True)

    if dest.exists() and sha256(dest) == source["sha256"]:
        print(f"  ok      {source['id']}")
        return dest

    local = find_local_copy(source, reuse_dirs) if reuse_dirs else None
    if local:
        shutil.copy2(local, dest)
        print(f"  copiado {source['id']}  <- {local}")
    else:
        print(f"  bajando {source['id']}  {source['url']}")
        download(source, dest)

    got = sha256(dest)
    if got != source["sha256"]:
        dest.unlink()
        raise SystemExit(
            f"La huella de {source['id']} no coincide.\n"
            f"  esperada {source['sha256']}\n  obtenida {got}\n"
            "La fuente cambió el archivo. Revisar antes de actualizar data/sources.yaml."
        )
    return dest


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--reuse",
        action="append",
        type=Path,
        default=[],
        help="Carpeta con copias locales; se usan solo si su SHA-256 coincide.",
    )
    args = parser.parse_args(argv)
    print("Fuentes:")
    for source in [s for s in load_sources() if not s.get("manual")]:
        ensure(source, args.reuse)
    return 0


if __name__ == "__main__":
    sys.exit(main())
