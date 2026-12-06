"""Neutralidad de color: todos los partidos con la misma saturación."""

import json

from pipeline.colors import CHROMA, PARTIES, hex_to_oklch, map_colors


def test_party_colors_share_saturation_and_keep_their_hue():
    cfg = json.loads(PARTIES.read_text(encoding="utf-8"))["parties"]
    with_emblem = {k: v for k, v in cfg.items() if "emblem_color" in v}
    assert len(with_emblem) == 7
    for k, v in with_emblem.items():
        _, chroma, hue = hex_to_oklch(v["color"])
        _, _, emblem_hue = hex_to_oklch(v["emblem_color"])
        assert abs(chroma - CHROMA) < 0.005, k
        assert min(abs(hue - emblem_hue), 360 - abs(hue - emblem_hue)) < 3, k


def test_published_colors_are_the_derived_ones():
    cfg = json.loads(PARTIES.read_text(encoding="utf-8"))["parties"]
    emblems = {k: v["emblem_color"] for k, v in cfg.items() if "emblem_color" in v}
    assert map_colors(emblems) == {k: cfg[k]["color"] for k in emblems}
