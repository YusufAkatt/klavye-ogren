/* ===================== Analiz eki =====================
   1) Kaçırılan kelimeler turu: yazarken yanlış ya da belirgin yavaş yazılan kelimeler
      sonuç penceresinde "Kaçırılan kelimeler turu" düğmesiyle hemen tekrar çalışılır.
   2) Parmak ve el istatistiği: her parmağın ortalama basış süresi ve hata oranı,
      en yavaş parmağa özel tur.
   3) Tuş gecikme haritası: her tuşa ortalama basış süresi (ms), Analiz sekmesinde klavye üzerinde.
   uygulama.js'e bağlantı: tusBas -> analizTus, bitir -> analizBitir, analiz() -> analizEkHTML.
   Veri: save.gecikme = { tuş: { n: adet, ms: toplam ms } } (save ile Drive'a gider). */
"use strict";

let AE = null;            /* o anki yazmanın ham verisi */
let KACAN = [];           /* son yazmada kaçırılan kelimeler */
let KACAN_CIK = null;     /* kaçırılan kelimeler turundan çıkınca dönülecek yer */
const AE_ESIK = 2000;     /* bundan uzun duraklama ölçülmez (düşünme/ara) */

function aeHazir() {
  if (!AE || AE.s !== S) AE = { s: S, son: 0, sonDogru: false, gec: {}, hata: {}, t: {} };
  return AE;
}

/* Her tuş basışında (tusBas içinden, konum ilerlemeden önce) çağrılır */
function analizTus(want, dogru) {
  if (!S) return;
  const A = aeHazir(), now = performance.now(), k = trLower(want), pos = S.pos;
  if (dogru) {
    const ara = now - A.son;
    if (A.son && A.sonDogru && ara > 0 && ara < AE_ESIK) { const g = A.gec[k] || (A.gec[k] = { n: 0, ms: 0 }); g.n++; g.ms += ara; }
    A.t[pos] = now;
  } else {
    A.hata[pos] = true;
    if (!S.engelle) A.t[pos] = now; /* hatalı tuşta ilerleyen modlarda konum yine de biter */
  }
  A.son = now; A.sonDogru = dogru;
}

/* Kelimeleri ayır: yanlış ya da yavaş yazılanları bul */
function kacanBul(metinStr, pos, A) {
  const kel = []; let bas = -1;
  for (let i = 0; i <= metinStr.length; i++) {
    const c = metinStr[i];
    if (c === undefined || c === " ") { if (bas >= 0) { kel.push({ s: bas, e: i, w: metinStr.slice(bas, i) }); bas = -1; } }
    else if (bas < 0) bas = i;
  }
  const biten = kel.filter(x => x.e <= pos);
  biten.forEach(x => {
    for (let i = x.s; i < x.e; i++) if (A.hata[i]) x.hata = true;
    const t0 = A.t[x.s - 1], t1 = A.t[x.e - 1];
    if (x.s > 0 && t0 && t1 && t1 > t0) x.hk = (t1 - t0) / x.w.length;
  });
  const sure = biten.filter(x => x.hk && x.w.length >= 2 && !x.hata).map(x => x.hk).sort((a, b) => a - b);
  const med = sure.length >= 4 ? sure[Math.floor(sure.length / 2)] : 0;
  biten.forEach(x => { if (med && x.hk && x.w.length >= 3 && x.hk > med * 1.7 && x.hk * x.w.length < AE_ESIK * 3) x.yavas = true; });
  const temiz = w => (typeof duz === "function" ? duz(w) : trLower(w));
  kelimeKaydet(biten, temiz);
  const gor = new Set(), out = [];
  biten.filter(x => x.hata).concat(biten.filter(x => x.yavas && !x.hata).sort((a, b) => b.hk - a.hk)).forEach(x => {
    const w = temiz(x.w); if (w.length >= 2 && !gor.has(w)) { gor.add(w); out.push({ w, neden: x.hata ? "hata" : "yavaş" }); }
  });
  return out.slice(0, 15);
}

/* Tüm geçmiş için kelime kaydı: save.kelime[w] = { n: görülme, k: kaçırma, t: süresi ölçülen, ms: harf başı ms toplamı } */
function kelimeKaydet(biten, temiz) {
  const K = save.kelime || (save.kelime = {});
  biten.forEach(x => {
    const w = temiz(x.w); if (w.length < 2 || /\d/.test(w)) return;
    const r = K[w] || (K[w] = { n: 0, k: 0, t: 0, ms: 0 });
    r.n++; if (x.hata || x.yavas) r.k++;
    if (x.hk && x.hk < AE_ESIK) { r.t++; r.ms += Math.round(x.hk); }
    r.s = Date.now();
  });
  const ad = Object.keys(K);
  if (ad.length > 600) ad.sort((a, b) => (K[a].k - K[b].k) || (K[a].s - K[b].s)).slice(0, ad.length - 500).forEach(w => delete K[w]);
}
/* En yavaş / en çok takılınan kelimeler: kaçırma oranı ve harf başı süreye göre */
function enYavasKelimeler(adet) {
  const K = save.kelime || {}, l = Object.keys(K).filter(w => K[w].k > 0 && K[w].n >= 1);
  const ms = w => K[w].t ? K[w].ms / K[w].t : null;
  const ortMs = (() => { let n = 0, t = 0; Object.keys(K).forEach(w => { n += K[w].t; t += K[w].ms; }); return n ? t / n : 0; })();
  return l.map(w => ({ w, n: K[w].n, k: K[w].k, ms: ms(w), puan: K[w].k / (K[w].n + 1) * 2 + K[w].k * 0.15 + (ms(w) && ortMs ? ms(w) / ortMs - 1 : 0) }))
    .sort((a, b) => b.puan - a.puan).slice(0, adet || 15);
}
function yavasKelimeBaslat() {
  const l = enYavasKelimeler(15); if (!l.length) return;
  KACAN_CIK = analiz; kacanBaslat(l.map(x => x.w));
}

/* bitir() içinden, S silinmeden önce çağrılır; sonuç penceresi açıldıktan sonra çalışacak işlevi döndürür */
function analizBitir(s) {
  if (!s || !AE || AE.s !== s) return null;
  const A = AE; AE = null;
  /* gecikmeleri kalıcı kayda ekle (eski veri yavaşça önemini yitirir) */
  const g = save.gecikme || (save.gecikme = {});
  Object.keys(A.gec).forEach(k => {
    const t = g[k] || (g[k] = { n: 0, ms: 0 });
    t.n += A.gec[k].n; t.ms += A.gec[k].ms;
    if (t.n > 400) { t.n = Math.round(t.n / 2); t.ms = Math.round(t.ms / 2); }
    t.ms = Math.round(t.ms);
  });
  KACAN = kacanBul(s.metin, s.pos, A);
  if (!s.kacanTur) KACAN_CIK = s.cik || null;
  if (!KACAN.length) return null;
  return () => {
    const btns = document.querySelector("#modal:not(.hidden) #modalBox .btns");
    if (!btns || document.getElementById("kacanBtn")) return;
    const kutu = document.createElement("div");
    kutu.style.cssText = "text-align:left;margin:10px 0 4px";
    kutu.innerHTML = '<div class="muted" style="font-size:.85rem">Kaçırılan kelimeler (' + KACAN.length + '): ' +
      KACAN.map(x => '<b style="color:' + (x.neden === "hata" ? "var(--bad)" : "var(--text)") + '">' + x.w + "</b>").join(", ") +
      '</div><div class="muted" style="font-size:.75rem;margin-top:2px">Kırmızı: hatalı yazıldı • beyaz: belirgin yavaş yazıldı</div>';
    btns.parentNode.insertBefore(kutu, btns);
    const b = document.createElement("button");
    b.id = "kacanBtn"; b.textContent = "Kaçırılan kelimeler turu";
    b.onclick = () => { modalKapat(); kacanBaslat(); };
    btns.insertBefore(b, btns.firstChild);
    /* ana düğme sadece "Tekrar" ise (test/pratik) Enter kaçırılan kelimeler turunu başlatsın; "Sonraki ders" gibi ilerleme düğmelerine dokunma */
    const p = btns.querySelector("button.primary");
    if (!p || /^Tekrar/.test(p.textContent.trim())) { if (p) p.classList.remove("primary"); b.classList.add("primary"); }
  };
}

/* Kaçırılan kelimeleri her biri 3 kez, karışık sırayla yazdırır */
function kacanBaslat(liste) {
  const ws = (liste || KACAN).map(x => x.w || x);
  if (!ws.length) return;
  const sabit = ws.slice();
  sonBaslat = () => kacanBaslat(sabit);
  let m = [];
  for (let i = 0; i < 3; i++) m = m.concat(shuffle(sabit));
  for (let i = 1; i < m.length; i++) if (m[i] === m[i - 1]) { const j = (i + 1) % m.length; [m[i], m[j]] = [m[j], m[i]]; }
  const don = KACAN_CIK || (() => gezin("home"));
  yazBaslat({ metin: m.join(" "), mod: "pratik", kacanTur: true, engelle: true, klavye: save.ayar.klavye, etiket: "Kaçırılan kelimeler turu · " + sabit.length + " kelime, her biri 3 kez",
    cik: don,
    bitti: s => {
      gecmisEkle({ ad: "Kaçırılan kelimeler", wpm: s.wpm, acc: s.acc, sn: s.sn });
      modal("<h2>Kaçırılan kelimeler turu bitti</h2>" + sonucKutu(s) +
        '<p class="muted">' + (s.yanlis === 0 ? "Hepsini hatasız yazdın ✓" : "Hâlâ takıldığın kelimeler varsa aşağıda yeni bir tur önerilir.") + "</p>" +
        '<div class="btns"><button class="primary" onclick="modalKapat();kacanBaslat(' + JSON.stringify(sabit).replace(/"/g, "&quot;") + ')">Tekrar</button>' +
        '<button onclick="modalKapat();kacanDon()">Geri dön</button></div>');
    } });
}
function kacanDon() { (KACAN_CIK || home)(); }

/* ---------- Parmak / el istatistiği ---------- */
const PARMAK_SIRA = ["lp", "lr", "lm", "li", "ri", "rm", "rr", "rp"];
const harfMi = k => /^[\p{L}\p{N}]$/u.test(k);
function parmakTuslari(f) { return Object.keys(FMAP).filter(k => FMAP[k] === f && harfMi(k)); }
function parmakIstat() {
  const g = save.gecikme || {}, tus = save.tus || {};
  return PARMAK_SIRA.map(f => {
    let n = 0, ms = 0, v = 0, w = 0;
    parmakTuslari(f).forEach(k => { if (g[k]) { n += g[k].n; ms += g[k].ms; } if (tus[k]) { v += tus[k].n; w += tus[k].w; } });
    return { f, ad: FINGERS[f], n, ort: n >= 10 ? Math.round(ms / n) : null, hata: v >= 10 ? w / v : null };
  });
}
function elIstat(ps) {
  const el = on => { const l = ps.filter(p => p.f[0] === on && p.ort); const n = l.reduce((a, p) => a + p.n, 0); return n ? Math.round(l.reduce((a, p) => a + p.ort * p.n, 0) / n) : null; };
  return { sol: el("l"), sag: el("r") };
}
/* Puan: yavaşlık + hata (yüksek = zayıf) */
function zayifParmak(ps) {
  const l = ps.filter(p => p.ort);
  if (l.length < 3) return null;
  const ortMs = l.reduce((a, p) => a + p.ort, 0) / l.length;
  return l.map(p => Object.assign({ puan: p.ort / ortMs + (p.hata || 0) * 4 }, p)).sort((a, b) => b.puan - a.puan)[0];
}

/* Parmağa özel tur: o parmağın tuşlarını yoğun içeren kelimeler + tuş grupları */
function parmakBaslat(f) {
  const keys = parmakTuslari(f).filter(k => /\p{L}/u.test(k)), set = new Set(keys);
  sonBaslat = () => parmakBaslat(f);
  const say = w => [...w].filter(c => set.has(c)).length;
  const kel = shuffle((IC.kelimeler || []).filter(w => !w.includes(" ") && w.length >= 3 && say(w) >= 2 && say(w) / w.length >= 0.3)).slice(0, 24);
  const grup = () => { let g = ""; const n = rnd([3, 4]); for (let i = 0; i < n; i++) g += rnd(keys); return g; };
  let p = kel.slice(); while (p.join(" ").length < 220) p.push(grup());
  p = shuffle(p);
  yazBaslat({ metin: p.join(" "), mod: "pratik", engelle: true, klavye: save.ayar.klavye, cik: analiz, etiket: FINGERS[f] + " turu · tuşlar: " + keys.join(" ").toUpperCase(),
    bitti: s => { gecmisEkle({ ad: "Parmak: " + FINGERS[f], wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Parmak turu bitti", s, "parmakBaslat('" + f + "')", "analiz"); } });
}

/* ---------- Tuş gecikme haritası ---------- */
function gecikmeKlavye() {
  const g = save.gecikme || {}, ort = k => g[k] && g[k].n >= 5 ? g[k].ms / g[k].n : null;
  const hepsi = Object.keys(g).map(ort).filter(x => x).sort((a, b) => a - b);
  if (hepsi.length < 3) return null;
  const lo = hepsi[0], hi = hepsi[hepsi.length - 1];
  const kutu = (k, ek, stil) => {
    const m = ort(k), t = m && hi > lo ? (m - lo) / (hi - lo) : 0;
    const c = m === null ? "rgba(255,255,255,.05)" : "rgba(255,190,130," + (0.06 + t * 0.62).toFixed(2) + ")";
    return '<div class="key' + (ek || "") + '" style="--c:' + c + ';flex-direction:column;line-height:1.05;' + (stil || "") + '" title="' + (k === " " ? "Boşluk" : k.toUpperCase()) + ": " + (m === null ? "veri yok" : Math.round(m) + " ms (" + g[k].n + " basış)") + '">' +
      (k === " " ? "boşluk" : k) + (m === null ? "" : '<small style="font-size:clamp(.48rem,.9vw,.62rem);opacity:.75;text-transform:none">' + Math.round(m) + "</small>") + "</div>";
  };
  let h = '<div class="kb">';
  ROWS.forEach((r, i) => { h += '<div class="krow" style="margin-left:' + (i * 14) + 'px">' + [...r].map(k => kutu(k)).join("") + "</div>"; });
  h += '<div class="krow">' + kutu(" ", " space") + "</div></div>";
  const sirali = Object.keys(g).filter(k => ort(k) && k !== " " && harfMi(k)).sort((a, b) => ort(b) - ort(a));
  return { h, en: sirali.slice(0, 5).map(k => k.toUpperCase() + " (" + Math.round(ort(k)) + " ms)") };
}

/* Analiz sayfasına eklenen bölümler */
function analizEkHTML() {
  const ps = parmakIstat(), el = elIstat(ps), zp = zayifParmak(ps), gk = gecikmeKlavye();
  let h = '<section class="panel glass"><h2>Parmak ve el analizi</h2>';
  if (!ps.some(p => p.ort)) h += '<p class="muted">Biraz yazdıkça her parmağın ortalama basış süresi burada çıkar.</p>';
  else {
    if (el.sol && el.sag) {
      const yav = el.sol > el.sag ? "Sol" : "Sağ", oran = Math.round(Math.abs(el.sol - el.sag) / Math.min(el.sol, el.sag) * 100);
      h += '<div class="statbar"><div class="stat"><b>' + el.sol + ' ms</b><span>Sol el ortalama</span></div><div class="stat"><b>' + el.sag + ' ms</b><span>Sağ el ortalama</span></div></div>' +
        '<p class="muted">' + (oran < 5 ? "İki elin dengeli." : yav + " elin yaklaşık %" + oran + " daha yavaş.") + "</p>";
    }
    h += "<table><tr><th>Parmak</th><th>Ort. süre</th><th>Hata</th><th></th></tr>" + ps.map(p =>
      "<tr" + (zp && zp.f === p.f ? ' style="background:rgba(255,190,130,.08)"' : "") + "><td>" + p.ad + "</td><td>" + (p.ort ? p.ort + " ms" : '<span class="muted">-</span>') + "</td><td>" + (p.hata !== null ? "%" + Math.round(p.hata * 100) : '<span class="muted">-</span>') +
      '</td><td style="text-align:right"><button onclick="parmakBaslat(\'' + p.f + '\')">Çalış</button></td></tr>').join("") + "</table>" +
      (zp ? '<p style="margin-top:10px">En zayıf parmağın: <b>' + zp.ad + '</b> (' + parmakTuslari(zp.f).filter(k => /\p{L}/u.test(k)).join(" ").toUpperCase() + ')</p><div class="btns" style="justify-content:flex-start"><button class="primary" onclick="parmakBaslat(\'' + zp.f + '\')">Bu parmağa özel tur</button></div>' : "");
  }
  h += "</section>";
  const yk = enYavasKelimeler(15);
  h += '<section class="panel glass"><h2>En yavaş kelimelerin</h2><p class="muted">Tüm alıştırmalarından: en sık hatalı ya da belirgin yavaş yazdığın kelimeler.</p>' + (yk.length
    ? "<table><tr><th>Kelime</th><th>Görüldü</th><th>Takıldın</th><th>Harf başı</th></tr>" + yk.map(x => "<tr><td><b>" + x.w + "</b></td><td>" + x.n + "</td><td>" + x.k + "</td><td>" + (x.ms ? Math.round(x.ms) + " ms" : "-") + "</td></tr>").join("") +
      '</table><div class="btns" style="justify-content:flex-start"><button class="primary" onclick="yavasKelimeBaslat()">Bu kelimelerle tekrar turu</button></div>'
    : '<p class="muted">Henüz takıldığın bir kelime yok. Biraz yazdıkça burada çıkar.</p>') + "</section>";
  h += '<section class="panel glass"><h2>Tuş gecikme haritası</h2><p class="muted">Her tuşa ortalama basış süren (milisaniye, bir önceki tuştan sonra). Koyu turuncu: daha yavaş bastığın tuşlar. 2 saniyeden uzun duraklamalar sayılmaz.</p>' +
    (gk ? gk.h + '<p class="muted" style="margin-top:8px">En yavaş tuşların: <b>' + gk.en.join(", ") + "</b></p>" : '<p class="muted">Harita için biraz daha yazman gerekiyor.</p>') + "</section>";
  return h;
}
