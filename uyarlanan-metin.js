/* uyarlanan-metin.js — Pratik > "Uyarlanan zorluk".
   Açıkken Paragraflar ve Cümleler içeriği 1-10 arası bir zorluk seviyesinden seçilir. Her paragrafın/cümlenin
   zorluk puanı = uzunluk + nadir harf ağırlığı (Türkçe harf sıklığına göre: ğ, j, f, ö, c, v, p… nadir).
   Her tur bitince seviye kendiliğinden değişir:
     doğruluk ≥ %96 ve hız ortalamanın en az %92'si  → bir seviye zorlaşır
     doğruluk < %90 ya da hız ortalamanın %75'inin altı → bir seviye kolaylaşır
   Havuz: anlamlı paragraflar ve cümleler (pratik-anlamli.js, PA). Rastgele kelime dizisi kullanılmaz.
   "Öğrendiklerim" seçiliyse yalnız açtığın harflerle yazılabilenler kullanılır; havuz çok küçükse eski üretime döner.
   Kayıt: save.uyar = { acik, kelime: { sev, ort }, cumle: { sev, ort } } (Drive'a gider).
   uygulama.js'e dokunmaz: pratik / pratikBaslat / metin / yazBaslat sarılır. */
(function () {
  const TURLER = { paragraf: "Paragraflar", cumle: "Cümleler" };
  /* Türkçe harf sıklığı (%), yazılı derlem ortalaması */
  const FREK = { a: 11.9, e: 8.9, i: 8.6, n: 7.5, r: 6.7, l: 5.9, ı: 5.1, k: 4.7, d: 4.7, m: 3.8, y: 3.3, u: 3.2, t: 3.0, s: 3.0, b: 2.8, o: 2.5,
    ü: 1.9, ş: 1.8, z: 1.5, g: 1.3, ç: 1.2, h: 1.2, ğ: 1.1, v: 1.0, c: 1.0, p: 0.9, ö: 0.8, f: 0.5, j: 0.1 };
  const nadir = c => FREK[c] ? Math.min(3.5, Math.max(0, Math.log(8 / FREK[c]))) : 1;
  const kPuan = w => w.length + 0.9 * [...w].reduce((t, c) => t + nadir(c), 0);
  const cPuan = c => { const ws = c.split(" ").filter(Boolean); return ws.reduce((t, w) => t + kPuan(w), 0) / (ws.length || 1) + c.length * 0.04; };

  function U() { const u = save.uyar || (save.uyar = {}); Object.keys(TURLER).forEach(t => { u[t] = u[t] || { sev: 3, ort: 0 }; }); return u; }
  pr.uyar = !!(save.uyar && save.uyar.acik);
  const uygunTur = () => !!TURLER[pr.tur] && !pr.kat && pr.mod !== "hafiza";

  /* ---------- Havuz ve metin ---------- */
  let onbellek = {};
  window.addEventListener("kutuphane", () => { onbellek = {}; }); /* büyük kelime kütüphanesi yüklenince havuzu yenile */
  function havuz(tur, izin) {
    const ad = tur + "|" + (izin || "");
    if (onbellek[ad]) return onbellek[ad];
    let l;
    /* yalnız anlamlı metin: paragraflar (konulardan) ya da tam cümleler (pratik-anlamli.js) */
    if (tur === "paragraf") l = [...new Set(window.PA ? [].concat(...PA.konular().map(k => k.p)) : IC.paragraflar.map(duz))].map(c => ({ m: c, p: cPuan(c) }));
    else l = [...new Set((window.PA ? PA.cumleler() : IC.cumleler).map(duz).filter(Boolean))].map(c => ({ m: c, p: cPuan(c) }));
    if (izin) l = l.filter(x => uygun(x.m, izin));
    l.sort((a, b) => a.p - b.p);
    return (onbellek[ad] = l);
  }
  /* seviye L için sıralı havuzdan bir pencere: L/10 dilimi, biraz da kolay taraftan */
  function pencere(l, sev, enAz) {
    const n = l.length;
    let lo = Math.floor(n * Math.max(0, (sev - 1) / 10 - 0.08)), hi = Math.ceil(n * Math.min(1, sev / 10 + 0.04));
    while (hi - lo < Math.min(n, enAz) && (lo > 0 || hi < n)) { lo = Math.max(0, lo - 1); hi = Math.min(n, hi + 1); }
    return l.slice(lo, hi);
  }
  function uyarMetin(o) {
    const l = havuz(o.tur, o.izinli);
    if (l.length < (o.tur === "paragraf" ? 3 : 5)) return null;
    const p = pencere(l, U()[o.tur].sev, o.tur === "paragraf" ? 3 : 4), hedef = o.uzunluk || 60, out = [];
    let n = 0, son = "";
    while (n < hedef) { for (const x of shuffle(p)) { if (x.m === son) continue; out.push(x.m); son = x.m; n += x.m.length + 1; if (n >= hedef) break; } }
    return out.join(" ");
  }

  /* ---------- Seviye ayarı ---------- */
  function ayarla(tur, s) {
    const r = U()[tur], once = r.sev;
    if (s.dogru + s.yanlis < 30) return { once, sonra: once, neden: "Seviye değişmedi: tur çok kısaydı." };
    const ref = r.ort || s.wpm;
    let neden;
    if (s.acc >= 96 && s.wpm >= ref * 0.92) { r.sev = Math.min(10, r.sev + 1); neden = "doğruluk %" + s.acc + ", hız ortalamanda ya da üstünde"; }
    else if (s.acc < 90 || s.wpm < ref * 0.75) { r.sev = Math.max(1, r.sev - 1); neden = s.acc < 90 ? "doğruluk %" + s.acc + " (hedef %90 üstü)" : "hız ortalamanın belirgin altında"; }
    else neden = "doğruluk ve hız dengede";
    r.ort = Math.round(r.ort ? r.ort * 0.7 + s.wpm * 0.3 : s.wpm);
    return { once, sonra: r.sev, neden };
  }
  const notHTML = (tur, a) => {
    const yon = a.sonra > a.once ? "zorlaştı ↑" : a.sonra < a.once ? "kolaylaştı ↓" : "aynı kaldı";
    return '<p class="muted uyar-not">Uyarlanan zorluk (' + TURLER[tur] + "): <b>" + a.once + " → " + a.sonra + "/10</b>, " + yon + (a.neden ? " · " + a.neden : "") + "</p>";
  };

  /* ---------- Bağlantılar ---------- */
  let AKTIF = null; /* pratikBaslat süresince: "kelime" | "cumle" */
  const eskiMetin = window.metin;
  window.metin = function (o) {
    if (AKTIF && o && o.tur === AKTIF) { const m = uyarMetin(o); if (m) { AKTIF = AKTIF + "!"; return m; } }
    return eskiMetin.apply(this, arguments);
  };

  const eskiBaslat = window.pratikBaslat;
  window.pratikBaslat = function () {
    if (!pr.uyar || !uygunTur()) return eskiBaslat.apply(this, arguments);
    AKTIF = pr.tur;
    try { return eskiBaslat.apply(this, arguments); } finally { AKTIF = null; }
  };

  const eskiYaz = window.yazBaslat;
  window.yazBaslat = function (o) {
    if (AKTIF && /!$/.test(AKTIF) && o && o.bitti) {
      const tur = AKTIF.slice(0, -1), sev = U()[tur].sev, ob = o.bitti;
      o = Object.assign({}, o, {
        etiket: (o.etiket ? o.etiket + " · " : "") + "Uyarlanan zorluk " + sev + "/10",
        bitti: s => {
          const a = ayarla(tur, s);
          ob(s);
          const btns = document.querySelector("#modal:not(.hidden) #modalBox .btns");
          if (btns) btns.insertAdjacentHTML("beforebegin", notHTML(tur, a));
        }
      });
    }
    return eskiYaz.apply(this, arguments.length > 1 ? [o].concat([].slice.call(arguments, 1)) : [o]);
  };

  const sg = (js, sec, d) => '<div class="seg">' + sec.map(([v, t]) => '<button class="' + (v === d ? "on" : "") + '" onclick="' + js + "(" + v + ')">' + t + "</button>").join("") + "</div>";
  const eskiPratik = window.pratik;
  window.pratik = function () {
    const r = eskiPratik.apply(this, arguments);
    const form = app.querySelector(".form");
    if (form && uygunTur()) {
      const u = U()[pr.tur];
      form.insertAdjacentHTML("beforeend", "<label><span>Uyarlanan zorluk<small>" +
        (pr.uyar ? "Seviye " + u.sev + "/10 · her turdan sonra kendiliğinden ayarlanır"
          : "Metin hızına ve hatana göre zorlaşır ya da kolaylaşır") + "</small></span>" +
        sg("UYAR.ac", [[false, "Kapalı"], [true, "Açık"]], pr.uyar) + "</label>" +
        (pr.uyar ? "<label><span>Seviye<small>İstersen elle de değiştir; sonra yine kendiliğinden ayarlanır</small></span>" +
          sg("UYAR.sev", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => [v, String(v)]), u.sev) + "</label>" : ""));
    }
    return r;
  };

  window.UYAR = {
    ac(v) { pr.uyar = !!v; U().acik = pr.uyar; store(); pratik(); },
    sev(v) { U()[pr.tur].sev = Math.max(1, Math.min(10, v | 0)); store(); pratik(); },
    metin: uyarMetin, kPuan, havuz
  };
})();
