"""Import UDFN's Player_Depth_Chart workbook into the site's player/match data.

Usage:  python3 scripts/import_spreadsheet.py Player_Depth_Chart_Final.xlsx > data/import.json

Why not CSV: the "green players" rule lives in the cell fill colour of the
Leaderboard tab (FF00FF00). A CSV export drops that, so we read the .xlsx and
turn the colour into an editable `eligible` flag.
"""
import json, re, sys
import openpyxl

GREEN = "FF00FF00"

def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")

def main(path: str) -> None:
    wb = openpyxl.load_workbook(path, data_only=True)
    log = wb["Game Log"]
    matches = []
    for i, row in enumerate(log.iter_rows(min_row=5, max_col=4, values_only=True)):
        winner, loser, score, event_type = row
        if not winner or not loser:
            continue
        matches.append({
            "id": f"m{i + 1:03d}", "order": i + 1,
            "winner": slugify(str(winner).strip()), "loser": slugify(str(loser).strip()),
            "score": str(score or "").strip(), "eventType": str(event_type or "").strip(),
        })
    board = wb["Leaderboard"]
    players = {}
    for row in board.iter_rows(min_row=5, max_col=1):
        cell = row[0]
        if not isinstance(cell.value, str) or not cell.value.strip():
            continue
        name = cell.value.strip()
        fill = cell.fill.fgColor.rgb if cell.fill and cell.fill.fgColor.type == "rgb" else None
        players[slugify(name)] = {"name": name, "sheetColour": fill, "eligible": fill == GREEN}
    # players who only appear in the Game Log
    for m in matches:
        for s in (m["winner"], m["loser"]):
            players.setdefault(s, {"name": s.title(), "sheetColour": None, "eligible": False})
    out = [{"slug": s, **p} for s, p in players.items()]
    json.dump({"players": out, "matches": matches}, sys.stdout, indent=2)

if __name__ == "__main__":
    main(sys.argv[1])
