"""Kelime havuzu kurucusu: tüm kaynakları tarar, harf dizinini ve kelimeler/bilgi.js'i üretir.

KAYNAKLAR (otomatik tanınır, ek bağlama gerekmez):
  1) kelimeler/k00.js ... (eski 1M kütüphane, sıklık sıralı)
  2) kelimeler/kaynak/*.txt  — ad sırasıyla (00-.., 10-.., 50-..). Satır başına bir kelime,
     küçük harf, en yaygın önce. Satırda sekme varsa ilk alan alınır. # ile başlayan satır yorumdur.
Tekrarlar ve Türk alfabesi dışı karakter içerenler atılır; ilk görüldüğü sıra = sıklık sırası.

ÇIKTI:
  kelimeler/p/*.bin   sıkıştırılmış bloklar (zlib). Her blok: bir sıklık katmanı x bir harf-grubu maskesi,
                      kelimeler '\n' ile. Site HTTP Range ile yalnız gereken baytları indirir.
  kelimeler/p/dizin.json  blok dizini (site arka plan işçisi okur)
  kelimeler/bilgi.js  KUTUPHANE_BILGI + HAVUZ_SURUM (içerik özeti: değişince tarayıcı önbelleği yenilenir).
Çalıştırma: python3 araclar/havuz-kur.py   (repo kökünde; GitHub Action push sonrası kendisi çalıştırır)
"""
import re, os, glob, json, zlib, hashlib, sys

# Harf grupları ders sırasıyla: öğrenilen harfler hep ilk n grubun birleşimi olur -> tek ardışık bayt aralığı.
GRUPLAR = ["asdf", "jklş", "igh", "er", "uı", "ty", "op", "ğü", "bn", "mö", "cv", "çzqwx"]
KATMAN = [10_000, 40_000, 120_000, 300_000, 700_000, 1_500_000, 3_000_000, 6_000_000, 10**12]
EN_AZ = 150          # bundan az kelimeli bloklar bir alt maskeye katılır (istek sayısı azalsın)
DOSYA_SINIR = 40 << 20
gi = {c: i for i, g in enumerate(GRUPLAR) for c in g}
TUHAF = re.compile(r"(.)\1\1|^(.)\2")

def kaynaklar():
    for f in sorted(glob.glob("kelimeler/k[0-9][0-9].js")):
        s = open(f, encoding="utf8").read()
        m = re.search(r'KUTUPHANE_PARCA\(\d+,"(.*)"\)', s, re.S)
        if m: yield f, m.group(1).split(" ")
    for f in sorted(glob.glob("kelimeler/kaynak/*.txt")):
        with open(f, encoding="utf8") as h:
            yield f, (l.split("\t", 1)[0].strip() for l in h if not l.startswith("#"))

def main():
    gor, kel, rapor = set(), [], []
    for f, it in kaynaklar():
        n0 = len(kel)
        for w in it:
            w = w.strip().replace("I", "ı").replace("İ", "i").lower()
            if len(w) < 2 or len(w) > 30 or w in gor or TUHAF.search(w): continue
            if any(c not in gi for c in w): continue
            gor.add(w); kel.append(w)
        rapor.append((f, len(kel) - n0))
    del gor
    print("toplam", len(kel)); [print(" ", f, n) for f, n in rapor]

    def maske(w):
        m = 0
        for c in w: m |= 1 << gi[c]
        return m

    os.makedirs("kelimeler/p", exist_ok=True)
    for f in glob.glob("kelimeler/p/*.bin"): os.remove(f)
    dosyalar, katmanlar, ozet = [], [], hashlib.sha1()
    alt = 0
    for ust in KATMAN:
        if alt >= len(kel): break
        parca = kel[alt:ust]; alt = ust
        kova = {}
        for w in parca: kova.setdefault(maske(w), []).append(w)
        # küçük kovaları en yüksek grubunu atarak alt maskeye kat (büyükten küçüğe, zincirleme)
        for m in sorted(kova, reverse=True):
            if m in kova and len(kova[m]) < EN_AZ and m & (m - 1):
                hedef = m & ~(1 << (m.bit_length() - 1))
                kova.setdefault(hedef, []).extend(kova.pop(m))
        bloklar, buf, dno = [], bytearray(), len(dosyalar)
        def yaz():
            nonlocal buf, dno
            ad = "p/%d-%d.bin" % (len(katmanlar), len(dosyalar) - dno)
            open("kelimeler/" + ad, "wb").write(buf); ozet.update(buf); dosyalar.append(ad); buf = bytearray()
        for m in sorted(kova):
            z = zlib.compress("\n".join(kova[m]).encode("utf8"), 9)
            if buf and len(buf) + len(z) > DOSYA_SINIR: yaz()
            bloklar.append([m, len(dosyalar), len(buf), len(z), len(kova[m])]); buf += z
        if buf: yaz()
        katmanlar.append(bloklar)
    surum = ozet.hexdigest()[:10]
    havuz = {"surum": surum, "gruplar": GRUPLAR, "toplam": len(kel), "dosyalar": dosyalar, "katman": katmanlar}
    open("kelimeler/p/dizin.json", "w", encoding="utf8").write(json.dumps(havuz, separators=(",", ":"), ensure_ascii=False))
    eski = {}
    try: eski = json.loads(re.search(r"KUTUPHANE_BILGI = (\{.*?\});", open("kelimeler/bilgi.js", encoding="utf8").read()).group(1))
    except Exception: pass
    kb = {"toplam": len(kel), "parca": len(glob.glob("kelimeler/k[0-9][0-9].js")), "surum": eski.get("surum", 1)}
    open("kelimeler/bilgi.js", "w", encoding="utf8").write(
        "/* Kelime kütüphanesi bilgisi ve harf dizini (otomatik üretildi: araclar/havuz-kur.py — elle düzenleme).\n"
        "   Kaynak: OpenSubtitles 2018 tr sıklık listesi, Hermit Dave FrequencyWords (CC BY-SA 4.0) https://github.com/hermitdave/FrequencyWords ;\n"
        "   doğrulama ve sözlük kökleri: Zemberek-NLP (Apache 2.0) https://github.com/ahmetaa/zemberek-nlp ; ek kaynaklar: kelimeler/kaynak/ (her dosyanın başındaki nota bakın).\n"
        "   Kaynak dosyası sayısı: %d, harf dizini: kelimeler/p/ */\n" % len(rapor) +
        "window.KUTUPHANE_BILGI = " + json.dumps(kb) + ";\n"
        "window.HAVUZ_SURUM = " + json.dumps({"surum": surum, "toplam": len(kel)}) + ";\n")
    print("sürüm", surum, "dosya", len(dosyalar), "blok", sum(len(k) for k in katmanlar),
          "bayt", sum(os.path.getsize("kelimeler/" + d) for d in dosyalar), "dizin", os.path.getsize("kelimeler/p/dizin.json"))

if __name__ == "__main__":
    main()
