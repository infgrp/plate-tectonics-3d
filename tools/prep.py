"""원자료(_raw)를 data.json 과 textures/ 로 줄인다. 원자료를 _raw/ 에 내려받은 뒤: py -3.12 tools/prep.py"""
import json, csv, pathlib, collections
from PIL import Image
OUT = pathlib.Path(__file__).parent.parent; R = OUT / "_raw"
st = json.load(open(R / "steps.json", encoding="utf-8"))
CL = {"OSR": "d", "CRB": "d", "OTF": "t", "CTF": "t", "SUB": "c", "OCB": "c", "CCB": "c"}
seg = collections.defaultdict(list); cnt = collections.Counter()
for f in st["features"]:
    p = f["properties"]; c = p["STEPCLASS"]; cnt[c] += 1
    k = CL[c]; sub = "s" if c == "SUB" else k
    seg[sub] += [round(p["STARTLONG"], 2), round(p["STARTLAT"], 2), round(p["FINALLONG"], 2), round(p["FINALLAT"], 2)]
print(cnt)
eq = []
for r in csv.DictReader(open(R / "eq.csv", encoding="utf-8")):
    try: eq += [round(float(r["longitude"]), 1), round(float(r["latitude"]), 1), round(float(r["depth"])), round(float(r["mag"]), 1)]
    except ValueError: pass
vo = json.load(open(R / "volc.json", encoding="utf-8")); vl = []
for f in vo["features"]:
    x, y = f["geometry"]["coordinates"]; vl += [round(x, 1), round(y, 1)]
d = {"div": seg["d"], "tra": seg["t"], "sub": seg["s"], "con": seg["c"], "eq": eq, "vol": vl}
s = json.dumps(d, separators=(",", ":")); (OUT / "data.json").write_text(s)
print({k: len(v) for k, v in d.items()}, len(s))
im = Image.open(R / "bathy.jpg").convert("RGB").resize((4096, 2048), Image.LANCZOS)
im.save(OUT / "textures" / "earth_topo_bathy_4k.jpg", quality=86)
print((OUT / "textures" / "earth_topo_bathy_4k.jpg").stat().st_size)
