/* gunluk-plan.js — ısınma rutini, kişisel günlük plan ve plato kırıcı.
   ozellikler.js'ten SONRA yüklenir; uygulama.js fonksiyonlarını sarar (değiştirmez). Veriler save içinde, Drive'a gider:
   save.plan = {gun:"2026-12-06", tur:"normal"|"plato", dk, plato:{wpm,gun}|null, adimlar:[{tur, ad, a, dk, durum:0|1|2, i?, wpm?, acc?}]}
   save.isinmaT (son ısınma zamanı), save.platoKapat ("gün": bu tarihe kadar plato önerisi gösterme), save.ayar.isinmaSor. */
(function () {
  Object.assign(VARSAYILAN_AYAR, { isinmaSor: true });
  if (save.ayar.isinmaSor === undefined) save.ayar.isinmaSor = true;

  const stil = document.createElement("style");
  stil.textContent =
    ".plan .row .no{font-size:.8rem}.plan .row.bitti .no{background:rgba(169,232,196,.2);color:var(--ok)}.plan .row.atlandi{opacity:.5}" +
    ".plan .row.simdi{background:var(--glass2)}.plan .row .st button{margin-left:6px}.plan .ust{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}" +
    ".plan .cubuk{height:6px;border-radius:4px;background:var(--glass2);margin:6px 0 12px;overflow:hidden}.plan .cubuk i{display:block;height:100%;background:var(--accent);border-radius:4px}" +
    ".plato-not{border:1px solid var(--border);border-radius:14px;padding:12px 14px;margin:0 0 12px;background:var(--glass)}.plato-not p{margin:0 0 8px}";
  document.head.appendChild(stil);

  const bugun = () => dayStr(new Date());
  const GUNMS = 864e5;
  const ortWpm = () => { const l = save.gecmis.filter(g => g.wpm > 0 && !/^Isınma/.test(g.ad)).slice(0, 10); return l.length ? Math.round(l.reduce((n, g) => n + g.wpm, 0) / l.length) : (save.seviye ? save.seviye.wpm : 25); };
  const ortAcc = () => { const l = save.gecmis.filter(g => g.acc > 0 && !/^Isınma/.test(g.ad)).slice(0, 10); return l.length ? Math.round(l.reduce((n, g) => n + g.acc, 0) / l.length) : 100; };
  const izinTam = () => { const z = ogrenilenIzin(); return !z || z.length >= 26 ? null : z; };

  /* ---------- Isınma ---------- */
  /* Her parmak sütununu sırayla dolaşır (ana sıra → üst → alt), sonra kısa kelimelerle akış. */
  const SUTUN = ["rfv", "ujm", "tgb", "yhn", "edc", "ıkö", "wsx", "olç", "qaz", "pş", "ğiü"];
  function isinmaMetni() {
    const p = ["asdf jklş", "fjfj dkdk slsl aşaş", "fdsa şlkj"];
    SUTUN.forEach(s => {
      const u = s[0], a = s[1], l = s[2] || s[0], ev = s.length === 3 ? a : s[1];
      p.push(ev + u + ev + " " + ev + l + ev + " " + u + ev + l + " " + l + ev + u);
    });
    p.push("ğüğü iüiü öçöç ışış");
    const hedef = Math.max(200, Math.round(ortWpm() * 5 * 2 * 1.15)); /* yaklaşık 2 dakikalık */
    let m = p.join(" ");
    const kisa = shuffle(IC.kelimeler.map(duz).filter(w => w.length >= 3 && w.length <= 6));
    for (let i = 0; m.length < hedef && i < kisa.length; i++) m += " " + kisa[i];
    return m;
  }
  function isinmaBaslat(sonra) {
    sonBaslat = () => isinmaBaslat(sonra);
    yazBaslat({ isinma: true, metin: isinmaMetni(), etiket: "Isınma · 2 dk · tüm tuşlar sırayla. Hız önemli değil, her tuşu doğru parmakla, rahat bas.", mod: "pratik", sure: 120, engelle: true, klavye: save.ayar.klavye, cik: sonra ? () => sonra(true) : home,
      bitti: s => {
        save.isinmaT = Date.now();
        gecmisEkle({ ad: "Isınma", wpm: s.wpm, acc: s.acc, sn: s.sn });
        if (sonra) sonra(false, s);
        else modal('<h2>Isınma bitti</h2>' + sonucKutu(s) + '<p class="muted">Parmakların hazır. Şimdi asıl çalışmaya geç.</p><div class="btns"><button class="primary" onclick="modalKapat();planBaslat()">Günlük plana geç</button><button onclick="gezin(\'home\')">Ana sayfa</button></div>');
      } });
  }
  window.isinmaBaslat = isinmaBaslat;

  /* Oturum başında (3 saattir ısınma yoksa ve son 30 dk'da çalışma yoksa) bir kez sor */
  let soruldu = false, bekleyen = null;
  const eskiYaz = window.yazBaslat;
  window.yazBaslat = function (o) {
    const sonCalisma = save.gecmis[0] ? save.gecmis[0].t : 0;
    if (!o.isinma && !o.plan && !soruldu && save.ayar.isinmaSor !== false && !seviyeKapi() && !PA &&
        Date.now() - (save.isinmaT || 0) > 3 * 3600e3 && Date.now() - sonCalisma > 30 * 60e3) {
      soruldu = true; bekleyen = { o, son: sonBaslat };
      modal('<h2>Önce 2 dakika ısınalım mı?</h2><p class="muted">Kısa bir ısınma bütün tuşları dolaşır, parmakları açar. Ardından seçtiğin çalışma kaldığı yerden başlar.</p>' +
        '<div class="btns"><button class="primary" onclick="modalKapat();isinmaSonra()">Isın (2 dk)</button><button onclick="modalKapat();isinmaAtla()">Atla</button></div>' +
        '<p class="muted" style="font-size:.8rem;margin-bottom:0">Bu soruyu Ayarlar\'dan kapatabilirsin.</p>');
      return;
    }
    return eskiYaz.apply(this, arguments);
  };
  window.isinmaAtla = function () { const b = bekleyen; bekleyen = null; if (b) { sonBaslat = b.son; eskiYaz(b.o); } };
  window.isinmaSonra = function () {
    const b = bekleyen; bekleyen = null;
    isinmaBaslat((cikti, s) => {
      if (!b) return home();
      if (cikti) { sonBaslat = b.son; return eskiYaz(b.o); }
      modal('<h2>Isınma bitti</h2>' + sonucKutu(s) + '<div class="btns"><button class="primary" id="isinDevam">Çalışmaya geç →</button></div>');
      document.getElementById("isinDevam").onclick = () => { modalKapat(); sonBaslat = b.son; eskiYaz(b.o); };
    });
  };

  /* ---------- Plato tespiti ---------- */
  /* Hız testlerinden günlük en iyi hız alınır. En az 4 farklı günde test varsa ve son 3 test gününün en iyisi,
     daha önceki en iyiyi 1 k/dk'dan fazla geçmiyorsa (ve bu durum en az 5 gündür sürüyorsa) plato sayılır. */
  function platoDurum() {
    const sinir = Date.now() - 30 * GUNMS, gun = {};
    save.gecmis.filter(g => g.ad === "Hız testi" && g.t >= sinir && g.wpm > 0).forEach(g => { const d = dayStr(new Date(g.t)); if (!gun[d] || g.wpm > gun[d].wpm) gun[d] = { wpm: g.wpm, t: g.t }; });
    const d = Object.keys(gun).sort();
    if (d.length < 4) return null;
    if (Date.now() - gun[d[d.length - 1]].t > 7 * GUNMS) return null;
    const son = d.slice(-3), once = d.slice(0, -3);
    const sonEn = Math.max(...son.map(x => gun[x].wpm));
    let enGun = once[0]; once.forEach(x => { if (gun[x].wpm >= gun[enGun].wpm) enGun = x; });
    const onceEn = gun[enGun].wpm;
    const sureGun = Math.round((new Date(bugun() + "T12:00:00") - new Date(enGun + "T12:00:00")) / GUNMS);
    if (sonEn > onceEn + 1 || sureGun < 5) return null;
    return { wpm: onceEn, gun: sureGun, son: sonEn };
  }
  window.platoDurum = platoDurum;
  const platoGizli = () => save.platoKapat && save.platoKapat >= bugun();

  /* ---------- Günlük plan ---------- */
  function planUret(tur) {
    const dk = (save.ayar.gunlukHedef || 10) >= 20 ? 20 : 15, A = [];
    const ekle = (t, ad, a, d, ek) => A.push(Object.assign({ tur: t, ad, a, dk: d, durum: 0 }, ek || {}));
    const isindi = Date.now() - (save.isinmaT || 0) < 3 * 3600e3;
    ekle("isinma", "Isınma", "Tüm tuşları sırayla dolaş. İstersen atla.", 2, isindi ? { durum: 1 } : null);
    const z = zayifTuslar(), acc = ortAcc(), pl = platoDurum();
    if (tur === "plato") {
      const p = pl || (save.plan && save.plan.plato) || { wpm: ortWpm() };
      const s = dk === 20 ? 5 : 4;
      ekle("sprint", "Hız patlaması", "Aynı kısa kelimeleri 20 sn boyunca hedefinin üstünde yaz: " + Math.round(p.wpm * 1.15) + " k/dk. Hata olsa da durma.", s, { hedef: Math.round(p.wpm * 1.15) });
      ekle("zorlar", "Zor tuş ve kelimeler", z.length ? "Yavaşlatan tuşların: " + z.slice(0, 4).map(x => x.k.toUpperCase()).join(", ") + ". Bunlar hızı tutuyor." : "Uzun ve zor kelimelerle akıcılık.", 3);
      ekle("ritim", "Ritim turu", "Hızı değil düzeni hedefle: her tuşa eşit aralıkla bas. Sonunda tutarlılığını gör.", dk === 20 ? 5 : 3);
      ekle("kor", "Kör yazma", "Klavye çizimi kapalı. Gözün sadece metinde.", dk === 20 ? 3 : 2);
      ekle("test", "Hız ölçümü", "1 dakikalık hız testi. Platonun üstüne çıkıp çıkmadığını gösterir.", 1);
      return { gun: bugun(), tur, dk, plato: p, adimlar: A };
    }
    const ilk = ALL.findIndex((l, i) => !save.done[l.id] && acik(i));
    if (ilk >= 0) ekle("ders", "Ders: " + ALL[ilk].baslik, ALL[ilk].bolum.baslik + ". Sıradaki dersin.", 5, { id: ALL[ilk].id });
    else ekle("zabit", "Zabıt provası", "Tüm dersler bitti. Sınav koşullarında bir deneme.", 5);
    if (z.length >= 2) ekle("zayif", "Zayıf tuşlar", "En çok hata yaptığın tuşlar: " + z.slice(0, 3).map(x => x.k.toUpperCase()).join(", ") + ".", 3);
    if (acc < 94) ekle("dogruluk", "Doğruluk turu", "Son doğruluğun %" + acc + ". Yavaş yaz, hatasız yazmaya odaklan.", 3);
    else ekle("sprint", "Hız patlaması", "Doğruluğun iyi (%" + acc + "). Kısa kelimelerde hızını zorla.", 3, { hedef: Math.round(ortWpm() * 1.15) });
    const kalan = dk - A.reduce((n, x) => n + x.dk, 0) - 1;
    if (kalan >= 2) ekle("akici", "Akıcı metin", "Cümlelerle kesintisiz yazma.", kalan);
    else if (kalan > 0) A[1].dk += kalan;
    ekle("test", "Hız ölçümü", izinTam() ? "Öğrendiğin harflerle 1 dakikalık ölçüm." : "1 dakikalık hız testi. Gelişimini takip eder.", 1);
    return { gun: bugun(), tur, dk, plato: null, adimlar: A };
  }
  /* Plan adımlarını gerçek ilerlemeyle eşitle: ders/test/pratik nereden yapılırsa yapılsın bugünkü kayıtlardan tamamlanmış sayılır. */
  const bugunBas = () => new Date(bugun() + "T00:00:00").getTime();
  const dersIdx = x => {
    if (x.id) return idxOf(x.id);
    const ad = String(x.ad || "").replace(/^Ders: /, ""), j = ALL.findIndex(l => l.baslik === ad); /* eski kayıt: ada göre bul */
    if (j >= 0) { x.id = ALL[j].id; return j; }
    return -1;
  };
  function bugunKayit(t0, f) { return save.gecmis.find(g => g.t >= t0 && f(g)); }
  function senkron(P) {
    const t0 = bugunBas(); let degisti = false;
    P.adimlar.forEach(x => {
      if (x.tur === "ders") {
        let i = dersIdx(x);
        const sonraki = () => ALL.findIndex((l, j) => !save.done[l.id] && acik(j));
        const yenile = j => { x.id = ALL[j].id; delete x.i; x.ad = "Ders: " + ALL[j].baslik; x.a = ALL[j].bolum.baslik + ". Sıradaki dersin."; degisti = true; };
        if (i < 0) { const j = sonraki(); if (j >= 0) yenile(j); return; }
        if (x.ad !== "Ders: " + ALL[i].baslik) { x.ad = "Ders: " + ALL[i].baslik; x.a = ALL[i].bolum.baslik + ". Sıradaki dersin."; degisti = true; }
        const d = save.done[ALL[i].id];
        if (d && d.t >= t0) { if (x.durum !== 1) { x.durum = 1; x.wpm = d.wpm; x.acc = d.acc; degisti = true; } }
        else if (d && !x.durum) { const j = sonraki(); if (j >= 0) yenile(j); else { x.durum = 1; degisti = true; } } /* dersi bugünden önce bitirmiş: sıradakine geç */
        return;
      }
      if (x.durum) return;
      const ad = g => g.ad || "", yeterli = g => (g.sn || 0) >= x.dk * 60 * 0.6;
      const eslesme = {
        isinma: g => g.ad === "Isınma",
        zabit: g => /^Zabıt/.test(ad(g)),
        zayif: g => /^Zayıf|^Plan: zayıf/.test(ad(g)),
        test: g => g.ad === "Hız testi" || g.ad === "Plan: hız ölçümü",
        sprint: g => /patlama|merdiven/i.test(ad(g)),
        dogruluk: g => /^Plan: doğruluk|hatasız/.test(ad(g)),
        akici: g => /^Plan: akıcı/.test(ad(g)) || (/^Pratik/.test(ad(g)) && yeterli(g)),
        zorlar: g => /^Plan: zor|^Zayıf/.test(ad(g)),
        ritim: g => /^Plan: ritim/.test(ad(g)),
        kor: g => /^Plan: kör|kör/.test(ad(g))
      }[x.tur];
      const g = eslesme && bugunKayit(t0, eslesme);
      if (g || (x.tur === "isinma" && save.isinmaT >= t0)) { x.durum = 1; if (g && g.wpm != null) { x.wpm = g.wpm; x.acc = g.acc; } degisti = true; }
    });
    return degisti;
  }
  function plan() {
    if (!save.plan || save.plan.gun !== bugun() || !save.plan.adimlar) { save.plan = planUret("normal"); store(); }
    if (senkron(save.plan)) store();
    return save.plan;
  }
  window.planYenile = function (tur) {
    const eski = save.plan && save.plan.gun === bugun() ? save.plan : null;
    save.plan = planUret(tur || "normal");
    if (eski && eski.adimlar[0].durum) save.plan.adimlar[0].durum = eski.adimlar[0].durum;
    store(); planCiz();
  };
  window.platoErtele = function () { const d = new Date(); d.setDate(d.getDate() + 3); save.platoKapat = dayStr(d); store(); planCiz(); };

  const sira = P => P.adimlar.findIndex(x => !x.durum);
  function planHTML() {
    const P = plan(), s = sira(P), biten = P.adimlar.filter(x => x.durum).length, N = P.adimlar.length;
    const pl = P.tur === "normal" && !platoGizli() ? platoDurum() : null;
    let h = '<section class="panel glass plan" id="planPanel"><div class="ust"><h2>' + (P.tur === "plato" ? "Bugünkü planın: plato kırıcı" : "Bugünkü planın") + '</h2><span class="muted" style="font-size:.85rem">' + P.dk + " dk • " + biten + "/" + N + " adım</span></div>" +
      '<div class="cubuk"><i style="width:' + Math.round(biten / N * 100) + '%"></i></div>';
    if (pl) h += '<div class="plato-not"><p><b>Hızın ' + pl.gun + " gündür " + pl.wpm + " k/dk civarında.</b> Bu normal: beyin bir tempoya alışınca orada kalır. Kısa süre için alışkanlığı bozan yoğun bir program bu duvarı aşmanı sağlar.</p>" +
      '<div class="btns" style="justify-content:flex-start;margin:0"><button class="primary sm" onclick="planYenile(\'plato\')">Plato kırıcıya geç</button><button class="sm" onclick="platoErtele()">Şimdilik değil</button></div></div>';
    if (P.tur === "plato") h += '<p class="muted" style="margin-top:0">Hedef: ' + (P.plato ? P.plato.wpm : "") + ' k/dk sınırını aşmak. Hız patlaması tempoyu zorlar, ritim ve kör yazma onu kalıcı yapar. <a href="#" style="color:inherit" onclick="planYenile(\'normal\');return false">Normal plana dön</a></p>';
    h += '<div class="list">' + P.adimlar.map((x, k) => {
      const cls = x.durum === 1 ? "bitti" : x.durum === 2 ? "atlandi" : k === s ? "simdi" : "";
      const sag = x.durum === 1 ? (x.wpm != null ? x.wpm + " k/dk • %" + x.acc : "✓") : x.durum === 2 ? "atlandı" :
        '<button class="sm" onclick="event.stopPropagation();planAtla(' + k + ')">Atla</button>';
      return '<div class="row ' + cls + '" onclick="planAdim(' + k + ')"><div class="no">' + (x.durum === 1 ? "✓" : x.dk + "′") + '</div><div class="t"><b>' + x.ad + "</b><small>" + x.a + '</small></div><div class="st">' + sag + "</div></div>";
    }).join("") + "</div>";
    h += '<div class="btns" style="justify-content:flex-start">' + (s >= 0 ? '<button class="primary" onclick="planBaslat()">' + (biten ? "Devam et: " + P.adimlar[s].ad : "Planı başlat") + "</button>" : '<span class="muted">Bugünkü plan tamam. Yarın yeni plan hazırlanır.</span>') + "</div>";
    const dinlen = oneriler().find(o => /^Bugünlük yeter/.test(o.b));
    if (dinlen) h += '<p class="muted" style="margin-bottom:0">' + dinlen.a + "</p>";
    return h + "</section>";
  }
  function planCiz() { const e = document.getElementById("planPanel"); if (e) e.outerHTML = planHTML(); }

  /* ---------- Adımları çalıştırma ---------- */
  let PA = null; /* çalışan plan adımı (index) */
  window.planBaslat = function () { const P = plan(), s = sira(P); if (s < 0) { gezin("home"); return; } planAdim(s); };
  window.planAtla = function (k) { const P = plan(); if (!P.adimlar[k].durum) P.adimlar[k].durum = 2; store(); planCiz(); };
  function adimBitti(k, s) {
    const P = plan(), x = P.adimlar[k]; PA = null;
    x.durum = 1; if (s) { x.wpm = s.wpm; x.acc = s.acc; }
    store();
  }
  function sonrakiDugme() {
    const P = plan(), s = sira(P);
    return s >= 0 ? '<button class="primary" onclick="modalKapat();planAdim(' + s + ')">Sıradaki: ' + P.adimlar[s].ad + " →</button>" : '<button class="primary" onclick="modalKapat();planOzet()">Planı bitir</button>';
  }
  function adimModal(k, s, not) {
    const P = plan(), N = P.adimlar.length;
    modal("<h2>Adım " + (k + 1) + "/" + N + ": " + P.adimlar[k].ad + "</h2>" + sonucKutu(s) + (not ? '<p class="muted">' + not + "</p>" : "") +
      '<div class="btns">' + sonrakiDugme() + '<button onclick="modalKapat();planAdim(' + k + ')">Tekrar</button><button onclick="gezin(\'home\')">Plana dön</button></div>');
  }
  window.planOzet = function () {
    const P = plan(), l = P.adimlar.filter(x => x.durum === 1 && x.wpm != null), t = P.adimlar.find(x => x.tur === "test" && x.durum === 1);
    let not = "";
    if (P.tur === "plato" && t && P.plato) not = t.wpm > P.plato.wpm ? "Ölçümün " + t.wpm + " k/dk: " + P.plato.wpm + " k/dk sınırını aştın. Birkaç gün daha bu programla devam etmek kazancı kalıcı yapar." : "Ölçümün " + t.wpm + " k/dk. Platolar genelde birkaç günde kırılır; bu programı 3-4 gün sürdür.";
    modal("<h2>Bugünkü plan tamam</h2><p class=\"muted\">" + l.length + " adım tamamlandı" + (l.length ? ", ortalama doğruluk %" + Math.round(l.reduce((n, x) => n + x.acc, 0) / l.length) : "") + ".</p>" + (not ? "<p>" + not + "</p>" : "") +
      '<p class="muted">Yarın sonuçlarına göre yeni bir plan hazırlanır.</p><div class="btns"><button class="primary" onclick="gezin(\'home\')">Ana sayfa</button></div>');
  };

  function yazAdim(k, o, kayitAd, not) {
    sonBaslat = () => planAdim(k);
    PA = k;
    eskiYaz(Object.assign({ plan: true, mod: "pratik", engelle: true, klavye: save.ayar.klavye, cik: () => { PA = null; gezin("home"); } }, o, {
      bitti: s => { gecmisEkle({ ad: kayitAd, wpm: s.wpm, acc: s.acc, sn: s.sn }); adimBitti(k, s); adimModal(k, s, typeof not === "function" ? not(s) : not); }
    }));
  }
  const uzunluk = sn => Math.max(200, Math.round(ortWpm() * 5 * sn / 60 * 1.3));
  function kelimeKes(m, n) { if (m.length <= n) return m; m = m.slice(0, n); const i = m.lastIndexOf(" "); return i > 20 ? m.slice(0, i) : m; }

  window.planAdim = function (k) {
    const P = plan(), x = P.adimlar[k]; if (!x) return;
    modalKapat();
    const etiket = "Plan " + (k + 1) + "/" + P.adimlar.length + " · " + x.ad + " · " + x.a;
    const izin = izinTam();
    switch (x.tur) {
      case "isinma":
        PA = k;
        isinmaBaslat((cikti, s) => { if (cikti) { PA = null; return gezin("home"); } adimBitti(k, s); adimModal(k, s, "Parmakların ısındı."); });
        sonBaslat = () => planAdim(k);
        return;
      case "ders":
        PA = k; { const i = dersIdx(x); dersAc(i >= 0 ? i : x.i); } return;
      case "zabit":
        PA = k; gezin("zabit"); PA = k; return;
      case "zayif": {
        const z = zayifTuslar().map(t => t.k).join("");
        return yazAdim(k, { metin: metin({ tur: "kelime", yeni: z, izinli: izin, uzunluk: uzunluk(x.dk * 60) }), sure: x.dk * 60, izinli: izin, etiket }, "Plan: zayıf tuşlar");
      }
      case "dogruluk":
        return yazAdim(k, { metin: metin({ tur: "kelime", izinli: izin, uzunluk: uzunluk(x.dk * 60) }), sure: x.dk * 60, izinli: izin, hatasiz: false, etiket }, "Plan: doğruluk turu",
          s => s.acc >= 97 ? "Çok iyi, bu doğrulukla hız kendiliğinden gelir." : "Hedef %97 ve üstü. Yavaşlamak hatayı azaltır.");
      case "akici":
        return yazAdim(k, { metin: kelimeKes(metin({ tur: izin ? "kelime" : "cumle", izinli: izin, uzunluk: uzunluk(x.dk * 60) }), uzunluk(x.dk * 60)), sure: x.dk * 60, izinli: izin, etiket }, "Plan: akıcı metin");
      case "zorlar": {
        const z = zayifTuslar().map(t => t.k).join("");
        const uzun = shuffle(IC.kelimeler.map(duz).filter(w => w.length >= 8 && uygun(w, izin)));
        const m = z ? metin({ tur: "kelime", yeni: z, izinli: izin, uzunluk: uzunluk(x.dk * 60) }) : uzun.join(" ");
        return yazAdim(k, { metin: kelimeKes(m || metin({ tur: "kelime", izinli: izin, uzunluk: 300 }), uzunluk(x.dk * 60)), sure: x.dk * 60, izinli: izin, etiket }, "Plan: zor tuşlar");
      }
      case "ritim":
        return yazAdim(k, { metin: kelimeKes(metin({ tur: izin ? "kelime" : "cumle", izinli: izin, uzunluk: uzunluk(x.dk * 60) }), uzunluk(x.dk * 60)), sure: x.dk * 60, izinli: izin, etiket }, "Plan: ritim turu",
          s => s.tut != null ? "Tutarlılığın %" + s.tut + ". %70 üstü düzenli bir ritim demek; hız bu ritmin üstüne kurulur." : "Eşit aralıkla basmak, hızı kalıcı yapar.");
      case "kor":
        return yazAdim(k, { metin: kelimeKes(metin({ tur: "kelime", izinli: izin, uzunluk: uzunluk(x.dk * 60) }), uzunluk(x.dk * 60)), sure: x.dk * 60, izinli: izin, klavye: false, kor: true, etiket }, "Plan: kör yazma");
      case "test":
        if (izin) return yazAdim(k, { metin: metin({ tur: "kelime", izinli: izin, uzunluk: uzunluk(60) }), sure: 60, izinli: izin, engelle: false, klavye: false, etiket }, "Plan: hız ölçümü");
        return yazAdim(k, { metin: metin({ tur: "cumle", uzunluk: 480 }), mod: "sinav", sure: 60, engelle: false, klavye: false, etiket }, "Hız testi",
          s => P.tur === "plato" && P.plato ? (s.wpm > P.plato.wpm ? "Plato sınırı " + P.plato.wpm + " k/dk idi, şimdi " + s.wpm + " k/dk." : "Plato sınırı " + P.plato.wpm + " k/dk. Birkaç gün sürdür, kırılacak.") : "");
      case "sprint": return sprint(k, x, 1, []);
    }
  };

  /* Hız patlaması: 20 sn'lik turlar, aynı 5 kısa kelime tekrar edilir; tekrar edilen metinde parmaklar daha hızlı gitmeyi öğrenir. */
  function sprint(k, x, tur, sonuclar) {
    const P = plan(), N = x.dk >= 5 ? 5 : x.dk >= 4 ? 4 : 3, izin = izinTam();
    const kel = shuffle(IC.kelimeler.map(duz).filter(w => w.length >= 2 && w.length <= 5 && uygun(w, izin)));
    const secim = kel.length >= 5 ? kel.slice(0, 5) : metin({ tur: "kelime", izinli: izin, uzunluk: 30 }).split(" ").slice(0, 5);
    let m = ""; while (m.length < 260) m += (m ? " " : "") + shuffle(secim).join(" ");
    sonBaslat = () => sprint(k, x, tur, sonuclar);
    PA = k;
    eskiYaz({ plan: true, metin: m, etiket: "Hız patlaması · tur " + tur + "/" + N + " · hedef " + x.hedef + " k/dk · hata olsa da durma", mod: "pratik", sure: 20, engelle: false, klavye: false, izinli: izin, cik: () => { PA = null; gezin("home"); },
      bitti: s => {
        sonuclar = sonuclar.concat([s]);
        if (tur < N) {
          modal("<h2>Tur " + tur + "/" + N + ": " + s.wpm + " k/dk</h2><p class=\"muted\">" + (s.wpm >= x.hedef ? "Hedefin üstündesin. Bir sonraki turda daha da zorla." : "Hedef " + x.hedef + " k/dk. Doğruluğu kafaya takma, tempoyu zorla.") + "</p>" +
            '<div class="btns"><button class="primary" id="sprintDevam">Sonraki tur →</button></div>');
          document.getElementById("sprintDevam").onclick = () => { modalKapat(); sprint(k, x, tur + 1, sonuclar); };
          return;
        }
        const ort = a => Math.round(a.reduce((n, y) => n + y, 0) / a.length);
        const top = { wpm: Math.max(...sonuclar.map(y => y.wpm)), acc: ort(sonuclar.map(y => y.acc)), sn: sonuclar.reduce((n, y) => n + y.sn, 0), dogru: 0, yanlis: 0 };
        gecmisEkle({ ad: "Plan: hız patlaması", wpm: top.wpm, acc: top.acc, sn: top.sn });
        adimBitti(k, top);
        adimModal(k, top, "Turlardaki en yüksek hızın " + top.wpm + " k/dk (" + sonuclar.map(y => y.wpm).join(", ") + "). Normal yazarken bu tempo yavaş yavaş kalıcı olur.");
      } });
  }

  /* Ders ve zabıt adımları kendi akışlarında biter: kaydı yakalayıp sonuç penceresine plan düğmesi ekle */
  const eskiGecmis = window.gecmisEkle;
  window.gecmisEkle = function (kayit) {
    const r = eskiGecmis.apply(this, arguments);
    if (PA != null && kayit && save.plan && save.plan.adimlar[PA]) {
      const x = save.plan.adimlar[PA];
      if ((x.tur === "ders" && /^Ders: /.test(kayit.ad)) || (x.tur === "zabit" && /^Zabıt: /.test(kayit.ad))) {
        adimBitti(PA, kayit);
        setTimeout(() => {
          const b = document.querySelector("#modalBox .btns");
          if (b) { b.querySelectorAll(".primary").forEach(e => e.classList.remove("primary")); b.insertAdjacentHTML("afterbegin", sonrakiDugme()); }
        }, 30);
      }
    }
    if (save.plan && save.plan.gun === bugun()) { try { senkron(save.plan); } catch (e) {} setTimeout(planCiz, 0); }
    return r;
  };
  const eskiGezin = window.gezin;
  window.gezin = function (ad) { PA = null; return eskiGezin.apply(this, arguments); };

  /* ---------- Sayfalara yerleştirme: "Bugün için öneri" / "Bugün ne yapmalı?" yerine plan ---------- */
  function yerlestir() {
    if (seviyeKapi()) return;
    const h2 = [...app.querySelectorAll("section h2")].find(e => /^Bugün (için öneri|ne yapmalı\?)$/.test(e.textContent));
    if (h2) h2.closest("section").outerHTML = planHTML();
  }
  const eskiHome = window.home;
  window.home = function () { eskiHome(); yerlestir(); };
  const eskiProfil = window.profil;
  window.profil = function () { eskiProfil(); yerlestir(); };

  /* ---------- Ayar ---------- */
  const eskiAyarlar = window.ayarlar;
  window.ayarlar = function () {
    eskiAyarlar();
    const form = app.querySelector(".form");
    if (form) form.insertAdjacentHTML("beforeend", '<label><span>Oturum başında ısınma öner<small>İlk alıştırmadan önce 2 dakikalık parmak ısınması sorulur</small></span><input type="checkbox" ' + (save.ayar.isinmaSor !== false ? "checked" : "") + ' onchange="ayarYaz(\'isinmaSor\',this.checked)"></label>');
  };

  /* Drive birleştirmesinde yeni ayar kaybolmasın */
  const eskiBirlestir = window.birlestir;
  window.birlestir = function (u) { eskiBirlestir(u); if (save.ayar.isinmaSor === undefined) save.ayar.isinmaSor = true; planTazele(); };
  /* Drive'dan ya da başka sekmeden gelen ilerleme planı da güncellesin: sync/odak sonrası yeniden değerlendir ve çiz */
  function planTazele() {
    if (!save.plan || save.plan.gun !== bugun()) { if (document.getElementById("planPanel") && !S && !ZS) { aktif === "home" ? home() : aktif === "profil" ? profil() : 0; } return; }
    if (senkron(save.plan)) store();
    if (!S && !ZS) planCiz();
  }
  window.addEventListener("focus", () => setTimeout(planTazele, 50));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(planTazele, 50); });
  setInterval(planTazele, 15000);

  if (aktif === "home" && !S && !ZS) home();
})();
