"""Colores de partido para el mapa, derivados de los colores medidos en sus emblemas.

Regla (docs/decisions.md D-042): en el espacio perceptual OKLCH, cada partido conserva el
tono (H) de su emblema; todos reciben la misma saturación (C) y su luminosidad (L) se
comprime a una banda estrecha conservando el orden. La saturación igual evita que un
partido resalte; la luminosidad distinta es lo que separa tonos casi iguales (PT y
Morena, PRI y PVEM).

    uv run python -m pipeline.colors      # recalcula "color" en config/parties.json
"""

from __future__ import annotations

import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PARTIES = ROOT / "config" / "parties.json"

CHROMA = 0.13
L_BAND = (0.46, 0.80)


def _to_linear(c: float) -> float:
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _from_linear(c: float) -> float:
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def hex_to_oklch(h: str) -> tuple[float, float, float]:
    r, g, b = (_to_linear(int(h[i : i + 2], 16)) for i in (1, 3, 5))
    lc = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    mc = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    sc = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    lc, mc, sc = (x ** (1 / 3) for x in (lc, mc, sc))
    lightness = 0.2104542553 * lc + 0.7936177850 * mc - 0.0040720468 * sc
    a = 1.9779984951 * lc - 2.4285922050 * mc + 0.4505937099 * sc
    b2 = 0.0259040371 * lc + 0.7827717662 * mc - 0.8086757660 * sc
    return lightness, math.hypot(a, b2), math.degrees(math.atan2(b2, a)) % 360


def oklch_to_hex(lightness: float, chroma: float, hue: float) -> str | None:
    a = chroma * math.cos(math.radians(hue))
    b = chroma * math.sin(math.radians(hue))
    lc = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
    mc = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
    sc = (lightness - 0.0894841775 * a - 1.2914855480 * b) ** 3
    rgb = [
        4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
        -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
        -0.0041960863 * lc - 0.7034186147 * mc + 1.7076147010 * sc,
    ]
    if any(x < -1e-4 or x > 1 + 1e-4 for x in rgb):
        return None  # fuera de la gama sRGB
    return "#" + "".join(f"{round(min(1, max(0, _from_linear(x))) * 255):02x}" for x in rgb)


def map_colors(emblems: dict[str, str]) -> dict[str, str]:
    lch = {k: hex_to_oklch(h) for k, h in emblems.items()}
    lo = min(v[0] for v in lch.values())
    hi = max(v[0] for v in lch.values())
    out = {}
    for k, (lightness, _, hue) in lch.items():
        target = L_BAND[0] + (lightness - lo) / (hi - lo) * (L_BAND[1] - L_BAND[0])
        color = oklch_to_hex(target, CHROMA, hue)
        if color is None:
            raise ValueError(f"{k}: el color igualado sale de la gama sRGB")
        out[k] = color
    return out


def main() -> None:
    cfg = json.loads(PARTIES.read_text(encoding="utf-8"))
    measured = {k: v["emblem_color"] for k, v in cfg["parties"].items() if "emblem_color" in v}
    for k, color in map_colors(measured).items():
        cfg["parties"][k]["color"] = color
    text = json.dumps(cfg, ensure_ascii=False, indent=2) + "\n"
    PARTIES.write_text(text, encoding="utf-8", newline="\n")
    for k, v in cfg["parties"].items():
        print(f"{k:8} emblema {v.get('emblem_color', '—'):8} mapa {v['color']}")


if __name__ == "__main__":
    main()
