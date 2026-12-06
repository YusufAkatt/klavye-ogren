/* analiz-hata.js — hata türü analizi, yorgunluk tespiti, en iyi saat analizi.
   ozellikler.js'ten SONRA yüklenir; uygulama.js fonksiyonlarını sarar (değiştirmez).
   Ham veri: her vuruş {t, p, g, ok} sadece alıştırma süresince bellekte tutulur, kaydedilmez.
   Kaydedilenler (save içinde, Drive'a gider, küçük):
     save.hataTur  {a: atlama, y: yer değiştirme, f: fazladan, k: yanlış tuş}  (toplam sayılar)
     save.hataOrnek {a:{harf:n}, y:{"ab":n}, f:{harf:n}}  (en çok 20'şer)
     save.saat {"0".."23": {n, r: göreli hız % toplamı, rn, a: doğruluk toplamı}}
     save.gecmis[i].ht [a,y,f,k], .ys [10 dilim hız], .yd düşüş %, .yk düşüşün başladığı sn, .yi başladığı dilim */
(function () {
  const lw = x => trLower(x || "");
  const TURLER = [
    ["a", "Atlama", "Bir harfi atlayıp sonrakine bastın (kalem → klem)."],
    ["y", "Yer değiştirme", "İki harfin sırasını karıştırdın (kalem → aklem)."],
    ["f", "Fazladan tuş", "Araya fazladan bir tuş girdi ya da tuşa iki kez bastın."],
    ["k", "Yanlış tuş", "İstenen harf yerine başka bir tuşa bastın."]
  ];
  save.hataTur = save.hataTur || { a: 0, y: 0, f: 0, k: 0 };
  save.hataOrnek = save.hataOrnek || { a: {}, y: {}, f: {} };

  /* ---------- Ham veri: her vuruşu tuş işleyicisinden ÖNCE kaydet ---------- */
  window.addEventListener("keydown", e => {
    if (!S || typeof S.metin !== "string" || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    if (!document.getElementById("modal").classList.contains("hidden")) return;
    const w = S.metin[S.pos]; if (w == null) return;
    (S._ev || (S._ev = [])).push({ t: performance.now(), p: S.pos, g: lw(e.key), ok: lw(e.key) === lw(w) });
  }, true);

  /* ---------- Hata türü sınıflandırma ---------- */
  function sinifla(ev, metin, engelle) {
    const T = lw(metin), r = { a: 0, y: 0, f: 0, k: 0 }, o = { a: {}, y: {}, f: {} };
    const ekle = (tur, anahtar) => { r[tur]++; if (anahtar && o[tur]) o[tur][anahtar] = (o[tur][anahtar] || 0) + 1; };
    const araliklar = []; for (let i = 1; i < ev.length; i++) { const d = ev[i].t - ev[i - 1].t; if (d > 0 && d < 2000) araliklar.push(d); }
    araliklar.sort((x, y) => x - y);
    const medyan = araliklar.length ? araliklar[araliklar.length >> 1] : 250, hizli = Math.max(220, medyan * 1.1);
    const goruldu = new Set(); let kayma = 0, atlaIdx = -1;
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i], p = e.p, g = e.g, n = ev[i + 1];
      if (i === atlaIdx) continue;
      if (!engelle && kayma) { if (g === T[p + kayma]) continue; kayma = 0; } /* atlama/fazladan sonrası kayan harfler yeni hata sayılmaz */
      if (e.ok) continue;
      if (engelle) {
        if (goruldu.has(p)) continue; /* aynı harfte art arda yanlış basmalar tek hata */
        goruldu.add(p);
        const onceki = ev[i - 1];
        if (T[p + 1] != null && g === T[p + 1] && T[p] !== T[p + 1]) {
          if (n && n.g === T[p] && n.t - e.t < hizli) ekle("y", T[p] + T[p + 1]); else ekle("a", T[p]);
        } else if ((p > 0 && g === T[p - 1]) || (onceki && onceki.g === g)) ekle("f", g);
        else ekle("k");
      } else {
        if (n && n.g === T[p + 1]) { ekle("k"); continue; } /* sonraki harf yerinde: düz yanlış tuş */
        if (T[p + 1] != null && g === T[p + 1]) {
          if (n && n.g === T[p]) { ekle("y", T[p] + T[p + 1]); atlaIdx = i + 1; }
          else { ekle("a", T[p]); kayma = 1; }
        } else if (n && n.g === T[p]) { ekle("f", g); kayma = -1; }
        else ekle("k");
      }
    }
    return { r, o };
  }
  window.hataSinifla = sinifla;

  /* ---------- Yorgunluk: süreyi 10 dilime böl, her dilimde hız ---------- */
  const ort = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  function yorgunluk(ev) {
    if (!ev || ev.length < 30) return null;
    let et = 0; const z = [0];
    for (let i = 1; i < ev.length; i++) { et += Math.min(Math.max(0, ev[i].t - ev[i - 1].t), 2000); z.push(et); } /* uzun duraklamalar 2 sn sayılır */
    if (et < 40000) return null;
    const N = 10, d = new Array(N).fill(0);
    ev.forEach((e, i) => { if (e.ok) d[Math.min(N - 1, Math.floor(z[i] / et * N))]++; });
    const dk = et / N / 60000, ys = d.map(x => Math.round(x / 5 / dk));
    const ilk = Math.max(ort(ys.slice(0, 3)), ort(ys.slice(1, 4)));
    if (!ilk) return null;
    const son = ort(ys.slice(7));
    let bas = null;
    for (let k = 3; k <= 8; k++) if (ys[k] < ilk * 0.9 && ort(ys.slice(k)) < ilk * 0.9) { bas = k; break; }
    return { ys, dusus: Math.round((ilk - son) / ilk * 100), bas, basSn: bas == null ? null : Math.round(bas / N * et / 1000), sure: Math.round(et / 1000) };
  }
  window.yorgunlukHesap = yorgunluk;

  /* ---------- bitir() sarmalayıcı: sonuca ve geçmişe ekle ---------- */
  let bekleyen = null;
  const eskiBitir = window.bitir;
  window.bitir = function () {
    if (S && !S._analizSarili && S._ev && S._ev.length) {
      S._analizSarili = true;
      const { r, o } = sinifla(S._ev, S.metin, !!S.engelle), y = yorgunluk(S._ev);
      const HT = save.hataTur, HO = save.hataOrnek;
      Object.keys(r).forEach(k => { HT[k] = (HT[k] || 0) + r[k]; });
      Object.keys(o).forEach(t => { const h = HO[t] || (HO[t] = {}); Object.keys(o[t]).forEach(k => { h[k] = (h[k] || 0) + o[t][k]; });
        Object.keys(h).sort((a, b) => h[b] - h[a]).slice(20).forEach(k => delete h[k]); });
      const ek = { ht: [r.a, r.y, r.f, r.k] };
      if (y) Object.assign(ek, { ys: y.ys, yd: y.dusus, yk: y.basSn, yi: y.bas });
      const b = S.bitti;
      if (b) S.bitti = s => { s.htur = r; s.yorgun = y; bekleyen = ek; try { b(s); } finally { bekleyen = null; } };
    }
    return eskiBitir.apply(this, arguments);
  };

  /* ---------- Saat istatistiği ---------- */
  const kategori = ad => /^Ders/.test(ad) ? "ders" : /Hız testi|Seviye/.test(ad) ? "test" : /^Zabıt/.test(ad) ? "zabit" : "pratik";
  function saatEkle(g, onceki) {
    if (!g || !g.t || !(g.wpm > 0)) return;
    const h = String(new Date(g.t).getHours()), s = save.saat[h] || (save.saat[h] = { n: 0, r: 0, rn: 0, a: 0 });
    s.n++; s.a += g.acc || 0;
    const kat = kategori(g.ad || ""), es = onceki.filter(x => x.wpm > 0 && kategori(x.ad || "") === kat).slice(0, 20).map(x => x.wpm).sort((a, b) => a - b);
    if (es.length >= 3) { const m = es[es.length >> 1]; if (m > 0) { s.r += Math.round(g.wpm / m * 100); s.rn++; } }
  }
  function saatHazirla() {
    if (save.saat) return;
    save.saat = {};
    const l = save.gecmis; /* yeniden eskiye */
    for (let i = l.length - 1; i >= 0; i--) saatEkle(l[i], l.slice(i + 1));
  }

  const eskiGecmis = window.gecmisEkle;
  window.gecmisEkle = function (k) {
    if (bekleyen && k) k = Object.assign({}, k, bekleyen);
    const sonuc = eskiGecmis.call(this, k);
    try { saatHazirla(); saatEkle(save.gecmis[0], save.gecmis.slice(1)); } catch (e) {}
    return sonuc;
  };

  /* ---------- Sonuç penceresine kısa not ---------- */
  const eskiKutu = window.sonucKutu;
  window.sonucKutu = function (s, net) {
    let h = eskiKutu(s, net);
    if (!s) return h;
    const r = s.htur, y = s.yorgun, satir = [];
    if (r && r.a + r.y + r.f + r.k > 0) satir.push("Hata türleri: " + TURLER.filter(([k]) => r[k]).map(([k, ad]) => r[k] + " " + ad.toLocaleLowerCase("tr")).join(", "));
    if (y && y.dusus >= 10) satir.push("Yorgunluk: son bölümde hızın %" + y.dusus + " düştü" + (y.basSn ? " (yaklaşık " + y.basSn + ". saniyeden sonra)" : "") + '. <a href="#" style="color:inherit" onclick="modalKapat();dayaniklilikBaslat();return false">Dayanıklılık turu</a>');
    else if (y) satir.push("Yorgunluk yok: hızını sonuna kadar korudun" + (y.dusus < 0 ? " (sonda %" + (-y.dusus) + " hızlandın)" : "") + ".");
    return satir.length ? h + '<p class="muted" style="margin:-4px 0 8px;font-size:.86rem">' + satir.join("<br>") + "</p>" : h;
  };

  /* ---------- Çalışma turları ---------- */
  const enCok = (o, n) => Object.keys(o || {}).filter(k => !/\s/.test(k)).sort((a, b) => o[b] - o[a]).slice(0, n); /* boşluklu örnekler gösterilmez */
  function kelimeMetni(uygunMu, yedekHarf, uzunluk) {
    const h = shuffle((IC.kelimeler || []).filter(uygunMu));
    if (h.length < 8) return metin({ tur: "harf", yeni: yedekHarf, izinli: yedekHarf + "aeilnrkdm", uzunluk });
    let out = [], n = 0;
    while (n < uzunluk) for (const w of shuffle(h)) { out.push(w); n += w.length + 1; if (n >= uzunluk) break; }
    return out.join(" ");
  }
  function turMetni(tur) {
    const O = save.hataOrnek || {};
    if (tur === "y") {
      const c = enCok(O.y, 6); if (!c.length) return null;
      const kel = kelimeMetni(w => c.some(b => w.includes(b)), c.join(""), 170).split(" ");
      return c.map(b => b + " " + b + " " + b).concat(kel).slice(0, 40).join(" ");
    }
    if (tur === "a") {
      const c = enCok(O.a, 5); if (!c.length) return null;
      return kelimeMetni(w => c.some(x => w.includes(x)) && (/(.)\1/u.test(w) || w.length >= 5), c.join(""), 200);
    }
    if (tur === "f") {
      const c = enCok(O.f, 5); if (!c.length) return null;
      return kelimeMetni(w => c.some(x => w.includes(x)), c.join(""), 200);
    }
    const pairs = enCok(save.karisik, 5).map(x => x.split(">")).filter(p => p[0] && p[1] && p[0] !== " " && p[1] !== " ");
    if (!pairs.length) return null;
    const harf = [...new Set(pairs.flat())].join("");
    const ikili = pairs.map(([a, b]) => a + b + " " + b + a).join(" ");
    return ikili + " " + kelimeMetni(w => pairs.some(([a, b]) => w.includes(a) && w.includes(b)) || pairs.some(([a]) => w.includes(a)), harf, 170);
  }
  const TUR_IPUCU = { a: "her harfe ayrı ayrı bas, acele etme", y: "harfleri sırayla yaz, ritmi yavaşlat", f: "parmağını tuştan hemen kaldır", k: "doğru parmağı kullan, klavyeye bakma" };
  window.hataTurCalis = function (tur) {
    const m = turMetni(tur);
    if (!m) { modal('<h2>Yeterli veri yok</h2><p class="muted">Bu hata türünden birkaç örnek birikince özel tur hazırlanır.</p><div class="btns"><button class="primary" onclick="modalKapat()">Tamam</button></div>'); return; }
    sonBaslat = () => hataTurCalis(tur);
    const ad = TURLER.find(x => x[0] === tur)[1];
    yazBaslat({ metin: m, mod: "pratik", engelle: true, klavye: save.ayar.klavye, etiket: ad + " turu · " + TUR_IPUCU[tur], cik: analiz,
      bitti: s => { gecmisEkle({ ad: ad + " turu", wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Tur bitti", s, "hataTurCalis('" + tur + "')", "analiz"); } });
  };
  function tipikDusus() {
    const l = save.gecmis.filter(g => g.ys).slice(0, 15);
    const bas = l.map(g => g.yk).filter(x => x > 0).sort((a, b) => a - b);
    return { l, bas: bas.length ? bas[bas.length >> 1] : null, ort: l.length ? Math.round(ort(l.map(g => g.yd || 0))) : null };
  }
  window.dayaniklilikBaslat = function () {
    const t = tipikDusus(), sure = Math.min(300, Math.max(90, t.bas ? Math.ceil(t.bas * 2 / 30) * 30 : 120));
    sonBaslat = dayaniklilikBaslat;
    yazBaslat({ metin: metin({ tur: "cumle", izinli: ogrenilenIzin(), uzunluk: sure * 9 }), mod: "pratik", sure, engelle: !!save.ayar.hataDur, klavye: save.ayar.klavye,
      etiket: "Dayanıklılık turu · " + sureStr(sure) + " · biraz yavaş başla, hızını sonuna kadar koru", cik: analiz,
      bitti: s => {
        gecmisEkle({ ad: "Dayanıklılık turu", wpm: s.wpm, acc: s.acc, sn: s.sn });
        const y = s.yorgun, ek = y ? '<p class="muted">' + (y.dusus < 10 ? "Hızını korudun ✓" : "Son bölümde %" + y.dusus + " düşüş.") + (t.ort != null ? " Ortalaman: %" + Math.max(0, t.ort) + " düşüş." : "") + "</p>" : "";
        sonucModal("Dayanıklılık turu bitti", s, "dayaniklilikBaslat()", "analiz", ek);
      } });
  };

  /* ---------- Çizimler ---------- */
  function cizgiGrafik(ys, o) {
    const W = 460, H = o.h || 130, pad = 30, N = ys.length, ymax = Math.max(...ys, o.ymax || 0, 1), ymin = o.ymin != null ? o.ymin : 0;
    const px = i => pad + i / (N - 1) * (W - pad - 10), py = v => H - 20 - (v - ymin) / ((ymax - ymin) || 1) * (H - 34);
    const yol = ys.map((v, i) => (i ? "L" : "M") + px(i).toFixed(1) + " " + py(v).toFixed(1)).join(" ");
    let s = '<svg viewBox="0 0 ' + W + " " + H + '" style="width:100%;height:auto">';
    if (o.isaret != null) s += '<rect x="' + px(o.isaret).toFixed(1) + '" y="8" width="' + (px(N - 1) - px(o.isaret)).toFixed(1) + '" height="' + (H - 28) + '" fill="var(--bad)" opacity=".08"/><line x1="' + px(o.isaret).toFixed(1) + '" x2="' + px(o.isaret).toFixed(1) + '" y1="8" y2="' + (H - 20) + '" stroke="var(--bad)" stroke-dasharray="4 3" opacity=".7"/>';
    if (o.cizgi != null) s += '<line x1="' + pad + '" x2="' + (W - 10) + '" y1="' + py(o.cizgi).toFixed(1) + '" y2="' + py(o.cizgi).toFixed(1) + '" stroke="var(--muted)" stroke-dasharray="2 4"/>';
    s += '<path d="' + yol + '" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>' + ys.map((v, i) => '<circle cx="' + px(i).toFixed(1) + '" cy="' + py(v).toFixed(1) + '" r="2.6" fill="var(--accent)"/>').join("");
    s += '<text x="4" y="' + (py(ymax) + 4) + '" fill="var(--muted)" font-size="10">' + Math.round(ymax) + (o.birim || "") + '</text><text x="4" y="' + (H - 18) + '" fill="var(--muted)" font-size="10">' + Math.round(ymin) + (o.birim || "") + "</text>";
    s += '<text x="' + pad + '" y="' + (H - 4) + '" fill="var(--muted)" font-size="10">başlangıç</text><text x="' + (W - 10) + '" y="' + (H - 4) + '" fill="var(--muted)" font-size="10" text-anchor="end">' + (o.son || "son") + "</text>";
    return s + "</svg>";
  }
  function cubukGrafik(bl) {
    const W = 460, H = 150, n = bl.length, gw = (W - 20) / n, vals = bl.filter(b => b.v != null).map(b => b.v);
    const lo = Math.min(85, ...vals) - 5, hi = Math.max(115, ...vals) + 5, py = v => H - 34 - (v - lo) / (hi - lo) * (H - 50);
    let s = '<svg viewBox="0 0 ' + W + " " + H + '" style="width:100%;height:auto"><line x1="10" x2="' + (W - 10) + '" y1="' + py(100).toFixed(1) + '" y2="' + py(100).toFixed(1) + '" stroke="var(--muted)" stroke-dasharray="2 4"/>';
    bl.forEach((b, i) => {
      const x = 10 + i * gw + gw * 0.18, w = gw * 0.64;
      if (b.v != null) {
        const y = py(b.v), y0 = py(100);
        s += '<rect x="' + x.toFixed(1) + '" y="' + Math.min(y, y0).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(1.5, Math.abs(y0 - y)).toFixed(1) + '" rx="3" fill="' + (b.en ? "var(--ok)" : "var(--accent)") + '" opacity="' + (b.az ? ".35" : ".85") + '"><title>' + b.ad + ": %" + b.v + " (" + b.n + " alıştırma, doğruluk %" + b.acc + ")</title></rect>" +
          '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (b.v >= 100 ? y - 4 : y + 12).toFixed(1) + '" fill="var(--text)" font-size="10" text-anchor="middle">' + b.v + "</text>";
      }
      s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 18) + '" fill="var(--muted)" font-size="10" text-anchor="middle">' + b.ad + '</text><text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 5) + '" fill="var(--muted)" font-size="9" text-anchor="middle">' + (b.n ? b.n + "×" : "–") + "</text>";
    });
    return s + "</svg>";
  }

  /* ---------- Analiz bölümleri ---------- */
  function hataTurHTML() {
    const HT = save.hataTur || {}, top = TURLER.reduce((n, [k]) => n + (HT[k] || 0), 0);
    const son = save.gecmis.filter(g => g.ht).slice(0, 10), sonT = [0, 0, 0, 0];
    son.forEach(g => g.ht.forEach((v, i) => { sonT[i] += v; }));
    let h = '<section class="panel glass" id="hataTurPanel"><h2>Hata türleri</h2><p class="muted" style="margin-top:0">Hatanın nedeni türüne göre değişir: atlama ve yer değiştirme genelde aceleden, yanlış tuş parmak yerleşiminden, fazladan tuş da parmağı tuşta bırakmaktan gelir. Her türün kendi çalışması var.</p>';
    if (!top) return h + '<p class="muted">Henüz veri yok. Bir ders, test ya da pratik bitirdiğinde burada görünür.</p></section>';
    const enK = TURLER.slice().sort((a, b) => (HT[b[0]] || 0) - (HT[a[0]] || 0))[0][0];
    h += '<div class="statbar">' + TURLER.map(([k, ad], i) => '<div class="stat" title="' + TURLER[i][2] + '"><b>%' + Math.round((HT[k] || 0) / top * 100) + "</b><span>" + ad + " (" + (HT[k] || 0) + ")</span>" +
      (son.length ? '<span class="muted" style="font-size:.72rem">son ' + son.length + " alıştırmada " + sonT[i] + "</span>" : "") + "</div>").join("") + "</div>";
    const O = save.hataOrnek || {}, ornek = [];
    const y = enCok(O.y, 4); if (y.length) ornek.push("Sırasını karıştırdığın çiftler: <b>" + y.map(b => b + " → " + b[1] + b[0]).join(", ") + "</b>");
    const a = enCok(O.a, 5); if (a.length) ornek.push("En çok atladığın harfler: <b>" + a.map(x => x.toLocaleUpperCase("tr")).join(", ") + "</b>");
    const f = enCok(O.f, 5); if (f.length) ornek.push("Fazladan basılan tuşlar: <b>" + f.map(x => x.toLocaleUpperCase("tr")).join(", ") + "</b>");
    const k = enCok(save.karisik, 4); if (k.length) ornek.push("En çok karıştırdıkların: <b>" + k.map(x => x.split(">").map(c => c === " " ? "boşluk" : c.toLocaleUpperCase("tr")).join(" yerine ")).join(", ") + "</b>");
    if (ornek.length) h += '<p style="font-size:.92rem;line-height:1.7">' + ornek.join("<br>") + "</p>";
    h += '<p class="muted">En sık hata türün: <b style="color:var(--text)">' + TURLER.find(x => x[0] === enK)[1] + "</b>. " + TURLER.find(x => x[0] === enK)[2] + "</p>";
    h += '<div class="btns" style="justify-content:flex-start;flex-wrap:wrap">' + TURLER.filter(([k]) => HT[k]).map(([k, ad]) => '<button class="' + (k === enK ? "primary" : "") + '" onclick="hataTurCalis(\'' + k + '\')">' + ad + " turu</button>").join("") + "</div>";
    return h + "</section>";
  }
  function yorgunlukHTML() {
    const t = tipikDusus(), l = t.l;
    let h = '<section class="panel glass" id="yorgunlukPanel"><h2>Yorgunluk</h2><p class="muted" style="margin-top:0">40 saniyeden uzun alıştırmalarda hızın baştan sona nasıl değiştiğine bakılır. Hızın belirli bir noktadan sonra düşüyorsa dayanıklılık turu o süreyi uzatmana yardım eder.</p>';
    if (!l.length) return h + '<p class="muted">Henüz veri yok. 1 dakikalık bir hız testi ya da pratik yaptığında burada görünür.</p><div class="btns" style="justify-content:flex-start"><button onclick="dayaniklilikBaslat()">Dayanıklılık turu</button></div></section>';
    const g = l[0], ilk = Math.max(ort(g.ys.slice(0, 3)), ort(g.ys.slice(1, 4)));
    const isaret = g.yi != null ? g.yi : null;
    h += '<div class="muted" style="font-size:.85rem">Son uzun alıştırma: ' + g.ad + " (" + g.sn + " sn), hız k/dk" + (isaret != null ? " · kırmızı alan: hızın düştüğü bölüm" : "") + "</div>" +
      cizgiGrafik(g.ys, { h: 130, isaret: g.yd >= 10 ? isaret : null, cizgi: Math.round(ilk), son: g.sn + " sn" });
    if (l.length >= 3) {
      const prof = new Array(10).fill(0).map((_, i) => Math.round(ort(l.map(x => { const b = Math.max(ort(x.ys.slice(0, 3)), ort(x.ys.slice(1, 4))) || 1; return x.ys[i] / b * 100; }))));
      h += '<div class="muted" style="font-size:.85rem;margin-top:10px">Son ' + l.length + " uzun alıştırmanın ortalaması (başlangıç hızın = %100)</div>" + cizgiGrafik(prof, { h: 110, birim: "%", ymin: Math.min(60, ...prof), ymax: Math.max(110, ...prof), cizgi: 100 });
    }
    const durum = t.ort == null ? "" : t.ort >= 15 ? "Belirgin yorgunluk var: ortalama %" + t.ort + " düşüş." : t.ort >= 8 ? "Hafif yorgunluk: ortalama %" + t.ort + " düşüş." : "Hızını iyi koruyorsun: ortalama düşüş %" + Math.max(0, t.ort) + ".";
    h += '<p class="muted">' + durum + (t.bas ? " Düşüş genelde <b style=\"color:var(--text)\">" + t.bas + ". saniye</b> civarında başlıyor." : "") + "</p>";
    return h + '<div class="btns" style="justify-content:flex-start"><button class="' + (t.ort >= 8 ? "primary" : "") + '" onclick="dayaniklilikBaslat()">Dayanıklılık turu</button></div></section>';
  }
  const BLOK = [[0, "00-03"], [3, "03-06"], [6, "06-09"], [9, "09-12"], [12, "12-15"], [15, "15-18"], [18, "18-21"], [21, "21-24"]];
  function saatHTML() {
    saatHazirla();
    const S2 = save.saat || {};
    const bl = BLOK.map(([b, ad]) => {
      let n = 0, r = 0, rn = 0, a = 0;
      for (let h = b; h < b + 3; h++) { const s = S2[h]; if (s) { n += s.n; r += s.r; rn += s.rn; a += s.a; } }
      return { ad, n, v: rn ? Math.round(r / rn) : null, rn, acc: n ? Math.round(a / n) : null, az: rn < 3 };
    });
    const yeterli = bl.filter(b => b.rn >= 3);
    let h = '<section class="panel glass" id="saatPanel"><h2>En iyi saat</h2><p class="muted" style="margin-top:0">Her alıştırmanın hızı, aynı türdeki son alıştırmalarının ortalamasıyla kıyaslanır (100 = normal hızın, kesik çizgi). Böylece ders mi test mi yaptığın sonucu bozmaz.</p>';
    if (!bl.some(b => b.v != null)) return h + '<p class="muted">Henüz yeterli veri yok. Günün farklı saatlerinde çalıştıkça burada görünür.</p></section>';
    let en = null, kotu = null;
    if (yeterli.length >= 2) { en = yeterli.reduce((x, y) => y.v > x.v ? y : x); kotu = yeterli.reduce((x, y) => y.v < x.v ? y : x); en.en = true; }
    h += cubukGrafik(bl);
    if (en && en.v > kotu.v) h += "<p>En verimli saatlerin: <b>" + en.ad + "</b> (normalinden %" + Math.abs(en.v - 100) + (en.v >= 100 ? " hızlı" : " yavaş") + ", doğruluk %" + en.acc + "). En zayıf: <b>" + kotu.ad + "</b> (%" + kotu.v + ", doğruluk %" + kotu.acc + ")." +
      (en.v - kotu.v >= 8 ? ' <span class="muted">Fark belirgin: zor dersleri ve hız testlerini ' + en.ad + " arasına koymayı dene.</span>" : ' <span class="muted">Saatler arasında büyük fark yok.</span>') + "</p>";
    else h += '<p class="muted">Kıyaslama için en az iki farklı saat diliminde 3\'er alıştırma gerekiyor. Soluk çubuklar henüz az veri olanlar.</p>';
    return h + "</section>";
  }
  const eskiAnaliz = window.analiz;
  window.analiz = function () {
    eskiAnaliz();
    app.insertAdjacentHTML("beforeend", hataTurHTML() + yorgunlukHTML() + saatHTML());
  };

  /* ---------- Drive birleştirme: eksik alanları tamamla ---------- */
  const eskiBirlestir = window.birlestir;
  window.birlestir = function (uzak) {
    eskiBirlestir(uzak);
    save.hataTur = save.hataTur || { a: 0, y: 0, f: 0, k: 0 };
    save.hataOrnek = save.hataOrnek || { a: {}, y: {}, f: {} };
  };
})();
