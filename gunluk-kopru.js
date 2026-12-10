/* Günlük hayat köprüsü: bilgisayardaki "On Parmak Günlük" programından veri okur.
   Program yalnız bu bilgisayarda http://127.0.0.1:47210/veri adresini açar; site oradan
   okur, save.gunluk'a işler, store() ile Drive'a gider. İnternete hiçbir şey gönderilmez.

   Diğer modüller için:
     window.gunlukVeri      -> her zaman güncel save.gunluk (program kapalıyken Drive'daki son kopya) ya da null
     window.gunlukDurum     -> "kapali-ayar" | "bekleniyor" | "bagli" | "program-yok"
     "gunluk" olayı         -> document üzerinde (window'a da kabarır), detail = gunlukVeri
     GunlukKopru.cek()      -> hemen yeniden oku (sekme açılınca / ayar açılınca çağır); Promise<bool>
   Biçim VERI.md ile aynı: gunler = {"YYYY-MM-DD": {vurus, karakter, geriSilme, sn, wpm, enIyiWpm,
   dogruluk, saat, tus, uygulama}}, hataliKelimeler = [{k, n, son}], anlik = {wpm, yaziyor}.
   Ek alan: alindi (sitenin son okuduğu an, ms). GunlukKopru.gunDizisi(gunler) diziye çevirir.
   Okuma yalnız save.ayar.gunlukHayat === true iken yapılır (Chrome yerel ağ izni sorusu
   programı kurmamış ziyaretçilere çıkmasın diye). Biçim: gunluk-yazim/VERI.md */
(function () {
  const ADRES = "http://127.0.0.1:47210/veri";
  const ARALIK = 5 * 60 * 1000, EN_AZ = 30 * 1000, GUN_SINIRI = 400;
  let son = 0, suruyor = null;
  window.gunlukDurum = "bekleniyor";

  Object.defineProperty(window, "gunlukVeri", { configurable: true, get: () => (save && save.gunluk) || null });

  const acik = () => !!(save && save.ayar && save.ayar.gunlukHayat === true);
  function haber() {
    try { document.dispatchEvent(new CustomEvent("gunluk", { bubbles: true, detail: window.gunlukVeri })); } catch (e) {}
  }

  /* gunler hem dizi [{tarih,...}] hem nesne {"YYYY-MM-DD": {...}} gelebilir; diziye çevir. */
  function gunDizisi(g) {
    if (Array.isArray(g)) return g.filter(x => x && x.tarih);
    if (g && typeof g === "object") return Object.keys(g).map(t => Object.assign({ tarih: t }, g[t]));
    return [];
  }
  /* Sonuç VERI.md'deki gibi güne göre anahtarlı nesne. Aynı gün iki kaynakta varsa daha çok
     vuruşlu olan kalır (program o günün tamamını verir; başka bilgisayarın günü ezilmesin). */
  function gunBirlestir(eski, yeni) {
    const m = new Map();
    for (const d of gunDizisi(eski)) m.set(d.tarih, d);
    for (const d of gunDizisi(yeni)) { const o = m.get(d.tarih); if (!o || (+d.vurus || 0) >= (+o.vurus || 0)) m.set(d.tarih, d); }
    const out = {};
    for (const d of [...m.values()].sort((a, b) => (a.tarih < b.tarih ? -1 : 1)).slice(-GUN_SINIRI)) {
      const k = Object.assign({}, d); delete k.tarih; out[d.tarih] = k;
    }
    return out;
  }
  /* hataliKelimeler: kelimeye göre birleşir, n büyük olan / son yeni olan kalır; en yeni önce, en fazla 300. */
  function kelimeBirlestir(eski, yeni) {
    const m = new Map();
    for (const x of [...(Array.isArray(eski) ? eski : []), ...(Array.isArray(yeni) ? yeni : [])]) {
      if (!x || !x.k) continue; const o = m.get(x.k);
      m.set(x.k, o ? { k: x.k, n: Math.max(+o.n || 0, +x.n || 0), son: Math.max(+o.son || 0, +x.son || 0) } : x);
    }
    return [...m.values()].sort((a, b) => (+b.son || 0) - (+a.son || 0)).slice(0, 300);
  }
  const DEGISKEN = { alindi: 0, guncellendi: 0, guncel: 0, anlik: 0 };

  function isle(v) {
    if (!v || typeof v !== "object") return false;
    const eski = save.gunluk || {};
    const yeni = Object.assign({}, eski, v);
    yeni.gunler = gunBirlestir(eski.gunler, v.gunler);
    yeni.hataliKelimeler = kelimeBirlestir(eski.hataliKelimeler, v.hataliKelimeler);
    yeni.alindi = Date.now();
    /* anlık hız her okumada değişir; yalnız ölçüm değiştiyse Drive'a yaz */
    const fark = JSON.stringify(Object.assign({}, yeni, DEGISKEN)) !== JSON.stringify(Object.assign({}, eski, DEGISKEN));
    save.gunluk = yeni;
    if (fark) store(); /* localStorage + Drive */
    else try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
    return true;
  }

  /* Ayarlar'daki kutu programa iletilir: program ölçümü yalnız açık komutla başlatır (varsayılan kapalı). */
  function olcum(acikMi) {
    return fetch(ADRES.replace(/veri$/, "ayar"), { method: "POST", mode: "cors", credentials: "omit", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ olcum: !!acikMi }), targetAddressSpace: "loopback" })
      .then(r => r.ok).catch(() => false);
  }

  function cek(zorla) {
    if (!acik()) { window.gunlukDurum = "kapali-ayar"; return Promise.resolve(false); }
    if (suruyor) return suruyor;
    if (!zorla && Date.now() - son < EN_AZ) return Promise.resolve(window.gunlukDurum === "bagli");
    son = Date.now();
    const ac = new AbortController(), zm = setTimeout(() => ac.abort(), 2500);
    suruyor = fetch(ADRES, { cache: "no-store", mode: "cors", credentials: "omit", signal: ac.signal, targetAddressSpace: "loopback" })
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(v => { isle(v); window.gunlukDurum = "bagli"; if (v && v.kapali === true) olcum(true); return true; })
      .catch(() => { window.gunlukDurum = "program-yok"; return false; })
      .finally(() => { clearTimeout(zm); suruyor = null; haber(); });
    return suruyor;
  }

  /* Drive'dan daha yeni kayıt gelince save tümden değişir; bu cihazda okunmuş günler kaybolmasın. */
  if (typeof birlestir === "function") {
    const asil = birlestir;
    window.birlestir = birlestir = function (uzak) {
      const once = save.gunluk;
      asil(uzak);
      if (once && save.gunluk !== once) {
        const u = save.gunluk || {};
        save.gunluk = Object.assign({}, once, u, { gunler: gunBirlestir(once.gunler, u.gunler), hataliKelimeler: kelimeBirlestir(once.hataliKelimeler, u.hataliKelimeler) });
      }
      setTimeout(haber, 0);
    };
  }

  window.GunlukKopru = { cek: () => cek(true), olcum, adres: ADRES, gunDizisi };

  function basla() {
    haber(); /* Drive/yerel kopya hemen görünsün */
    cek(true);
    setInterval(() => { if (!document.hidden) cek(false); }, ARALIK);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) cek(false); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})();
