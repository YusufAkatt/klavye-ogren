/* ===================== Pratik: anlamlı metin =====================
   Pratik bölümündeki bütün metinler anlamlı Türkçe paragraf ve cümlelerden gelir; rastgele harf ya da
   birbirinden kopuk kelime dizisi yazdırılmaz.
   Kaynaklar (hangisi yüklüyse):
     window.PARAGRAF_KONULARI  (paragraflar.js: konulara ayrılmış telifsiz paragraflar)
     ICERIK.pratikKategorileri  (icerik.js; "kelimeler" listesi hariç), ICERIK.paragraflar, ICERIK.cumleler
     ZAYIF_CUMLELER, kısa alıntılar
   window.PA:
     konular()                     → [{id, ad, p:[paragraf]}]
     cumleler()                    → anlamlı cümle havuzu (küçük harf, noktalamasız)
     metin({tur, izinli, uzunluk, konu}) → "paragraf": aynı konudan art arda paragraflar; "cumle": cümleler
     kelimeli(kelimeler, hedef)    → verilen kelimeleri içeren cümleler (sık kelime paketleri için)
   uygulama.js pratikBaslat metin({pratik:true, ...}) çağırır; buradaki sarmalayıcı onu PA.metin'e yollar.
   Yeni konu/paragraf eklemek için paragraflar.js'e (ya da icerik.js pratikKategorileri'ne) yazmak yeter. */
"use strict";
window.PA = (function () {
  const ham = s => String(s == null ? "" : s);
  /* noktalamalı metni cümlelere böl (duz'dan önce) */
  const bol = t => ham(t).replace(/\s+/g, " ").split(/(?<=[.!?…])\s+(?=\S)/u).map(duz).filter(c => c.split(" ").length >= 3);
  let K = null, C = null;

  function konuListesi() {
    const P = window.PARAGRAF_KONULARI;
    const out = [];
    const ekle = (id, ad, liste) => {
      const p = (liste || []).map(x => typeof x === "string" ? x : x && (x.metin || x.m || x.p) || "").filter(Boolean);
      if (!p.length) return;
      let k = out.find(x => x.ad === ad || x.id === id);
      if (!k) out.push(k = { id: String(id), ad, ham: [] });
      p.forEach(x => k.ham.push(x));
    };
    if (Array.isArray(P)) P.forEach((k, i) => ekle(k.id || "k" + i, k.ad || k.baslik || k.konu || "Konu " + (i + 1), k.paragraflar || k.metinler || k.p));
    else if (P && typeof P === "object") Object.keys(P).forEach(id => { const k = P[id]; Array.isArray(k) ? ekle(id, id, k) : ekle(id, k.ad || k.baslik || id, k.paragraflar || k.metinler || k.p); });
    ((IC && IC.pratikKategorileri) || []).forEach(c => { if (c.id !== "kelimeler") ekle(c.id, c.ad, c.ham || c.metinler); });
    if (!out.length && IC && IC.paragraflar && IC.paragraflar.length) ekle("cesitli", "Çeşitli", IC.paragraflar);
    out.forEach(k => { k.p = [...new Set(k.ham.map(duz).filter(x => x.split(" ").length >= 8))]; });
    return out.filter(k => k.p.length);
  }
  function konular() { return K || (K = konuListesi()); }

  function cumleler() {
    if (C) return C;
    const s = new Set();
    const P = window.PARAGRAF_HAM;
    if (Array.isArray(P)) P.forEach(p => bol(typeof p === "string" ? p : p && (p.metin || p.p)).forEach(c => s.add(c)));
    konular().forEach(k => k.ham.forEach(p => { if (/[.!?]/.test(p)) bol(p).forEach(c => s.add(c)); }));
    ((IC && IC.cumleler) || []).forEach(c => { c = duz(c); if (c.split(" ").length >= 3) s.add(c); });
    Object.values(window.ZAYIF_CUMLELER || {}).forEach(a => a.forEach(c => s.add(duz(c))));
    ((window.ALINTILAR && ALINTILAR.metinler) || []).forEach(x => bol(x.metin).forEach(c => { if (c.length <= 160) s.add(c); }));
    return (C = [...s].filter(Boolean));
  }
  /* kaynak dosyalar geç yüklenirse önbelleği yenile */
  /* öğrenilen harflerle pratiğe yetecek kadar tam cümle var mı */
  const yet = {};
  function yeterli(izinli) {
    if (!izinli) return true;
    if (yet[izinli] == null) yet[izinli] = cumleler().filter(c => uygun(c, izinli)).reduce((t, c) => t + c.length, 0) >= 600;
    return yet[izinli];
  }
  function yenile() { K = null; C = null; }

  const tazeOnce = l => { const t = l.filter(x => !SON.var(x)); return shuffle(t).concat(shuffle(l.filter(x => SON.var(x)))); };
  const doldur = (l, hedef) => { const out = []; let n = 0; for (const x of l) { if (n >= hedef) break; out.push(x); n += x.length + 1; } return out; };

  function cumleMetin(hedef, izinli) {
    let h = cumleler();
    if (izinli) {
      const u = h.filter(c => uygun(c, izinli));
      if (u.reduce((t, c) => t + c.length, 0) < hedef * 0.6) return null; /* öğrenilen harflerle yeterli cümle yok */
      h = u;
    }
    let out = doldur(tazeOnce(h), hedef);
    while (out.join(" ").length < hedef && h.length) out = out.concat(doldur(shuffle(h), hedef - out.join(" ").length));
    return out.join(" ");
  }
  function paragrafMetin(hedef, izinli, konu) {
    const ks = konular();
    if (!ks.length) return cumleMetin(hedef, izinli);
    let aday = konu ? ks.filter(k => k.id === konu) : ks;
    if (!aday.length) aday = ks;
    const uy = p => !izinli || uygun(p, izinli);
    const tum = [].concat(...aday.map(k => k.p.filter(uy).map(p => ({ k, p }))));
    if (!tum.length) return null;
    /* bir konudan başla, o konunun paragraflarını art arda ver; bitince başka konuya geç */
    const sira = konu ? aday : shuffle(aday);
    const out = []; let n = 0;
    for (const k of sira) {
      for (const p of tazeOnce(k.p.filter(uy))) { if (n >= hedef) break; out.push(p); n += p.length + 1; }
      if (n >= hedef) break;
    }
    while (n < hedef && out.length) { const p = out[Math.floor(Math.random() * out.length)]; out.push(p); n += p.length + 1; }
    return out.join(" ");
  }
  /* o: {tur:'paragraf'|'cumle', izinli, uzunluk, konu} */
  function metin(o) {
    const hedef = o.uzunluk || 250, izin = o.izinli || null;
    let m = o.tur === "cumle" ? cumleMetin(hedef, izin) : paragrafMetin(hedef, izin, o.konu);
    if (!m && o.tur !== "cumle") m = cumleMetin(hedef, izin);
    /* öğrenilen harflerle yeterli tam cümle yoksa: YALNIZ açık harflerle yazılabilen gerçek kelime ve ifadeler.
       Öğrenilmemiş harf asla gelmez. */
    if (!m && izin) m = kisitli(izin, hedef, o.odak);
    if (!m) m = o.tur === "cumle" ? cumleMetin(hedef, null) : paragrafMetin(hedef, null, o.konu) || cumleMetin(hedef, null);
    SON.metin(m.slice(0, 400));
    return m;
  }

  function kisitli(izin, hedef, odak) {
    let m = null;
    if (typeof window.anlamliMetin === "function") { try { m = window.anlamliMetin({ izinli: izin, odak: odak || "", uzunluk: hedef }); } catch (e) { m = null; } }
    if (!m || !uygun(m, izin)) m = eskiMetin({ tur: "kelime", izinli: izin, yeni: odak || "", uzunluk: hedef });
    if (m && !uygun(m, izin)) m = m.split(" ").filter(w => uygun(w, izin)).join(" "); /* son güvence */
    return m || null;
  }
  /* Sık kelime paketleri: kelimeleri tek tek değil, geçtikleri cümlelerin içinde yazdır */
  function kelimeli(kelimeler, hedef, izin) {
    hedef = hedef || 420;
    if (izin) kelimeler = kelimeler.filter(w => uygun(w, izin));
    const hedefSet = new Set(kelimeler.map(duz));
    if (izin && !hedefSet.size) return kisitli(izin, hedef);
    const puan = cumleler().filter(c => !izin || uygun(c, izin)).map(c => { const w = c.split(" "); const v = new Set(w.filter(x => hedefSet.has(x))); return { c, v, p: v.size / Math.sqrt(w.length) }; })
      .filter(x => x.v.size);
    const kalan = new Set(hedefSet), out = []; let n = 0;
    while (n < hedef && puan.length) {
      /* henüz geçmemiş kelimeleri en çok içeren cümle; biraz rastgelelik */
      let en = null, ep = -1;
      for (const x of puan) { let y = 0; x.v.forEach(w => { if (kalan.has(w)) y++; }); const p = (y + 0.15 * x.v.size) / Math.sqrt(x.c.split(" ").length) + Math.random() * 0.15; if (p > ep) { ep = p; en = x; } }
      if (!en) break;
      puan.splice(puan.indexOf(en), 1);
      out.push(en.c); n += en.c.length + 1; en.v.forEach(w => kalan.delete(w));
    }
    if (!out.length && !izin) return cumleMetin(hedef, null);
    if (izin && n < hedef * 0.5) out.push(...shuffle(kelimeler).slice(0, 30)); /* az cümle bulunduysa paketin açık harfli kelimeleri */
    if (izin && out.join(" ").length < hedef * 0.6) out.push(kisitli(izin, Math.round(hedef * 0.6 - out.join(" ").length)) || "");
    return shuffle(out.filter(Boolean)).join(" ");
  }

  /* metin({pratik:true}) → anlamlı pratik metni (uyarlanan zorluk açıksa onun sarmalayıcısı önce yakalar) */
  const eskiMetin = window.metin;
  window.metin = function (o) {
    if (o && o.pratik && (o.tur === "paragraf" || o.tur === "cumle")) return metin(o);
    return eskiMetin.apply(this, arguments);
  };
  window.addEventListener("load", yenile);
  return { konular, cumleler, metin, kelimeli, yenile, yeterli, kisitli };
})();
