/* ===================== Büyük kelime kütüphanesi =====================
   Kaynak: OpenSubtitles 2018 Türkçe kelime sıklıkları (Hermit Dave, FrequencyWords, CC BY-SA 4.0),
   her kelime Zemberek (Apache 2.0) biçimbilim çözümleyicisiyle doğrulandı; özel isimler, kısaltmalar,
   küfür/argo ve Türkçe olmayan biçimler ayıklandı. Hepsi küçük harf, noktalamasız.

   Dosyalar kelimeler/ klasöründe, sıklığa göre sıralı parçalar halinde:
   k00.js = en sık kelimeler (çekirdek), k01.js ... = daha seyrek kelimeler.
   Site açılışını yavaşlatmamak için parçalar sayfa açıldıktan sonra arka planda yüklenir:
   - çekirdek her zaman,
   - "geniş" ayarında bir de rastgele bir seyrek parçadan örnek (her birkaç alıştırmada değişir).
   Yüklenenler IC.kelimeler'e eklenir; dersler, pratik, akıllı mod, oyunlar (oyunHavuz/harfHavuz),
   zayıf harf turları hepsi IC.kelimeler'i okuduğu için ayrıca bağlamak gerekmez.
   Yükleme bitince "kutuphane" olayı yayılır, önbellek tutan dosyalar bunu dinler. */
(function () {
  "use strict";
  const BILGI = window.KUTUPHANE_BILGI || { parca: 0, toplam: 0 }; /* kelimeler/bilgi.js */
  const K = window.KUTUPHANE = {
    temel: (IC.kelimeler || []).slice(), cekirdek: [], doner: [], donerParca: null,
    yukleniyor: {}, sayac: 0, ORNEK: 15000, DEGIS: 8,
    toplam: BILGI.toplam, parcaSayisi: BILGI.parca
  };
  const mod = () => (save.ayar && save.ayar.kutuphane) || "genis";
  const gelen = {};
  window.KUTUPHANE_PARCA = function (i, s) { gelen[i] = s; };

  function yukle(i) {
    if (K.yukleniyor[i]) return K.yukleniyor[i];
    return (K.yukleniyor[i] = new Promise((ok, hata) => {
      const sc = document.createElement("script");
      sc.src = "kelimeler/k" + String(i).padStart(2, "0") + ".js?v=" + (BILGI.surum || 1);
      sc.async = true;
      sc.onload = () => { const s = gelen[i]; delete gelen[i]; sc.remove(); delete K.yukleniyor[i]; s ? ok(s.split(" ")) : hata(new Error("boş parça " + i)); };
      sc.onerror = () => { sc.remove(); delete K.yukleniyor[i]; hata(new Error("parça yüklenemedi " + i)); };
      document.head.appendChild(sc);
    }));
  }

  function ornek(a, n) {
    if (a.length <= n) return a;
    const b = a.slice(); for (let i = 0; i < n; i++) { const j = i + Math.floor(Math.random() * (b.length - i)); [b[i], b[j]] = [b[j], b[i]]; }
    return b.slice(0, n);
  }

  function birlestir() {
    const m = mod(), s = new Set(K.temel);
    if (m !== "kapali") K.cekirdek.forEach(w => s.add(w));
    if (m === "genis") K.doner.forEach(w => s.add(w));
    IC.kelimeler = [...s];
    /* önbellekleri boşalt (harf-secici.js) */
    try { _harfKelimeler = null; Object.keys(_harfOnbellek).forEach(k => delete _harfOnbellek[k]); } catch (e) {}
    window.dispatchEvent(new Event("kutuphane"));
  }

  function donerYenile() {
    if (mod() !== "genis" || K.parcaSayisi < 2) return Promise.resolve();
    /* sık parçalar daha çok gelsin (ağırlık 1/√i), en seyrek parçalar da arada bir */
    const ag = []; let top = 0; for (let j = 1; j < K.parcaSayisi; j++) if (j !== K.donerParca || K.parcaSayisi <= 2) { top += 1 / Math.sqrt(j); ag.push([j, top]); }
    const r = Math.random() * top, i = (ag.find(x => x[1] >= r) || ag[ag.length - 1])[0];
    return yukle(i).then(a => { K.doner = ornek(a.filter(w => !SON.var(w)), K.ORNEK); K.donerParca = i; birlestir(); }).catch(() => {});
  }

  K.yenile = function () {
    if (mod() === "kapali") { birlestir(); return Promise.resolve(); }
    const c = K.cekirdek.length ? Promise.resolve() : yukle(0).then(a => { K.cekirdek = a; birlestir(); });
    return c.then(() => mod() === "genis" && !K.doner.length ? donerYenile() : birlestir()).catch(() => {});
  };
  K.durum = () => ({ yuklu: IC.kelimeler.length, toplam: K.toplam, parca: K.donerParca });

  /* birkaç alıştırmada bir seyrek parçayı değiştir: hep yeni kelimeler gelsin */
  const eskiYaz = window.yazBaslat;
  window.yazBaslat = function (o) {
    if (o && o.mod !== "sinav" && ++K.sayac % K.DEGIS === 0) setTimeout(donerYenile, 1500);
    return eskiYaz.apply(this, arguments);
  };

  /* Ayarlar: kütüphane genişliği */
  const eskiAyarlar = window.ayarlar;
  window.ayarlar = function () {
    eskiAyarlar.apply(this, arguments);
    const form = app.querySelector(".form"); if (!form) return;
    const m = mod(), op = [["genis", "Geniş: sık kelimeler + her seferinde değişen seyrek kelimeler"], ["sik", "Yalnız sık kelimeler"], ["kapali", "Yalnız ders kelimeleri"]];
    const say = n => n ? n.toLocaleString("tr") : "?";
    form.insertAdjacentHTML("beforeend", '<label><span>Kelime kütüphanesi<small>' + say(K.toplam) + ' kelimelik Türkçe kütüphane; şu an ' + say(IC.kelimeler.length) + ' kelime kullanımda</small></span>' +
      '<select onchange="ayarYaz(\'kutuphane\',this.value);KUTUPHANE.yenile().then(()=>{if(aktif===\'ayarlar\')ayarlar()})">' +
      op.map(([v, t]) => '<option value="' + v + '"' + (m === v ? " selected" : "") + ">" + t + "</option>").join("") + "</select></label>");
  };

  const basla = () => setTimeout(K.yenile, 400);
  if (document.readyState === "complete") basla(); else window.addEventListener("load", basla);
})();
