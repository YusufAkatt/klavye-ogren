"""Harf dizini kurulumu: kelimeler/k00..k21.js (sıklık sıralı kütüphane) -> kelimeler/h/*.js
Kelimeler, içerdikleri harflerin klavye bölgelerine (6 grup) göre 64 kovaya ayrılır; her kova
sıklık sırasıyla ~250 KB'lık parçalara bölünür. Site, seçilen harflerin dokunduğu gruplar dışındaki
kovaları hiç indirmez. Çalıştırma: python3 araclar/harf-dizin-kur.py (repo kökünde)."""
import re, os, json, glob
GRUPLAR = ["asdfg", "hjklşi", "qwert", "yuıopğü", "zxcvb", "nmöç"]
HEDEF = 250_000
gi = {c: i for i, g in enumerate(GRUPLAR) for c in g}
kel = []
for i in range(len(glob.glob("kelimeler/k[0-9][0-9].js"))):
    s = open(f"kelimeler/k{i:02d}.js", encoding="utf8").read()
    kel += re.search(r'KUTUPHANE_PARCA\(\d+,"(.*)"\)', s, re.S).group(1).split(" ")
kova = {}
for r, w in enumerate(kel):
    m = 0
    for c in w:
        if c not in gi: m = -1; break
        m |= 1 << gi[c]
    if m > 0: kova.setdefault(m, []).append((r, w))
os.makedirs("kelimeler/h", exist_ok=True)
for f in glob.glob("kelimeler/h/*.js"): os.remove(f)
dizin = {}
for m, lst in sorted(kova.items()):
    parcalar, cur, boy = [], [], 0
    for r, w in lst:
        cur.append((r, w)); boy += len(w.encode()) + 1
        if boy >= HEDEF: parcalar.append(cur); cur, boy = [], 0
    if cur: parcalar.append(cur)
    dizin[m] = []
    for n, p in enumerate(parcalar):
        ad = f"{m:02x}-{n}"
        open(f"kelimeler/h/{ad}.js", "w", encoding="utf8").write('HARF_PARCA("%s","%s");' % (ad, " ".join(w for _, w in p)))
        dizin[m].append([p[0][0], len(p)])
open("kelimeler/h/dizin.js", "w", encoding="utf8").write(
    "/* Harf dizini (otomatik üretildi: araclar/harf-dizin-kur.py). Gruplar: " + " ".join(GRUPLAR) +
    "\n   kova maskesi -> [[ilk kelimenin sıklık sırası, kelime sayısı], ...] */\nwindow.HARF_DIZIN_BILGI = " +
    json.dumps({"gruplar": GRUPLAR, "kova": dizin, "toplam": sum(len(v) for v in kova.values()), "surum": 1}, separators=(",", ":")) + ";\n")
print(len(kel), sum(len(v) for v in dizin.values()), "parça")
