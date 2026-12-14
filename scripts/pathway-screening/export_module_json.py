#!/usr/bin/env python3
"""Export the three-set pathway screening for the MethodHub page /scenarios/pathway-sets.

AI-compiled — pending Secretariat verification.

Reads   scripts/pathway-screening/screen-result-2026-11-24.csv  (the full screening run)
Writes  public/data/pathway-screening/screening.json
Copies  the three decks at the repository root (HTML only) next to it.

No value is computed here beyond counting rows: every number in the JSON is a cell of the
screening result or a count of its rows. The page reads the JSON at runtime, so the embargoed
Scenario Compass rows stay behind the site login (the middleware gates .json and .html; it does
NOT gate .pdf, which is why the PDF versions of the decks are deliberately not copied).

Run from the repository root:

    python3 -I scripts/pathway-screening/export_module_json.py
"""
import csv
import json
import shutil
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "scripts" / "pathway-screening" / "screen-result-2026-11-24.csv"
OUT_DIR = ROOT / "public" / "data" / "pathway-screening"
DECKS = ["Meeting_scenario_basis.html", "Board_two_sets.html", "Sectors_new_boundaries.html"]

NUM = ["cut2030", "cut2040", "net2050", "capture", "bioenergy", "land_sink"]
FLAGS = ["industry_reported", "in_ecl", "in_ecl_plus10", "esabcc2040_passes", "in_esabcc2040"]
STOPS = ["stop_ecl", "stop_ecl_plus10", "stop_esabcc2040"]


def num(v):
    if v is None or v == "":
        return None
    f = float(v)
    return None if f != f else f


def flag(v):
    if v not in ("True", "False"):
        raise SystemExit(f"Unexpected flag value {v!r}; the screening result has changed format.")
    return v == "True"


def main():
    with SRC.open(newline="", encoding="utf-8") as fh:
        raw = list(csv.DictReader(fh))
    if not raw:
        raise SystemExit(f"{SRC} holds no rows; refusing to write an empty dataset.")
    missing = [c for c in ["ID", "src", "model", "scenario", "overrides", *NUM, *FLAGS, *STOPS] if c not in raw[0]]
    if missing:
        raise SystemExit(f"{SRC} lacks the columns {missing}.")

    rows = []
    for r in raw:
        row = {"id": int(r["ID"]), "src": r["src"], "model": r["model"], "scenario": r["scenario"],
               "overrides": r["overrides"] or None}
        row.update({k: num(r[k]) for k in NUM})
        row.update({k: flag(r[k]) for k in FLAGS})
        row.update({k: r[k] for k in STOPS})
        rows.append(row)

    meta = {
        "n": len(rows),
        "source_file": str(SRC.relative_to(ROOT)),
        "counts": {k: sum(1 for r in rows if r[k]) for k in FLAGS},
        "n_sources": len({r["src"] for r in rows}),
        "stops": {k: Counter(r[k] for r in rows).most_common() for k in STOPS},
        "decks": [],
    }

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name in DECKS:
        src = ROOT / name
        if not src.exists():
            raise SystemExit(f"Deck {name} is missing at the repository root.")
        shutil.copyfile(src, OUT_DIR / name)
        meta["decks"].append(name)

    out = OUT_DIR / "screening.json"
    out.write_text(json.dumps({"meta": meta, "rows": rows}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    c = meta["counts"]
    print(f"{out.relative_to(ROOT)}: {meta['n']} pathways, {meta['n_sources']} sources; "
          f"ECL {c['in_ecl']}, ECL +10% {c['in_ecl_plus10']}, ESABCC 2040 {c['in_esabcc2040']} "
          f"({c['esabcc2040_passes']} passes before the main-run selection)")


if __name__ == "__main__":
    sys.exit(main())
