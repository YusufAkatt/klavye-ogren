/* pratik-modlar.js — Pratik sayfasına üç okuma/ritim modu ekler. uygulama.js ve ozellikler.js'ten SONRA yüklenir,
   oradaki fonksiyonları sarar (değiştirmez):
   - onden : Önden okuma. Yazdığın kelimeler kaybolur; zor seviyede başladığın kelime de kaybolur, göz hep bir sonraki kelimede kalır.
   - hafiza: Hafızadan yazma. Cümle birkaç saniye görünür, sonra gizlenir; ezberden yazarsın. Birkaç tur, sonunda toplu sonuç.
   - serit : Kayan şerit. Metin tek satırda bant gibi kayar, imleç sabit kalır; istersen tempo işareti hedef hızında ilerler.
   Ayarlar pr.mod / pr.ondenSeviye / pr.hfUzun / pr.hfSure / pr.hfTur / pr.tempo içinde. Yeni mod eklemek: MODLAR'a kayıt + yazBaslat sarmalayıcısında görünüm. */
(function () {
  const MODLAR = [
    ["normal", "Normal", "Metnin tamamı görünür."],
    ["onden", "Önden okuma", "Yazdığın kelime kaybolur, gözün hep bir sonraki kelimede kalır. Takılmadan akıcı yazmayı öğretir."],
    ["hafiza", "Hafızadan yazma", "Cümle birkaç saniye görünür, sonra kaybolur. Ezberden yazarsın; kelimeleri bütün olarak okuma alışkanlığı kazandırır."],
    ["serit", "Kayan şerit", "Metin tek satırda bant gibi kayar, imleç hep aynı yerde durur. Ritmik ve akıcı yazmaya odaklar."]
  ];
  const AD = { onden: "Önden okuma", hafiza: "Hafızadan yazma", serit: "Kayan şerit" };
  Object.assign(pr, Object.assign({ mod: "normal", ondenSeviye: "kolay", hfUzun: "orta", hfSure: "orta", hfTur: 5, tempo: 0 }, pr));

  let SONRAKI = null;   /* sıradaki yazBaslat hangi modda açılacak */
  let MODAD = null;     /* geçmiş kaydına mod adı eklemek için */
  let tempoTm = null;

  /* ---------- Pratik sayfası ---------- */
  const sg = (yol, sec, d) => '<div class="seg">' + sec.map(([v, t]) => '<button class="' + (v === d ? "on" : "") + '" onclick="' + yol + "=" + (typeof v === "string" ? "'" + v + "'" : v) + ';pratik()">' + t + "</button>").join("") + "</div>";
  const H = (b, h, a) => "<label><span>" + b + (a ? "<small>" + a + "</small>" : "") + "</span>" + h + "</label>";
  const eskiPratik = window.pratik;
  window.pratik = function () {
    eskiPratik();
    const form = app.querySelector(".form"); if (!form) return;
    const m = MODLAR.find(x => x[0] === pr.mod) || MODLAR[0];
    const modSatir = H("Mod", sg("pr.mod", MODLAR.map(x => [x[0], x[1]]), pr.mod)) + '<p class="muted pm-acik">' + m[2] + "</p>";
    if (pr.mod === "hafiza") {
      form.innerHTML = modSatir +
        H("Cümle uzunluğu", sg("pr.hfUzun", [["kisa", "Kısa (3-5 kelime)"], ["orta", "Orta (6-7)"], ["uzun", "Uzun (8+)"]], pr.hfUzun)) +
        H("Gösterim süresi", sg("pr.hfSure", [["kisa", "Kısa"], ["orta", "Orta"], ["uzun", "Uzun"]], pr.hfSure), "Uzunluğa göre ayarlanır; ilk tuşa basınca da gizlenir") +
        H("Tur sayısı", sg("pr.hfTur", [[3, "3 cümle"], [5, "5 cümle"], [10, "10 cümle"]], pr.hfTur));
      return;
    }
    form.insertAdjacentHTML("afterbegin", modSatir);
    if (pr.mod === "onden") form.insertAdjacentHTML("beforeend", H("Seviye", sg("pr.ondenSeviye", [["kolay", "Yazılan kelime kaybolur"], ["zor", "Başladığın kelime de kaybolur"]], pr.ondenSeviye), "Zor seviyede klavye ipucu da gizlenir"));
    if (pr.mod === "serit") form.insertAdjacentHTML("beforeend", H("Tempo işareti", sg("pr.tempo", [[0, "Kapalı"], [20, "20 k/dk"], [30, "30 k/dk"], [40, "40 k/dk"], [50, "50 k/dk"], [60, "60 k/dk"]], pr.tempo), "Metinde bu hızla ilerleyen ince bir çizgi; onunla aynı ritimde yaz"));
  };

  const eskiPratikBaslat = window.pratikBaslat;
  window.pratikBaslat = function () {
    if (pr.mod === "hafiza") return hafizaBaslat();
    SONRAKI = AD[pr.mod] ? pr.mod : null;
    try { return eskiPratikBaslat.apply(this, arguments); } finally { SONRAKI = null; }
  };

  const eskiGecmis = window.gecmisEkle;
  window.gecmisEkle = function (k) { if (MODAD && k && k.ad && k.ad.indexOf(MODAD) < 0) k = Object.assign({}, k, { ad: k.ad.replace(/^Pratik/, "Pratik · " + MODAD) }); return eskiGecmis.call(this, k); };

  /* ---------- Yazma motoruna mod bağlama ---------- */
  const eskiYaz = window.yazBaslat;
  window.yazBaslat = function (o) {
    const mod = SONRAKI || o.pmod || null; SONRAKI = null;
    if (fbTemizle) fbTemizle();
    if (tempoTm) { clearInterval(tempoTm); tempoTm = null; }
    if (mod) {
      o = Object.assign({}, o);
      if (mod === "hafiza" || (mod === "onden" && pr.ondenSeviye === "zor")) o.klavye = false;
      if (mod === "serit" && o.tempo == null) o.tempo = pr.tempo;
      if (!o.etiket) o.etiket = AD[mod] + (mod === "onden" && pr.ondenSeviye === "zor" ? " · zor" : "");
      const b = o.bitti; if (b) o.bitti = s => { MODAD = AD[mod]; try { b(s); } finally { MODAD = null; } };
    }
    const r = eskiYaz.call(this, o);
    if (!mod || !S) return r;
    S.pmod = mod;
    const el = $("#text");
    if (mod === "serit") {
      /* #text'i kap yap, içine kalıcı bir şerit koy: render() spanları şeride yazar, şerit transform ile kayar */
      el.id = "seritKap"; el.classList.add("pm-serit");
      el.innerHTML = '<div id="text" class="pm-serit-ic"></div>';
      if (o.tempo) { S.tempo = o.tempo; const s0 = S; tempoTm = setInterval(() => { if (S !== s0) { clearInterval(tempoTm); tempoTm = null; return; } tempoCiz(); }, 100); }
      render();
    } else el.classList.add("pm-" + mod);
    if (mod === "hafiza") hafizaGoster();
    return r;
  };

  const eskiRender = window.render;
  window.render = function () {
    eskiRender();
    if (!S || !S.pmod) return;
    const el = $("#text"); if (!el) return;
    const sp = el.children, t = S.metin, p = S.pos;
    if (S.pmod === "onden") {
      const ks = t.lastIndexOf(" ", p - 1) + 1; /* bulunduğun kelimenin başı */
      let son = ks; /* zor: kelimeye başladıysan kelimenin tamamı da gizlenir */
      if (pr.ondenSeviye === "zor" && p > ks) { son = t.indexOf(" ", ks); if (son < 0) son = t.length; }
      son = Math.min(son, sp.length);
      /* Artımlı: her vuruşta tüm önceki harfleri yeniden işaretlemek yerine yalnız değişen aralık */
      const ilk = S._pmSon == null, oS = ilk ? 0 : S._pmSon, oP = ilk ? 0 : S._pmP;
      const a = ilk ? 0 : Math.max(0, Math.min(oS, son, oP, p) - 1), z = ilk ? son : Math.min(sp.length - 1, Math.max(oS, son, oP, p) + 1);
      for (let k = a; k <= z; k++) {
        const c = sp[k].classList, g = k < son;
        c.toggle("pm-harfsiz", g && k === p); c.toggle("pm-gizli", g && k !== p);
      }
      S._pmSon = son; S._pmP = p;
    } else if (S.pmod === "hafiza") {
      if (S.hfGizli) for (let k = p; k < sp.length; k++) sp[k].classList.add("pm-gizli");
    } else if (S.pmod === "serit") {
      /* Tek satır, tek aralıklı yazı tipi: cur.offsetLeft okumak yerine harf genişliğini bir kez ölç
         (her vuruşta zorunlu düzen hesabı takılma yapıyordu). */
      const kap = $("#seritKap");
      if (!S._pmCw || p === 0) { const a0 = sp[0], an = sp[sp.length - 1]; if (a0 && an && sp.length > 1) S._pmCw = (an.offsetLeft - a0.offsetLeft) / (sp.length - 1); if (kap) S._pmKw = kap.clientWidth; S._pmL0 = sp[0] ? sp[0].offsetLeft : 0; }
      if (S._pmCw && kap) el.style.transform = "translateX(" + Math.round((S._pmKw || kap.clientWidth) * 0.38 - (S._pmL0 + Math.min(p, sp.length - 1) * S._pmCw)) + "px)";
      if (S._pmScr !== 1) { el.scrollTop = 0; S._pmScr = 1; }
      tempoCiz();
    }
  };

  function tempoCiz() {
    if (!S || !S.tempo) return;
    const el = $("#text"); if (!el) return;
    const eski = el.querySelector(".pm-tempo"); if (eski) eski.classList.remove("pm-tempo");
    if (!S.bas) return;
    const i = Math.floor((Date.now() - S.bas) / 1000 * S.tempo * 5 / 60);
    const sp = el.children[Math.min(i, el.children.length - 1)]; if (sp) sp.classList.add("pm-tempo");
  }

  /* ---------- Hafızadan yazma ---------- */
  let HF = null;
  function cumleSec(uz, n) {
    const ar = { kisa: [3, 5], orta: [6, 7], uzun: [8, 14] }[uz] || [6, 7];
    const say = s => s.split(" ").length;
    const izin = pr.izinli && typeof ogrenilenIzin === "function" ? ogrenilenIzin() : null;
    let tum = window.PA ? PA.cumleler() : (IC.cumleler || []);
    if (izin) { tum = tum.filter(c => uygun(c, izin)); /* öğrenilmemiş harf gelmez */
      if (tum.length < n && window.PA) { const w = (PA.kisitli(izin, n * 60) || "").split(" ").filter(Boolean); for (let i = 0; i + ar[0] <= w.length; i += ar[0]) tum.push(w.slice(i, i + ar[0]).join(" ")); } }
    let havuz = tum.filter(s => say(s) >= ar[0] && say(s) <= ar[1]);
    if (window.PA && havuz.length >= n) return shuffle(havuz).slice(0, n).map(duz); /* yalnız gerçek, tam cümleler */
    if (uz === "uzun") { /* uzun cümle az: kısa cümleleri ikişer birleştir */
      const k = shuffle((IC.cumleler || []).filter(s => say(s) >= 4 && say(s) <= 6));
      for (let i = 0; i + 1 < k.length; i += 2) havuz.push(k[i] + " " + k[i + 1]);
    }
    if (havuz.length < n) { /* yedek: paragraflardan istenen uzunlukta parça */
      const w = (IC.paragraflar || []).join(" ").split(" ").filter(Boolean);
      for (let i = 0; i + ar[1] < w.length && havuz.length < n * 3; i += ar[1]) havuz.push(w.slice(i, i + ar[0] + Math.floor(Math.random() * (ar[1] - ar[0] + 1))).join(" "));
    }
    return shuffle(havuz.filter(c => !izin || uygun(c, izin))).slice(0, n).map(duz);
  }
  function hafizaBaslat() {
    if (fbTemizle) fbTemizle();
    sonBaslat = hafizaBaslat;
    HF = { liste: cumleSec(pr.hfUzun, pr.hfTur), i: 0, dogru: 0, yanlis: 0, sn: 0, tamKelime: 0, kelime: 0, seri: [] };
    hafizaTur();
  }
  function hafizaTur() {
    const c = HF.liste[HF.i];
    yazBaslat({ metin: c, mod: "pratik", pmod: "hafiza", engelle: false, klavye: false, cik: pratik, etiket: "Hafızadan yazma · " + (HF.i + 1) + " / " + HF.liste.length,
      bitti: s => {
        const hs = HF.son; HF.dogru += s.dogru; HF.yanlis += s.yanlis; HF.sn += s.sn; HF.seri.push({ x: HF.i + 1, y: s.wpm });
        /* hatasız hatırlanan kelimeler */
        let bas = 0; c.split(" ").forEach(w => { HF.kelime++; let ok = true; for (let k = bas; k < bas + w.length; k++) if (hs.durum[k] !== 1) ok = false; if (ok) HF.tamKelime++; bas += w.length + 1; });
        hafizaGeriBildirim(hs);
      } });
  }
  function hafizaGoster() {
    const s0 = S, kel = S.metin.split(" ").length;
    const carp = { kisa: 0.6, orta: 1, uzun: 1.6 }[pr.hfSure] || 1;
    const ms = Math.round((1200 + kel * 450) * carp);
    HF.son = S;
    const el = $("#text");
    el.insertAdjacentHTML("beforebegin", '<div class="pm-bar"><i style="animation-duration:' + ms + 'ms"></i></div><p class="muted pm-not" id="pmNot">Cümleyi oku, kaybolunca ezberden yaz. Hazırsan hemen yazmaya başlayabilirsin.</p>');
    const gizle = () => { if (S !== s0 || S.hfGizli) return; S.hfGizli = true; const n = $("#pmNot"); if (n) n.textContent = "Ezberden yaz. Hata olsa da devam et."; const b = app.querySelector(".pm-bar"); if (b) b.classList.add("bitti"); render(); };
    setTimeout(gizle, ms);
    const ilk = e => { window.removeEventListener("keydown", ilk, true); if (S === s0 && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) gizle(); };
    window.addEventListener("keydown", ilk, true);
  }
  let fbTemizle = null; /* geri bildirim arasındaki tuş dinleyicisini kaldırır */
  function hafizaGeriBildirim(hs) {
    const el = $("#text"); if (!el) return hafizaSonraki();
    el.classList.remove("pm-hafiza");
    el.innerHTML = [...hs.metin].map((ch, k) => '<span class="' + (hs.durum[k] === 2 ? "bad" : "done") + '">' + (ch === " " ? "&nbsp;" : ch) + "</span>").join("");
    const n = $("#pmNot"); if (n) n.innerHTML = hs.yanlis ? "Kırmızı harfler yanlış hatırladıkların. Devam için boşluk." : "<b>Hepsi doğru ✓</b> Devam için boşluk.";
    const sonra = fn => () => { if (fbTemizle) fbTemizle(); fn(); };
    const tus = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!$("#modal").classList.contains("hidden")) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.key === "Escape") sonra(pratik)();
      else if (e.key === "Tab") sonra(hafizaBaslat)();
      else if (e.key === " " || e.key === "Enter") sonra(hafizaSonraki)();
    };
    const tm = setTimeout(sonra(hafizaSonraki), hs.yanlis ? 3500 : 1600);
    window.addEventListener("keydown", tus, true);
    fbTemizle = () => { clearTimeout(tm); window.removeEventListener("keydown", tus, true); fbTemizle = null; };
    const bt = app.querySelectorAll(".btns button");
    if (bt[0]) bt[0].onclick = sonra(pratik);
    if (bt[1]) bt[1].onclick = sonra(hafizaBaslat);
  }
  function hafizaSonraki() {
    if (aktif !== "pratik" || !HF || S) return;
    HF.i++;
    if (HF.i < HF.liste.length) return hafizaTur();
    const tot = HF.dogru + HF.yanlis, acc = tot ? Math.round(HF.dogru / tot * 100) : 100, wpm = HF.sn ? Math.round(HF.dogru / 5 / (HF.sn / 60)) : 0;
    const s = { wpm, acc, sn: HF.sn, dogru: HF.dogru, yanlis: HF.yanlis, seri: [] };
    gecmisEkle({ ad: "Pratik · Hafızadan yazma", wpm, acc, sn: HF.sn });
    store();
    sonucModal("Hafızadan yazma bitti", s, "hafizaBaslat()", "pratik", '<p class="muted">Tam hatırladığın kelime: <b style="color:var(--text)">' + HF.tamKelime + " / " + HF.kelime + "</b></p>");
  }
  window.hafizaBaslat = hafizaBaslat;
})();
