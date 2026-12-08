/* ===================== Anlamlı metin üretimi =====================
   Rastgele harf grupları ve sözde kelimeler yerine anlamlı Türkçe metin verir.
   Kaynak: paragraflar.js (PARAGRAF_HAM, KISITLI_CUMLELER) + icerik.js cümleleri + zayıf harf cümleleri.

   anlamliMetin({ izinli, odak, uzunluk, icerir }):
   - izinli yoksa: paragraflar sırayla, cümle bütünlüğü bozulmadan (bir paragrafın cümleleri ardışık gelir).
   - izinli varsa (derslerde yalnız açık harfler): bütün harfleri açık olan cümleler; bir paragrafta art arda
     yazılabilen cümleler birlikte gelir. Yetmezse metinlerden alınmış en az 3 kelimelik gerçek kelime dizileri,
     o da yetmezse sık kullanılan gerçek kelimeler. Hiç gerçek kelime yoksa (ilk tuş tanıma adımı gibi) null döner
     ve eski harf alıştırması kullanılır.
   - odak: yeni ya da zayıf harfler; bu harfleri çok içeren cümleler daha sık seçilir.
   metin() bu dosyada sarılır, böylece dersler, günlük plan ve diğer çağrılar kendiliğinden anlamlı metin alır.
   uygulama.js'ten SONRA, uyarlanan-metin.js'ten ÖNCE yüklenir. */
(function () {
  "use strict";
  const harfMi = c => /\p{L}/u.test(c);
  const bol = t => String(t || "").split(/(?<=[.!?;:…])\s+|\n+/).map(duz).filter(s => s.length > 1);
  let PAR = null, TEK = null;
  function kaynak() {
    if (PAR) return;
    PAR = (window.PARAGRAF_HAM || []).map(p => bol(p.metin)).filter(a => a.length);
    const tek = new Set();
    (window.KISITLI_CUMLELER || []).forEach(s => tek.add(duz(s)));
    (IC.cumleler || []).forEach(s => tek.add(duz(s)));
    if (window.ZAYIF_CUMLELER) Object.values(ZAYIF_CUMLELER).forEach(l => (l || []).forEach(s => tek.add(duz(s))));
    TEK = [...tek].filter(s => s.length > 3);
  }
  const yogunluk = (t, odak) => {
    if (!odak.length) return 0;
    let n = 0; for (const c of t) if (odak.includes(c)) n++;
    return n / Math.max(1, t.replace(/ /g, "").length);
  };
  /* Ağırlıklı, tekrarsız seçim: yakın zamanda yazılanlar ve odak harfi az olanlar geride kalır */
  function sirala(birimler, odak) {
    return birimler.map(b => {
      let w = Math.random() * (1 + 12 * yogunluk(b.t, odak));
      if (SON.var(b.t)) w *= 0.15;
      return { b, w };
    }).sort((x, y) => y.w - x.w).map(x => x.b);
  }
  function topla(birimler, hedef, odak) {
    const out = []; let n = 0, tur = 0;
    while (n < hedef && birimler.length && tur < 6) {
      for (const b of sirala(birimler, odak)) {
        for (const s of b.c) {
          if (n >= hedef) break;
          if (n > 0 && n + s.length > hedef * 1.6 && n >= hedef * 0.6) break;
          out.push(s); n += s.length + 1;
        }
        if (n >= hedef) break;
      }
      tur++;
    }
    return out.join(" ");
  }
  const onbellek = new Map();
  /* Kütüphanedeki ünlem/ses kelimeleri (aa, hah, aah) ve hoş olmayan birkaç kelime ders metnine girmez */
  const KOTU = /^(.)\1|(.)\2\2|^(ha|hı|he)(ha|hı|he)$/u, YASAK = new Set(["salak", "kaka", "aptal", "lan", "gerizekalı", "hah", "ahh", "kiş", "iğrenç", "çirkin", "salaklık", "kahrolası", "lanet"]);
  function kisitliBirimler(izinli, icerir) {
    const anahtar = izinli + "|" + (icerir || "") + "|" + IC.kelimeler.length;
    if (onbellek.has(anahtar)) return onbellek.get(anahtar);
    const ok = s => uygun(s, izinli);
    const ic = t => !icerir || [...icerir].some(c => t.includes(c));
    const cumle = [], parca = [], gor = new Set();
    const ekle = (liste, c) => { const t = c.join(" "); if (!gor.has(t) && ic(t)) { gor.add(t); liste.push({ t, c }); } };
    PAR.forEach(p => {
      let run = [];
      p.forEach(s => { if (ok(s)) run.push(s); else { if (run.length) ekle(cumle, run); run = []; } });
      if (run.length) ekle(cumle, run);
    });
    TEK.forEach(s => { if (ok(s)) ekle(cumle, [s]); });
    /* Gerçek metinden alınmış, en az 3 kelimelik yazılabilir kelime dizileri */
    PAR.flat().concat(TEK).forEach(s => {
      if (ok(s)) return;
      let run = [];
      const bitir = () => { if (run.length >= 3) ekle(parca, [run.join(" ")]); run = []; };
      s.split(" ").forEach(w => { if (ok(w)) run.push(w); else bitir(); });
      bitir();
    });
    /* Gerçek kelimeler: önce sık kelimeler (çekirdek), sonra 1 milyonluk kütüphanede açık harflerle yazılabilen tüm kelimeler (harf-dizin.js) */
    let dizinK = [];
    if (window.HARF_DIZIN) { HARF_DIZIN.hazirla(izinli); dizinK = HARF_DIZIN.kelimeler(izinli); }
    const kaynakK = (window.KUTUPHANE && KUTUPHANE.cekirdek && KUTUPHANE.cekirdek.length ? KUTUPHANE.cekirdek : []).concat(IC.kelimeler || [], dizinK);
    const kel = [...new Set(kaynakK)].filter(w => w.length >= 2 && w.length <= 12 && ok(w) && ic(w) && /[aeıioöuü]/.test(w) && !KOTU.test(w) && !YASAK.has(w)).slice(0, 5000);
    const r = { cumle, parca, kel };
    onbellek.set(anahtar, r);
    return r;
  }
  const uzunluk = l => l.reduce((t, b) => t + b.t.length + 1, 0);

  window.anlamliMetin = function (o) {
    o = o || {};
    kaynak();
    const hedef = o.uzunluk || 60, izinli = o.izinli || null, icerir = o.icerir || "";
    const odak = [...(o.odak || "")].filter(harfMi);
    if (!izinli) {
      let p = PAR.map(c => ({ t: c.join(" "), c }));
      if (icerir) { const f = p.filter(b => [...icerir].some(c => b.t.includes(c))); if (f.length >= 3) p = f; }
      return p.length ? topla(p, hedef, odak) : null;
    }
    const B = kisitliBirimler(izinli, icerir);
    /* Yeterince tam cümle varsa yalnız cümleler */
    if (B.cumle.length >= 6 && uzunluk(B.cumle) >= Math.max(hedef, 200)) return topla(B.cumle, hedef, odak);
    /* Değilse: cümleler + gerçek kelime dizileri + gerçek kelimeler */
    let birim = B.cumle.concat(B.parca);
    if (birim.length < 6 || uzunluk(birim) < hedef) {
      if (!birim.length && B.kel.length < 8) return null;
      const kel = B.kel;
      const kelOdak = odak.length ? kel.filter(w => [...w].some(c => odak.includes(c))) : [];
      const gruplar = [];
      for (let i = 0; i < 40 && kel.length; i++) {
        const g = []; const say = 3 + Math.floor(Math.random() * 3);
        for (let j = 0; j < say; j++) g.push(odak.length && Math.random() < 0.6 ? (rnd(kelOdak) || rnd(kel)) : rnd(kel));
        gruplar.push({ t: g.join(" "), c: [g.join(" ")] });
      }
      birim = birim.concat(gruplar);
    }
    return birim.length ? topla(birim, hedef, odak) : null;
  };

  const eskiMetin = window.metin;
  window.metin = function (o) {
    o = o || {};
    try {
      const rakam = [...(o.yeni || "")].filter(c => /\d/.test(c));
      /* Rakam dersinde ilk "tanı" adımı (izinli yalnız rakam + f j) eski alıştırma ile kalır */
      if (rakam.length && o.izinli && ![...o.izinli].some(c => /\p{L}/u.test(c) && !"fj".includes(c))) return eskiMetin.apply(this, arguments);
      let r = anlamliMetin({ izinli: o.izinli, odak: o.yeni, uzunluk: o.uzunluk, icerir: o.icerir });
      /* Rakam dersleri: anlamlı metnin arasına öğrenilen rakamlardan sayılar girer */
      if (r && rakam.length) r = r.split(" ").map((w, i) => i % 3 === 2 ? w + " " + Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => rnd(rakam)).join("") : w).join(" ");
      if (r && r.length >= 3) return r;
    } catch (e) { console.warn("anlamliMetin", e); }
    return eskiMetin.apply(this, arguments);
  };
  /* Kelime kütüphanesi yüklenince önbellek tazelenir */
  window.addEventListener("kutuphane", () => onbellek.clear());
  window.addEventListener("harfdizin", () => onbellek.clear());
})();
