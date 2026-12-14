"""Copy the reviewed relationship names from the sibling Echo Codex (WuwaLore) project.

Echo Codex imports this project's bonds, then gives each pair a relationship: a general type
(scripts/bond_types.json there), a specific name and a one-line context, either stated in the game text
or inferred from shared quests and affiliations. This script brings those back so both sites name a
relationship the same way.

Writes scripts/relations.json (tracked; read by build_data.py, so the site builds without WuwaLore).

Order to update both projects:
  npm run data                                   (here: wiki refresh, graph.json)
  cd ../WuwaLore && python3 -I scripts/import_bonds.py && python3 -I scripts/build_lore.py
  cd ../WuwaInteract && npm run data:relations
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
LORE = os.path.join(HERE, "..", "..", "WuwaLore")
if not os.path.exists(os.path.join(LORE, "src", "data", "lore.json")):
    sys.exit("WuwaLore not found next to this project; keeping the existing scripts/relations.json")

lore = json.load(open(os.path.join(LORE, "src", "data", "lore.json")))
passages = json.load(open(os.path.join(LORE, "public", "game-text.json")))
reviews = {}
for f in ("bond_context.json", "text_context.json"):  # text_context is applied last in Echo Codex, so it wins
    for k, v in json.load(open(os.path.join(LORE, "scripts", f))).items():
        if isinstance(v, dict) and "ctx" in v: reviews.setdefault(k, []).append(v)


by_key = {p["textKey"]: p for p in passages.values()}


def passage(pid):  # a passage id ("yakita:KEY") or a bare text key
    p = passages.get(pid) or by_key.get(pid)
    if not p: return None
    return {k: p.get(k, "") for k in ("textKey", "kind", "speaker", "speakerZh", "chapter", "version", "text", "zh", "url")}


out = {}
for e in lore["links"]:
    for b in e["kinds"].get("bond", []):
        # the specific name is the reviewed label whose context line was kept
        name = next((r["rel"] for r in reversed(reviews.get(b["key"], [])) if r["ctx"] == b.get("ctx")), b.get("rel", ""))
        cited = [p for p in map(passage, b.get("contextSources", [])) if p]
        ev = b.get("textEvidence") or e["kinds"].get("text", [])
        extra = [p for p in map(passage, ev) if p and p["textKey"] not in {c["textKey"] for c in cited}]
        out[b["key"]] = dict(type=b.get("rel", ""), name=name, ctx=b.get("ctx", ""), basis=b.get("basis", "inferred"),
                             tier=b.get("tier", ""), cited=cited, gameText=extra[:4], gameTextTotal=len(ev))

json.dump(dict(generated=lore["generated"], source="Echo Codex (WuwaLore)", relations=out),
          open(os.path.join(HERE, "relations.json"), "w"), ensure_ascii=False, indent=0)
types = {}
for r in out.values(): types[r["type"]] = types.get(r["type"], 0) + 1
print(len(out), "relations", dict(sorted(types.items(), key=lambda x: -x[1])))
