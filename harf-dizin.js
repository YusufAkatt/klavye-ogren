/* ===================== Harf dizini: seçilen harflerle yazılabilen TÜM kütüphane kelimeleri =====================
   1 milyonluk kütüphane (kelimeler/k*.js) bir de harf dizini olarak kelimeler/h/ klasöründe durur:
   kelimeler, içerdikleri harflerin klavye bölgesine göre (6 grup: sol/sağ ana, üst, alt) 64 kovaya ayrılmış,
   her kova sıklık sırasıyla ~250 KB'lık parçalara bölünmüştür (araclar/harf-dizin-kur.py üretir).
   Harf seçilince yalnız o harflerin dokunduğu bölgelerin kovaları, en sık kelimelerden başlayarak indirilir;
   seçilen harfler DIŞINDA harf içeren hiçbir kelime alınmaz.

   HARF_DIZIN.hazirla(harf) -> Promise   (arka planda indirir; bitince / ilerledikçe "harfdizin" olayı)
   HARF_DIZIN.kelimeler(harf) -> dizi    (şu ana kadar bulunanlar, kabaca sıklık sırasında; yoksa [])
   Oyunlar (harf-secici.js), ders metinleri (anlamli-metin.js) ve akıllı mod bunu kullanır. */
(function () {
  "use strict";
  const B = window.HARF_DIZIN_BILGI; if (!B) return;
  const HEDEF = 80000;               /* bu kadar kelime bulununca indirmeyi bırak (geniş seçimlerde gereksiz indirme olmasın) */
  const gi = {}; B.gruplar.forEach((g, i) => [...g].forEach(c => gi[c] = i));
  const TUHAF = /(.)\1\1|^(.)\2/u; /* aaa, hmmm, aah gibi ses kelimeleri */
  const gelen = {}, sonuc = new Map(), bekleyen = new Map();
  window.HARF_PARCA = function (ad, s) { gelen[ad] = s; };

  const anahtar = h => [...new Set([...trLower(String(h || ""))].filter(c => c in gi))].sort().join("");

  function parcaYukle(ad) {
    return new Promise(ok => {
      const sc = document.createElement("script");
      sc.src = "kelimeler/h/" + ad + ".js?v=" + (B.surum || 1); sc.async = true;
      const bit = s => { sc.remove(); delete gelen[ad]; ok(s ? s.split(" ") : []); };
      sc.onload = () => bit(gelen[ad]); sc.onerror = () => bit(null);
      document.head.appendChild(sc);
    });
  }

  let olayZaman = null;
  const olay = () => { clearTimeout(olayZaman); olayZaman = setTimeout(() => window.dispatchEvent(new Event("harfdizin")), 150); };

  function hazirla(harf) {
    const k = anahtar(harf);
    if (!k) return Promise.resolve([]);
    if (sonuc.has(k) && sonuc.get(k).tamam) return Promise.resolve(sonuc.get(k));
    if (bekleyen.has(k)) return bekleyen.get(k);
    const set = new Set(k);
    let gm = 0; [...k].forEach(c => gm |= 1 << gi[c]);
    /* gereken parçalar: kova maskesi seçilen grupların alt kümesi olanlar; en sık kelimeden başlayarak */
    const parcalar = [];
    Object.keys(B.kova).forEach(m => { if ((m & ~gm) === 0) B.kova[m].forEach((p, n) => parcalar.push({ ad: (+m).toString(16).padStart(2, "0") + "-" + n, sira: p[0] })); });
    parcalar.sort((a, b) => a.sira - b.sira);
    const r = []; r.tamam = false; sonuc.set(k, r);
    if (sonuc.size > 8) sonuc.delete(sonuc.keys().next().value);
    const uyar = w => { if (TUHAF.test(w)) return false; for (const c of w) if (!set.has(c)) return false; return true; };
    let i = 0;
    const isci = () => {
      if (i >= parcalar.length || r.length >= HEDEF) return Promise.resolve();
      const p = parcalar[i++];
      return parcaYukle(p.ad).then(a => { for (const w of a) if (uyar(w)) r.push(w); olay(); return isci(); });
    };
    const s = Promise.all([isci(), isci(), isci()]).then(() => { r.tamam = true; bekleyen.delete(k); olay(); return r; });
    bekleyen.set(k, s);
    return s;
  }

  window.HARF_DIZIN = {
    hazirla,
    kelimeler: harf => sonuc.get(anahtar(harf)) || [],
    hazirMi: harf => { const r = sonuc.get(anahtar(harf)); return !!(r && r.tamam); },
    toplam: B.toplam
  };

  /* Önden hazırlık: oyunlarda seçili harfler, öğrenilen harfler ve sıradaki dersin harfleri */
  function onden() {
    try {
      const l = [save.oyunHarf];
      if (typeof ogrenilenIzin === "function") l.push(ogrenilenIzin());
      if (typeof ALL !== "undefined") { const i = ALL.findIndex(x => !save.done[x.id]); if (i >= 0) l.push(ALL[i].izinli); }
      l.filter(Boolean).reduce((p, h) => p.then(() => hazirla(h)), Promise.resolve());
    } catch (e) {}
  }
  const basla = () => setTimeout(onden, 2500);
  if (document.readyState === "complete") basla(); else window.addEventListener("load", basla);
})();
