/* ===================== Yanlış parmak uyarısı =====================
   Her doğru vuruşta, bir önceki vuruştan bu yana geçen süre tuş başına kaydedilir (save.gecikme).
   Bir tuşa diğer tuşlardan belirgin biçimde geç basılıyorsa yanlış parmak kullanılıyor olabilir:
   - yazarken o tuş sıradaysa ipucunda uyarı çıkar, ellerde doğru parmak daha belirgin yanıp söner
   - alıştırma sonucunda kısa not
   - Analiz sayfasında liste, ellerde doğru parmak ve bu tuşlara özel çalışma
   uygulama.js'e dokunmadan, tusBas / render / sonucModal / analiz fonksiyonlarını sarar. Bu dosya uygulama.js'ten SONRA yüklenmelidir. */
"use strict";
(function () {
  const ENAZ = 20, ORAN = 1.4, TAVAN = 2000; /* en az vuruş, ortancaya göre kaç kat yavaş, bundan uzun duraklama sayılmaz */
  let onceki = 0, sonS = null, oturum = {};
  const harfMi = k => k !== " " && /[\p{L}\p{N}.,]/u.test(k) && !!FMAP[k];

  /* Şüpheli tuşlar: [{k, ms, ort, kat}] (yavaştan hızlıya) */
  function supheliler() {
    const g = save.gecikme || {};
    const l = Object.keys(g).filter(k => harfMi(k) && g[k].n >= ENAZ).map(k => ({ k, ms: g[k].top / g[k].n }));
    if (l.length < 6) return [];
    const s = l.map(x => x.ms).sort((a, b) => a - b), orta = s[Math.floor(s.length / 2)];
    return l.filter(x => x.ms >= orta * ORAN && x.ms - orta >= 80).map(x => ({ k: x.k, ms: Math.round(x.ms), ort: Math.round(orta), kat: x.ms / orta })).sort((a, b) => b.kat - a.kat).slice(0, 6);
  }
  window.parmakSupheli = supheliler;

  /* ---- vuruş kaydı ---- */
  const asilTus = window.tusBas;
  window.tusBas = function (e) {
    const s = S;
    if (!s || !$("#modal").classList.contains("hidden") || e.ctrlKey || e.metaKey || e.altKey || !e.key || e.key.length !== 1) return asilTus(e);
    if (s !== sonS) { sonS = s; onceki = 0; oturum = {}; }
    const want = trLower(s.metin[s.pos] || ""), d0 = s.dogru, simdi = performance.now();
    asilTus(e);
    if (s.dogru > d0 && onceki && harfMi(want)) {
      const ms = simdi - onceki;
      if (ms > 0 && ms < TAVAN) {
        save.gecikme = save.gecikme || {};
        const g = save.gecikme[want] || (save.gecikme[want] = { n: 0, top: 0 });
        g.n++; g.top += ms;
        if (g.n > 400) { g.n = Math.round(g.n / 2); g.top /= 2; } /* eski veriler yavaşça unutulur */
        const o = oturum[want] || (oturum[want] = { n: 0, top: 0 }); o.n++; o.top += ms;
      }
    }
    onceki = simdi;
  };
  /* ---- yazarken uyarı ---- */
  let onbellek = null, onbellekT = 0;
  const supheliSet = () => { const t = Date.now(); if (!onbellek || t - onbellekT > 5000) { onbellek = new Set(supheliler().map(x => x.k)); onbellekT = t; } return onbellek; };
  const asilRender = window.render;
  window.render = function () {
    asilRender();
    if (!S || !S.klavye || S.mod === "sinav") return;
    const nx = trLower(S.metin[S.pos] || ""), el = document.getElementById("eller"), h = document.getElementById("hint");
    const var_ = supheliSet().has(nx);
    if (el) el.classList.toggle("dikkat", var_);
    if (var_ && h && !S.err) h.innerHTML += ' <span class="pu-not">• Bu tuşta genelde gecikiyorsun, yanlış parmak kullanıyor olabilirsin</span>';
  };

  /* ---- sonuç penceresinde not ---- */
  const asilSonuc = window.sonucModal;
  window.sonucModal = function (baslik, s, tekrar, don, ek) {
    const sup = supheliler().filter(x => oturum[x.k] && oturum[x.k].n >= 3);
    const not = sup.length ? '<p class="muted pu-sonuc">Yanlış parmak olabilir: <b>' + sup.slice(0, 3).map(x => x.k.toLocaleUpperCase("tr")).join(", ") + "</b> tuşlarına diğerlerinden belirgin biçimde geç basıyorsun. Ayrıntı Analiz sayfasında.</p>" : "";
    asilSonuc(baslik, s, tekrar, don, (ek || "") + not);
  };

  /* ---- Analiz bölümü ---- */
  const asilAnaliz = window.analiz;
  window.analiz = function () {
    asilAnaliz();
    const sup = supheliler();
    let h = '<section class="panel glass" id="puBolum"><h2>Yanlış parmak uyarısı</h2>';
    if (!sup.length) {
      const g = save.gecikme || {}, yeter = Object.keys(g).filter(k => harfMi(k) && g[k].n >= ENAZ).length;
      h += '<p class="muted">' + (yeter < 6 ? "Biraz daha yazdıkça her tuşa ne kadar sürede bastığın ölçülecek. Bir tuşa belirgin biçimde geç basarsan burada görünür."
        : "Şu an belirgin biçimde geç bastığın bir tuş yok. Parmak yerleşimin dengeli görünüyor ✓") + "</p></section>";
    } else {
      h += '<p class="muted">Bu tuşlara diğer tuşlarından belirgin biçimde geç basıyorsun. Çoğu zaman sebep, tuşa yanlış parmakla uzanmak ya da klavyeye bakmaktır. Bir tuşa dokun, ellerde doğru parmağı gör.</p>' +
        '<div class="pu-tuslar">' + sup.map((x, i) => '<button class="pu-tus' + (i ? "" : " on") + '" onclick="parmakGoster(\'' + x.k.replace(/'/g, "\\'") + '\',this)"><b>' + x.k.toLocaleUpperCase("tr") + "</b><small>" + x.ms + " ms</small></button>").join("") + "</div>" +
        '<p class="pu-acik" id="puAcik"></p>' + (window.ellerHTML ? ellerHTML() : "") +
        '<p class="muted" style="font-size:.85rem">Ortalama tuşun ' + sup[0].ort + ' ms. Doğru parmakla birkaç gün yavaş çalışınca bu fark kapanır.</p>' +
        '<div class="btns" style="justify-content:flex-start"><button class="primary" onclick="parmakCalis()">Bu tuşları doğru parmakla çalış</button></div></section>';
    }
    const app = document.getElementById("app"); if (app) app.insertAdjacentHTML("beforeend", h);
    if (sup.length) parmakGoster(sup[0].k);
  };
  window.parmakGoster = function (k, btn) {
    if (btn) document.querySelectorAll(".pu-tus").forEach(b => b.classList.toggle("on", b === btn));
    if (window.ellerGoster) ellerGoster(k, null);
    const a = document.getElementById("puAcik"), x = supheliler().find(s => s.k === k);
    if (a) a.innerHTML = "<b>" + k.toLocaleUpperCase("tr") + "</b> → " + FINGERS[FMAP[k]] + (x ? ' <span class="muted">(ortalamadan %' + Math.round((x.kat - 1) * 100) + " yavaş)</span>" : "");
  };
  window.parmakCalis = function () {
    sonBaslat = parmakCalis;
    const z = supheliler().map(x => x.k).join("");
    if (!z) return gezin("analiz");
    yazBaslat({ metin: metin({ tur: "harf", yeni: z, izinli: z + "aeilnrkdm", uzunluk: 160 }), etiket: "Yavaş yaz, parlayan parmağı kullan. Hız sonra gelir.", mod: "pratik", engelle: true, klavye: true, cik: () => gezin("analiz"),
      bitti: s => { gecmisEkle({ ad: "Doğru parmak çalışması", wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Bitti", s, "parmakCalis()", "analiz"); } });
  };
})();
