/* ===================== Günlük hayattaki hatalarım =====================
   Windows programı (gunluk-yazim) site dışında yazılanları ölçer; metin saklamaz, yalnız
   hatalı kelimeleri ve zor tuşları kaydeder. Köprü bu veriyi window.gunlukVeri'ye koyar ve
   'gunluk' olayını yayar. Bu dosya:
     - Pratik sayfasına "Günlük hayattaki hatalarım" bölümü ekler: hatalı kelimeler anlamlı
       cümlelerin içinde, zor tuşlar o harfleri bolca içeren cümlelerle çalışılır.
     - zayifTuslar()'ı sarar: site içi tuş hataları + günlük hayattaki tuş hataları birlikte
       sayılır (oyunlar, zayıf harf cümleleri, öneriler hepsi bundan yararlanır).
     - Analiz sayfasına günlük hayattan gelen zor tuş ve kelime tablosu ekler.
     - gunlukKurulum(): programın adım adım kurulum rehberi sayfası.
   Biçim: gunluk-yazim/VERI.md (köprü: gunluk-kopru.js). window.gunlukVeri = save.gunluk:
     hataliKelimeler: [{k, n, son}], gunler["YYYY-MM-DD"].tus = {"ğ": {n, hata, ms}} (günler toplanır).
   GH.veri() başka biçimleri de okur (kelimeler {kelime:n}, tuslar {tus:{n,h}} ya da dizi).
   Programın indirme bağlantısı ve dosya adı aşağıdaki KURULUM nesnesinde. */
"use strict";
window.KURULUM = window.KURULUM || {
  indir: "https://github.com/YusufAkatt/klavye-ogren/releases/latest/download/KlavyeGunluk-Kurulum.exe",
  tekExe: "https://github.com/YusufAkatt/klavye-ogren/releases/latest/download/KlavyeGunluk.exe",
  sayfa: "https://github.com/YusufAkatt/klavye-ogren/releases/latest",
  dosya: "KlavyeGunluk-Kurulum.exe",
  programAdi: "Klavye Öğren Günlük",
  varsayilanHaric: ["Şifre ve parola alanları her zaman (Windows'un şifre alanı bilgisi ve adında şifre, parola ya da password geçen alanlar)", "Şifre yöneticileri: KeePass, KeePassXC, 1Password, Bitwarden", "Rakam ya da simge içeren hiçbir kelime saklanmaz (telefon, kart numarası, kod vb.)"]
};

window.GH = (function () {
  const sayi = v => (typeof v === "number" && isFinite(v) ? v : parseFloat(v) || 0);
  const temiz = w => (typeof duz === "function" ? duz(w) : String(w || "").toLocaleLowerCase("tr")).trim();

  function normal(v) {
    if (!v || typeof v !== "object") return null;
    const kel = {}, tus = {};
    const K = v.kelimeler || v.hataliKelimeler || v.kelime || v.words || [];
    const kEkle = (w, n) => { w = temiz(w); if (!w || w.includes(" ") || w.length < 2 || /\d/.test(w)) return; kel[w] = (kel[w] || 0) + Math.max(1, sayi(n)); };
    if (Array.isArray(K)) K.forEach(x => typeof x === "string" ? kEkle(x, 1) : x && kEkle(x.k || x.kelime || x.w || x.dogru, x.n != null ? x.n : x.hata != null ? x.hata : x.sayi));
    else Object.keys(K).forEach(w => kEkle(w, typeof K[w] === "object" ? (K[w].n != null ? K[w].n : K[w].hata) : K[w]));
    let T = v.tuslar || v.zorTuslar || v.tus || v.keys || {};
    if (v.gunler && typeof v.gunler === "object") { /* köprü biçimi: gunler["YYYY-MM-DD"].tus = {"ğ": {n, hata, ms}} → hepsini topla */
      T = [];
      Object.keys(v.gunler).forEach(g => { const t = v.gunler[g] && v.gunler[g].tus; if (t) Object.keys(t).forEach(k => T.push(Object.assign({ t: k }, typeof t[k] === "object" ? t[k] : { h: t[k] }))); });
    }
    const tEkle = (k, x) => {
      k = String(k || "").toLocaleLowerCase("tr"); if (k.length !== 1 || /\s/.test(k)) return; /* boşluk/Enter/Tab zor tuş sayılmaz */
      const o = typeof x === "object" && x ? x : { h: x };
      const h = sayi(o.h != null ? o.h : o.hata != null ? o.hata : o.w), n = sayi(o.n != null ? o.n : o.basis != null ? o.basis : o.toplam);
      const t = tus[k] || (tus[k] = { n: 0, h: 0, ms: 0 });
      if (o.ms && n) t.ms = (t.ms * t.n + sayi(o.ms) * n) / (t.n + n);
      t.h += h; t.n += n;
    };
    if (Array.isArray(T)) T.forEach(x => x && tEkle(x.t || x.k || x.tus, x));
    else Object.keys(T).forEach(k => tEkle(k, T[k]));
    const kelimeler = Object.keys(kel).map(k => ({ k, n: kel[k] })).sort((a, b) => b.n - a.n);
    const tuslar = Object.keys(tus).map(k => ({ k, n: tus[k].n, h: tus[k].h, ms: tus[k].ms, oran: tus[k].n ? tus[k].h / tus[k].n : null }))
      .filter(x => x.h > 0).sort((a, b) => (b.oran != null && a.oran != null ? b.oran - a.oran : b.h - a.h));
    if (!kelimeler.length && !tuslar.length) return null;
    return { kelimeler, tuslar, guncel: v.guncellendi || v.guncel || v.tarih || null };
  }

  let onb = null;
  function veri() {
    if (onb) return onb;
    let v = null; try { v = normal(window.gunlukVeri); } catch (e) { v = null; }
    return (onb = v);
  }
  function yenile() {
    onb = null;
    if (typeof aktif !== "undefined" && (aktif === "pratik" || aktif === "analiz") && !S && typeof window[aktif] === "function") window[aktif]();
  }
  document.addEventListener("gunluk", yenile); /* köprü olayı document'ta yayar, window'a da kabarcıklanır */

  /* ---- Hatalı kelimeleri anlamlı cümle içinde ---- */
  const KALIP = [
    "bu sefer # kelimesini dikkatle yazıyorum",
    "# kelimesini yazarken acele etmiyorum",
    "bugün # kelimesini hatasız yazacağım",
    "parmaklarım artık # kelimesini ezbere biliyor",
    "mesajımda # kelimesini doğru yazdım",
    "# kelimesini yavaş ama doğru yazmak daha iyidir"
  ];
  /* önce kelimenin kendisini içeren gerçek cümle; yoksa aynı kökten bir cümle + kelimenin tam hâliyle kısa bir cümle */
  function cumleBul(w, havuz, kullanildi) {
    const kisa = c => c.length <= 140 && !kullanildi.has(c);
    const re = new RegExp("(^| )" + w + "( |$)");
    let l = havuz.filter(c => kisa(c) && re.test(c));
    if (l.length) return { c: l[Math.floor(Math.random() * l.length)], tam: true };
    if (w.length >= 5) { /* Türkçe ekler: kökü aynı kelime */
      const kok = w.slice(0, Math.max(4, w.length - 3));
      const re2 = new RegExp("(^| )" + kok + "\\p{L}*( |$)", "u");
      l = havuz.filter(c => kisa(c) && re2.test(c));
      if (l.length) return { c: l[Math.floor(Math.random() * l.length)], tam: false };
    }
    return null;
  }
  function kelimeMetin(kelimeler, hedef) {
    hedef = hedef || 420;
    const havuz = window.PA ? PA.cumleler() : [];
    const kullanildi = new Set(), bloklar = [];
    let n = 0, tur = 0, ki = 0;
    const ekle = s => { kullanildi.add(s); bloklar.push(s); n += s.length + 1; };
    while ((n < hedef || tur < 2) && tur < 4) { /* her kelime en az iki kez geçer */
      for (const w of shuffle(kelimeler.slice())) {
        const b = cumleBul(w, havuz, kullanildi);
        if (b) ekle(b.c);
        if (!b || !b.tam) { let s, i = 0; do { s = KALIP[(ki++) % KALIP.length].replace("#", w); } while (kullanildi.has(s) && ++i < KALIP.length); ekle(s); }
      }
      tur++;
    }
    return bloklar.join(" ");
  }

  function bosModal() {
    modal('<h2>Henüz günlük veri yok</h2><p class="muted">Windows programı kurulup bir süre yazdıktan sonra hatalı kelimelerin ve zor tuşların burada çıkar.</p><div class="btns"><button class="primary" onclick="modalKapat();gezin(\'gunlukKurulum\')">Kurulum rehberi</button><button onclick="modalKapat()">Kapat</button></div>');
  }
  function kelimeBaslat() {
    const v = veri(); if (!v || !v.kelimeler.length) return bosModal();
    sonBaslat = kelimeBaslat;
    const w = v.kelimeler.slice(0, 12).map(x => x.k);
    yazBaslat({ metin: kelimeMetin(w, 420), mod: "pratik", engelle: true, klavye: save.ayar.klavye, cik: pratik,
      etiket: "Günlük hayatta hata yaptığın kelimeler: <b>" + w.slice(0, 8).join(", ") + (w.length > 8 ? "…" : "") + "</b>",
      bitti: s => { gecmisEkle({ ad: "Günlük hata kelimeleri", wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Bitti", s, "GH.kelimeBaslat()", "pratik"); } });
  }
  function tusBaslat() {
    const v = veri(); const z = v ? v.tuslar.filter(x => /^\p{L}$/u.test(x.k)).slice(0, 5) : [];
    if (!z.length) return bosModal();
    sonBaslat = tusBaslat;
    const zz = z.map(x => ({ k: x.k, oran: x.oran != null ? x.oran : 0.2 }));
    let m = window.zayifCumleMetin ? zayifCumleMetin(zz, 300, null) : "";
    if (!m) m = kelimeMetin(v.kelimeler.slice(0, 10).map(x => x.k), 300);
    yazBaslat({ metin: m, mod: "pratik", engelle: true, klavye: save.ayar.klavye, cik: pratik,
      etiket: "Günlük hayatta zorlandığın tuşlar: <b>" + z.map(x => x.k.toLocaleUpperCase("tr")).join(", ") + "</b>",
      bitti: s => { gecmisEkle({ ad: "Günlük zor tuşlar", wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Bitti", s, "GH.tusBaslat()", "pratik"); } });
  }

  const e = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tarih = t => { if (!t) return ""; const d = new Date(typeof t === "number" && t < 1e12 ? t * 1000 : t); return isNaN(d) ? "" : d.toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); };

  function pratikHTML() {
    const v = veri();
    let h = '<section class="panel glass" id="gunlukHatalar"><h2>Günlük hayattaki hatalarım</h2>';
    if (!v) return h + '<p class="muted">Bilgisayarında her yerde (mesaj, belge, e-posta) yazdıklarındaki hataları buraya getiren küçük bir Windows programı var. Program yazdığın metni saklamaz; yalnız hatalı kelimeleri ve zorlandığın tuşları sayar.</p><div class="btns" style="justify-content:flex-start"><button onclick="gezin(\'gunlukKurulum\')">Kurulum rehberi</button></div></section>';
    const kel = v.kelimeler.slice(0, 12), tus = v.tuslar.filter(x => /^\p{L}$/u.test(x.k)).slice(0, 5);
    h += '<p class="muted">Bilgisayarda gün içinde yazdıklarından' + (v.guncel && tarih(v.guncel) ? " (son güncelleme " + tarih(v.guncel) + ")" : "") + '. Kelimeler anlamlı cümlelerin içinde gelir; kendi yazdığın kelimeler olduğu için bütün harfler kullanılır.</p>';
    if (kel.length) h += "<p>Hata yaptığın kelimeler: " + kel.map(x => "<b>" + e(x.k) + "</b>" + (x.n > 1 ? ' <small class="muted">' + x.n + "×</small>" : "")).join(", ") + "</p>";
    if (tus.length) h += "<p>Zorlandığın tuşlar: <b>" + tus.map(x => e(x.k.toLocaleUpperCase("tr")) + (x.oran != null ? " (%" + Math.round(x.oran * 100) + ")" : " (" + x.h + " hata)")).join(", ") + "</b></p>";
    h += '<div class="btns" style="justify-content:flex-start">' + (kel.length ? '<button class="primary" onclick="GH.kelimeBaslat()">Bu kelimelerle cümle çalış</button>' : "") +
      (tus.length ? '<button onclick="GH.tusBaslat()">Zor tuşlarımla çalış</button>' : "") + '<button onclick="gezin(\'gunlukKurulum\')">Kurulum rehberi</button></div></section>';
    return h;
  }
  function analizHTML() {
    const v = veri(); if (!v) return "";
    const tus = v.tuslar.slice(0, 10), kel = v.kelimeler.slice(0, 15);
    let h = '<section class="panel glass"><h2>Günlük hayattan zor tuşlar ve kelimeler</h2><p class="muted">Windows programının site dışında ölçtükleri. Bu tuşlar yukarıdaki zayıf tuş listesine ve zayıf tuş çalışmalarına da eklenir.</p>';
    if (tus.length) h += "<table><tr><th>Tuş</th><th>Vuruş</th><th>Hata</th><th>Oran</th><th>Sitede oran</th></tr>" + tus.map(x => {
      const s = save.tus[x.k];
      return "<tr><td><b>" + e(x.k.toLocaleUpperCase("tr")) + "</b></td><td>" + (x.n || "-") + "</td><td>" + x.h + "</td><td>" + (x.oran != null ? "%" + Math.round(x.oran * 100) : "-") + "</td><td>" + (s && s.n ? "%" + Math.round(s.w / s.n * 100) : "-") + "</td></tr>";
    }).join("") + "</table>";
    if (kel.length) h += '<p style="margin-top:12px">En sık hata yaptığın kelimeler: ' + kel.map(x => "<b>" + e(x.k) + "</b> " + '<small class="muted">' + x.n + "×</small>").join(", ") + "</p>";
    h += '<div class="btns" style="justify-content:flex-start">' + (kel.length ? '<button class="primary" onclick="GH.kelimeBaslat()">Bu kelimelerle cümle çalış</button>' : "") + (tus.length ? '<button onclick="GH.tusBaslat()">Zor tuşlarımla çalış</button>' : "") + "</div></section>";
    return h;
  }
  return { veri, yenile, normal, kelimeMetin, kelimeBaslat, tusBaslat, pratikHTML, analizHTML };
})();

/* Zayıf tuşlar: site + günlük hayat birlikte */
(function () {
  const eski = window.zayifTuslar;
  window.zayifTuslar = function () {
    const v = GH.veri();
    if (!v || !v.tuslar.some(x => x.n > 0)) return eski.apply(this, arguments);
    const T = {};
    Object.keys(save.tus).forEach(k => { const t = save.tus[k]; T[k] = { n: t.n, w: t.w }; });
    v.tuslar.forEach(x => { if (!x.n) return; const t = T[x.k] || (T[x.k] = { n: 0, w: 0 }); t.n += x.n; t.w += x.h; });
    return Object.keys(T).filter(k => T[k].n >= 8 && k !== " " && /[\p{L}\p{N}]/u.test(k))
      .map(k => ({ k, oran: T[k].w / T[k].n })).filter(x => x.oran > 0.05).sort((a, b) => b.oran - a.oran).slice(0, 5);
  };
  /* Pratik: zayıf tuşlar bölümünden hemen sonra */
  const eskiPratik = window.pratik;
  window.pratik = function () {
    const r = eskiPratik.apply(this, arguments);
    if (aktif === "pratik" && !$("#gunlukHatalar")) {
      const b = [...document.querySelectorAll("#app section h2")].find(x => x.textContent === "Zayıf tuşlarım");
      if (b) b.closest("section").insertAdjacentHTML("afterend", GH.pratikHTML());
      else $("#app").insertAdjacentHTML("beforeend", GH.pratikHTML());
    }
    return r;
  };
  const eskiAnaliz = window.analiz;
  window.analiz = function () {
    const r = eskiAnaliz.apply(this, arguments);
    const h = GH.analizHTML();
    if (h && aktif === "analiz") {
      const b = [...document.querySelectorAll("#app section h2")].find(x => x.textContent === "Zayıf tuşlar");
      if (b) b.closest("section").insertAdjacentHTML("afterend", h); else $("#app").insertAdjacentHTML("beforeend", h);
    }
    return r;
  };
})();

/* ---------- Kurulum rehberi ---------- */
window.gunlukKurulum = function () {
  const K = window.KURULUM, ad = K.programAdi, adim = (n, b, i) => '<div class="row glass" style="cursor:default;align-items:flex-start"><div class="st" style="min-width:2em;font-size:1.3rem"><b>' + n + '</b></div><div class="t"><b>' + b + "</b><small>" + i + "</small></div></div>";
  sayfa("gunlukKurulum", '<section class="panel glass"><h1>Günlük hayat programı: kurulum</h1>' +
    '<p class="muted">' + ad + ' küçük bir Windows programıdır. Bilgisayarda nerede yazarsan yaz (mesaj, belge, e-posta) yazımını ölçer ve hatalarını bu siteye getirir. <b>Yazdığın metni saklamaz ve hiçbir yere göndermez</b>; yalnız hangi kelimede ve hangi tuşta hata yaptığını sayar. Bu sayılar Pratik ve Analiz sayfalarında çalışmaya dönüşür.</p>' +
    '<div class="btns" style="justify-content:flex-start"><a href="' + K.indir + '"><button class="primary">Programı indir (Windows)</button></a></div><p class="muted" style="font-size:.85rem">Kurmadan çalıştırmak istersen: <a href="' + K.tekExe + '">tek dosya sürümü</a> · <a href="' + K.sayfa + '" target="_blank" rel="noopener">tüm sürümler</a></p></section>' +
    '<section class="panel glass"><h2>Adım adım</h2>' +
    adim(1, "İndir", 'Yukarıdaki "Programı indir" düğmesine bas. <b>' + K.dosya + "</b> dosyası doğrudan İndirilenler klasörüne iner.") +
    adim(2, "Tarayıcı uyarısı çıkarsa", 'Edge ya da Chrome "bu dosya yaygın olarak indirilmiyor" diyebilir. Program yeni ve az kişi indirdiği için böyle der. Edge\'de dosyanın yanındaki <b>⋯</b> → <b>Sakla</b> → <b>Daha fazla göster</b> → <b>Yine de sakla</b>. Chrome\'da <b>Sakla</b> de.') +
    adim(3, "Kurulumu çalıştır", "İndirilenler klasöründe " + K.dosya + " dosyasına çift tıkla (yönetici izni istemez). Kurulumda <b>Windows açılınca otomatik başlat</b> kutusu işaretli gelir, böyle bırakman önerilir; <b>Masaüstüne kısayol</b> isteğe bağlı. Sonda <b>Şimdi başlat</b> deyip bitir.") +
    adim(4, "Windows SmartScreen uyarısı", 'Mavi bir pencere çıkıp "Windows bilgisayarınızı korudu" derse paniğe gerek yok: program imzasız olduğu için Windows böyle uyarır. <b>Ek bilgi</b> yazısına tıkla, sonra çıkan <b>Yine de çalıştır</b> düğmesine bas. Bu uyarı yalnız ilk açılışta çıkar.') +
    adim(5, "Antivirüs uyarısı", "Program klavye vuruşlarını ölçtüğü için bazı antivirüsler (Windows Defender, Avast, Kaspersky vb.) onu şüpheli sayabilir. Dosyayı bu siteden indirdiysen antivirüste <b>İzin ver</b> ya da <b>Güvenilir/İstisna olarak ekle</b> seçeneğini kullan. Windows Defender için: Ayarlar → Gizlilik ve güvenlik → Windows Güvenliği → Virüs ve tehdit koruması → Koruma geçmişi → ilgili kayıt → <b>Cihazda izin ver</b>. Kaynağından emin değilsen çalıştırma.") +
    adim(6, "Arka planda çalışır", "Program açılınca pencere açılmaz; saatin yanındaki simge alanında (sistem tepsisi) içinde anlık hızın yazan küçük bir simge olarak durur. Göremiyorsan saatin yanındaki <b>^</b> okuna tıkla. Simgeye sağ tıklayınca bugünün özeti, <b>Siteyi aç</b>, <b>Ölçümü duraklat</b>, <b>Hariç tutulan uygulamalar</b>, <b>Windows açılınca başlat</b> ve <b>Çıkış</b> çıkar. Başlat menüsünde de <b>Klavye Öğren Günlük</b> adıyla bulunur.") +
    adim(7, "Hariç tutulan uygulamalar", "Simgeye sağ tıkla → <b>Hariç tutulan uygulamalar</b>. Son kullandığın uygulamalar onay kutularıyla listelenir; ölçülmesini istemediğine tıklaman yeter, dosya düzenlemen gerekmez. O uygulamada program hiçbir şey saymaz. Her zaman hariç olanlar: <ul style=\"margin:6px 0 0 18px\">" + K.varsayilanHaric.map(x => "<li>" + x + "</li>").join("") + "</ul>Oyun oynarken ya da başkası bilgisayarı kullanırken simgeden <b>Ölçümü duraklat</b> diyebilirsin.") +
    adim(8, "Siteye bağla", "Sitede <b>Günlük hayat</b> sekmesinde <b>Programı kurdum, bağlan</b> düğmesine bas (ya da Ayarlar sayfasından günlük hayat ölçümünü aç). Bundan sonra program açıkken siteyi aynı bilgisayarda açman yeter (tepsi menüsündeki <b>Siteyi aç</b> da olur); veriler kendiliğinden gelir ve Pratik sayfasında <b>Günlük hayattaki hatalarım</b> bölümü dolar. Veri gelmezse simgenin tepside durduğunu kontrol edip sayfayı yenile.") +
    adim(9, "Kapatma ve kaldırma", "Geçici kapatmak için simgeye sağ tıkla → <b>Çıkış</b>. Tamamen kaldırmak için Windows <b>Ayarlar → Uygulamalar</b> listesinden <b>Klavye Öğren Günlük</b>'ü kaldır (Başlat menüsündeki kaldırma kısayolu da olur). Ayarların ve ölçümlerin %APPDATA%\\KlavyeOgren klasöründe kalır; istersen onu da silebilirsin.") +
    '</section><section class="panel glass"><h2>Neler kaydedilir, neler kaydedilmez</h2><p><b>Kaydedilir:</b> hata yaptığın kelimeler (yalnız kelimenin doğru hâli), her tuşa kaç kez bastığın ve kaçında hata yaptığın.</p><p><b>Kaydedilmez:</b> yazdığın cümleler, mesajlar, parolalar, rakam ya da simge içeren kelimeler, hangi uygulamada ne yazdığın. Şifre alanları hiç ölçülmez.</p>' +
    '<div class="btns" style="justify-content:flex-start"><button onclick="gezin(\'pratik\')">Pratik sayfasına dön</button></div></section>');
};
