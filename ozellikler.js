/* ozellikler.js — tema/yazı boyutu/imleç ayarları, günlük seri ve dakika hedefi, tutarlılık ölçümü.
   uygulama.js'ten SONRA yüklenir; oradaki fonksiyonları sarar (değiştirmez). Tüm veriler save içinde, Drive'a gider:
   save.ayar.tema ("koyu"|"acik"|"sistem"), save.ayar.imlec ("blok"|"cizgi"|"alt"|"cerceve"), save.ayar.imlecYanip,
   save.ayar.gunlukHedef (dk), save.gunSn {"2026-12-06": aktif yazma saniyesi}, save.gecmis[i].tut (tutarlılık %). */
(function () {
  Object.assign(VARSAYILAN_AYAR, { ritimCizgi: true, tema: "koyu", imlec: "blok", imlecYanip: false, gunlukHedef: 10 });
  Object.keys(VARSAYILAN_AYAR).forEach(k => { if (save.ayar[k] === undefined) save.ayar[k] = VARSAYILAN_AYAR[k]; });
  save.gunSn = save.gunSn || {};

  /* ---------- Görünüm ---------- */
  const BOYUT = { "çok küçük": "1.1rem", "küçük": "1.3rem", orta: "1.6rem", "büyük": "2rem", "çok büyük": "2.5rem" };
  const sistemKoyu = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const eskiUygula = window.uygulaAyar;
  window.uygulaAyar = function () {
    eskiUygula();
    const A = save.ayar, h = document.documentElement;
    h.style.setProperty("--fs", BOYUT[A.boyut] || "1.6rem");
    const tema = A.tema === "sistem" ? (sistemKoyu && !sistemKoyu.matches ? "acik" : "koyu") : A.tema;
    h.dataset.tema = tema === "acik" ? "acik" : "koyu";
    h.dataset.imlec = A.imlec || "blok";
    h.dataset.imlecYanip = A.imlecYanip ? "1" : "0";
    try { localStorage.setItem("onparmak_tema", h.dataset.tema); } catch (e) {}
  };
  if (sistemKoyu && sistemKoyu.addEventListener) sistemKoyu.addEventListener("change", () => { if (save.ayar.tema === "sistem") uygulaAyar(); });

  /* ---------- Tutarlılık: vuruş aralıklarının düzenliliği ---------- */
  /* Monkeytype'ın kullandığı dönüşüm: değişim katsayısı (std/ortalama) → 0-100 arası puan. 2 sn üstü duraklamalar sayılmaz. */
  function tutarlilik(zamanlar) {
    if (!zamanlar || zamanlar.length < 11) return null;
    const a = [];
    for (let i = 1; i < zamanlar.length; i++) { const d = zamanlar[i] - zamanlar[i - 1]; if (d > 0 && d < 2000) a.push(d); }
    if (a.length < 10) return null;
    const ort = a.reduce((x, y) => x + y, 0) / a.length;
    const sd = Math.sqrt(a.reduce((n, x) => n + (x - ort) * (x - ort), 0) / a.length);
    const c = sd / ort;
    return Math.max(0, Math.min(100, Math.round(100 * (1 - Math.tanh(c + c ** 3 / 3 + c ** 5 / 5)))));
  }
  window.tutarlilik = tutarlilik;

  /* Her vuruşun zamanını, uygulama.js'in tuş işleyicisinden ÖNCE kaydet (yakalama aşaması) */
  let sonVurus = 0;
  window.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const aktifS = (typeof S !== "undefined" && S) || null, aktifZ = (typeof ZS !== "undefined" && ZS) || null, oyun = typeof OYUN !== "undefined" && OYUN;
    if (!aktifS && !aktifZ && !oyun) return;
    const modalAcik = !document.getElementById("modal").classList.contains("hidden");
    if (modalAcik || (e.key.length !== 1 && e.key !== "Backspace")) return;
    const t = performance.now();
    if (e.key.length === 1) { const hedef = aktifS || aktifZ; if (hedef) (hedef._vur || (hedef._vur = [])).push(t); if (aktifS) requestAnimationFrame(ritimCiz); }
    /* aktif çalışma süresi: iki vuruş arası 10 sn'den kısaysa sayılır */
    if (sonVurus && t - sonVurus < 10000) { const g = dayStr(new Date()); save.gunSn[g] = Math.round(((save.gunSn[g] || 0) + (t - sonVurus) / 1000) * 10) / 10; }
    sonVurus = t;
  }, true);
  const kaydetYerel = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  setInterval(() => { if (sonVurus && performance.now() - sonVurus < 16000) kaydetYerel(); }, 15000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) kaydetYerel(); });

  /* ---------- Canlı ritim çizgisi: son vuruş aralıkları + anlık tutarlılık ---------- */
  function ritimCiz() {
    const el = document.getElementById("ritim"); if (!el || !S) return;
    const v = (S._vur || []).slice(-41), a = [];
    for (let i = 1; i < v.length; i++) { const d = v[i] - v[i - 1]; if (d > 0 && d < 2000) a.push(d); }
    if (a.length < 3) { el.innerHTML = '<span class="muted">Ritim çizgisi: yazmaya başlayınca burada görünür</span>'; return; }
    const ort = a.reduce((x, y) => x + y, 0) / a.length, ust = ort * 2, W = 300, H = 34, n = 40;
    const x = i => (W * (i + n - a.length) / (n - 1)).toFixed(1), y = d => (H - 3 - Math.min(1, d / ust) * (H - 6)).toFixed(1);
    const yol = a.map((d, i) => (i ? "L" : "M") + x(i) + " " + y(d)).join(" ");
    const tut = tutarlilik(v.slice(-31));
    el.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none"><line x1="0" x2="' + W + '" y1="' + y(ort) + '" y2="' + y(ort) + '" class="rOrt"/><path d="' + yol + '" class="rYol"/></svg>' +
      '<span title="Son 30 vuruşun düzenliliği. Çizgi ne kadar düzse ritmin o kadar eşit.">Ritim <b>' + (tut == null ? "…" : "%" + tut) + "</b></span>";
  }
  window.ritimCiz = ritimCiz;
  const eskiYazBaslat = window.yazBaslat;
  window.yazBaslat = function () {
    const r = eskiYazBaslat.apply(this, arguments);
    if (save.ayar.ritimCizgi && S) { const sb = app.querySelector(".statbar"); if (sb && !document.getElementById("ritim")) { sb.insertAdjacentHTML("afterend", '<div id="ritim" class="ritim"></div>'); ritimCiz(); } }
    return r;
  };

  let bekleyenTut = null;
  const eskiBitir = window.bitir;
  window.bitir = function () {
    if (S) {
      const tut = tutarlilik(S._vur);
      if (S.bitti && !S._tutSarili) { const b = S.bitti; S._tutSarili = true; S.bitti = s => { s.tut = tut; bekleyenTut = tut; try { b(s); } finally { bekleyenTut = null; } }; }
    }
    sonVurus = 0;
    return eskiBitir.apply(this, arguments);
  };
  const eskiZBitir = window.zBitir;
  window.zBitir = function () {
    if (ZS) bekleyenTut = tutarlilik(ZS._vur);
    sonVurus = 0;
    try { return eskiZBitir.apply(this, arguments); } finally { bekleyenTut = null; }
  };
  const eskiGecmis = window.gecmisEkle;
  window.gecmisEkle = function (k) { if (bekleyenTut != null && k && k.tut == null) k = Object.assign({}, k, { tut: bekleyenTut }); return eskiGecmis.call(this, k); };
  const eskiKutu = window.sonucKutu;
  window.sonucKutu = function (s, net) {
    const h = eskiKutu(s, net);
    if (!s || s.tut == null) return h;
    return h + '<p class="muted" style="margin:-6px 0 8px;font-size:.88rem">Tutarlılık: <b style="color:var(--text)">%' + s.tut + "</b> " +
      '<span title="Tuşlara ne kadar eşit aralıklarla bastığın. Yüksek = düzenli ritim.">(vuruş ritminin düzenliliği)</span></p>';
  };

  /* ---------- Günlük seri ve dakika hedefi ---------- */
  function gunDk(g) {
    const aktifSn = save.gunSn[g] || 0;
    const kayitSn = save.gecmis.filter(x => dayStr(new Date(x.t)) === g).reduce((n, x) => n + (x.sn || 0), 0);
    return Math.max(aktifSn, kayitSn) / 60; /* oyunlar sadece aktif sürede, dersler/testler kayıtlarda da var */
  }
  function enUzunSeri() {
    const d = [...new Set(save.days)].sort(); let en = 0, n = 0, onceki = null;
    d.forEach(s => { const t = new Date(s + "T12:00:00").getTime(); n = onceki && Math.round((t - onceki) / 864e5) === 1 ? n + 1 : 1; en = Math.max(en, n); onceki = t; });
    return en;
  }
  function gunlukHTML() {
    const hedef = save.ayar.gunlukHedef || 10, bugun = dayStr(new Date()), dk = gunDk(bugun), oran = Math.min(1, dk / hedef);
    const seri = streak(), enSeri = Math.max(seri, enUzunSeri()), bugunVar = save.days.includes(bugun);
    const r = 40, cevre = 2 * Math.PI * r;
    const halka = '<div class="halka"><svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="' + r + '" fill="none" stroke="var(--glass2)" stroke-width="7"/>' +
      '<circle cx="46" cy="46" r="' + r + '" fill="none" stroke="' + (oran >= 1 ? "var(--ok)" : "var(--accent)") + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + cevre.toFixed(1) + '" stroke-dashoffset="' + (cevre * (1 - oran)).toFixed(1) + '"/></svg>' +
      "<b>" + Math.floor(dk) + "<small>/ " + hedef + " dk</small></b></div>";
    const gunAd = ["Pz", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"];
    let hafta = '<div class="hafta" title="Son 7 gün (dakika)">';
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i); const g = dayStr(d), m = gunDk(g), y = Math.min(100, m / hedef * 100);
      hafta += '<div title="' + d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + ": " + Math.round(m) + ' dk"><i class="' + (m >= hedef ? "tam" : m > 0 ? "yarim" : "") + '" style="height:' + Math.max(4, y * 0.46).toFixed(0) + 'px"></i>' + (i ? gunAd[d.getDay()] : "bugün") + "</div>";
    }
    hafta += "</div>";
    const durum = oran >= 1 ? "Bugünkü hedef tamam." : dk > 0 ? "Hedefe " + Math.ceil(hedef - dk) + " dk kaldı." : bugunVar ? "Bugün kısa bir çalışma yaptın." : seri ? "Seriyi sürdürmek için bugün biraz yaz." : "Bugün ilk alıştırmanı yap.";
    return '<section class="panel glass" id="gunlukPanel"><h2>Günlük çalışma</h2><div class="gunluk">' + halka +
      '<div class="bilgi"><p><b>' + seri + " gün</b> üst üste çalıştın" + (enSeri > seri ? ' <span class="muted">(en uzun: ' + enSeri + " gün)</span>" : "") + "</p>" +
      '<p class="muted">' + durum + ' Hedefi <a href="#" onclick="gezin(\'ayarlar\');return false" style="color:inherit">Ayarlar</a>\'dan değiştirebilirsin.</p>' + hafta + "</div></div></section>";
  }
  window.gunlukHTML = gunlukHTML;
  const eskiHome = window.home;
  window.home = function () { eskiHome(); if (seviyeKapi()) return; const h = app.querySelector(".hero"); if (h) h.insertAdjacentHTML("afterend", gunlukHTML()); };
  const eskiProfil = window.profil;
  window.profil = function () { eskiProfil(); const s = app.querySelector("section"); if (s) s.insertAdjacentHTML("afterend", gunlukHTML()); };

  /* ---------- Analiz: tutarlılık grafiği ---------- */
  const eskiAnaliz = window.analiz;
  window.analiz = function () {
    eskiAnaliz();
    const l = save.gecmis.filter(g => g.tut != null).slice(0, 30).reverse();
    const ort = l.length ? Math.round(l.reduce((n, g) => n + g.tut, 0) / l.length) : 0;
    const son = l.slice(-5), onceki = l.slice(-10, -5), o = a => a.length ? a.reduce((n, g) => n + g.tut, 0) / a.length : null;
    const egilim = son.length && onceki.length ? Math.round(o(son) - o(onceki)) : null;
    const html = '<section class="panel glass"><h2>Tutarlılık</h2><p class="muted" style="margin-top:0">Tuşlara ne kadar eşit aralıklarla bastığını gösterir. Düzenli bir ritim, hızdan önce gelir: tutarlılık yükseldikçe hız da kalıcı olarak artar.</p>' +
      (l.length ? '<div class="statbar"><div class="stat"><b>%' + l[l.length - 1].tut + '</b><span>Son alıştırma</span></div><div class="stat"><b>%' + ort + '</b><span>Ortalama (son ' + l.length + ")</span></div>" +
        (egilim != null ? '<div class="stat"><b>' + (egilim > 0 ? "+" : "") + egilim + '</b><span>Son 5, önceki 5\'e göre</span></div>' : "") + "</div>" +
        grafik(l.map((g, i) => ({ x: i + 1, y: g.tut })), { h: 130, ymin: 0, ymax: 100, birim: "%", renk: "#cfdcff", etiket: "eski → yeni" })
        : '<p class="muted">Henüz veri yok. Bir ders, test ya da pratik bitirdiğinde burada görünür.</p>') + "</section>";
    const b = app.querySelectorAll("section")[1];
    if (b) b.insertAdjacentHTML("afterend", html); else app.insertAdjacentHTML("beforeend", html);
  };

  /* ---------- Ayarlar ---------- */
  const sec = (k, sec, ad, a) => "<label><span>" + ad + (a ? "<small>" + a + "</small>" : "") + '</span><select onchange="ayarYaz(\'' + k + '\',' + (typeof sec[0][0] === "number" ? "+this.value" : "this.value") + ');ayarlar()">' +
    sec.map(([v, t]) => '<option value="' + v + '" ' + (save.ayar[k] === v ? "selected" : "") + ">" + t + "</option>").join("") + "</select></label>";
  const eskiAyarlar = window.ayarlar;
  window.ayarlar = function () {
    eskiAyarlar();
    const A = save.ayar;
    const eskiBoyut = app.querySelector('select[onchange*="boyut"]'); if (eskiBoyut) eskiBoyut.closest("label").remove();
    const form = app.querySelector(".form");
    if (form) form.insertAdjacentHTML("beforeend", '<label><span>Canlı ritim çizgisi<small>Yazarken vuruş aralıklarını ve anlık tutarlılığı gösterir</small></span><input type="checkbox" ' + (A.ritimCizgi ? "checked" : "") + ' onchange="ayarYaz(\'ritimCizgi\',this.checked)"></label>');
    if (form) form.insertAdjacentHTML("beforeend", sec("gunlukHedef", [5, 10, 15, 20, 30, 45, 60].map(v => [v, v + " dakika"]), "Günlük hedef", "Ana sayfadaki halka bu süreye göre dolar"));
    const gorunum = '<section class="panel glass"><h2>Görünüm</h2><div class="form">' +
      sec("tema", [["koyu", "Koyu"], ["acik", "Açık"], ["sistem", "Cihaza göre"]], "Tema", "Buzlu cam tasarım iki temada da aynı") +
      sec("boyut", Object.keys(BOYUT).map(v => [v, v[0].toLocaleUpperCase("tr") + v.slice(1)]), "Yazı boyutu", "Alıştırma metninin boyutu") +
      sec("imlec", [["blok", "Blok"], ["cizgi", "Dikey çizgi"], ["alt", "Alt çizgi"], ["cerceve", "Çerçeve"]], "İmleç stili", "Sıradaki harfin nasıl işaretleneceği") +
      '<label><span>İmleç yanıp sönsün</span><input type="checkbox" ' + (A.imlecYanip ? "checked" : "") + ' onchange="ayarYaz(\'imlecYanip\',this.checked)"></label>' +
      '</div><div class="muted" style="font-size:.82rem;margin:14px 0 6px">Önizleme</div><div class="text" style="margin:0"><span class="done">asdf</span><span class="done">&nbsp;</span><span class="cur">j</span><span>klş</span><span>&nbsp;</span><span>fjfj</span></div></section>';
    const ilk = app.querySelector("section"); if (ilk) ilk.insertAdjacentHTML("afterend", gorunum);
  };

  /* ---------- Drive birleştirme: günlük süreleri iki taraftan da koru ---------- */
  const eskiBirlestir = window.birlestir;
  window.birlestir = function (uzak) {
    const yerel = Object.assign({}, save.gunSn || {});
    eskiBirlestir(uzak);
    const u = (uzak && uzak.gunSn) || {}; save.gunSn = save.gunSn || {};
    new Set([...Object.keys(yerel), ...Object.keys(u)]).forEach(g => { save.gunSn[g] = Math.max(yerel[g] || 0, u[g] || 0); });
    Object.keys(save.gunSn).sort().slice(0, -120).forEach(g => delete save.gunSn[g]);
    ["tema", "imlec", "imlecYanip", "gunlukHedef", "ritimCizgi"].forEach(k => { if (save.ayar[k] === undefined) save.ayar[k] = VARSAYILAN_AYAR[k]; });
  };

  uygulaAyar();
  if (aktif === "home" && !S && !ZS) home();
})();
