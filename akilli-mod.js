/* =====================================================================
   akilli-mod.js  -  AKILLI MOD
   1) Uyarlanabilir tuş açma: harfler Türkçede en sık kullanılandan
      başlayarak açılır. Açık harflerin hepsi hedef hıza ve %94 doğruluğa
      ulaşınca sıradaki harf kendiliğinden açılır. Turlar o an açık
      harflerden üretilir; en zayıf (ya da en yeni) harf "odak" olur ve
      kelimelerin çoğunda geçer.
   2) Harf ikilileri: yazarken her harf çifti (ka, şe…) için süre ve hata
      tutulur; en yavaş/hatalı ikililer listelenir ve onlara özel tur verilir.
   Veri: save.hiz (tuş ve ikili ölçümleri), save.uyarla (açık harf sayısı,
   hedef hız). İkisi de save içinde olduğu için Drive'a gider.
   Kanca: yalnızca bu dosya; uygulama.js'e dokunmaz. Sayfa SAYFALAR'a eklenir.
   ===================================================================== */

/* Türkçe harf sıklığı (yazılı metinlerde, çoktan aza) */
const AKILLI_SIRA = "aeinrlıkdmyutsboüşzgçhğvcpöfj";
const AKILLI_BASLANGIC = 6;          /* ilk açık harf sayısı: a e i n r l */
const AKILLI_ASGARI = 15;            /* bir harfin ölçülmesi için gereken doğru vuruş */
const AKILLI_DOGRULUK = 0.94;        /* açılma için gereken doğruluk */
const akHarfMi = c => !!c && AKILLI_SIRA.includes(c);

function akilliVeri() {
  if (!save.hiz) save.hiz = { tus: {}, ikili: {} };
  if (!save.uyarla) save.uyarla = { acik: AKILLI_BASLANGIC, hedef: 25 };
  return { H: save.hiz, U: save.uyarla };
}

/* ---------- Ölçüm: her vuruşu yazma motorundan önce dinle ---------- */
const AOLC = { son: 0, S: null, iyi: false };
function akilliEkle(tablo, k, dogru, dt) {
  const t = tablo[k] || (tablo[k] = { n: 0, w: 0, ms: 0, m: 0 });
  t.n++; if (!dogru) t.w++;
  if (dogru && dt) { t.ms += dt; t.m++; }
  if (t.n > 150) { t.n = Math.round(t.n / 2); t.w = Math.round(t.w / 2); t.ms = Math.round(t.ms / 2); t.m = Math.round(t.m / 2); } /* eski veri yavaşça unutulur */
}
window.addEventListener("keydown", e => {
  if (typeof S === "undefined" || !S || S.mod === "sinav" || !S.metin) return;
  if (!$("#modal").classList.contains("hidden") || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
  const simdi = performance.now(), yeniTur = AOLC.S !== S;
  const want = trLower(S.metin[S.pos] || ""), prev = S.pos > 0 ? trLower(S.metin[S.pos - 1]) : "";
  const dogru = trLower(e.key) === want, ilk = !S.err;
  let dt = !yeniTur && AOLC.iyi ? simdi - AOLC.son : 0;
  if (dt > 2500) dt = 0; /* duraklama: süreye sayma */
  if (ilk && akHarfMi(want)) {
    const { H } = akilliVeri();
    akilliEkle(H.tus, want, dogru, dt);
    if (akHarfMi(prev) && !yeniTur && AOLC.iyi) akilliEkle(H.ikili, prev + want, dogru, dt);
  }
  AOLC.son = simdi; AOLC.S = S; AOLC.iyi = dogru && ilk;
}, true);

/* ---------- Hesaplar ---------- */
const akilliHiz = t => t && t.m ? Math.round(12000 / (t.ms / t.m)) : 0;       /* k/dk (5 vuruş = 1 kelime) */
const akilliDog = t => t && t.n ? 1 - t.w / t.n : 1;
function akilliHarfler() { const { U } = akilliVeri(); return AKILLI_SIRA.slice(0, Math.max(AKILLI_BASLANGIC, Math.min(AKILLI_SIRA.length, U.acik))); }
function akilliDurum(k) {
  const { H, U } = akilliVeri(), t = H.tus[k];
  const olcum = !!t && t.m >= AKILLI_ASGARI, hiz = akilliHiz(t), dog = akilliDog(t);
  const oran = olcum ? Math.min(1, hiz / U.hedef) * (dog >= AKILLI_DOGRULUK ? 1 : 0.9) : (t ? Math.min(0.5, t.m / AKILLI_ASGARI / 2) : 0);
  return { k, olcum, hiz, dog, oran, tamam: olcum && hiz >= U.hedef && dog >= AKILLI_DOGRULUK };
}
function akilliOdak() {
  const h = [...akilliHarfler()], yeni = h[h.length - 1], dy = akilliDurum(yeni);
  if (!dy.olcum) return yeni;
  return h.map(akilliDurum).sort((a, b) => a.oran - b.oran)[0].k;
}
/* Gerekiyorsa yeni harf aç; açılan harfi döndür */
function akilliAcmaKontrol() {
  const { U } = akilliVeri(), h = akilliHarfler();
  if (h.length >= AKILLI_SIRA.length) return null;
  if ([...h].every(k => akilliDurum(k).tamam)) { U.acik = h.length + 1; return AKILLI_SIRA[h.length]; }
  return null;
}

/* ---------- Metin üretimi ---------- */
function akilliMetin() {
  const harf = akilliHarfler(), odak = akilliOdak();
  const havuz = harfHavuz(harf, 2, 8, 40), odakli = havuz.filter(w => w.includes(odak));
  const out = []; let n = 0;
  while (n < 150) {
    const w = odakli.length && Math.random() < 0.7 ? rnd(odakli) : rnd(havuz);
    if (out[out.length - 1] === w) continue;
    out.push(w); n += w.length + 1;
  }
  return { metin: out.join(" "), odak, harf };
}

/* ---------- İkili analizi ---------- */
function akilliIkililer(adet) {
  const { H } = akilliVeri();
  const l = Object.keys(H.ikili).map(k => ({ k, t: H.ikili[k] })).filter(x => x.t.n >= 6 && x.t.m >= 3);
  if (l.length < 5) return [];
  const sure = l.map(x => x.t.ms / x.t.m).sort((a, b) => a - b), orta = sure[Math.floor(sure.length / 2)];
  l.forEach(x => { x.hiz = akilliHiz(x.t); x.hata = x.t.w / x.t.n; x.puan = (x.t.ms / x.t.m) / orta + 4 * x.hata; });
  return l.filter(x => x.puan > 1.05).sort((a, b) => b.puan - a.puan).slice(0, adet || 10);
}
function ikiliMetin(liste) {
  const kel = harfTumKelimeler().filter(w => w.length >= 3 && w.length <= 10);
  const out = [];
  liste.forEach(x => {
    const ic = shuffle(kel.filter(w => w.includes(x.k))).slice(0, 5);
    out.push(x.k + x.k, ...ic);
    if (ic.length < 3) out.push(x.k + x.k + x.k);
  });
  let m = shuffle(out);
  while (m.join(" ").length < 140) m = m.concat(shuffle(out));
  return m.join(" ").slice(0, 220).replace(/\s+\S*$/, "");
}

/* ---------- El geçişleri: ikili verisinden ---------- */
const GECIS_TUR = { parmak: "Aynı parmak", el: "Aynı el", gecis: "İki el arası" };
const GECIS_ACIK = { parmak: "İki harf aynı parmakla (ol, ık gibi)", el: "Aynı elin farklı parmaklarıyla (as, lı gibi)", gecis: "Bir harf sol, öteki sağ elle (ak, le gibi)" };
function gecisTuru(ik) {
  const a = FMAP[ik[0]], b = FMAP[ik[1]];
  if (!a || !b || a === "th" || b === "th") return null;
  return a === b ? "parmak" : a[0] === b[0] ? "el" : "gecis";
}
function gecisOzet() {
  const { H } = akilliVeri(), o = {};
  Object.keys(GECIS_TUR).forEach(k => o[k] = { n: 0, w: 0, ms: 0, m: 0 });
  Object.keys(H.ikili).forEach(ik => { const t = gecisTuru(ik); if (!t) return; const x = H.ikili[ik]; o[t].n += x.n; o[t].w += x.w; o[t].ms += x.ms; o[t].m += x.m; });
  Object.keys(o).forEach(k => { const x = o[k]; x.hiz = akilliHiz(x); x.hata = x.n ? x.w / x.n : 0; x.yeter = x.m >= 20; });
  return o;
}
/* Aynı parmak doğal olarak yavaştır: karşılaştırmada %25 avantaj verilir */
const gecisPuan = (g, k) => g[k].hiz * (k === "parmak" ? 1.25 : 1) * (1 - 3 * g[k].hata);
function gecisMetin(tur) {
  const kel = harfTumKelimeler().filter(w => w.length >= 3 && w.length <= 9).map(w => {
    let n = 0; for (let i = 1; i < w.length; i++) if (gecisTuru(w[i - 1] + w[i]) === tur) n++;
    return { w, o: n / (w.length - 1) };
  }).sort((a, b) => b.o - a.o).slice(0, 160).map(x => x.w);
  const out = []; let n = 0;
  while (n < 160) { const w = rnd(kel); if (out[out.length - 1] !== w) { out.push(w); n += w.length + 1; } }
  return out.join(" ");
}
function gecisBaslat(tur) {
  sonBaslat = () => gecisBaslat(tur);
  yazBaslat({ metin: gecisMetin(tur), mod: "pratik", engelle: save.ayar.hataDur, klavye: save.ayar.klavye, cik: akilli,
    etiket: "El geçişi: <b>" + GECIS_TUR[tur] + "</b> · " + GECIS_ACIK[tur],
    bitti: s => {
      gecmisEkle({ ad: "El geçişi: " + GECIS_TUR[tur], wpm: s.wpm, acc: s.acc, sn: s.sn });
      const x = gecisOzet()[tur];
      sonucModal("Tur bitti", s, "gecisBaslat('" + tur + "')", "akilli", x.yeter ? '<p class="muted">' + GECIS_TUR[tur] + " geçişlerinde genel hızın: " + x.hiz + " k/dk, %" + Math.round(x.hata * 100) + " hata</p>" : "");
    } });
}

/* ---------- Sayfa ---------- */
function akilliStil() {
  if (document.getElementById("akilliStil")) return;
  const s = document.createElement("style"); s.id = "akilliStil";
  s.textContent = ".ak-seri{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}" +
    ".ak-h{width:44px;padding:6px 0 4px;border-radius:12px;background:var(--glass2);border:1px solid var(--border);text-align:center;font-family:Consolas,monospace;font-size:1.05rem;text-transform:uppercase}" +
    ".ak-h small{display:block;font-size:.62rem;color:var(--muted);text-transform:none;margin-top:2px}" +
    ".ak-h i{display:block;height:4px;margin:4px 6px 0;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden}" +
    ".ak-h i b{display:block;height:100%;background:var(--accent)}" +
    ".ak-h.tamam i b{background:var(--ok)}" +
    ".ak-h.odak{border-color:rgba(255,255,255,.6);box-shadow:0 0 0 2px rgba(255,255,255,.15)}" +
    ".ak-h.kapali{opacity:.3}";
  document.head.appendChild(s);
}
function akilli() {
  akilliStil();
  const { U } = akilliVeri(), harf = akilliHarfler(), odak = akilliOdak();
  const sg = (yol, sec, d) => '<div class="seg">' + sec.map(([v, t]) => '<button class="' + (v === d ? "on" : "") + '" onclick="' + yol + '=' + v + ';store();akilli()">' + t + "</button>").join("") + "</div>";
  const kutu = k => {
    const acikMi = harf.includes(k), d = akilliDurum(k);
    return '<div class="ak-h' + (!acikMi ? " kapali" : d.tamam ? " tamam" : "") + (acikMi && k === odak ? " odak" : "") + '" title="' + (acikMi ? (d.olcum ? d.hiz + " k/dk, %" + Math.round(d.dog * 100) + " doğruluk" : "henüz yeterli ölçüm yok") : "kilitli") + '">' + k +
      "<small>" + (acikMi ? (d.olcum ? d.hiz : "–") : "🔒") + "</small>" + (acikMi ? '<i><b style="width:' + Math.round(d.oran * 100) + '%"></b></i>' : "") + "</div>";
  };
  const sonraki = AKILLI_SIRA[harf.length];
  let h = '<section class="panel glass"><h1>Akıllı mod</h1><p class="muted">Harfler Türkçede en sık kullanılandan başlayarak açılır. Açık harflerin hepsi hedef hıza ve %' + Math.round(AKILLI_DOGRULUK * 100) + ' doğruluğa ulaşınca sıradaki harf kendiliğinden açılır. Her turda en zayıf harfin (çerçeveli olan) kelimelerin çoğunda geçer.</p>' +
    '<div class="ak-seri">' + [...AKILLI_SIRA].map(kutu).join("") + "</div>" +
    '<p class="muted" style="font-size:.88rem">Açık: <b>' + harf.length + " / " + AKILLI_SIRA.length + "</b> harf • Odak: <b>" + odak.toLocaleUpperCase("tr") + "</b>" + (sonraki ? " • Sıradaki: <b>" + sonraki.toLocaleUpperCase("tr") + "</b>" : " • Tüm harfler açık") + ' • Kutudaki sayı o harfteki hızın (k/dk), çubuk hedefe ne kadar yaklaştığın.</p>' +
    '<div class="form"><label><span>Hedef hız<small>Bir harfin "öğrenildi" sayılması için</small></span>' + sg("save.uyarla.hedef", [[15, "15"], [20, "20"], [25, "25"], [30, "30"], [35, "35"], [40, "40 k/dk"]], U.hedef) + "</label></div>" +
    '<div class="btns"><button class="primary" onclick="akilliBaslat()">Başla (Enter)</button>' + (sonraki ? '<button onclick="akilliElleAc()">' + sonraki.toLocaleUpperCase("tr") + " harfini şimdi aç</button>" : "") + '<button onclick="akilliSifirla()">Baştan başla</button></div></section>';
  const ik = akilliIkililer(10);
  h += '<section class="panel glass"><h2>Harf ikilileri</h2><p class="muted">Yazarken art arda gelen her harf çiftini (ka, şe gibi) ölçüyoruz. Ortalamandan yavaş ya da sık hata yaptığın ikililer burada çıkar.</p>' + (ik.length
    ? "<table><tr><th>İkili</th><th>Hız</th><th>Hata</th><th>Ölçüm</th></tr>" + ik.map(x => "<tr><td><b style=\"font-family:Consolas,monospace;letter-spacing:2px\">" + x.k + "</b></td><td>" + x.hiz + " k/dk</td><td>%" + Math.round(x.hata * 100) + "</td><td>" + x.t.n + "</td></tr>").join("") +
      '</table><div class="btns" style="justify-content:flex-start"><button onclick="ikiliBaslat()">Bu ikililere özel çalış</button></div>'
    : '<p class="muted">Henüz yeterli ölçüm yok. Ders, pratik ya da akıllı mod turları yaptıkça burada en zorlandığın ikililer görünür.</p>') + "</section>";
  const g = gecisOzet(), tur = Object.keys(g).filter(k => g[k].yeter);
  const zayif = tur.length >= 2 ? tur.sort((a, b) => gecisPuan(g, a) - gecisPuan(g, b))[0] : null;
  h += '<section class="panel glass"><h2>El geçişleri</h2><p class="muted">Harf çiftlerini yazılışına göre üçe ayırıp ayrı ayrı ölçüyoruz. Aynı parmakla yazılanlar doğal olarak biraz daha yavaştır; iki el arası geçişler genelde en hızlısıdır. En zayıf olan türe özel tur alabilirsin.</p><div class="statbar">' +
    Object.keys(GECIS_TUR).map(k => '<div class="stat"' + (k === zayif ? ' style="outline:1px solid rgba(255,255,255,.55)"' : "") + "><b>" + (g[k].yeter ? g[k].hiz + " k/dk" : "–") + "</b><span>" + GECIS_TUR[k] + (g[k].yeter ? " · %" + Math.round(g[k].hata * 100) + " hata" : " · ölçüm az") + (k === zayif ? " · en zayıf" : "") + '</span><div style="font-size:.72rem;color:var(--muted);margin:4px 0 8px">' + GECIS_ACIK[k] + '</div><button' + (k === zayif ? ' class="primary"' : "") + ' onclick="gecisBaslat(\'' + k + '\')" style="padding:6px 14px">Çalış</button></div>').join("") +
    "</div></section>";
  sayfa("akilli", h);
}
function akilliElleAc() { const { U } = akilliVeri(); U.acik = Math.min(AKILLI_SIRA.length, akilliHarfler().length + 1); store(); akilli(); }
function akilliSifirla() {
  modal('<h2>Baştan başlansın mı?</h2><p class="muted">Açık harfler ilk ' + AKILLI_BASLANGIC + ' harfe döner. Hız ölçümlerin silinmez.</p><div class="btns"><button onclick="modalKapat()">Vazgeç</button><button class="primary" onclick="save.uyarla.acik=' + AKILLI_BASLANGIC + ';store();modalKapat();akilli()">Evet</button></div>');
}
function akilliBaslat() {
  sonBaslat = akilliBaslat;
  const T = akilliMetin();
  yazBaslat({ metin: T.metin, mod: "pratik", engelle: save.ayar.hataDur, klavye: save.ayar.klavye, izinli: T.harf, cik: akilli,
    etiket: "Akıllı mod · odak harf: <b>" + T.odak.toLocaleUpperCase("tr") + "</b> · " + T.harf.length + " harf açık",
    bitti: s => {
      gecmisEkle({ ad: "Akıllı mod", wpm: s.wpm, acc: s.acc, sn: s.sn });
      const yeni = akilliAcmaKontrol(), d = akilliDurum(T.odak);
      const ek = (yeni ? '<p><b>Yeni harf açıldı: ' + yeni.toLocaleUpperCase("tr") + "</b> · Sonraki turlarda bu harfe odaklanılacak.</p>"
        : '<p class="muted">Odak harf ' + T.odak.toLocaleUpperCase("tr") + ": " + (d.olcum ? d.hiz + " k/dk, %" + Math.round(d.dog * 100) + " doğruluk" : "ölçüm sürüyor") + " (hedef " + save.uyarla.hedef + " k/dk)</p>");
      sonucModal(yeni ? "Tebrikler" : "Tur bitti", s, "akilliBaslat()", "akilli", ek);
      const b = $("#modalBox .primary"); if (b) b.textContent = "Sonraki tur (Enter)";
    } });
}
function ikiliBaslat() {
  sonBaslat = ikiliBaslat;
  const ik = akilliIkililer(6); if (!ik.length) return akilli();
  yazBaslat({ metin: ikiliMetin(ik), mod: "pratik", engelle: save.ayar.hataDur, klavye: save.ayar.klavye, cik: akilli,
    etiket: "Harf ikilileri: <b>" + ik.map(x => x.k).join(" ") + "</b>",
    bitti: s => { gecmisEkle({ ad: "Harf ikilileri", wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Tur bitti", s, "ikiliBaslat()", "akilli"); } });
}

/* Menüye ekle: Pratik'ten sonra */
(function () {
  const i = SAYFALAR.findIndex(x => x[0] === "pratik");
  SAYFALAR.splice(i < 0 ? SAYFALAR.length : i + 1, 0, ["akilli", "Akıllı mod"]);
  nav();
})();
