/* ilk-gun.js — "İlk gün ve bugün": kullanıcının ilk tamamladığı yazma denemesini (seviye testi, ders, pratik, test)
   metniyle ve tuş tuş zamanlamasıyla saklar; Profil'den aynı metni yeniden yazdırıp iki denemeyi yan yana gösterir
   ve birlikte oynatır. Tüm yazma ekranlarından SONRA yüklenir; yazBaslat'ı sarar (değiştirmez).
   Kayıt (save içinde, Drive'a gider):
     save.ilk = { metin, mod, engelle, w, a, tut, sn, t, d, son: {w,a,tut,sn,t,d} | null, gecmis: [[t, w, a], ...son 30] }
     d: vuruş kaydı "araMs36" + ("!" yanlışsa), virgülle ayrılmış. Konum vuruşlardan yeniden çıkarılır. */
"use strict";
window.ILK = (function () {
  const METIN_SINIR = 700, ASGARI_VURUS = 30;
  /* aktif deneme kaydı S._ilkKay: { metin, mod, engelle, ev: [[ms, ok]], t0, tekrar } (araya giren ısınma sorusu gibi sarmalayıcılarda da korunur) */
  let OY = null;     /* oynatıcı */

  const stil = document.createElement("style");
  stil.textContent =
    ".ilkIki{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin:10px 0}" +
    ".ilkKol{padding:14px;border-radius:14px;background:var(--glass2);border:1px solid var(--border)}.ilkKol h3{margin:0 0 2px}.ilkKol .muted{font-size:.85rem}" +
    ".ilkKol .ilkW{font-size:2.4rem;font-weight:600;font-variant-numeric:tabular-nums;margin:6px 0 0}.ilkKol .ilkW small{font-size:.9rem;color:var(--muted);font-weight:400;margin-left:4px}" +
    ".ilkKol dl{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;margin:8px 0 0;font-size:.92rem}.ilkKol dt{color:var(--muted)}.ilkKol dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}" +
    ".ilkFark{text-align:center;margin:6px 0 4px}.ilkFark b{color:var(--ok)}.ilkFark b.geri{color:var(--bad)}" +
    ".ilkYaris .etk{font-size:.85rem;color:var(--muted);margin:10px 0 4px;display:flex;justify-content:space-between}" +
    ".ilkYaris .text{max-height:150px;font-size:calc(var(--fs)*.8);line-height:calc(var(--fs)*1.3)}" +
    ".ilkOyn{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin:10px 0}.ilkOyn input{flex:1;min-width:140px}";
  document.head.appendChild(stil);

  /* ---------- Vuruş kaydı ---------- */
  const kod = ev => ev.map((e, i) => Math.min(46655, Math.max(0, Math.round(e[0] - (i ? ev[i - 1][0] : 0)))).toString(36) + (e[1] ? "" : "!")).join(",");
  function coz(d, engelle) { /* -> [[ms, ok, pos]] */
    let t = 0, p = 0; const r = [];
    (d ? d.split(",") : []).forEach(x => { const ok = x.slice(-1) !== "!"; t += parseInt(ok ? x : x.slice(0, -1), 36) || 0; r.push([t, ok, p]); if (ok || !engelle) p++; });
    return r;
  }

  window.addEventListener("keydown", e => {
    const K = typeof S !== "undefined" && S && S._ilkKay; if (!K) return;
    if (S.duzelt) return; /* geri silme kaydı yeniden oynatmayı bozar */
    if (!K.metin) { K.metin = S.metin; K.mod = S.mod; K.engelle = !!S.engelle; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    if (!document.getElementById("modal").classList.contains("hidden")) return;
    const want = S.metin[S.pos]; if (want === undefined) return;
    const now = performance.now(); if (K.t0 == null) K.t0 = now;
    K.ev.push([now - K.t0, trLower(e.key) === trLower(want) ? 1 : 0]);
  }, true);

  const eskiYaz = window.yazBaslat;
  window.yazBaslat = function (o) {
    const tekrar = !!(o && o._ilkTekrar);
    let kay = null;
    if (o && (tekrar || !save.ilk) && typeof o.bitti === "function") {
      const b = o.bitti;
      kay = { ev: [], t0: null, tekrar, kaynak: typeof seviyeYaz === "function" && sonBaslat === seviyeYaz ? "Seviye tespiti" : "" };
      o = Object.assign({}, o, { _ilkKay: kay, bitti: s => { try { kaydet(kay, s); } catch (e) {} b(s); } });
    }
    return eskiYaz.apply(this, [o].concat([].slice.call(arguments, 1)));
  };

  function kaydet(kay, s) {
    if (!kay.metin || kay.ev.length < ASGARI_VURUS || s.hataBitti || !(s.wpm > 0)) return;
    /* yazılan kısım: son ulaşılan konuma kadar, kelime sonunda kes */
    let p = 0; kay.ev.forEach(([, ok]) => { if (ok || !kay.engelle) p++; });
    let son = Math.min(p, kay.metin.length, METIN_SINIR);
    if (son < kay.metin.length) { const i = kay.metin.lastIndexOf(" ", son); if (i > son * 0.5) son = i; }
    let n = 0, q = 0; while (n < kay.ev.length) { if (q >= son) break; if (kay.ev[n][1] || !kay.engelle) q++; n++; }
    const ev = kay.ev.slice(0, n);
    const kayit = { w: s.wpm, a: s.acc, tut: s.tut == null ? null : s.tut, sn: Math.round((ev.length ? ev[ev.length - 1][0] : 0) / 1000), t: Date.now(), d: kod(ev) };
    if (kay.tekrar) {
      if (!save.ilk) return;
      save.ilk.son = kayit;
      save.ilk.gecmis = (save.ilk.gecmis || []).concat([[kayit.t, kayit.w, kayit.a]]).slice(-30);
    } else {
      save.ilk = Object.assign({ metin: kay.metin.slice(0, son).trim(), mod: kay.mod, engelle: kay.engelle, son: null, gecmis: [] }, kayit);
      if (kay.kaynak) save.ilk.kaynak = kay.kaynak;
    }
    store();
  }

  /* ---------- Yeniden yazma ---------- */
  function tekrarYaz() {
    const I = save.ilk; if (!I) return baslangicYaz();
    sonBaslat = tekrarYaz;
    yazBaslat({ _ilkTekrar: true, metin: I.metin, mod: I.mod === "sinav" ? "sinav" : "pratik", duyarsiz: true, engelle: !!I.engelle, klavye: false,
      etiket: "İlk gün metni · ilk gün " + I.w + " k/dk yazmıştın. Aynı metin, aynı kurallar.", cik: () => gezin("profil"),
      bitti: s => { gecmisEkle({ ad: "İlk gün metni (tekrar)", wpm: s.wpm, acc: s.acc, sn: s.sn }); store(); karsilastir(); } });
  }
  function baslangicYaz() {
    sonBaslat = baslangicYaz;
    let m = typeof seviyeMetniUret === "function" ? seviyeMetniUret() : metin({ tur: "cumle", uzunluk: 400 });
    m = m.slice(0, 330); const i = m.lastIndexOf(" "); if (i > 200) m = m.slice(0, i);
    yazBaslat({ metin: m, mod: "sinav", duyarsiz: true, engelle: false, klavye: false, etiket: "Başlangıç metni · bugünkü halin kaydedilir, ileride aynı metinle karşılaştırırsın",
      cik: () => gezin("profil"),
      bitti: s => {
        gecmisEkle({ ad: "Başlangıç metni", wpm: s.wpm, acc: s.acc, sn: s.sn }); store();
        modal("<h2>İlk gün kaydın alındı</h2>" + sonucKutu(s, true) + '<p class="muted">Bu metin ve yazışın saklandı. Birkaç gün ya da hafta sonra Profil’den aynı metni yeniden yaz, farkı yan yana gör.</p>' +
          '<div class="btns"><button class="primary" onclick="gezin(\'profil\')">Tamam</button></div>');
      } });
  }

  /* ---------- Profil bölümü ---------- */
  const tarih = t => new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  const gunFark = (a, b) => Math.max(0, Math.round((new Date(b).setHours(0, 0, 0, 0) - new Date(a).setHours(0, 0, 0, 0)) / 864e5));
  function bolumHTML() {
    const I = save.ilk;
    if (!I) return '<section class="panel glass"><h2>İlk gün ve bugün</h2><p class="muted">İlk yazdığın metin henüz kayıtlı değil. Bir sonraki tamamladığın ders, pratik ya da test otomatik olarak ilk gün kaydın olur. İstersen şimdi kısa bir başlangıç metni yaz.</p>' +
      '<div class="btns" style="justify-content:flex-start"><button onclick="ILK.baslangicYaz()">Başlangıç metnini yaz</button></div></section>';
    const S2 = I.son;
    return '<section class="panel glass"><h2>İlk gün ve bugün</h2><p class="muted">' + tarih(I.t) + " tarihinde yazdığın ilk metni" + (I.kaynak ? " (" + I.kaynak.toLowerCase() + ")" : "") + " yeniden yaz, aradaki farkı yan yana gör.</p>" +
      '<div class="statbar"><div class="stat"><b>' + I.w + '</b><span>İlk gün k/dk</span></div><div class="stat"><b>' + (S2 ? S2.w : "–") + '</b><span>Son tekrar k/dk</span></div>' +
      '<div class="stat"><b>' + (S2 ? (S2.w - I.w >= 0 ? "+" : "") + (S2.w - I.w) : "–") + '</b><span>Fark</span></div><div class="stat"><b>' + gunFark(I.t, Date.now()) + "</b><span>Gün geçti</span></div></div>" +
      '<div class="btns" style="justify-content:flex-start"><button onclick="ILK.tekrarYaz()">Aynı metni yeniden yaz</button>' + (S2 ? '<button onclick="ILK.karsilastir()">Yan yana gör</button>' : "") + "</div></section>";
  }
  const eskiProfil = window.profil;
  window.profil = function () {
    eskiProfil.apply(this, arguments);
    const s = app.querySelector("section"); if (s) s.insertAdjacentHTML("afterend", bolumHTML());
  };

  /* ---------- Karşılaştırma ve birlikte oynatma ---------- */
  function kolon(baslik, k, alt) {
    const ev = coz(k.d, save.ilk.engelle), yanlis = ev.filter(e => !e[1]).length;
    return '<div class="ilkKol"><h3>' + baslik + '</h3><div class="muted">' + alt + '</div><div class="ilkW">' + k.w + "<small>k/dk</small></div><dl>" +
      "<dt>Doğruluk</dt><dd>%" + k.a + "</dd><dt>Tutarlılık</dt><dd>" + (k.tut == null ? "–" : "%" + k.tut) + "</dd><dt>Süre</dt><dd>" + sureStr(k.sn || 0) + "</dd><dt>Yanlış tuş</dt><dd>" + yanlis + "</dd></dl></div>";
  }
  function karsilastir() {
    const I = save.ilk; if (!I) return gezin("profil");
    const B = I.son; if (!B) return tekrarYaz();
    const fw = B.w - I.w, fa = B.a - I.a, oran = I.w ? B.w / I.w : 0;
    const f = (v, birim) => '<b class="' + (v < 0 ? "geri" : "") + '">' + (v > 0 ? "+" : "") + v + birim + "</b>";
    const gec = (I.gecmis || []);
    sayfa("profil", '<section class="panel glass"><h1>İlk gün ve bugün</h1><p class="muted">Aynı metin, aynı kurallar. ' + gunFark(I.t, B.t) + " gün arayla.</p>" +
      '<div class="ilkIki">' + kolon("İlk gün", I, tarih(I.t)) + kolon("Bugün", B, tarih(B.t)) + "</div>" +
      '<p class="ilkFark">Hız ' + f(fw, " k/dk") + (oran >= 1.1 ? " (" + oran.toFixed(1).replace(".", ",") + " kat)" : "") + " · doğruluk " + f(fa, " puan") +
      (I.tut != null && B.tut != null ? " · tutarlılık " + f(B.tut - I.tut, " puan") : "") + "</p></section>" +
      '<section class="panel glass ilkYaris"><h2>Yan yana izle</h2><p class="muted">İki deneme aynı anda başlar. Hangisinin metni önce bitirdiğini izle. Boşluk: oynat / durdur.</p>' +
      '<div class="etk"><span>İlk gün · ' + I.w + ' k/dk</span><span id="ilkSA"></span></div><div class="text" id="ilkTA"></div>' +
      '<div class="etk"><span>Bugün · ' + B.w + ' k/dk</span><span id="ilkSB"></span></div><div class="text" id="ilkTB"></div>' +
      '<div class="ilkOyn"><button id="ilkOyn" onclick="ILK.oynat()">▶ Oynat</button><div class="seg" id="ilkHiz">' + [1, 2, 4].map(h => '<button data-h="' + h + '" class="' + (h === 1 ? "on" : "") + '" onclick="ILK.hiz(' + h + ')">' + h + "×</button>").join("") + "</div>" +
      '<input type="range" id="ilkCubuk" min="0" value="0" step="10" oninput="ILK.sar(+this.value)"><span class="muted" id="ilkSure"></span></div></section>' +
      (gec.length > 1 ? '<section class="panel glass"><h2>Bu metindeki tüm tekrarların</h2>' + grafik([I.w].concat(gec.map(g => g[1])).map((y, i) => ({ x: i, y })), { h: 110, etiket: "deneme (0 = ilk gün)" }) + "</section>" : "") +
      '<div class="btns"><button onclick="ILK.kapat()">← Profil</button><button class="primary" onclick="ILK.tekrarYaz()">Yeniden yaz (Enter)</button></div>');
    const A = coz(I.d, I.engelle), Bv = coz(B.d, I.engelle);
    const t = Math.max(A.length ? A[A.length - 1][0] : 0, Bv.length ? Bv[Bv.length - 1][0] : 0);
    OY = { A, B: Bv, m: I.metin, eng: !!I.engelle, t, hiz: 1, oyn: false, raf: 0, bas: 0, basT: 0 };
    const cb = document.getElementById("ilkCubuk"); cb.max = t; cb.value = t;
    window.addEventListener("keydown", oynTus);
    ciz(t);
  }
  function kutu(id, ev, z) {
    const el = document.getElementById(id); if (!el || !OY) return null;
    const m = OY.m, n = m.length, d = new Array(n).fill(0);
    let pos = 0, err = false, i = 0;
    for (; i < ev.length; i++) { const [t, ok, p] = ev[i]; if (t > z) break; if (ok) { d[p] = d[p] || 1; pos = p + 1; err = false; } else if (OY.eng) { err = true; pos = p; } else { d[p] = 2; pos = p + 1; } }
    const bitti = i >= ev.length;
    let h = "";
    for (let k = 0; k < n; k++) h += '<span class="' + (k < pos ? (d[k] === 2 ? "bad" : "done") : k === pos && !bitti ? "cur" + (err ? " err" : "") : "") + '">' + (m[k] === " " ? "&nbsp;" : m[k]) + "</span>";
    el.innerHTML = h;
    const c = el.querySelector(".cur") || el.children[Math.min(pos, n - 1)]; if (c) el.scrollTop = Math.max(0, c.offsetTop - el.clientHeight / 3);
    return bitti ? "bitti · " + sureStr(ev.length ? ev[ev.length - 1][0] / 1000 : 0) : Math.round(pos / n * 100) + "%";
  }
  function ciz(z) {
    if (!OY) return;
    const a = kutu("ilkTA", OY.A, z), b = kutu("ilkTB", OY.B, z);
    if (a === null) { durakla(); OY = null; window.removeEventListener("keydown", oynTus); return; }
    document.getElementById("ilkSA").textContent = a; document.getElementById("ilkSB").textContent = b;
    const cb = document.getElementById("ilkCubuk"); if (cb && OY.oyn) cb.value = z;
    document.getElementById("ilkSure").textContent = sureStr(Math.min(z, OY.t) / 1000) + " / " + sureStr(OY.t / 1000);
  }
  function oynat() {
    if (!OY) return;
    if (OY.oyn) return durakla();
    let bas = +document.getElementById("ilkCubuk").value; if (bas >= OY.t) bas = 0;
    OY.oyn = true; OY.bas = performance.now(); OY.basT = bas;
    document.getElementById("ilkOyn").textContent = "❚❚ Durdur";
    const don = () => {
      if (!OY || !OY.oyn) return;
      const z = OY.basT + (performance.now() - OY.bas) * OY.hiz;
      ciz(z); if (!OY) return;
      if (z >= OY.t) return durakla();
      OY.raf = requestAnimationFrame(don);
    };
    OY.raf = requestAnimationFrame(don);
  }
  function durakla() { if (!OY) return; OY.oyn = false; cancelAnimationFrame(OY.raf); const b = document.getElementById("ilkOyn"); if (b) b.textContent = "▶ Oynat"; }
  function hiz(h) {
    if (!OY) return;
    if (OY.oyn) { OY.basT += (performance.now() - OY.bas) * OY.hiz; OY.bas = performance.now(); }
    OY.hiz = h; document.querySelectorAll("#ilkHiz button").forEach(b => b.classList.toggle("on", +b.dataset.h === h));
  }
  function sar(z) { if (!OY) return; durakla(); ciz(z); }
  function oynTus(e) {
    if (!OY || !document.getElementById("ilkTA")) { durakla(); OY = null; window.removeEventListener("keydown", oynTus); return; }
    if (e.key === " " && !(e.target && /INPUT|BUTTON/.test(e.target.tagName))) { e.preventDefault(); oynat(); }
  }
  function kapat() { durakla(); OY = null; window.removeEventListener("keydown", oynTus); gezin("profil"); }

  return { tekrarYaz, baslangicYaz, karsilastir, oynat, hiz, sar, kapat };
})();
