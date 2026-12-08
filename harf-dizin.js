/* ===================== Harf dizini: seçilen harflerle yazılabilen TÜM havuz kelimeleri =====================
   Havuz (kelimeler/k*.js + kelimeler/kaynak/*.txt, milyonlarca kelime) araclar/havuz-kur.py ile
   kelimeler/p/ altında harf gruplarına ve sıklık katmanlarına ayrılmış sıkıştırılmış bloklar olarak durur.
   Asıl iş havuz-isci.js'te, arka plan işçisinde (Web Worker) yapılır: yalnız gereken bloklar
   (HTTP Range ile) iner, açılır, süzülür; inen her şey tarayıcı önbelleğinde kalır. Sayfa donmaz.
   Seçilen harfler DIŞINDA harf içeren hiçbir kelime gelmez.

   HARF_DIZIN.hazirla(harf) -> Promise   (arka planda indirir; ilerledikçe ve bitince "harfdizin" olayı)
   HARF_DIZIN.kelimeler(harf) -> dizi    (şu ana kadar bulunanlar, kabaca sıklık sırasında; yoksa [])
   HARF_DIZIN.hazirMi(harf) -> bool
   Oyunlar (harf-secici.js), ders metinleri (anlamli-metin.js) ve akıllı mod bunu kullanır. */
(function () {
  "use strict";
  const S = window.HAVUZ_SURUM; if (!S || typeof DecompressionStream === "undefined") return;
  const HEDEF = 100000;   /* bu kadar kelime bulununca daha seyrek katmanlara inme */
  const HARFLER = "abcçdefgğhıijklmnoöprsştuüvyzqwx";
  const sonuc = new Map(), bekleyen = new Map();

  const anahtar = h => [...new Set([...trLower(String(h || ""))].filter(c => HARFLER.includes(c)))].sort().join("");

  let olayZaman = null;
  const olay = () => { if (olayZaman) return; olayZaman = setTimeout(() => { olayZaman = null; window.dispatchEvent(new Event("harfdizin")); }, 200); };

  function al(m) {
    const r = sonuc.get(m.anahtar);
    if (m.tip === "parca") { if (r) for (const w of m.kelimeler) r.push(w); olay(); return; }
    if (r) r.tamam = true;
    if (m.tip === "hata" && r) r.hata = m.hata;
    const b = bekleyen.get(m.anahtar); if (b) { bekleyen.delete(m.anahtar); b(r || []); }
    olay();
  }

  const taban = location.href.replace(/[#?].*$/, "").replace(/[^/]*$/, "");
  let isci = null;
  function isciAl() {
    if (isci) return isci;
    try { isci = new Worker("havuz-isci.js?v=" + S.surum); isci.onmessage = e => al(e.data); isci.onerror = () => { isci = yerel(); isci.postMessage({ tip: "kur", taban, surum: S.surum }); bekleyen.forEach((f, k) => isci.postMessage({ tip: "hazirla", anahtar: k, hedef: HEDEF })); }; }
    catch (e) { isci = yerel(); }
    isci.postMessage({ tip: "kur", taban, surum: S.surum });
    return isci;
  }
  /* Worker açılamazsa (eski tarayıcı, file:// açılış) aynı kod ana sayfada */
  function yerel() {
    const y = { kuyruk: [], postMessage(m) { this.kuyruk.push(m); } };
    const sc = document.createElement("script"); sc.src = "havuz-isci.js?v=" + S.surum;
    sc.onload = () => { const g = window.HavuzIsciYerel(al); isci = g; y.kuyruk.forEach(m => g.postMessage(m)); };
    document.head.appendChild(sc);
    return y;
  }

  function hazirla(harf) {
    const k = anahtar(harf);
    if (!k) return Promise.resolve([]);
    const r0 = sonuc.get(k);
    if (r0 && r0.tamam && !r0.hata) return Promise.resolve(r0);
    if (bekleyen.has(k)) return bekleyen.get(k).p;
    const r = []; r.tamam = false; sonuc.delete(k); sonuc.set(k, r);
    if (sonuc.size > 8) { for (const kk of sonuc.keys()) { if (!bekleyen.has(kk)) { sonuc.delete(kk); break; } } }
    let ok; const p = new Promise(x => ok = x);
    const f = v => ok(v); f.p = p; bekleyen.set(k, f);
    isciAl().postMessage({ tip: "hazirla", anahtar: k, hedef: HEDEF });
    return p;
  }

  window.HARF_DIZIN = {
    hazirla,
    kelimeler: harf => sonuc.get(anahtar(harf)) || [],
    hazirMi: harf => { const r = sonuc.get(anahtar(harf)); return !!(r && r.tamam); },
    toplam: S.toplam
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
  const basla = () => setTimeout(onden, 1500);
  if (document.readyState === "complete") basla(); else window.addEventListener("load", basla);
})();
