/* ===================== Kelime havuzu işçisi (arka plan) =====================
   Sayfayı dondurmadan büyük kelime havuzundan seçilen harflerle yazılabilen kelimeleri bulur.
   Web Worker olarak çalışır (harf-dizin.js başlatır); Worker yoksa aynı kod ana sayfada da çalışabilir.

   Veri (araclar/havuz-kur.py üretir):
     kelimeler/p/dizin.json  (her açılışta tazelenir) {surum, gruplar, dosyalar[], katman: [[ [maske, dosyaNo, bayt, uzunluk, adet], ...], ...]}
     kelimeler/p/*.bin       zlib ile sıkıştırılmış bloklar
   - Yalnız maskesi seçilen harf gruplarının alt kümesi olan bloklar gerekir; HTTP Range ile yalnız o baytlar iner.
   - İnen baytlar 32 KB'lık sayfalar halinde Cache Storage'a yazılır (sürüm değişince eskiler silinir):
     ikinci ziyarette ağ hiç kullanılmaz.
   - Katmanlar sık kelimeden seyreğe gider; yeterli kelime bulununca durulur.
   İleti: {tip:"hazirla", anahtar, hedef}  ->  {tip:"parca", anahtar, kelimeler[]} ... {tip:"bitti", anahtar, adet}  */
(function (kok) {
  "use strict";
  const SAYFA = 32768, BOSLUK = 2;   /* aradaki en çok 2 boş sayfa da indirilir: daha az istek */
  let taban = "", surum = "", dizin = null, dizinS = null, onbellek = null, gonder = null;
  const sayfalar = {};    /* "dosya:sayfa" -> Promise<Uint8Array> (bu oturumda) */

  function cacheAc() {
    if (onbellek) return onbellek;
    onbellek = (kok.caches ? caches.open("havuz-" + surum).then(c => {
      caches.keys().then(ks => ks.forEach(k => { if (/^havuz-[0-9a-f]+$/.test(k) && k !== "havuz-" + surum) caches.delete(k); })).catch(() => {});
      return c;
    }) : Promise.resolve(null)).catch(() => null);
    return onbellek;
  }

  /* Dizin her açılışta sunucuya sorulur (değişmediyse 304, birkaç yüz bayt); çevrimdışıysa son kopya */
  function dizinAl() {
    if (dizinS) return dizinS;
    const url = taban + "kelimeler/p/dizin.json";
    const yedek = () => kok.caches ? caches.open("havuz-dizin").then(c => c.match(url)).then(r => { if (!r) throw new Error("dizin yok"); return r.json(); }) : Promise.reject(new Error("dizin yok"));
    return (dizinS = fetch(url, { cache: "no-cache" }).then(r => {
      if (!r.ok) throw new Error("dizin " + r.status);
      if (kok.caches) { const k = r.clone(); caches.open("havuz-dizin").then(c => c.put(url, k)).catch(() => {}); }
      return r.json();
    }).catch(yedek).then(d => {
      d.gi = {}; d.gruplar.forEach((g, i) => { for (const ch of g) d.gi[ch] = i; });
      if (surum !== d.surum) { surum = d.surum; onbellek = null; for (const k in sayfalar) delete sayfalar[k]; }
      return (dizin = d);
    }).catch(e => { dizinS = null; throw e; }));
  }

  /* Bir dosyanın [ilk, son] sayfa aralığını önbellekten ya da tek Range isteğiyle getir */
    function sayfaAraligi(dosya, ilk, son, c) {
    const url = taban + "kelimeler/" + dosya;
    const anahtar = n => url + "?v=" + surum + "&s=" + n;
    const sonuc = [];
    const eksik = [];
    const kontrol = [];
    for (let n = ilk; n <= son; n++) {
      const k = dosya + ":" + n;
      if (sayfalar[k]) { sonuc[n - ilk] = sayfalar[k]; continue; }
      kontrol.push((c ? c.match(anahtar(n)).catch(() => null) : Promise.resolve(null)).then(r => r ? r.arrayBuffer() : null).then(b => {
        if (b) sonuc[n - ilk] = sayfalar[k] = Promise.resolve(new Uint8Array(b)); else eksik.push(n);
      }));
    }
    return Promise.all(kontrol).then(() => {
      eksik.sort((a, b) => a - b);
      /* eksik sayfaları ardışık gruplara ayır, her grup tek istek */
      const gruplar = [];
      eksik.forEach(n => { const g = gruplar[gruplar.length - 1]; if (g && n - g[1] <= 1) g[1] = n; else gruplar.push([n, n]); });
      gruplar.forEach(([a, b]) => {
        const p = fetch(url + "?v=" + surum, { headers: { Range: "bytes=" + a * SAYFA + "-" + ((b + 1) * SAYFA - 1) } }).then(r => {
          if (!r.ok) throw new Error("parça " + r.status);
          return r.arrayBuffer().then(buf => ({ buf: new Uint8Array(buf), tam: r.status === 200 }));
        });
        for (let n = a; n <= b; n++) {
          const k = dosya + ":" + n;
          sonuc[n - ilk] = sayfalar[k] = p.then(({ buf, tam }) => {
            /* sunucu Range desteklemezse tüm dosya gelir (200): doğru dilimi al */
            const bas = tam ? n * SAYFA : (n - a) * SAYFA;
            const s = buf.slice(bas, bas + SAYFA);
            if (c) c.put(anahtar(n), new Response(s)).catch(() => {});
            return s;
          });
          sayfalar[k].catch(() => delete sayfalar[k]);
        }
      });
      return Promise.all(sonuc);
    });
  }

  function ac(bayt) {
    const ds = new DecompressionStream("deflate");
    return new Response(new Blob([bayt]).stream().pipeThrough(ds)).text();
  }

  /* Bir katmandaki gereken blokları indir, aç ve süz */
  function katmanIsle(bloklar, gm, izin, c) {
    const gerek = bloklar.filter(b => (b[0] & ~gm) === 0);
    if (!gerek.length) return Promise.resolve([]);
    const dosyaya = {};
    gerek.forEach(b => (dosyaya[b[1]] = dosyaya[b[1]] || []).push(b));
    const isler = [];
    Object.keys(dosyaya).forEach(dn => {
      const bl = dosyaya[dn].sort((a, b) => a[2] - b[2]);
      /* blokları yakın sayfalara göre kümele */
      const kume = [];
      bl.forEach(b => {
        const a = Math.floor(b[2] / SAYFA), z = Math.floor((b[2] + b[3] - 1) / SAYFA), k = kume[kume.length - 1];
        if (k && a - k.z <= BOSLUK + 1) { k.z = Math.max(k.z, z); k.b.push(b); } else kume.push({ a, z, b: [b] });
      });
      kume.forEach(k => isler.push(sayfaAraligi(dizin.dosyalar[dn], k.a, k.z, c).then(sy => {
        const tam = new Uint8Array((k.z - k.a + 1) * SAYFA); let o = 0;
        sy.forEach(s => { tam.set(s, o); o += s.length; });
        return Promise.all(k.b.map(b => ac(tam.subarray(b[2] - k.a * SAYFA, b[2] - k.a * SAYFA + b[3])).then(t => {
          const out = [];
          for (const w of t.split("\n")) {
            let ok = w.length > 0;
            for (let i = 0; ok && i < w.length; i++) ok = izin[w.charCodeAt(i)] === 1;
            if (ok) out.push(w);
          }
          return out;
        }).catch(() => [])));
      })));
    });
    return Promise.all(isler).then(l => [].concat(...l.map(x => [].concat(...x))));
  }

  const kuyruk = {};
  function hazirla(m) {
    const anahtar = m.anahtar, hedef = m.hedef || 100000;
    if (kuyruk[anahtar]) return kuyruk[anahtar];
    return (kuyruk[anahtar] = dizinAl().then(d => Promise.all([d, cacheAc()])).then(([d, c]) => {
      const izin = new Uint8Array(65536); let gm = 0;
      for (const ch of anahtar) if (ch in d.gi) { izin[ch.charCodeAt(0)] = 1; gm |= 1 << d.gi[ch]; }
      let adet = 0, i = 0;
      const sonraki = () => {
        if (i >= d.katman.length || adet >= hedef) return adet;
        return katmanIsle(d.katman[i++], gm, izin, c).then(l => {
          adet += l.length;
          if (l.length) gonder({ tip: "parca", anahtar, kelimeler: l });
          return sonraki();
        });
      };
      return sonraki();
    }).then(adet => { delete kuyruk[anahtar]; gonder({ tip: "bitti", anahtar, adet }); },
      e => { delete kuyruk[anahtar]; gonder({ tip: "hata", anahtar, hata: String(e && e.message || e) }); }));
  }

  function ileti(m) {
    if (m.tip === "kur") { taban = m.taban || ""; return; }
    if (m.tip === "hazirla") hazirla(m);
  }

  if (typeof WorkerGlobalScope !== "undefined" && kok instanceof WorkerGlobalScope) {
    gonder = m => kok.postMessage(m);
    kok.onmessage = e => ileti(e.data);
  } else {
    /* Worker yoksa: ana sayfada aynı arayüz */
    kok.HavuzIsciYerel = function (cb) { gonder = cb; return { postMessage: m => setTimeout(() => ileti(m), 0) }; };
  }
})(self);
