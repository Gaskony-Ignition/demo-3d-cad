#!/usr/bin/env python3
"""Fit all eight zone cards of the Overview rail at 1366x640.

Each card keeps two rows: lamp, name and state, then STOP and START across the
full width of the card. The room comes from the padding and the gaps, not from
the buttons. A card is never shorter than CARD_MIN, so on a window shorter than
640 the list scrolls instead of squashing; on a taller one cards grow to
CARD_MAX and the buttons with them.

Idempotent. Run:  python3 tools/fit_zone_rail.py
"""

import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
VIEW = os.path.join(HERE, os.pardir, "project", "com.inductiveautomation.perspective",
                    "views", "Machine", "Overview", "view.json")
CARD_MIN, CARD_MAX = "49px", "63px"


def child(node, name):
    return next(c for c in node["children"] if c["meta"]["name"] == name)


with open(VIEW, encoding="utf-8") as f:
    raw = f.read()
view = json.loads(raw)
rail = child(child(view["root"], "Body"), "Rail")
rail["props"]["style"]["gap"] = "5px"
rate = child(rail, "Rate")
rate["position"]["basis"] = "45px"
rate["props"]["style"]["padding"] = "2px 10px"
zones = child(rail, "Zones")
zones["props"]["style"]["gap"] = "3px"
for card in zones["children"]:
    card["position"] = {"grow": 1, "shrink": 1, "basis": "0px"}
    card["props"]["direction"] = "column"
    card["props"].pop("alignItems", None)
    card["props"]["style"].update(padding="2px 8px", gap="1px", minHeight=CARD_MIN, maxHeight=CARD_MAX)
    hdr = child(card, "Hdr")
    hdr["position"]["basis"] = "16px"
    for name in ("N", "S"):
        child(hdr, name)["props"]["style"]["lineHeight"] = "16px"
    btns = child(card, "Btns")
    btns["position"] = {"grow": 1, "shrink": 1, "basis": "26px"}
    for button in btns["children"]:
        button["props"]["style"]["height"] = "100%"
with open(VIEW, "w", encoding="utf-8") as f:
    f.write(json.dumps(view, indent=2, ensure_ascii="\\u" in raw))
