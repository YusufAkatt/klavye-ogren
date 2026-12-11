/* ===================== Rekor yarışı (hayalet imleç), tekrar izleme, metronom =====================
   uygulama.js'teki yazma motoruna birkaç satırlık kancayla bağlanır:
   yazBaslat -> KY.basla(S)   tusBas -> KY.tus(...)   render -> KY.ciz()   bitir -> KY.bitir(S, sonuc) / KY.modalEk()
   yazDurdur -> KY.durdur()
   Kayıtlar: save.rekor[anahtar] = { w: k/dk, a: doğruluk, t: zaman, d: "harf aralıkları (ms, 36'lık, virgüllü)" }
   Son denemenin tuş tuş kaydı sadece bellekte tutulur (Drive'a gitmez). */
"use strict";
window.KY = (function () {
  const REKOR_SINIR = 16;           /* en çok kaç farklı alıştırmanın rekoru saklanır */
  const HARF_SINIR = 1500;          /* rekor kaydında en çok kaç harf */
  let A = null;                     /* aktif deneme: { anahtar, ev: [[ms, tuş, doğru, konum]], hayalet: [ms...], raf } */
  let son = null;                   /* son biten deneme (tekrar izleme için) */
  let sonMesaj = "";
  let OY = null;                    /* oynatıcı durumu */

  const ayar = () => save.ayar;
  const kod = a => a.map(n => Math.min(n, 46655).toString(36)).join(",");
  const coz = s => (s ? s.split(",").map(x => parseInt(x, 36) || 0) : []);
  function toplamli(d) { let t = 0; return d.map(x => (t += x)); }

  /* ---------- Metronom (Web Audio, önceden zamanlanmış tıklar) ---------- */
  const M = { ctx: null, tm: null, sonraki: 0, sayac: 0 };
  function metBpm() { return Math.max(40, Math.min(400, +ayar().metBpm || 150)); }
  function metCal() {
    if (M.tm) return;
    try {
      M.ctx = M.ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (M.ctx.state === "suspended") M.ctx.resume();
    } catch (e) { return; }
    M.sonraki = M.ctx.currentTime + 0.08; M.sayac = 0;
    M.tm = setInterval(() => {
      const c = M.ctx;
      while (M.sonraki < c.currentTime + 0.12) {
        const vurgu = M.sayac % 4 === 0, o = c.createOscillator(), g = c.createGain();
        o.frequency.value = vurgu ? 1500 : 1000;
        g.gain.setValueAtTime(vurgu ? 0.09 : 0.05, M.sonraki);
        g.gain.exponentialRampToValueAtTime(0.0001, M.sonraki + 0.04);
        o.connect(g); g.connect(c.destination); o.start(M.sonraki); o.stop(M.sonraki + 0.05);
        M.sonraki += 60 / metBpm(); M.sayac++;
      }
    }, 25);
  }
  function metDur() { if (M.tm) clearInterval(M.tm); M.tm = null; }
  function metCubuk() {
    const a = ayar(), bpm = metBpm();
    return '<span class="muted">Metronom</span><button class="' + (a.metronom ? "on" : "") + '" onclick="KY.metAc();this.blur()">' + (a.metronom ? "Açık" : "Kapalı") + "</button>" +
      '<button onclick="KY.metDegis(-10);this.blur()" aria-label="yavaşlat">−</button><b>' + bpm + '</b><span class="muted">vuruş/dk ≈ ' + Math.round(bpm / 5) + " k/dk</span>" +
      '<button onclick="KY.metDegis(10);this.blur()" aria-label="hızlandır">+</button>';
  }
  function metYenile() { const e = document.getElementById("kyMet"); if (e) e.innerHTML = metCubuk(); }

  /* ---------- Yazma motoru kancaları ---------- */
  function anahtarBul(S) {
    if (S.anahtar) return S.anahtar;
    return null;
  }
  /* rekor yarışı açık mı: pratikte ayar "rekorYaris" (varsayılan kapalı), hız testinde "hayalet" (varsayılan açık) */
  function yarisAcik(anahtar) {
    if (!anahtar) return false;
    return anahtar.indexOf("pr|") === 0 ? ayar().rekorYaris === true : ayar().hayalet !== false;
  }
  function basla(S) {
    durdur();
    const anahtar = anahtarBul(S), r = anahtar && save.rekor && save.rekor[anahtar];
    const hedef = S.hedefHiz || (S.mod !== "ders" && S.mod !== "seviye" ? +ayar().hedefImlec || 0 : 0);
    A = { anahtar, ev: [], hayalet: r && yarisAcik(anahtar) ? toplamli(coz(r.d)) : null, rekorW: r ? r.w : 0, raf: 0, sonGp: -1, sonHp: -1,
      hedefMs: hedef > 0 ? 60000 / (hedef * 5) : 0, hedef };
    /* yazma ekranına metronom çubuğu ve rekor satırı ekle */
    const tx = document.getElementById("text");
    if (tx) {
      const bar = document.createElement("div"); bar.className = "kyBar";
      bar.innerHTML = '<div id="kyMet" class="kyMet">' + metCubuk() + "</div>" +
        (A.hedef ? '<div id="kyHed" class="kyRek"><span class="kyPaceOrn">Mavi çizgi</span> ' + A.hedef + ' k/dk hedef hızında ilerler</div>' : "") +
        (A.hayalet ? '<div id="kyRek" class="kyRek">Rekorun ' + A.rekorW + ' k/dk · ilk tuşla hayalet imleç yola çıkar</div>' : anahtar && yarisAcik(anahtar) ? '<div class="kyRek muted">Bu alıştırmada ilk rekorun bu deneme olacak</div>' : "");
      tx.parentNode.insertBefore(bar, tx);
    }
    if (ayar().metronom) metCal();
  }
  function tus(S, k, dogru) {
    if (!A || !S.bas) return;
    A.ev.push([Date.now() - S.bas, k, dogru ? 1 : 0, S.pos]);
    if ((A.hayalet || A.hedefMs) && !A.raf) A.raf = requestAnimationFrame(hayaletDon);
  }
  function hayaletKonum() {
    if (!A || !A.hayalet || !S || !S.bas) return -1;
    const t = Date.now() - S.bas, h = A.hayalet; let lo = 0, hi = h.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (h[m] <= t) lo = m + 1; else hi = m; }
    return lo;
  }
  function ciz() {
    if (!A) return;
    if (A.hedefMs && S && S.bas) {
      const hp = Math.floor((Date.now() - S.bas) / A.hedefMs), el = document.getElementById("text");
      if (el) {
        const e = el.querySelector(".pace"); if (e) e.classList.remove("pace");
        const sp = el.children[Math.min(hp, el.children.length - 1)]; if (sp) sp.classList.add("pace");
        const h = document.getElementById("kyHed"), f = S.pos - hp;
        if (h) h.innerHTML = "Hedef " + A.hedef + " k/dk: " + (f >= 0 ? '<b class="kyOn">' + f + " harf öndesin</b>" : '<b class="kyGeri">' + -f + " harf geridesin</b>");
      }
    }
    if (!A.hayalet) return;
    const gp = hayaletKonum(), el = document.getElementById("text"); if (!el || gp < 0) return;
    const sp = el.children, eski = el.querySelector(".ghost"); if (eski) eski.classList.remove("ghost");
    if (sp[Math.min(gp, sp.length - 1)]) sp[Math.min(gp, sp.length - 1)].classList.add("ghost");
    const r = document.getElementById("kyRek");
    if (r) { const f = S.pos - gp; r.innerHTML = "Rekoruna göre: " + (f === 0 ? "başa baş" : f > 0 ? '<b class="kyOn">' + f + " harf öndesin</b>" : '<b class="kyGeri">' + -f + " harf geridesin</b>") + ' <span class="muted">(rekor ' + A.rekorW + " k/dk)</span>"; }
  }
  function hayaletDon() {
    if (!A || !S) { if (A) A.raf = 0; return; }
    const gp = hayaletKonum(), hp = A.hedefMs && S.bas ? Math.floor((Date.now() - S.bas) / A.hedefMs) : -1;
    if (gp !== A.sonGp || hp !== A.sonHp) { A.sonGp = gp; A.sonHp = hp; ciz(); }
    A.raf = requestAnimationFrame(hayaletDon);
  }
  function durdur() {
    if (A && A.raf) cancelAnimationFrame(A.raf);
    A = null; metDur();
  }
  /* bitir() içinde, S silinmeden önce çağrılır */
  function bitir(S, s) {
    sonMesaj = "";
    if (!A) return;
    const ev = A.ev;
    son = ev.length ? { metin: S.metin, ev, engelle: !!S.engelle, wpm: s.wpm, acc: s.acc } : null;
    if (A.anahtar && ev.length && !s.hataBitti && s.wpm > 0) {
      /* doğru ilerleyişlerin zamanları: konum k'ye ilk ulaşılan an */
      const anlar = []; ev.forEach(([t, , ok, p]) => { if ((ok || !S.engelle) && anlar.length === p) anlar.push(t); });
      const rek = save.rekor || (save.rekor = {}), eski = rek[A.anahtar];
      const yeni = !eski || s.wpm > eski.w, yr = yarisAcik(A.anahtar);
      if (yeni && s.acc >= 80) {
        const d = anlar.slice(0, HARF_SINIR).map((t, i) => t - (i ? anlar[i - 1] : 0));
        rek[A.anahtar] = { w: s.wpm, a: s.acc, t: Date.now(), d: kod(d) };
        const ks = Object.keys(rek).sort((a, b) => rek[b].t - rek[a].t); ks.slice(REKOR_SINIR).forEach(k => delete rek[k]);
        sonMesaj = eski ? "Yeni rekor: " + s.wpm + " k/dk (önceki " + eski.w + ")." + (yr ? " Sonraki denemede bu hıza karşı yarışacaksın." : "") : "İlk rekorun kaydedildi: " + s.wpm + " k/dk." + (yr ? " Sonraki denemede hayalet imleçle bu hıza karşı yarışacaksın." : "");
      } else if (yeni) sonMesaj = "Hız rekor seviyesinde ama doğruluk %80'in altında kaldı, rekor sayılmadı.";
      else sonMesaj = "Rekorun " + eski.w + " k/dk, bu deneme " + s.wpm + " k/dk.";
    }
    if (A.raf) cancelAnimationFrame(A.raf); A = null; metDur();
  }
  /* sonuç penceresi açıldıktan sonra: rekor mesajı + "Tekrarı izle" düğmesi */
  function modalEk() {
    const box = document.getElementById("modalBox"); if (!box || document.getElementById("modal").classList.contains("hidden")) return;
    const btns = box.querySelector(".btns");
    if (sonMesaj) { const p = document.createElement("p"); p.className = "kyRek"; p.textContent = sonMesaj; if (btns) box.insertBefore(p, btns); else box.appendChild(p); }
    if (son && btns && !box.querySelector(".kyIzle")) {
      const b = document.createElement("button"); b.className = "kyIzle"; b.textContent = "▶ Tekrarı izle";
      b.onclick = () => { modalKapat(); izle(); }; btns.appendChild(b);
    }
  }

  /* ---------- Tekrar izleme ---------- */
  function analizEt(k) {
    /* her harf için: kaç yanlış basıldı, o harfe gelmeden önce ne kadar beklendi */
    const n = k.metin.length, yanlis = new Array(n).fill(0), bekle = new Array(n).fill(0);
    let onceki = 0;
    k.ev.forEach(([t, , ok, p], i) => {
      if (i === 0) { onceki = t; return; }
      if (!ok) yanlis[p]++;
      if ((ok || !k.engelle) && !bekle[p]) bekle[p] = t - onceki;
      if (ok || !k.engelle) onceki = t;
    });
    const sirali = bekle.filter(x => x > 0).sort((a, b) => a - b), ort = sirali.length ? sirali[Math.floor(sirali.length / 2)] : 0;
    const esik = Math.max(700, ort * 2.5);
    return { yanlis, bekle, esik, ort };
  }
  function kelimeAt(t, p) {
    let a = p, b = p; while (a > 0 && t[a - 1] !== " ") a--; while (b < t.length && t[b] !== " ") b++;
    return t.slice(a, b) || "boşluk";
  }
  function izle() {
    if (!son) return;
    const k = son, an = analizEt(k);
    const takil = an.bekle.map((b, i) => [b, i]).filter(([b]) => b >= an.esik).sort((x, y) => y[0] - x[0]);
    const hatali = an.yanlis.map((w, i) => [w, i]).filter(([w]) => w > 0);
    const liste = takil.slice(0, 6).map(([b, i]) => "<li><b>" + kelimeAt(k.metin, i) + "</b> <span class=\"muted\">· “" + (k.metin[i] === " " ? "boşluk" : k.metin[i]) + "” öncesi " + (b / 1000).toFixed(1) + " sn</span></li>").join("");
    const t = k.ev[k.ev.length - 1][0];
    window._sonSayfa = null; window.scrollTo(0, 0); app.innerHTML = '<section class="panel glass"><h1>Tekrar izleme</h1><p class="muted">Son denemen tuş tuş yeniden oynatılır. <span class="kyDurOrn">Turuncu altı çizili</span> harflerde takıldın (ortalamanın çok üstünde bekledin), <span class="kyHataOrn">kırmızı</span> harflerde yanlış tuşa bastın.</p>' +
      '<div class="statbar"><div class="stat"><b>' + k.wpm + '</b><span>k/dk</span></div><div class="stat"><b>%' + k.acc + '</b><span>doğruluk</span></div><div class="stat"><b>' + takil.length + '</b><span>takılma</span></div><div class="stat"><b>' + hatali.length + "</b><span>hatalı harf</span></div></div>" +
      '<div class="text" id="kyText"></div>' +
      '<div class="kyOyn"><button class="primary" id="kyOyn" onclick="KY.oynat()">▶ Oynat</button>' +
      '<div class="seg" id="kyHiz">' + [1, 2, 4].map(h => '<button data-h="' + h + '" class="' + (h === 1 ? "on" : "") + '" onclick="KY.hiz(' + h + ')">' + h + "×</button>").join("") + "</div>" +
      '<input type="range" id="kyCubuk" min="0" max="' + t + '" value="' + t + '" step="10" oninput="KY.sar(+this.value)"><span class="muted" id="kySure">' + sureStr(t / 1000) + "</span></div>" +
      (liste ? '<h2>En çok takıldığın yerler</h2><ol class="kyListe">' + liste + "</ol>" : '<p class="muted">Belirgin bir takılma yok, ritmin düzgün.</p>') +
      '<div class="btns"><button onclick="KY.kapat()">← Geri</button>' + (sonBaslat ? '<button onclick="KY.kapat(1)">↻ Yeniden dene</button>' : "") + "</div></section>";
    OY = { k, an, t: t, hiz: 1, oyn: false, raf: 0, bas: 0, basT: 0 };
    window.addEventListener("keydown", izleTus);
    durumCiz(t);
    window.scrollTo(0, 0);
  }
  function durumCiz(zaman) {
    if (!OY) return;
    const { k, an } = OY, n = k.metin.length, d = new Array(n).fill(0), yw = new Array(n).fill(0);
    let pos = 0, err = false;
    for (const [t, , ok, p] of k.ev) {
      if (t > zaman) break;
      if (ok) { d[p] = d[p] || 1; pos = p + 1; err = false; }
      else { yw[p]++; if (k.engelle) { err = true; pos = p; } else { d[p] = 2; pos = p + 1; } }
    }
    const bitti = zaman >= OY.t;
    let h = "";
    for (let i = 0; i < n; i++) {
      const c = [];
      if (i < pos) c.push(d[i] === 2 ? "bad" : "done"); else if (i === pos && !bitti) c.push("cur" + (err ? " err" : ""));
      if (i < pos || bitti) { if (an.bekle[i] >= an.esik) c.push("kyDur"); if (yw[i]) c.push("kyHata"); }
      const ip = an.bekle[i] >= an.esik ? ' title="' + (an.bekle[i] / 1000).toFixed(1) + ' sn bekledin"' : "";
      h += '<span class="' + c.join(" ") + '"' + ip + ">" + (k.metin[i] === " " ? "&nbsp;" : k.metin[i]) + "</span>";
    }
    const el = document.getElementById("kyText"); if (!el) return;
    el.innerHTML = h;
    const cur = el.querySelector(".cur") || el.children[Math.min(pos, n - 1)];
    if (cur) el.scrollTop = Math.max(0, cur.offsetTop - el.clientHeight / 3);
    const cb = document.getElementById("kyCubuk"); if (cb && OY.oyn) cb.value = zaman;
    const sr = document.getElementById("kySure"); if (sr) sr.textContent = sureStr(Math.min(zaman, OY.t) / 1000) + " / " + sureStr(OY.t / 1000);
  }
  function oynat() {
    if (!OY) return;
    if (OY.oyn) { durakla(); return; }
    let bas = +document.getElementById("kyCubuk").value; if (bas >= OY.t) bas = 0;
    OY.oyn = true; OY.bas = performance.now(); OY.basT = bas;
    document.getElementById("kyOyn").textContent = "❚❚ Durdur";
    const don = () => {
      if (!OY || !OY.oyn) return;
      const z = OY.basT + (performance.now() - OY.bas) * OY.hiz;
      durumCiz(z);
      if (z >= OY.t) { durakla(); return; }
      OY.raf = requestAnimationFrame(don);
    };
    OY.raf = requestAnimationFrame(don);
  }
  function durakla() {
    if (!OY) return; OY.oyn = false; cancelAnimationFrame(OY.raf);
    const b = document.getElementById("kyOyn"); if (b) b.textContent = "▶ Oynat";
  }
  function hiz(h) {
    if (!OY) return;
    if (OY.oyn) { OY.basT = OY.basT + (performance.now() - OY.bas) * OY.hiz; OY.bas = performance.now(); }
    OY.hiz = h; document.querySelectorAll("#kyHiz button").forEach(b => b.classList.toggle("on", +b.dataset.h === h));
  }
  function sar(z) { if (!OY) return; durakla(); durumCiz(z); }
  function izleTus(e) {
    if (!OY) return;
    if (!document.getElementById("kyText")) { durakla(); OY = null; window.removeEventListener("keydown", izleTus); return; }
    if (e.key === "Escape") { e.preventDefault(); kapat(); }
    else if (e.key === " ") { e.preventDefault(); oynat(); }
  }
  function kapat(tekrar) {
    durakla(); OY = null; window.removeEventListener("keydown", izleTus);
    if (tekrar && sonBaslat) sonBaslat(); else gezin(aktif || "pratik");
  }

  /* ---------- Ayarlar ve pratik sayfası için satırlar ---------- */
  function ayarHTML(yenile) {
    const a = ayar(), bpm = metBpm();
    return "<label><span>Pratikte rekor yarışı<small>Açıkken Pratik'te en iyi denemen turuncu hayalet imleç olarak seninle yarışır (varsayılan kapalı)</small></span>" +
      '<input type="checkbox" ' + (a.rekorYaris === true ? "checked" : "") + " onchange=\"ayarYaz('rekorYaris',this.checked)\"></label>" +
      "<label><span>Hız testinde rekor yarışı<small>Hız testinde en iyi denemen hayalet imleç olarak seninle yarışır</small></span>" +
      '<input type="checkbox" ' + (a.hayalet !== false ? "checked" : "") + " onchange=\"ayarYaz('hayalet',this.checked)\"></label>" +
      "<label><span>Hedef hız imleci<small>Pratik ve testte seçtiğin hızda ilerleyen mavi çizgi</small></span><select onchange=\"ayarYaz('hedefImlec',+this.value)\">" +
      [0, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80].map(v => '<option value="' + v + '"' + ((+a.hedefImlec || 0) === v ? " selected" : "") + ">" + (v ? v + " k/dk" : "Kapalı") + "</option>").join("") + "</select></label>" +
      "<label><span>Metronom<small>Yazarken sabit ritimde tık sesi; ekrandaki −/+ ile de değişir</small></span>" +
      '<input type="checkbox" ' + (a.metronom ? "checked" : "") + " onchange=\"ayarYaz('metronom',this.checked)\"></label>" +
      "<label><span>Metronom hızı<small>Vuruş = tuş. 5 vuruş ≈ 1 kelime</small></span><select onchange=\"ayarYaz('metBpm',+this.value)" + (yenile ? ";" + yenile : "") + "\">" +
      [60, 90, 120, 150, 180, 200, 250, 300, 350].concat(bpm).filter((v, i, x) => x.indexOf(v) === i).sort((x, y) => x - y)
        .map(v => '<option value="' + v + '"' + (v === bpm ? " selected" : "") + ">" + v + " vuruş/dk (≈" + Math.round(v / 5) + " k/dk)</option>").join("") + "</select></label>";
  }
  function rekorlarHTML() {
    const r = save.rekor || {}, ks = Object.keys(r).sort((a, b) => r[b].w - r[a].w);
    if (!ks.length) return "";
    return '<section class="panel glass"><h2>Rekorlarım</h2><p class="muted">Her alıştırma türünün en iyi denemesi. ' + (ayar().rekorYaris === true ? "Aynı türü yeniden açınca hayalet imleç bu hızla ilerler." : "Rekor yarışını Ayarlar'dan açabilirsin.") + '</p>' +
      ks.map(k => '<div class="row"><div class="t">' + adGoster(k) + "<small>%" + r[k].a + " doğruluk · " + new Date(r[k].t).toLocaleDateString("tr") + '</small></div><div class="st"><b>' + r[k].w + " k/dk</b></div></div>").join("") + "</section>";
  }
  function adGoster(k) {
    const p = k.split("|"), tur = { harf: "Harf grupları", kelime: "Kelimeler", cumle: "Cümleler", paragraf: "Paragraf", ozel: "Kendi metnim" };
    if (p[0] === "test") return "Hız testi · " + (tur[p[2]] || p[2]) + " · " + (p[1] >= 60 ? p[1] / 60 + " dk" : p[1] + " sn");
    const kat = IC.pratikKategorileri && IC.pratikKategorileri.find(c => c.id === p[1]);
    return "Pratik · " + (kat ? kat.ad : tur[p[1]] || p[1]) + " · " + (p[2] === "0" ? "bitene kadar" : /^k/.test(p[2]) ? p[2].slice(1) + " kelime" : p[2] + " sn");
  }

  return {
    basla, tus, ciz, durdur, bitir, modalEk, izle, oynat, hiz, sar, kapat, ayarHTML, rekorlarHTML,
    metAc() { save.ayar.metronom = !save.ayar.metronom; store(); if (save.ayar.metronom && S) metCal(); else metDur(); metYenile(); },
    metDegis(d) { save.ayar.metBpm = Math.max(40, Math.min(400, metBpm() + d)); store(); metYenile(); },
    sonVar: () => !!son
  };
})();
