/* ===================== Antrenman modları: hız merdiveni ve patlama turları =====================
   Pratik sayfasının altında görünür (uygulama.js pratik() -> AN.html()).
   Kayıt: save.merdiven = { hedef, en, g: [[hedef, geçti 1/0], ...son 12] }
          save.patlama  = { en: en iyi sprint k/dk, ort: en iyi seans ortalaması } */
"use strict";
window.AN = (function () {
  const ADIM = 2, TABAN = 10, GECME_DOGRULUK = 93;
  const P = { tur: 6, sprint: 10, dinlen: 20 };  /* patlama ayarları (oturum içinde) */
  let PT = null;                                  /* aktif patlama seansı */

  function merdiven() {
    if (!save.merdiven) {
      const bas = save.seviye && save.seviye.wpm ? save.seviye.wpm : save.enIyiWpm ? save.enIyiWpm * 0.8 : 15;
      save.merdiven = { hedef: Math.max(TABAN, Math.round(bas / ADIM) * ADIM), en: 0, g: [] };
    }
    return save.merdiven;
  }
  const izin = () => { const z = typeof ogrenilenIzin === "function" && pr && pr.izinli ? ogrenilenIzin() : null; return z && window.PA && !PA.yeterli(z) ? null : z; };

  /* ---------- Hız merdiveni ---------- */
  function merdivenBaslat() {
    const M = merdiven();
    sonBaslat = merdivenBaslat;
    const m = metin({ tur: "cumle", pratik: true, izinli: izin(), uzunluk: 140 }).split(" ").slice(0, 20).join(" ");
    yazBaslat({ metin: m, mod: "pratik", engelle: true, klavye: save.ayar.klavye, izinli: izin(), hedefHiz: M.hedef, cik: pratik,
      etiket: "Hız merdiveni · basamak " + M.hedef + " k/dk · geçmek için %" + GECME_DOGRULUK + " doğrulukla " + M.hedef + " k/dk",
      bitti: s => {
        const gecti = s.wpm >= M.hedef && s.acc >= GECME_DOGRULUK, eski = M.hedef;
        M.g.push([eski, gecti ? 1 : 0]); M.g = M.g.slice(-12);
        if (gecti) { M.en = Math.max(M.en || 0, eski); M.hedef = eski + ADIM; } else M.hedef = Math.max(TABAN, eski - ADIM);
        gecmisEkle({ ad: "Hız merdiveni " + eski + " k/dk", wpm: s.wpm, acc: s.acc, sn: s.sn });
        const neden = gecti ? "" : s.wpm < eski ? "Hız " + (eski - s.wpm) + " k/dk eksik kaldı." : "Doğruluk %" + GECME_DOGRULUK + "'in altında kaldı.";
        modal("<h2>" + (gecti ? "Basamak geçildi" : "Bir basamak indin") + "</h2>" + sonucKutu(s) +
          '<p class="muted">' + (gecti ? "Yeni hedef " + M.hedef + " k/dk." : neden + " Yeni hedef " + M.hedef + " k/dk.") + "</p>" + basamakCiz(M) +
          '<div class="btns"><button class="primary" onclick="modalKapat();AN.merdivenBaslat()">Sonraki basamak (Enter)</button><button onclick="gezin(\'pratik\')">Geri dön</button></div>');
      } });
  }
  function basamakCiz(M) {
    if (!M.g.length) return "";
    const ust = Math.max(...M.g.map(x => x[0])), alt = Math.min(...M.g.map(x => x[0]));
    return '<div class="anMerd">' + M.g.map(([h, ok]) => '<div title="' + h + ' k/dk" class="' + (ok ? "ok" : "no") + '" style="height:' + (18 + (ust === alt ? 30 : (h - alt) / (ust - alt) * 50)) + 'px"><span>' + h + "</span></div>").join("") + "</div>";
  }

  /* ---------- Patlama turları ---------- */
  function patlamaBaslat() {
    PT = { i: 0, sonuc: [] };
    sprint();
  }
  function sprint() {
    if (!PT) return;
    sonBaslat = patlamaBaslat;
    const m = metin({ tur: "paragraf", pratik: true, izinli: izin(), uzunluk: 450 });
    yazBaslat({ metin: m, mod: "pratik", sure: P.sprint, engelle: false, klavye: false, cik: () => { PT = null; pratik(); },
      etiket: "Patlama turu " + (PT.i + 1) + " / " + P.tur + " · " + P.sprint + " sn tam güç, süre ilk tuşla başlar",
      bitti: s => {
        PT.sonuc.push(s); PT.i++;
        if (PT.i >= P.tur) bitis(); else dinlen();
      } });
  }
  function dinlen() {
    let kalan = P.dinlen;
    const son = PT.sonuc[PT.sonuc.length - 1];
    app.innerHTML = '<section class="panel glass anDin"><h1>Dinlen</h1><p class="muted">Tur ' + PT.i + ": <b>" + son.wpm + " k/dk</b>, %" + son.acc + " doğruluk. Elleri gevşet, omuzları indir.</p>" +
      '<div class="anSay" id="anSay">' + kalan + '</div><p class="muted">Sıradaki sprint: tur ' + (PT.i + 1) + " / " + P.tur + "</p>" +
      '<div class="btns"><button class="primary" id="anHemen" onclick="AN.atla()">Hemen başla (Enter)</button><button onclick="AN.iptal()">Bitir</button></div></section>';
    PT.tm = setInterval(() => {
      if (!PT || !document.getElementById("anSay")) { if (PT) clearInterval(PT.tm); return; }
      kalan--; document.getElementById("anSay").textContent = kalan;
      if (kalan <= 3 && kalan > 0 && typeof bip === "function") bip("hata");
      if (kalan <= 0) atla();
    }, 1000);
    window.addEventListener("keydown", dinTus);
  }
  function dinTus(e) {
    if (!PT || !document.getElementById("anSay")) { window.removeEventListener("keydown", dinTus); return; }
    if (e.key === "Enter") { e.preventDefault(); atla(); } else if (e.key === "Escape") { e.preventDefault(); iptal(); }
  }
  function atla() { if (!PT) return; clearInterval(PT.tm); window.removeEventListener("keydown", dinTus); sprint(); }
  function iptal() { if (PT) clearInterval(PT.tm); window.removeEventListener("keydown", dinTus); if (PT && PT.sonuc.length) bitis(); else { PT = null; pratik(); } }
  function bitis() {
    const r = PT.sonuc; PT = null;
    const ws = r.map(s => s.wpm), en = Math.max(...ws), ort = Math.round(ws.reduce((a, b) => a + b, 0) / ws.length);
    const acc = Math.round(r.reduce((a, s) => a + s.acc, 0) / r.length), dusus = ws.length > 2 ? ws[ws.length - 1] - ws[0] : 0;
    const K = save.patlama || (save.patlama = { en: 0, ort: 0 }), yeniEn = en > (K.en || 0), yeniOrt = ort > (K.ort || 0);
    K.en = Math.max(K.en || 0, en); K.ort = Math.max(K.ort || 0, ort);
    gecmisEkle({ ad: "Patlama turları (" + r.length + "×" + P.sprint + " sn)", wpm: ort, acc, sn: r.reduce((a, s) => a + s.sn, 0) });
    store();
    modal("<h2>Patlama turları bitti</h2>" + grafik(ws.map((y, i) => ({ x: i + 1, y })), { h: 100, etiket: "tur" }) +
      '<div class="res"><div><b>' + en + "</b>en iyi sprint</div><div><b>" + ort + "</b>ortalama k/dk</div><div><b>%" + acc + "</b>doğruluk</div></div>" +
      '<p class="muted">' + (yeniEn ? "En iyi sprint rekorun yenilendi. " : "En iyi sprintin " + K.en + " k/dk. ") + (yeniOrt && !yeniEn ? "Ortalama rekorun yenilendi. " : "") +
      (dusus <= -5 ? "Son turlarda hız düştü; dinlenmeyi uzatmayı deneyebilirsin." : "Hızını turlar boyunca korudun.") + "</p>" +
      '<div class="btns"><button class="primary" onclick="modalKapat();AN.patlamaBaslat()">Tekrar (Enter)</button><button onclick="gezin(\'pratik\')">Geri dön</button></div>');
  }

  /* ---------- Pratik sayfasındaki bölüm ---------- */
  function sg(alan, sec) { return '<div class="seg">' + sec.map(v => '<button class="' + (P[alan] === v[0] ? "on" : "") + '" onclick="AN.P.' + alan + "=" + v[0] + ';pratik()">' + v[1] + "</button>").join("") + "</div>"; }
  function html() {
    const M = merdiven(), K = save.patlama || {};
    const H = (b, h, a) => "<label><span>" + b + (a ? "<small>" + a + "</small>" : "") + "</span>" + h + "</label>";
    return '<section class="panel glass"><h2>Hız merdiveni</h2><p class="muted">Her basamak 20 kelime. Hedef hıza %' + GECME_DOGRULUK + ' doğrulukla ulaşırsan hedef ' + ADIM + " k/dk artar, ulaşamazsan bir basamak iner. Mavi çizgi hedef hızında ilerler.</p>" +
      '<p>Şu anki basamak: <b>' + M.hedef + " k/dk</b>" + (M.en ? ' <span class="muted">· en yüksek geçtiğin ' + M.en + " k/dk</span>" : "") + "</p>" + basamakCiz(M) +
      '<div class="btns"><button class="primary" onclick="AN.merdivenBaslat()">Merdivene çık</button>' + (M.g.length ? '<button onclick="AN.sifirla()">Basamağı seviyeme göre ayarla</button>' : "") + "</div></section>" +
      '<section class="panel glass"><h2>Patlama turları</h2><p class="muted">Kısa, tam güç sprintler ve arada dinlenme. Hatalar seni durdurmaz; amaç hız sınırını zorlamak.' + (K.en ? " En iyi sprintin <b>" + K.en + " k/dk</b>." : "") + '</p><div class="form">' +
      H("Tur sayısı", sg("tur", [[4, "4"], [6, "6"], [8, "8"], [10, "10"]])) +
      H("Sprint", sg("sprint", [[10, "10 sn"], [15, "15 sn"], [20, "20 sn"]])) +
      H("Dinlenme", sg("dinlen", [[10, "10 sn"], [20, "20 sn"], [30, "30 sn"]])) +
      '</div><div class="btns"><button class="primary" onclick="AN.patlamaBaslat()">Sprintlere başla</button></div></section>';
  }
  function sifirla() { delete save.merdiven; merdiven(); store(); pratik(); }

  return { P, html, merdivenBaslat, patlamaBaslat, atla, iptal, sifirla };
})();
