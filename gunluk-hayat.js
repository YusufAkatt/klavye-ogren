/* Günlük hayat sekmesi
   Windows programının (gunluk-yazim) ölçtüğü, site dışında her yerde yapılan yazımı gösterir.
   Veri kaynağı: window.gunlukVeri ve/veya window 'gunluk' olayı (detail = veri). Biçim: gunluk-yazim/VERI.md.
   Beklenen (esnek): { surum, guncel, gunler:[{ tarih:"YYYY-AA-GG", vurus, hata, sureSn, kelime, hiz?, dogruluk?,
                      tuslar:{ "a":{ n, hata, ms } }, saatler:{ "14": vuruş } }] }
   Veriyi gunluk-kopru.js tutar (save.gunluk, Drive'a gider); burası yalnız okur ve çizer.
   Ayar: save.ayar.gunlukHayat. undefined = henüz kurulmadı (sekme kurulum çağrısı gösterir, programa bağlanılmaz),
   true = programdan veri al (köprü bağlanır), false = kullanıcı kapattı (sekme gizli, veri yok sayılır).
   Kanca: yalnız bu dosya; SAYFALAR'a Analiz'den sonra eklenir, ayarlar() sarılır. */
(function () {
    const INDIR = "https://github.com/YusufAkatt/klavye-ogren/releases/latest";
  let veri = null, ornek = false, aralik = 7;

  const acik = () => save.ayar.gunlukHayat === true;   /* programdan veri alma açık mı */
  const gizli = () => save.ayar.gunlukHayat === false; /* kullanıcı özelliği kapattı: sekme de gizli */
  const sayi = v => (typeof v === "number" && isFinite(v) ? v : 0);
  const kacis = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Veriyi düzenle (gunluk-yazim/VERI.md biçimi; eski/dizi biçim de kabul) ---------- */
  function duzenle(v) {
    if (!v || typeof v !== "object") return null;
    const ham = Array.isArray(v) ? v : Array.isArray(v.gunler) ? v.gunler : v.gunler && typeof v.gunler === "object" ? Object.keys(v.gunler).map(t => Object.assign({ tarih: t }, v.gunler[t])) : [];
    const gunler = ham.filter(g => g && /^\d{4}-\d{2}-\d{2}$/.test(g.tarih)).map(g => {
      const karakter = sayi(g.karakter) || sayi(g.vurus), hata = sayi(g.geriSilme) || sayi(g.hata), sureSn = sayi(g.sn) || sayi(g.sureSn);
      const kelime = sayi(g.kelime) || Math.round(karakter / 5);
      const hiz = sayi(g.wpm) || sayi(g.hiz) || (sureSn > 0 ? Math.round(kelime / (sureSn / 60)) : 0);
      const dogruluk = g.dogruluk != null ? Math.round(sayi(g.dogruluk)) : karakter ? Math.max(0, Math.round(100 * (karakter - hata) / karakter)) : 0;
      return { tarih: g.tarih, vurus: karakter, hata, sureSn, kelime, hiz, enIyi: sayi(g.enIyiWpm), dogruluk, tuslar: g.tus || g.tuslar || {}, saatler: g.saat || g.saatler || {}, uygulama: g.uygulama || {} };
    }).filter(g => g.vurus > 0 || g.sureSn > 0).sort((a, b) => a.tarih < b.tarih ? -1 : 1);
    return { guncel: sayi(v.guncellendi) || sayi(v.alindi) || sayi(v.guncel) || 0, anlik: v.anlik || null, olcumAcik: v.olcumAcik !== false, kapali: v.kapali === true, gunler };
  }
  const kopru = () => window.GunlukKopru;
  function al(v, ciz) {
    if (!acik()) return;
    const d = duzenle(v); if (!d) return;
    veri = d; ornek = false;
    if (ciz !== false && aktif === "gunlukHayat" && !S && !ZS) gunlukHayat();
  }
  function tazele(ciz) { if (acik() && window.gunlukVeri) al(window.gunlukVeri, ciz); }
  tazele();
  document.addEventListener("gunluk", e => al(e.detail || window.gunlukVeri));
  window.addEventListener("load", () => setTimeout(tazele, 300));
  function cek() {
    const K = kopru(); if (!K || !K.cek || !acik()) return Promise.resolve(false);
    return Promise.resolve(K.cek()).then(ok => { tazele(); return ok; }).catch(() => false);
  }

  /* ---------- Örnek veri (program yokken önizleme) ---------- */
  function ornekVeri() {
    const harfler = "asdfjklşieanrtyuogüıcçmbvzöphğ".split(""), gunler = [];
    let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let i = 29; i >= 0; i--) {
      const t = new Date(Date.now() - i * 864e5), sureSn = Math.round(900 + rnd() * 2700), hiz = Math.round(28 + (29 - i) * 0.35 + rnd() * 6);
      const kelime = Math.round(hiz * sureSn / 60), vurus = kelime * 5, hata = Math.round(vurus * (0.09 - (29 - i) * 0.0012 + rnd() * 0.02)), tuslar = {}, saatler = {};
      harfler.forEach((h, j) => { const n = Math.round(vurus / harfler.length * (0.4 + rnd())); tuslar[h] = { n, hata: Math.round(n * (j > 18 ? 0.12 : 0.04) * (0.5 + rnd())), ms: Math.round(170 + j * 6 + rnd() * 60) }; });
      [9, 10, 11, 14, 15, 16, 20, 21].forEach(s => { saatler[s] = Math.round(sureSn / 8 * (0.5 + rnd())); });
      gunler.push({ tarih: dayStr(t), vurus, hata, sureSn, kelime, tuslar, saatler, enIyiWpm: hiz + 12, uygulama: { "winword.exe": Math.round(sureSn * 0.45), "WhatsApp.exe": Math.round(sureSn * 0.3), "chrome.exe": Math.round(sureSn * 0.25) } });
    }
    return duzenle({ gunler });
  }

  /* ---------- Sayfa ---------- */
  const sure = sn => sn >= 3600 ? Math.floor(sn / 3600) + " sa " + Math.round(sn % 3600 / 60) + " dk" : Math.round(sn / 60) + " dk";
  const tarihYaz = t => new Date(t + "T12:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" });
  const stat = (b, s) => '<div class="stat"><b>' + b + "</b><span>" + s + "</span></div>";

  function durumYazi() {
    const d = window.gunlukDurum;
    if (!acik()) return "";
    return d === "program-yok" ? "Program bulunamadı. Kurulu ve çalışıyor mu? Saatin yanındaki simge alanına bak." : d === "bekleniyor" ? "Programa bağlanılıyor…" : d === "bagli" ? "Program bağlı, henüz ölçüm yok. Biraz yazıp bu sayfaya dön." : "";
  }
  let denendi = false;
  function kurulumHTML() {
    return '<section class="panel glass"><h1>Günlük hayat</h1>' +
      '<p>Bu sekme, sitenin dışında, bilgisayarında her yerde (Word, WhatsApp, e-posta, oyunlar…) yazdıklarını ölçer: günlük hızın, doğruluğun, en çok zorlandığın tuşlar ve ne kadar süre yazdığın.</p>' +
      '<p class="muted">Bunun için küçük bir Windows programı gerekiyor. Program yazdığın metni kaydetmez; yalnız sayıları (hız, hata, tuş süreleri) tutar ve bu siteye gönderir.</p>' +
      '<div class="hint" style="margin:12px 0;line-height:1.6;text-align:left"><b>Kurulum</b><br>1. Aşağıdaki düğmeyle programı indir.<br>2. İndirilen dosyayı çalıştır (Windows uyarı verirse “Ek bilgi” → “Yine de çalıştır”).<br>3. Program saatin yanındaki simge alanında çalışır; bu sayfayı yenilediğinde verilerin burada görünür.</div>' +
      '<div class="btns"><button class="primary" onclick="window.open(\'' + INDIR + '\',\'_blank\',\'noopener\')">Programı indir (Windows)</button><button onclick="gunlukBaglan()">Programı kurdum, bağlan</button><button onclick="gunlukOrnek()">Örnek veriyle bak</button>' + (window.gunlukKurulum ? '<button onclick="gezin(\'gunlukKurulum\')">Ayrıntılı kurulum rehberi</button>' : "") + "</div>" +
      '<p id="gunlukDurum" class="muted" style="margin-top:10px">' + durumYazi() + "</p>" +
      '<p class="muted" style="margin-top:14px;font-size:.85rem">İstemezsen bu sekmeyi Ayarlar’dan kapatabilirsin.</p></section>';
  }

  function zorTuslar(gunler) {
    const t = {};
    gunler.forEach(g => Object.keys(g.tuslar).forEach(k => {
      if (/\s/.test(k)) return; /* boşluk, Enter, Tab tabloda boş satır olur */
      const x = g.tuslar[k] || {}, n = sayi(x.n); if (!n) return;
      const a = t[k] || (t[k] = { n: 0, hata: 0, msTop: 0 });
      a.n += n; a.hata += sayi(x.hata); a.msTop += sayi(x.ms) * n;
    }));
    const L = Object.keys(t).filter(k => t[k].n >= 20).map(k => ({ k, n: t[k].n, oran: t[k].hata / t[k].n, ms: t[k].msTop / t[k].n }));
    if (!L.length) return [];
    const msOrt = L.reduce((s, x) => s + x.ms, 0) / L.length || 1, orOrt = L.reduce((s, x) => s + x.oran, 0) / L.length || 0.01;
    L.forEach(x => { x.puan = x.oran / orOrt + (x.ms ? x.ms / msOrt : 1); });
    return L.sort((a, b) => b.puan - a.puan).slice(0, 8);
  }

  window.gunlukBaglan = function () {
    if (!acik()) { ayarYaz("gunlukHayat", true); menu(); }
    if (window.GunlukKopru && GunlukKopru.olcum) GunlukKopru.olcum(true);
    const d = $("#gunlukDurum"); if (d) d.textContent = "Programa bağlanılıyor…";
    cek().then(ok => { if (aktif !== "gunlukHayat") return; if (ok && veri && veri.gunler.length) return gunlukHayat(); const e = $("#gunlukDurum"); if (e) e.textContent = ok ? "Program bağlı ama henüz ölçüm yok. Biraz yazıp bu sayfaya dön." : "Program bulunamadı. Kurulu ve çalışıyor mu? Saatin yanındaki simge alanına bak."; });
  };
  window.gunlukOrnek = function () { veri = ornekVeri(); ornek = true; gunlukHayat(); };
  window.gunlukAralik = function (n) { aralik = n; gunlukHayat(); };
  window.gunlukZorCalis = function (harfler) {
    const z = harfler.split("").map(k => ({ k }));
    const m = z.length && window.zayifCumleMetin ? zayifCumleMetin(z, 260, null) : "";
    if (!m) return gezin("pratik");
    sonBaslat = () => gunlukZorCalis(harfler);
    yazBaslat({ metin: m, mod: "pratik", engelle: true, klavye: save.ayar.klavye, cik: gunlukHayat, etiket: "Günlük hayatta zorlandığın harfler: " + z.map(x => x.k.toLocaleUpperCase("tr")).join(", "),
      bitti: s => { gecmisEkle({ ad: "Günlük hayat zor harfler", wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Bitti", s, "gunlukZorCalis('" + harfler + "')", "gunlukHayat"); } });
  };

  window.gunlukHayat = function () {
    if (!ornek) tazele(false);
    if (!veri || !veri.gunler.length) {
      sayfa("gunlukHayat", kurulumHTML());
      if (acik() && !denendi) { denendi = true; cek().then(() => { if (aktif === "gunlukHayat" && veri && veri.gunler.length) gunlukHayat(); else { const e = $("#gunlukDurum"); if (e) e.textContent = durumYazi(); } }); }
      return;
    }
    const G = veri.gunler, son = G[G.length - 1], bugunMu = son.tarih === dayStr(new Date());
    const P = G.slice(-aralik), topSn = P.reduce((s, g) => s + g.sureSn, 0), topKel = P.reduce((s, g) => s + g.kelime, 0);
    const ortHiz = topSn ? Math.round(topKel / (topSn / 60)) : 0, topV = P.reduce((s, g) => s + g.vurus, 0), topH = P.reduce((s, g) => s + g.hata, 0);
    const ortDog = topV ? Math.round(100 * (1 - topH / topV)) : 0;
    const site = save.gecmis.slice(0, 20), siteHiz = site.length ? Math.round(site.reduce((s, g) => s + g.wpm, 0) / site.length) : 0;
    const Z = zorTuslar(P);
    const nok = (f) => P.map((g, i) => ({ x: i, y: f(g) }));
    const ilkSon = P.length > 1 ? tarihYaz(P[0].tarih).split(" ").slice(0, 2).join(" ") + " – " + tarihYaz(son.tarih).split(" ").slice(0, 2).join(" ") : "";

    let h = (ornek ? '<div class="hint" style="margin-bottom:12px">Bu bir <b>örnek veri</b> önizlemesi. Gerçek verilerin için programı kur. <button onclick="gunlukOrnekKapat()">Kurulum sayfasına dön</button></div>' : "") +
      '<section class="panel glass"><h1>Günlük hayat</h1><p class="muted">Site dışında, bilgisayarında her yerde yazdıkların. ' + (bugunMu ? "Bugün" : tarihYaz(son.tarih)) +
      (veri.anlik && veri.anlik.yaziyor && !ornek ? " · şu an " + veri.anlik.wpm + " k/dk" : "") + (veri.kapali ? " · <b>ölçüm programdan kapatılmış</b> (tepsi simgesi > Günlük hayat ölçümü açık)" : veri.olcumAcik === false ? " · <b>ölçüm duraklatılmış</b>" : "") + (veri.guncel && !ornek ? " · son güncelleme " + new Date(veri.guncel).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) : "") + "</p>" +
      '<div class="statbar">' + stat(son.hiz + " k/dk", "hız") + stat("%" + son.dogruluk, "doğruluk") + stat(sure(son.sureSn), "yazma süresi") + (son.enIyi ? stat(son.enIyi + " k/dk", "en iyi dakika") : stat(son.kelime.toLocaleString("tr"), "kelime")) + "</div>" +
      (siteHiz && son.hiz ? '<p class="muted">Sitedeki son alıştırmalarında ortalama <b>' + siteHiz + " k/dk</b> yazıyorsun; günlük hayatta <b>" + son.hiz + " k/dk</b>. " +
        (son.hiz >= siteHiz * 0.9 ? "Öğrendiklerin gündelik yazımına geçmiş görünüyor." : "Aradaki fark, gündelik yazarken hâlâ eski alışkanlığa döndüğünü gösterebilir: elleri temel sıraya koyup bakmadan yazmayı dene.") + "</p>" : "") +
      "</section>";

    h += '<section class="panel glass"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">Gün gün</h2><div class="btns" style="margin:0">' +
      [7, 30, 90].map(n => '<button class="' + (aralik === n ? "primary" : "") + '" onclick="gunlukAralik(' + n + ')">' + n + " gün</button>").join("") + "</div></div>" +
      '<div class="statbar" style="margin-top:12px">' + stat(ortHiz + " k/dk", "ortalama hız") + stat("%" + ortDog, "ortalama doğruluk") + stat(sure(topSn), "toplam süre") + stat(P.length, "gün") + "</div>" +
      '<div class="muted" style="font-size:.8rem">Hız (k/dk)</div>' + grafik(nok(g => g.hiz), { w: 900, h: 150, etiket: ilkSon }) +
      '<div class="muted" style="font-size:.8rem;margin-top:10px">Doğruluk (%)</div>' + grafik(nok(g => g.dogruluk), { w: 900, h: 150, ymin: Math.max(0, Math.min(...P.map(g => g.dogruluk)) - 5), ymax: 100, birim: "%", renk: "#bfe3cf" }) +
      '<div class="muted" style="font-size:.8rem;margin-top:10px">Yazma süresi (dakika)</div>' + grafik(nok(g => Math.round(g.sureSn / 60)), { w: 900, h: 150, birim: " dk", renk: "#e6d3b0" }) +
      "</section>";

    h += '<section class="panel glass"><h2>En çok zorlandığın tuşlar</h2>' +
      (Z.length ? '<p class="muted">Son ' + P.length + " günde hata oranı ve basış süresi en yüksek olan tuşlar.</p>" +
        '<table><tr><th>Tuş</th><th>Hata</th><th>Ortalama süre</th><th>Basış</th></tr>' +
        Z.map(x => "<tr><td><b>" + kacis(x.k.toLocaleUpperCase("tr")) + "</b></td><td>%" + Math.round(x.oran * 100) + "</td><td>" + (x.ms ? Math.round(x.ms) + " ms" : "–") + "</td><td>" + x.n.toLocaleString("tr") + "</td></tr>").join("") + "</table>" +
        '<div class="btns"><button class="primary" onclick="gunlukZorCalis(\'' + Z.slice(0, 5).map(x => x.k).filter(k => /^[a-zçğıöşü]$/.test(k)).join("") + '\')">Bu tuşlarla pratik yap</button></div>'
        : '<p class="muted">Tuş bazında yeterli veri yok.</p>') + "</section>";
    const HK = !ornek && window.gunlukVeri && Array.isArray(window.gunlukVeri.hataliKelimeler) ? window.gunlukVeri.hataliKelimeler.slice().sort((a, b) => (b.n || 0) - (a.n || 0)).slice(0, 12) : [];
    if (HK.length) h += '<section class="panel glass"><h2>Düzelterek yazdığın kelimeler</h2><p class="muted">Yazarken geri silip düzelttiğin kelimeler (en sık olanlar).</p><p style="line-height:2">' +
      HK.map(x => '<span class="stat" style="display:inline-block;flex:none;min-width:0;padding:4px 10px;margin:2px">' + kacis(x.k) + (x.n > 1 ? " <small class=\"muted\">×" + x.n + "</small>" : "") + "</span>").join(" ") + "</p>" +
      (window.GH && GH.kelimeBaslat ? '<div class="btns"><button class="primary" onclick="GH.kelimeBaslat()">Bu kelimelerle cümle çalış</button></div>' : "") + "</section>";

    const saat = {}; P.forEach(g => Object.keys(g.saatler).forEach(s => { saat[+s] = (saat[+s] || 0) + sayi(g.saatler[s]); }));
    const sKeys = Object.keys(saat);
    if (sKeys.length) {
      const mx = Math.max(...sKeys.map(s => saat[s])) || 1;
      h += '<section class="panel glass"><h2>Günün hangi saatinde yazıyorsun</h2><div style="display:flex;align-items:flex-end;gap:3px;height:90px">' +
        Array.from({ length: 24 }, (_, s) => '<div title="' + s + ':00 · ' + Math.round((saat[s] || 0) / 60) + ' dk" style="flex:1;background:#cfdcff;opacity:.55;border-radius:4px 4px 0 0;height:' + Math.max(2, Math.round((saat[s] || 0) / mx * 100)) + '%"></div>').join("") +
        '</div><div class="muted" style="display:flex;justify-content:space-between;font-size:.75rem"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div></section>';
    }
    const uy = {}; P.forEach(g => Object.keys(g.uygulama).forEach(k => { uy[k] = (uy[k] || 0) + sayi(g.uygulama[k]); }));
    const U = Object.keys(uy).sort((a, b) => uy[b] - uy[a]).slice(0, 6);
    if (U.length) {
      const AD = { winword: "Word", excel: "Excel", powerpnt: "PowerPoint", outlook: "Outlook", chrome: "Chrome", msedge: "Edge", firefox: "Firefox", whatsapp: "WhatsApp", telegram: "Telegram", discord: "Discord", notepad: "Not Defteri", code: "VS Code", teams: "Teams", explorer: "Dosya Gezgini" };
      const ad = k => { const b = k.replace(/\.exe$/i, ""); return AD[b.toLowerCase()] || b; };
      h += '<section class="panel glass"><h2>En çok nerede yazıyorsun</h2><table><tr><th>Uygulama</th><th>Yazma süresi</th></tr>' +
        U.map(k => "<tr><td>" + kacis(ad(k)) + "</td><td>" + sure(uy[k]) + "</td></tr>").join("") + "</table></section>";
    }
    if (window.gunlukKurulum) h += '<p class="muted" style="text-align:center"><button onclick="gezin(\'gunlukKurulum\')">Kurulum rehberi</button></p>';
    h += '<p class="muted" style="text-align:center"><button onclick="gunlukKapat()">Günlük hayatı kapat</button></p>';
    sayfa("gunlukHayat", h);
  };
  window.gunlukKapat = function () { gunlukAyar(false); };
  window.gunlukOrnekKapat = function () { ornek = false; veri = null; tazele(); gunlukHayat(); };

  /* ---------- Menü ---------- */
  function menu() {
    const i = SAYFALAR.findIndex(x => x[0] === "gunlukHayat");
    if (!gizli() && i < 0) { const a = SAYFALAR.findIndex(x => x[0] === "analiz"); SAYFALAR.splice(a < 0 ? SAYFALAR.length : a + 1, 0, ["gunlukHayat", "Günlük hayat"]); }
    if (gizli() && i >= 0) SAYFALAR.splice(i, 1);
    nav();
  }
  menu();

  /* ---------- Ayar ---------- */
  const eskiAyarlar = window.ayarlar;
  window.ayarlar = function () {
    eskiAyarlar.apply(this, arguments);
    const form = app.querySelector(".form"); if (!form) return;
    form.insertAdjacentHTML("beforeend", '<label><span>Günlük hayat ölçümü<small>Açınca program her yerde yazımını ölçmeye başlar, kapatınca durur (Windows programı gerekir)</small></span><input type="checkbox" ' + (acik() ? "checked" : "") + ' onchange="gunlukAyar(this.checked)"></label>');
  };
  window.gunlukAyar = function (v) {
    ayarYaz("gunlukHayat", v); menu();
    if (window.GunlukKopru && GunlukKopru.olcum) GunlukKopru.olcum(v).then(() => { if (v) cek(); });
    if (!v) { veri = null; if (aktif === "gunlukHayat") gezin("ayarlar"); }
  };
  /* Drive'dan gelen ayarla menüyü eşitle */
  const eskiBirlestir = window.birlestir;
  if (eskiBirlestir) window.birlestir = function () { const r = eskiBirlestir.apply(this, arguments); menu(); tazele(); return r; };
})();
