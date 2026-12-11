/* ===================== 10 Parmak Klavye Öğren – uygulama kodu =====================
   İçerik (dersler, metinler, sınav provaları) dersler.js / icerik.js dosyasındadır. */
"use strict";
const IC = window.ICERIK;
/* Ders/pratik metinleri: küçük harf, noktalamasız (büyük-küçük harf ve noktalama 10 parmak için önemsiz).
   Zabıt provası ve seviye metni ayrı ele alınır, buraya dokunulmaz. */
const duz = s => String(s == null ? "" : s).toLocaleLowerCase("tr").replace(/['’‘`]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
(function normalizeIcerik() {
  const liste = a => [...new Set((a || []).map(duz).filter(Boolean))];
  ["kelimeler", "cumleler", "paragraflar"].forEach(k => { if (IC[k]) IC[k] = liste(IC[k]); });
  (IC.pratikKategorileri || []).forEach(c => { c.ham = c.ham || c.metinler; c.metinler = liste(c.metinler); });
})();
const $ = s => document.querySelector(s);
const app = $("#app");
const trLower = s => s.toLocaleLowerCase("tr");
const trUpper = s => s.toLocaleUpperCase("tr");
/* Son gelenler: yakın zamanda yazılan kelimeler/cümleler hatırlanır, karıştırmada sona atılır (tekrar azalsın) */
const SON = (function () {
  let d = { k: [], m: "" }; try { d = Object.assign(d, JSON.parse(localStorage.getItem("onparmak_son") || "{}")); } catch (e) {}
  if (!Array.isArray(d.k)) d.k = []; if (typeof d.m !== "string") d.m = "";
  const set = new Set(d.k); let zam = null;
  const yaz = () => { clearTimeout(zam); zam = setTimeout(() => { try { localStorage.setItem("onparmak_son", JSON.stringify(d)); } catch (e) {} }, 500); };
  const ekle = w => { if (!w || w.length < 2 || set.has(w)) return; set.add(w); d.k.push(w); while (d.k.length > 3000) set.delete(d.k.shift()); };
  return {
    var(x) { if (x && typeof x === "object") x = x.m; if (typeof x !== "string" || x.length < 2) return false; return x.includes(" ") ? d.m.includes(x) : set.has(x); },
    ekle(w) { ekle(w); yaz(); },
    metin(t) { t = String(t || ""); if (!t) return; t.split(/\s+/).forEach(ekle); d.m = (d.m + " | " + t).slice(-8000); yaz(); },
    sayi: () => d.k.length
  };
})();
const shuffle = a => {
  a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  if (a.length > 1) { const t = [], s = []; for (const x of a) (SON.var(x) ? s : t).push(x); if (t.length && s.length) a = t.concat(s); }
  return a;
};
const rnd = a => { let x; for (let i = 0; i < 4; i++) { x = a[Math.floor(Math.random() * a.length)]; if (a.length < 8 || !SON.var(x)) break; } return x; };

/* ---------- Parmaklar ---------- */
const FINGERS = {
  lp: "Sol serçe parmak", lr: "Sol yüzük parmağı", lm: "Sol orta parmak", li: "Sol işaret parmağı",
  th: "Başparmak",
  ri: "Sağ işaret parmağı", rm: "Sağ orta parmak", rr: "Sağ yüzük parmağı", rp: "Sağ serçe parmak"
};
const TINT = { lp: "rgba(150,180,255,.10)", lr: "rgba(150,180,255,.16)", lm: "rgba(150,180,255,.22)", li: "rgba(150,180,255,.30)", th: "rgba(255,255,255,.08)",
  ri: "rgba(180,160,255,.30)", rm: "rgba(180,160,255,.22)", rr: "rgba(180,160,255,.16)", rp: "rgba(180,160,255,.10)" };
const FMAP = {};
const assign = (f, s) => [...s].forEach(c => FMAP[c] = f);
assign("lp", "\"1qaz"); assign("lr", "2wsx"); assign("lm", "3edc"); assign("li", "45rfvtgb");
assign("ri", "67yhnujm"); assign("rm", "8ıkö"); assign("rr", "9olç"); assign("rp", "0*-pğüşi,.");
FMAP[" "] = "th"; FMAP.ShiftL = "lp"; FMAP.ShiftR = "rp";
const ROWS = ["\"1234567890*-", "qwertyuıopğü", "asdfghjklşi,", "zxcvbnmöç."];
/* Türkçe Q: Shift ile basılan işaretler -> hangi tuşun üstünde */
const keyEl = k => [...document.querySelectorAll("#kb .key")].find(e => e.dataset.k === k);

function keysFor(ch) {
  if (ch === " ") return [" "];
  const lo = trLower(ch);
  if (FMAP[lo]) return [lo];
  return [];
}
function hintHata(want, got) {
  const g = keysFor(got)[0], w = keysFor(want);
  const gp = g ? FINGERS[FMAP[g]] : "bu tuş";
  const wp = w.length ? FINGERS[FMAP[w[0]]] : "";
  return '<span style="color:var(--bad)">Yanlış: <b>' + got.toUpperCase() + "</b> (" + gp + ')</span> • Doğrusu: <b>' + want + "</b> → " + wp;
}
function hintFor(ch) {
  if (ch === " ") return "<b>Boşluk</b> → başparmak";
  const ks = keysFor(ch);
  if (!ks.length) return "<b>" + ch + "</b> → bu işaretin tuşu klavyene göre değişebilir";
  return "<b>" + ch + "</b> → " + FINGERS[FMAP[ks[0]]];
}
function kbHTML() {
  let h = '<div class="kb" id="kb">';
  ROWS.forEach((r, i) => {
    h += '<div class="krow" style="margin-left:' + (i * 14) + 'px">';
    if (i === 3) h += '<div class="key sh" data-k="ShiftL" style="--c:' + TINT.lp + '">Shift</div>';
    [...r].forEach(k => h += '<div class="key" data-k="' + k.replace(/"/g, "&quot;") + '" style="--c:' + TINT[FMAP[k]] + '">' + k + "</div>");
    if (i === 3) h += '<div class="key sh" data-k="ShiftR" style="--c:' + TINT.rp + '">Shift</div>';
    h += "</div>";
  });
  return h + '<div class="krow"><div class="key space" data-k=" ">boşluk</div></div></div>';
}

/* ---------- Dersler ---------- */
const ALL = [];
(function build() {
  let cum = "";
  IC.bolumler.forEach(b => b.dersler.forEach((d, n) => {
    cum += d.yeni || "";
    ALL.push(Object.assign({}, d, { id: d.id || b.onek + (n + 1), bolum: b, no: n + 1, izinli: b.serbest ? null : cum }));
  }));
})();
const idxOf = id => ALL.findIndex(l => l.id === id);

/* ---------- Kayıt ---------- */
const KEY = "onparmak_v2";
const DRIVE_ISTEMCI = "659207333389-avq9ls9tg5kuik154r38pnco78t5m486.apps.googleusercontent.com"; /* herkese açık kimlik, gizli değil */
const VARSAYILAN_AYAR = { klavye: true, eller: true, sesTur: "kapali", esik: 95, ipucuSoldur: true, boyut: "orta", hataDur: true, driveClientId: DRIVE_ISTEMCI, zabitSure: (IC.zabit && IC.zabit.sureDakika) || 5 };
function bos() { return { done: {}, days: [], gecmis: [], tus: {}, tusGun: {}, karisik: {}, zabitHata: {}, ozelMetin: "", toplamSn: 0, toplamVurus: 0, enIyiWpm: 0, seviye: null, atladi: false, updated: 0, ayar: Object.assign({}, VARSAYILAN_AYAR) }; }
function yukle() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.done) { const b = bos(); const r = Object.assign(b, s); r.ayar = Object.assign({}, VARSAYILAN_AYAR, s.ayar); if (s.ayar && s.ayar.ses === true && !s.ayar.sesTur) r.ayar.sesTur = "hata"; return r; } } catch (e) {}
  return bos();
}
let save = yukle();
let driveTimer = null;
function store() {
  save.updated = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
  if (Drive.tok) { clearTimeout(driveTimer); driveTimer = setTimeout(() => Drive.yukle(), 1500); }
  uygulaAyar();
}
function dayStr(d) { const p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
function streak() {
  const set = new Set(save.days); let d = new Date();
  if (!set.has(dayStr(d))) d.setDate(d.getDate() - 1);
  let n = 0; while (set.has(dayStr(d))) { n++; d.setDate(d.getDate() - 1); } return n;
}
function baslangic() { if (save.seviye) { let i = idxOf(save.seviye.id); if (i < 0 && /^e\d/.test(save.seviye.id)) i = idxOf("f1"); return i < 0 ? 0 : i; } return 0; }
function acik(i) { return i <= baslangic() || i === 0 || !!save.done[ALL[i - 1].id]; }
function uygulaAyar() {
  const f = { "küçük": "1.3rem", orta: "1.6rem", "büyük": "2rem" }[save.ayar.boyut] || "1.6rem";
  document.documentElement.style.setProperty("--fs", f);
}
function gunEkle() { const t = dayStr(new Date()); if (!save.days.includes(t)) save.days.push(t); }
function gecmisEkle(k) { save.toplamSn = (save.toplamSn || 0) + (k.sn || 0); if (k.wpm > (save.enIyiWpm || 0)) save.enIyiWpm = k.wpm; save.gecmis.unshift(Object.assign({ t: Date.now() }, k)); save.gecmis = save.gecmis.slice(0, 100); }

/* ---------- Metin üretimi ---------- */
const harfSayi = s => trLower(s).replace(/[^\p{L}\p{N}]/gu, "");
function uygun(s, izinli) { return !izinli || [...harfSayi(s)].every(c => izinli.includes(c)); }
const TUM = "abcçdefgğhıijklmnoöprsştuüvyz";
function metin(o) {
  const hedef = o.uzunluk || 60, izinli = o.izinli || null, yeni = o.yeni || "";
  const odak = yeni || izinli || TUM;
  const harfler = izinli || TUM + "0123456789";
  const kes = (arr, sep) => { let out = [], n = 0; for (const x of arr) { if (n >= hedef) break; out.push(x); n += x.length + 1; } return out.join(sep || " "); };
  /* Sözde kelime: Türkçe hece yapısına (ünsüz+ünlü, ünsüz+ünlü+ünsüz) uyan, okunabilir harf dizileri.
     Araştırma: rastgele harf yığınları yerine kelimeye benzeyen diziler parmaklara gerçek harf geçişlerini
     öğretir ve gerçek metne daha iyi aktarılır (Keybr yöntemi; Crump ve Logan 2010). Ünlü ya da ünsüz yoksa eski yöntem. */
  const SESLI = "aeıioöuü";
  const sinif = (s, v) => [...s].filter(c => /\p{L}/u.test(c) && SESLI.includes(c) === v);
  const havuzH = [...harfler].filter(c => /\p{L}/u.test(c)).join("");
  const oS = sinif(odak, true), oU = sinif(odak, false), hS = sinif(havuzH, true), hU = sinif(havuzH, false);
  const sec = (o, h) => (o.length && Math.random() < 0.6) || !h.length ? rnd(o) : rnd(h);
  const rastGrup = () => { let g = ""; const n = rnd([3, 4, 4, 5]); for (let i = 0; i < n; i++) g += Math.random() < 0.75 ? rnd([...odak]) : rnd([...harfler]); return g; };
  const sozde = () => {
    let g = ""; const hece = rnd([1, 2, 2, 2, 3]);
    for (let i = 0; i < hece; i++) {
      if (i > 0 || Math.random() < 0.8) g += sec(oU, hU);
      g += sec(oS, hS);
      if (Math.random() < (i === hece - 1 ? 0.5 : 0.25)) g += sec(oU, hU);
    }
    return g;
  };
  const kelimeGibi = hS.length && hU.length && (oS.length || oU.length);
  const harfGrup = () => kelimeGibi && Math.random() < 0.8 ? sozde() : rastGrup();
  const kelimeler = () => {
    let havuz = IC.kelimeler.filter(w => uygun(w, izinli));
    const yenililer = yeni ? havuz.filter(w => [...w].some(c => yeni.includes(c))) : havuz;
    let parcalar = [], n = 0;
    const secim = shuffle(yenililer.length >= 6 ? yenililer : havuz);
    for (const w of secim) { if (n > hedef * 0.8) break; parcalar.push(w); n += w.length + 1; }
    while (n < hedef) { const g = harfGrup(); parcalar.push(g); n += g.length + 1; }
    parcalar = shuffle(parcalar);
    return kes(parcalar);
  };
  if (o.tur === "harf") { const p = []; let n = 0; while (n < hedef) { const g = harfGrup(); p.push(g); n += g.length + 1; } return p.join(" "); }
  if (o.tur === "kelime") return kelimeler();
  const filtre = x => uygun(x, izinli) && (!o.icerir || [...o.icerir].some(c => x.includes(c)));
  if (o.tur === "cumle") {
    const h = IC.cumleler.filter(filtre);
    if (h.length < 3) return kelimeler();
    let out = [], n = 0; while (n < hedef) { for (const c of shuffle(h)) { out.push(c); n += c.length + 1; if (n >= hedef) break; } }
    return out.join(" ");
  }
  if (o.tur === "paragraf") {
    let h = IC.paragraflar.filter(filtre);
    if (!h.length) return metin(Object.assign({}, o, { tur: "cumle" }));
    let out = [], n = 0; while (n < hedef) { for (const p of shuffle(h)) { out.push(p); n += p.length + 1; if (n >= hedef) break; } }
    let t = out.join(" ");
    if (t.length > hedef * 1.4) { const i = t.lastIndexOf(". ", Math.floor(hedef * 1.3)); if (i > hedef * 0.6) t = t.slice(0, i + 1); }
    return t;
  }
  return kelimeler();
}

/* ---------- Yazma motoru ---------- */
let S = null;
let ctx = null;
let sonBaslat = null; /* Tab: aynı alıştırmayı yeniden başlat */
function bip(tur) {
  const a = save.ayar.sesTur;
  if (a === "kapali" || (tur === "tus" && a !== "tus")) return;
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = tur === "tus" ? 1100 : 180; g.gain.value = tur === "tus" ? 0.025 : 0.05; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + (tur === "tus" ? 0.03 : 0.08)); } catch (e) {}
}
function yazBaslat(o) {
  /* o: {metin, mod:'ders'|'pratik'|'sinav', sure:saniye|null, engelle, klavye, izinli, baslik, cik:fn, bitti:fn(sonuc)} */
  yazDurdur();
  if (o.mod !== "sinav") o = Object.assign({}, o, { metin: duz(o.metin) }); /* ders/pratik: küçük harf, noktalamasız */
  if (o.mod !== "sinav") SON.metin(o.metin);
  if (o.mod === "ders" && save.ayar.duzelt && !o.hatasiz) o = Object.assign({}, o, { duzelt: true });
  if (o.duzelt) o = Object.assign({}, o, { engelle: false, hatasiz: false });
  S = Object.assign({ pos: 0, durum: [], dogru: 0, yanlis: 0, bas: null, tm: null, err: false, tusIst: {}, seri: [], sonOrnek: 0, yanlisTus: null, karisik: {} }, o);
  const kb = o.klavye;
  window._sonSayfa = null; window.scrollTo(0, 0); app.innerHTML = '<section class="panel glass">' + (o.etiket ? '<div class="muted" style="text-align:center;margin-bottom:6px">' + o.etiket + "</div>" : "") +
    '<div class="statbar"><div class="stat"><b id="sWpm">0</b><span>' + (o.mod === "sinav" ? "Net hız (k/dk)" : "Kelime / dakika") + '</span></div>' +
    '<div class="stat"><b id="sAcc">100%</b><span>Doğruluk</span></div>' +
    '<div class="stat"><b id="sTime">' + (o.sure ? sureStr(o.sure) : "0:00") + '</b><span>' + (o.sure ? "Kalan süre" : "Süre") + '</span></div>' +
    '<div class="stat"><b id="sProg">' + (o.suresiz ? "0" : "0%") + '</b><span>' + (o.suresiz ? "Kelime" : "İlerleme") + '</span></div></div>' +
    (kb ? '<div class="hint" id="hint"></div>' : '<div class="hint muted">' + (o.mod === "sinav" ? "Sınav modu: ipucu yok, hatalı tuşta durmaz." : o.kor ? "Kör mod: klavye çizimi gizli." : "") + (o.hatasiz ? " Hatasız mod: ilk hatada deneme biter." : "") + (o.duzelt ? " Düzeltme modu: hata yaparsan Backspace ya da Delete ile geri silip doğrusunu yaz. Hatalar yine sayılır." : "") + "</div>") +
    (kb && save.ayar.eller !== false && window.ellerYan ? '<div class="yazAlan"><div class="eller eYan eSol" id="eller" aria-hidden="true">' + ellerYan("sol") + '</div><div class="yazOrta">' : "") +
    '<div class="text" id="text"></div>' + (o.kaynak ? '<p class="muted kaynak" style="text-align:right;margin:6px 4px 0;font-style:italic">— ' + String(o.kaynak).replace(/</g, "&lt;") + "</p>" : "") +
    (kb && save.ayar.eller !== false && window.ellerYan ? '</div><div class="eller eYan eSag" aria-hidden="true">' + ellerYan("sag") + "</div></div>" : "") + (kb ? kbHTML() : "") +
    '<div class="btns">' + (o.suresiz ? '<button onclick="yazCik()">← Çık</button><button class="primary" onclick="suresizBitir()">■ Bitir (Esc)</button>' : '<button onclick="yazCik()">← Çık (Esc)</button>') + '<button onclick="if(sonBaslat)sonBaslat()">↻ Yeniden başla (Tab)</button></div></section>';
  window.scrollTo(0, 0); /* başka sayfadan (örn. Pratik'in altından) gelince yazma ekranı yukarıdan açılsın */
  render();
  if (window.KY) KY.basla(S);
  window.addEventListener("keydown", tusBas);
}
function yazDurdur() { if (S && S.ipT) clearTimeout(S.ipT); if (window.KY) KY.durdur(); if (typeof oyunDurdur === "function") oyunDurdur(); if (S && S.tm) clearInterval(S.tm); S = null; window.removeEventListener("keydown", tusBas); if (ZS) { clearInterval(ZS.tm); ZS = null; } window.removeEventListener("keydown", zTus); }
function yazCik() { const c = S && S.cik; yazDurdur(); (c || home)(); }
const sureStr = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function render() {
  const t = S.metin, el = $("#text");
  /* Artımlı çizim: metin uzun olunca her vuruşta tüm span'ları yeniden kurmak takılma yapıyordu.
     Span'lar bir kez kurulur, sonra yalnız sınıfı değişenler güncellenir. */
  const onc0 = S._rPos == null ? -9 : S._rPos;
  const cl = k => k < S.pos ? (S.durum[k] === 2 ? "bad" : "done") : k === S.pos ? "cur" + (S.err ? " err" : "") : "";
  if (S.pmod === "hafiza" || S._rEl !== el || !S._rSp || S._rSp.length !== t.length || el.children.length !== t.length) {
    let h = ""; const sn = new Array(t.length);
    for (let k = 0; k < t.length; k++) { sn[k] = cl(k); h += '<span class="' + sn[k] + '">' + (t[k] === " " ? "&nbsp;" : t[k]) + "</span>"; }
    el.innerHTML = h; S._rEl = el; S._rSp = Array.from(el.children); S._rCl = sn;
  } else {
    const sp = S._rSp, kl = S._rCl;
    /* yalnız imleç çevresi + önceki konum değişir; yine de güvenli olsun diye tüm sınıf dizisini karşılaştır */
    const onc = S._rPos == null ? 0 : S._rPos, lo = Math.max(0, Math.min(onc, S.pos) - 1), hi = Math.min(t.length - 1, Math.max(onc, S.pos) + 1);
    const a = hi - lo > 60 ? 0 : lo, z = hi - lo > 60 ? t.length - 1 : hi;
    for (let k = a; k <= z; k++) { const c = cl(k); if (c !== kl[k]) { kl[k] = c; sp[k].className = c; } }
  }
  S._rPos = S.pos;
  /* Kaydırma konumu için offsetTop okumak zorunlu düzen (layout) hesaplatır; satır yalnız yeni kelimeye
     geçince değişir. Bu yüzden her vuruşta değil, sözcük başında/atlamada/geri silmede okunur. */
  if (S.pmod !== "serit" && (S.pos !== onc0 + 1 || S.pos === 0 || t[S.pos - 1] === " " || S.err)) {
    const cur = el.querySelector(".cur"); if (cur) el.scrollTop = Math.max(0, cur.offsetTop - el.clientHeight / 3);
  }
  if (S.klavye) {
    /* Yönlendirmeyi azaltma: ipucuGec > 0 ise parlayan tuş ve el ancak bu kadar ms duraksayınca (ya da hatada) görünür. */
    if (S.ipT) { clearTimeout(S.ipT); S.ipT = null; }
    const bekle = S.ipucuGec && S.sonTusT && !S.err ? S.ipucuGec - (Date.now() - S.sonTusT) : 0;
    if (bekle > 0) { const ayni = S; S.ipT = setTimeout(() => { if (S === ayni) render(); }, bekle + 10); }
    const nx = bekle > 0 ? undefined : t[S.pos], hedef = nx ? keysFor(nx) : [], izin = S.izinli;
    document.querySelectorAll("#kb .key").forEach(e => {
      const k = e.dataset.k;
      e.classList.toggle("next", hedef.includes(k));
      e.classList.toggle("wrong", S.yanlisTus === k);
      e.classList.toggle("dim", !!izin && !hedef.includes(k) && !izin.includes(k) && k !== " " && !k.startsWith("Shift"));
    });
    if (window.ellerGoster) ellerGoster(nx, S.yanlisTus);
    if (nx && S.mod !== "sinav") $("#hint").innerHTML = S.yanlisTus && S.err ? hintHata(nx, S.yanlisTus) : hintFor(nx);
    else if (bekle > 0) $("#hint").innerHTML = '<span class="muted">Tuşu kendin bul; takılırsan ipucu birazdan çıkar.</span>';
  }
  if (window.KY) KY.ciz();
  istat();
}
function hizHesap() {
  const sn = S.bas ? (Date.now() - S.bas) / 1000 : 0;
  const net = S.mod === "sinav" ? Math.max(0, S.dogru - S.yanlis) : S.dogru;
  return { sn, wpm: sn > 2 ? Math.round((net / 5) / (sn / 60)) : 0 };
}
function istat() {
  if (!S) return;
  const tot = S.dogru + S.yanlis, acc = tot ? Math.round(S.dogru / tot * 100) : 100, { sn, wpm } = hizHesap();
  if (S.bas && sn - S.sonOrnek >= 2) { S.sonOrnek = sn; S.seri.push({ x: Math.round(sn), y: wpm }); }
  $("#sWpm").textContent = wpm; $("#sAcc").textContent = acc + "%";
  $("#sTime").textContent = S.sure ? sureStr(Math.max(0, S.sure - sn)) : sureStr(sn);
  $("#sProg").textContent = S.suresiz ? Math.round(S.dogru / 5) : Math.round(S.pos / S.metin.length * 100) + "%";
  if (S.sure && sn >= S.sure) bitir();
}
function tusBas(e) {
  if (!S || !$("#modal").classList.contains("hidden")) return;
  if (e.key === "Escape") { if (S.suresiz) suresizBitir(); else yazCik(); return; }
  if (e.key === "Tab") { e.preventDefault(); if (sonBaslat) sonBaslat(); return; }
  if (S.duzelt && (e.key === "Backspace" || e.key === "Delete") && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    if (!S.bas || S.pos <= 0) return;
    S.pos--; if (S.durum[S.pos] === 1) S.dogru--; S.durum[S.pos] = 0; S.silme = (S.silme || 0) + 1; S.err = false; S.yanlisTus = null;
    if (typeof aeHazir === "function") aeHazir().sonDogru = false;
    render(); return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
  e.preventDefault();
  if (S.pos >= S.metin.length) return; /* düzeltme modunda sonda kalan hata: önce geri sil */
  if (!S.bas) { S.bas = Date.now(); S.tm = setInterval(istat, 250); }
  S.sonTusT = Date.now();
  const want = S.metin[S.pos], dogru = trLower(e.key) === trLower(want); /* büyük/küçük harf önemsiz */
  if (window.KY && !S.duzelt) KY.tus(S, trLower(e.key), dogru);
  if (window.analizTus) analizTus(want, dogru);
  const ist = S.tusIst[trLower(want)] || (S.tusIst[trLower(want)] = { n: 0, w: 0 }); ist.n++;
  const tuşEl = keyEl(trLower(e.key));
  if (tuşEl) { tuşEl.classList.add("press"); setTimeout(() => tuşEl.classList.remove("press"), 110); }
  if (dogru) { S.dogru++; S.durum[S.pos] = 1; S.pos++; S.err = false; S.yanlisTus = null; bip("tus"); }
  else {
    S.yanlis++; ist.w++; bip("hata"); S.yanlisTus = trLower(e.key);
    const kk = trLower(want) + ">" + trLower(e.key); S.karisik[kk] = (S.karisik[kk] || 0) + 1;
    if (S.hatasiz) { S.hataBitti = true; bitir(); return; }
    if (S.engelle) S.err = true; else { S.durum[S.pos] = 2; S.pos++; S.err = false; }
  }
  if (S.suresiz && S.ek && S.metin.length - S.pos < 160) suresizUzat();
  if (S.pos >= S.metin.length) { if (S.duzelt && S.durum.some(d => d === 2)) { render(); return; } bitir(); return; }
  render();
}
/* Süresiz pratik: süre dolmaz; metin bitmeye yaklaşınca yenisi eklenir, kişi Bitir/Esc deyince sonuç çıkar. */
function suresizUzat() {
  let ek = ""; try { ek = duz(S.ek() || ""); } catch (e) {}
  ek = ek.replace(/\s+/g, " ").trim(); if (!ek) return;
  S.metin += " " + ek; S._pmSon = null; /* render span'ları yeniden kurar (uzunluk değişti) */
}
function suresizBitir() {
  if (!S) return;
  if (!S.bas || S.dogru + S.yanlis === 0) { yazCik(); return; }
  bitir();
}
function bitir() {
  if (!S) return;
  const tot = S.dogru + S.yanlis, acc = tot ? Math.round(S.dogru / tot * 100) : 100;
  const { sn, wpm } = hizHesap();
  save.toplamVurus = (save.toplamVurus || 0) + tot; if (S.silme) save.toplamSilme = (save.toplamSilme || 0) + S.silme;
  const sonuc = { hatali: Object.keys(S.tusIst).filter(k => S.tusIst[k].w > 0 && k !== " ").sort((a, b) => S.tusIst[b].w - S.tusIst[a].w).slice(0, 3), hataBitti: !!S.hataBitti, silme: S.silme || 0, acc, wpm, sn: Math.round(sn), dogru: S.dogru, yanlis: S.yanlis, seri: S.seri.concat([{ x: Math.round(sn), y: wpm }]) };
  /* tuş istatistiği */
  const gun = dayStr(new Date()); save.tusGun = save.tusGun || {}; const tg = save.tusGun[gun] || (save.tusGun[gun] = {}); save.karisik = save.karisik || {};
  Object.keys(S.tusIst).forEach(k => { const t = save.tus[k] || (save.tus[k] = { n: 0, w: 0 }); t.n += S.tusIst[k].n; t.w += S.tusIst[k].w; const d = tg[k] || (tg[k] = { n: 0, w: 0 }); d.n += S.tusIst[k].n; d.w += S.tusIst[k].w; });
  Object.keys(S.karisik).forEach(k => { save.karisik[k] = (save.karisik[k] || 0) + S.karisik[k]; });
  Object.keys(save.tusGun).sort().slice(0, -45).forEach(k => delete save.tusGun[k]);
  gunEkle();
  if (window.KY) KY.bitir(S, sonuc);
  const ak = window.analizBitir ? analizBitir(S) : null;
  const b = S.bitti; yazDurdur();
  if (b) b(sonuc);
  if (window.KY) KY.modalEk();
  if (ak) ak();
  store();
}

/* ---------- Pencere ---------- */
function modal(html) { $("#modalBox").innerHTML = html; $("#modal").classList.remove("hidden"); }
function modalKapat() { $("#modal").classList.add("hidden"); }
function grafik(nok, o) {
  o = Object.assign({ w: 460, h: 130, birim: "", renk: "#cfdcff" }, o);
  if (!nok || nok.length < 2) return '<p class="muted">Grafik için biraz daha veri gerekiyor.</p>';
  const W = o.w, H = o.h, pad = 28, xs = nok.map(p => p.x), ys = nok.map(p => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs) || 1, y1 = Math.max(o.ymax || 0, Math.max(...ys), 1), y0 = o.ymin != null ? o.ymin : 0;
  const px = x => pad + (x1 === x0 ? 0 : (x - x0) / (x1 - x0)) * (W - pad - 8), py = y => H - 20 - (y - y0) / ((y1 - y0) || 1) * (H - 34);
  const yol = nok.map((p, i) => (i ? "L" : "M") + px(p.x).toFixed(1) + " " + py(p.y).toFixed(1)).join(" ");
  const alan = yol + " L" + px(x1).toFixed(1) + " " + (H - 20) + " L" + px(x0).toFixed(1) + " " + (H - 20) + " Z";
  return '<svg viewBox="0 0 ' + W + " " + H + '" style="width:100%;height:auto"><path d="' + alan + '" fill="' + o.renk + '" opacity=".12"/><path d="' + yol + '" fill="none" stroke="' + o.renk + '" stroke-width="2" stroke-linejoin="round"/>' +
    nok.map(p => '<circle cx="' + px(p.x).toFixed(1) + '" cy="' + py(p.y).toFixed(1) + '" r="2.6" fill="' + o.renk + '"/>').join("") +
    '<text x="4" y="' + (py(y1) + 4) + '" fill="#9aa3b8" font-size="10">' + Math.round(y1) + o.birim + '</text><text x="4" y="' + (H - 18) + '" fill="#9aa3b8" font-size="10">' + Math.round(y0) + o.birim + '</text>' +
    (o.etiket ? '<text x="' + (W - 6) + '" y="' + (H - 4) + '" fill="#9aa3b8" font-size="10" text-anchor="end">' + o.etiket + "</text>" : "") + "</svg>";
}
function sonucKutu(s, net) { return (s.seri && s.seri.length > 2 ? '<div style="margin:6px 0 0"><div class="muted" style="font-size:.8rem;text-align:left">Hızın boyunca (k/dk)</div>' + grafik(s.seri, { h: 90, etiket: "saniye" }) + "</div>" : "") +  '<div class="res"><div><b>' + s.wpm + "</b>" + (net ? "net k/dk" : "k/dk") + "</div><div><b>" + s.acc + "%</b>doğruluk</div><div><b>" + s.sn + " sn</b>süre</div></div>"; }

/* ---------- Gezinme ---------- */
const SAYFALAR = [["home", "Ana sayfa"], ["dersler", "Dersler"], ["test", "Hız testi"], ["pratik", "Pratik"], ["oyunlar", "Oyunlar"], ["zabit", "Zabıt provası"], ["analiz", "Analiz"], ["profil", "Profil"], ["ayarlar", "Ayarlar"]];
let aktif = "home";
function gezin(ad) { window._sayfaUst = true; aktif = ad; modalKapat(); yazDurdur(); window[ad](); }
function nav() {
  $("#nav").innerHTML = '<div class="logo" onclick="gezin(\'home\')">⌨ 10 Parmak <span>Klavye Öğren</span></div>' +
    SAYFALAR.map(([k, t]) => '<button class="tab' + (k === aktif ? " on" : "") + '" title="Kısayol: ' + (SAYFALAR.findIndex(x => x[0] === k) + 1) + '" onclick="gezin(\'' + k + '\')">' + t + "</button>").join("");
}
function sayfa(ad, html) {
  /* Aynı sayfa içinde yeniden çizimde (ayar değişimi vb.) kaydırma konumu korunur; sayfa değişince başa dönülür */
  const ayni = window._sonSayfa === ad && !window._sayfaUst, y = window.scrollY;
  window._sonSayfa = ad; window._sayfaUst = false;
  aktif = ad; nav(); app.innerHTML = html;
  if (ayni) window.scrollTo(0, y); else window.scrollTo(0, 0);
}

/* ---------- Ana sayfa ---------- */
function seviyeKapi() { return !save.seviye && !save.atladi; }
function home() {
  const ilk = ALL.findIndex(l => !save.done[l.id] && acik(ALL.indexOf(l)));
  const siradaki = ilk < 0 ? 0 : ilk;
  let h = '<section class="hero glass panel"><h1>Klavyeye bakmadan yazmayı öğren</h1>';
  if (seviyeKapi()) {
    h += '<p class="muted">Önce kısa bir seviye tespiti yapalım. Sonuca göre dersler doğru yerden başlar.</p>' +
      '<div class="btns"><button class="primary" onclick="seviyeBaslat()">Seviye tespitini başlat</button><button onclick="atla()">Baştan başla</button></div>';
  } else {
    const L = ALL[siradaki];
    h += '<p class="muted">' + (save.seviye ? "Seviyen: <b>" + save.seviye.ad + "</b> (" + save.seviye.wpm + " k/dk). " : "") + "Sıradaki ders: " + L.bolum.baslik + " › " + L.baslik + "</p>" +
      '<div class="btns"><button class="primary" onclick="dersAc(' + siradaki + ')">Devam et</button><button onclick="seviyeBaslat()">Seviye tespitini tekrarla</button></div>';
  }
  h += "</section>";
  if (!seviyeKapi()) h += '<section class="panel glass"><h2>Bugün için öneri</h2><div class="list">' + oneriHTML() + "</div></section>";
  h += '<div class="cards">' +
    kart("dersler", "Dersler", "Adım adım, sıfırdan başlayarak.") + kart("test", "Hız testi", "Kelime/dakika ve doğruluğunu ölç.") +
    kart("pratik", "Pratik", "Serbest ve zayıf tuşlara özel çalışma.") + kart("zabit", "Zabıt provası", "Sınav koşullarında deneme.") + "</div>";
  const bitenSayi = Object.keys(save.done).length;
  h += '<section class="panel glass"><h2>İlerleme</h2><p class="muted">' + bitenSayi + " / " + ALL.length + " ders tamamlandı</p>";
  if (save.gecmis.length) {
    h += "<table><tr><th>Ne</th><th>Hız</th><th>Doğruluk</th><th>Tarih</th></tr>" +
      save.gecmis.slice(0, 6).map(g => "<tr><td>" + g.ad + "</td><td>" + g.wpm + " k/dk</td><td>" + g.acc + "%</td><td>" + new Date(g.t).toLocaleDateString("tr-TR") + "</td></tr>").join("") + "</table>";
  } else h += '<p class="muted">Henüz kayıt yok. İlk dersinle başla.</p>';
  sayfa("home", h + "</section>");
}
function kart(k, t, a) { return '<div class="card glass" onclick="gezin(\'' + k + '\')"><b>' + t + '</b><span class="muted">' + a + "</span></div>"; }
function atla() { save.atladi = true; store(); gezin("dersler"); }

/* ---------- Dersler ---------- */
function dersler() {
  let h = seviyeKapi() ? '<section class="panel glass"><h2>Önce seviye tespiti</h2><p class="muted">Kısa bir testle hangi dersten başlaman gerektiğini bulalım. İstersen atlayıp 1. dersten de başlayabilirsin.</p><div class="btns" style="justify-content:flex-start"><button class="primary" onclick="seviyeBaslat()">Seviye tespitini başlat</button><button onclick="atla()">Baştan başla</button></div></section>' : "";
  h = '<section class="panel glass"><h2>Verimli öğrenmenin 4 kuralı</h2><p class="muted" style="line-height:1.6">1) Önce doğruluk, hız sonra gelir. 2) Klavyeye değil ekrana bak. 3) Günde 15-20 dakika, bir ya da iki seans: uzun tek seanstan çok daha etkilidir. 4) Her tuştan sonra parmağını ana sıradaki yerine döndür, ritmin eşit olsun.</p></section>' + h;
  IC.bolumler.forEach(b => {
    h += '<h2 class="sec">' + b.baslik + "<small>" + (b.aciklama || "") + '</small></h2><div class="list">';
    ALL.forEach((L, i) => {
      if (L.bolum !== b) return;
      const ac = acik(i), d = save.done[L.id], atl = !d && i < baslangic();
      h += '<div class="row glass' + (ac ? "" : " locked") + (d ? " ok" : "") + '" ' + (ac ? 'onclick="dersAc(' + i + ')"' : "") + ">" +
        '<div class="no">' + (d ? "✓" : L.no) + '</div><div class="t">' + L.baslik + "<small>" + ({ harf: "Tuş alıştırması", kelime: "Kelimeler", cumle: "Cümleler", paragraf: "Paragraf" }[L.tur] || "") + (L.hedef ? " • hedef " + L.hedef + " k/dk" : "") + "</small></div>" +
        (L.yeni ? '<div class="keys">' + [...L.yeni].join(" ").toUpperCase() + "</div>" : "") +
        '<div class="st">' + (d ? d.wpm + " k/dk • %" + d.acc : atl ? "atlandı" : ac ? "" : "🔒") + "</div></div>";
    });
    h += "</div>";
  });
  sayfa("dersler", h);
}
function dersAc(i) {
  if (!acik(i)) return;
  const L = ALL[i], kalan = adimKalan(i);
  sayfa("dersler", '<section class="panel glass" style="text-align:center"><div class="muted">' + L.bolum.baslik + " • Ders " + L.no + "</div><h1>" + L.baslik + "</h1>" +
    (L.yeni ? '<div class="big" style="letter-spacing:10px;margin:8px 0">' + [...L.yeni].join(" ").toUpperCase() + "</div>" : "") +
    "<p>" + (L.ipucu || "") + "</p>" + (L.bilgi ? '<div class="hint" style="text-align:left;margin:10px 0;line-height:1.55"><b>Teknik not:</b> ' + L.bilgi + "</div>" : "") + '<p class="muted">Parlayan tuşa, belirtilen parmakla bas. Geçmek için en az %' + save.ayar.esik + " doğruluk gerekir" + (L.kapi && L.hedef ? " ve en az " + hedefMin(L) + " k/dk hız" : "") + ". Önce doğruluk, hız kendiliğinden gelir.</p>" +
    (kalan ? '<p class="muted">Bu dersi ' + (kalan + 1) + ". adımda bırakmıştın.</p>" : "") +
    '<div class="btns"><button onclick="gezin(\'dersler\')">← Geri</button>' + (kalan ? '<button onclick="dersBaslat(' + i + ',0)">Baştan başla</button><button class="primary" onclick="dersBaslat(' + i + ')">Kaldığın yerden devam (Adım ' + (kalan + 1) + ")</button>" : '<button class="primary" onclick="dersBaslat(' + i + ')">Başla</button>') + "</div></section>");
}
const hedefMin = L => Math.round(L.hedef * 0.8);
/* Genişleyen aralıklı tekrar: ders geçildikten sonra 1, 3, 7, 14, 30 gün sonra tekrar önerilir.
   Zamanı gelmiş tekrar başarılıysa bir sonraki aralığa geçilir; erken tekrar aralığı değiştirmez.
   Yalnızca yeni tuş öğreten ve kapı derslerinde (geri kalanlar zaten bunları içerir). Eski kayıtlarda r yok = 0. */
const TEKRAR_GUN = [1, 3, 7, 14, 30];
function tekrarSeviye(eski) {
  if (!eski) return 0;
  const r = eski.r || 0, gun = eski.t ? (Date.now() - eski.t) / 864e5 : 0;
  return gun >= TEKRAR_GUN[Math.min(r, TEKRAR_GUN.length - 1)] ? Math.min(r + 1, TEKRAR_GUN.length - 1) : r;
}
function tekrarZamani() {
  return ALL.map((l, i) => ({ l, i, d: save.done[l.id] }))
    .filter(x => x.d && x.d.t && (x.l.yeni || x.l.kapi) && !x.l.bolum.serbest)
    .map(x => Object.assign(x, { gun: Math.floor((Date.now() - x.d.t) / 864e5), gecikme: (Date.now() - x.d.t) / 864e5 / TEKRAR_GUN[Math.min(x.d.r || 0, TEKRAR_GUN.length - 1)] }))
    .filter(x => x.gecikme >= 1).sort((a, b) => b.gecikme - a.gecikme);
}
function bugunSn() { const b = dayStr(new Date()); return save.gecmis.filter(g => dayStr(new Date(g.t)) === b).reduce((n, g) => n + (g.sn || 0), 0); }
/* Ders içi adımlar: yeni tuşlar önce tek başına, sonra kelimede, en son ders metninde (parçadan bütüne). */
function dersAdimlari(L) {
  const m = o => metin(Object.assign({}, L, o));
  if (L.zayif) {
    const z = zayifTuslar().map(x => x.k).filter(k => !L.izinli || L.izinli.includes(k)).slice(0, 4).join("");
    return [{ ad: "Zayıf tuşlarına özel" + (z ? " (" + [...z].join(" ").toUpperCase() + ")" : ""), metin: m({ yeni: z }) }];
  }
  if (L.yeni && L.tur === "harf") {
    /* Tek harfli derste "zzzz" yerine ana sıradan uzanma: fzj jzf (parmak yerine dönmeyi öğretir) */
    const A = [{ ad: "Tuşları tanı (yavaş, ritimli)", metin: m({ izinli: [...L.yeni].length < 2 ? L.yeni + "fj" : L.yeni, uzunluk: 40 }) }];
    if (/\p{L}/u.test(L.yeni)) A.push({ ad: "Gerçek kelime ve cümlelerde kullan", metin: m({ tur: "kelime", uzunluk: 70 }) });
    A.push({ ad: "Ders alıştırması", metin: m({}) });
    return A;
  }
  return [{ ad: "Ders alıştırması", metin: m({}) }];
}
/* Yönlendirmeyi azaltma (motor öğrenmede "yönlendirme hipotezi"; Yechiam ve ark. 2003): her tuşta hazır ipucu
   bağımlılık yapar, öğrenci klavyeye/ipucuna bakmaya geri döner. İlerledikçe ipucu ancak duraksayınca gelir. */
function ipucuGecikme(L, a, adimSayisi) {
  if (save.ayar.ipucuSoldur === false || (adimSayisi > 1 && a === 0)) return 0;
  const b = L.bolum.id, gecmis = !!save.done[L.id];
  if (b === "a" || b === "b") return gecmis ? 900 : 0;
  if (b === "g" || b === "h") return 1500;
  return gecmis ? 1200 : 700;
}
/* Ders içi adım kaydı: save.adim[dersId] = sıradaki adım (0 tabanlı). Ders geçilince silinir; Drive'a save ile gider. */
function adimKalan(i) {
  const L = ALL[i], a = save.adim && save.adim[L.id];
  return a > 0 && a < dersAdimlari(L).length ? a : 0;
}
function adimKaydet(L, a) {
  save.adim = save.adim || {};
  if (a > 0) save.adim[L.id] = a; else delete save.adim[L.id];
  store();
}
function dersBaslat(i, a) {
  a = a === undefined ? adimKalan(i) : a; const L = ALL[i], A = dersAdimlari(L), st = A[a], son = a === A.length - 1;
  adimKaydet(L, a);
  sonBaslat = () => dersBaslat(i, a);
  yazBaslat({ metin: st.metin, ipucuGec: ipucuGecikme(L, a, A.length), etiket: A.length > 1 ? "Adım " + (a + 1) + "/" + A.length + ": " + st.ad : "", mod: "ders", engelle: save.ayar.hataDur, klavye: save.ayar.klavye, izinli: L.izinli, cik: () => dersAc(i),
    bitti: s => {
      if (!son) {
        const iyi = s.acc >= 80;
        if (iyi) adimKaydet(L, a + 1);
        modal('<div class="big">' + (iyi ? "✓" : "↻") + "</div><h2>Adım " + (a + 1) + " bitti</h2>" + sonucKutu(s) +
          '<p class="muted">' + (iyi ? "Güzel. Sıradaki adımda yeni tuşlar daha gerçek bir metinde olacak." : "Bu adımı biraz daha yavaş ve dikkatli tekrar edelim.") + "</p>" +
          '<div class="btns"><button onclick="modalKapat();dersBaslat(' + i + "," + a + ')">Tekrar</button>' + (iyi ? '<button class="primary" onclick="modalKapat();dersBaslat(' + i + "," + (a + 1) + ')">Sonraki adım →</button>' : "") + "</div>");
        return;
      }
      const dogru = s.acc >= save.ayar.esik, hizli = !(L.kapi && L.hedef) || s.wpm >= hedefMin(L), gecti = dogru && hizli, eski = save.done[L.id];
      if (gecti) { if (save.adim) delete save.adim[L.id]; }
      if (gecti) save.done[L.id] = { acc: Math.max(s.acc, eski ? eski.acc : 0), wpm: Math.max(s.wpm, eski ? eski.wpm : 0), t: Date.now(), r: tekrarSeviye(eski) };
      gecmisEkle({ ad: "Ders: " + L.baslik, wpm: s.wpm, acc: s.acc, sn: s.sn });
      const sonraki = i + 1 < ALL.length, uzun = bugunSn() >= 1500;
      modal('<div class="big">' + (gecti ? "✓" : "↻") + "</div><h2>" + (gecti ? "Ders tamamlandı" : "Biraz daha deneyelim") + "</h2>" + sonucKutu(s) +
        (!dogru ? '<p class="muted">Geçmek için %' + save.ayar.esik + " doğruluk gerekir. Hızı bırak, önce hatasız yazmaya odaklan.</p>" : "") +
        (dogru && !hizli ? '<p class="muted">Doğruluğun yeterli. Bu derste ayrıca en az ' + hedefMin(L) + " k/dk gerekiyor: ritmini koruyup biraz hızlan.</p>" : "") +
        (!gecti && s.hatali && s.hatali.length ? '<p class="muted">En çok hata yaptığın tuşlar: <b>' + s.hatali.map(k => k.toUpperCase()).join(", ") + "</b></p>" : "") +
        (L.hedef ? '<p class="muted">Hedef hız: ' + L.hedef + " k/dk " + (s.wpm >= L.hedef ? "✓ ulaştın" : "(henüz değil)") + "</p>" : "") +
        (uzun ? '<p class="muted">Bugün 25 dakikadan fazla çalıştın. Kısa ve sık çalışmak uzun seanstan daha iyi öğretir; dinlen, yarın devam et.</p>' : "") +
        '<div class="btns"><button onclick="modalKapat();dersBaslat(' + i + "," + (A.length - 1) + ')">Tekrar</button>' +
        (gecti && sonraki ? '<button class="primary" onclick="modalKapat();dersAc(' + (i + 1) + ')">Sonraki ders →</button>' : "") +
        '<button onclick="gezin(\'dersler\')">Dersler</button></div>');
    } });
}

/* ---------- Seviye tespiti ---------- */
function seviyeBaslat() {
  sayfa("dersler", '<section class="panel glass" style="text-align:center"><h1>Seviye tespiti</h1><p>Aşağıdaki kısa metni bildiğin kadar hızlı ve doğru yaz. Klavye çizimi gizli olacak. Büyük/küçük harf ve noktalama yok, sadece küçük harfler. Hatalı tuşta durmaz. Süre 2 dakika; metin bitince test de biter.</p>' +
    '<p class="muted">Hiç bilmiyorsan sorun değil: bildiğin kadar yaz ya da baştan başla.</p>' +
    '<div class="btns"><button onclick="gezin(\'home\')">← Geri</button><button class="primary" onclick="seviyeYaz()">Başla</button></div></section>');
}
/* Seviye testi metni: küçük harf, noktalamasız, 2 dakikada bitmeyecek uzunlukta (~1800 karakter). */
/* Bir konunun paragrafları sırasıyla gelir (test-metin.js), metin anlamlı bir bütündür. */
function seviyeMetniUret() { return testMetni(1800); }
function seviyeYaz() {
  sonBaslat = seviyeYaz;
  yazBaslat({ metin: seviyeMetniUret(), duyarsiz: true, mod: "sinav", sure: 120, engelle: false, klavye: false, cik: () => gezin("home"),
    bitti: s => {
      const sv = IC.seviyeler.find(x => s.wpm >= x.wpm && s.acc >= x.acc) || IC.seviyeler[IC.seviyeler.length - 1];
      save.seviye = { wpm: s.wpm, acc: s.acc, ad: sv.ad, id: sv.id }; save.atladi = false;
      gecmisEkle({ ad: "Seviye tespiti", wpm: s.wpm, acc: s.acc, sn: s.sn });
      const L = ALL[idxOf(sv.id)] || ALL[0];
      modal("<h2>Seviyen: " + sv.ad + "</h2>" + sonucKutu(s, true) + "<p>Dersler <b>" + L.bolum.baslik + " › " + L.baslik + "</b> noktasından başlıyor. Öncesindeki dersler de açık, istersen tekrar edebilirsin.</p>" +
        '<div class="btns"><button class="primary" onclick="gezin(\'dersler\')">Derslere git</button></div>');
    } });
}

/* ---------- Hız testi ---------- */
let testSec = { sure: 60, konu: "" };
function test() {
  const H = (b, h) => "<label><span>" + b + "</span>" + h + "</label>";
  sayfa("test", '<section class="panel glass"><h1>Hız testi</h1><p class="muted">Süre dolana kadar yaz. Metin bir konudaki paragraflardan oluşur. Klavye çizimi görünmez, hatalı tuşta durmaz. Sonuç net hızdır (hatalar düşülür).</p><div class="form">' +
    H("Süre", segT("testSec.sure", [[30, "30 sn"], [60, "1 dk"], [180, "3 dk"], [300, "5 dk"]], testSec.sure)) +
    H("Konu", segT("testSec.konu", [["", "Karışık"]].concat(anlamliKonular().filter(k => k.paragraflar.length > 1).map(k => [k.ad.replace(/'/g, ""), k.ad])), testSec.konu)) +
    '</div><div class="btns"><button class="primary" onclick="testBaslat()">Başla</button></div></section>');
}
function segT(yol, sec, deger) { return '<div class="seg">' + sec.map(([v, t]) => '<button class="' + (v === deger ? "on" : "") + '" onclick="' + yol + '=' + (typeof v === "string" ? "\'" + v + "\'" : v) + ';test()">' + t + "</button>").join("") + "</div>"; }
function testBaslat() {
  sonBaslat = testBaslat;
  yazBaslat({ anahtar: "test|" + testSec.sure + "|paragraf", metin: testMetni(Math.max(400, testSec.sure * 9), testSec.konu), mod: "sinav", sure: testSec.sure, engelle: false, klavye: false, cik: test,
    bitti: s => { gecmisEkle({ ad: "Hız testi", wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Test bitti", s, "testBaslat()", "test"); } });
}
function sonucModal(baslik, s, tekrar, don, ek) {
  modal("<h2>" + baslik + "</h2>" + sonucKutu(s, true) + '<p class="muted">Doğru: ' + s.dogru + " • Yanlış: " + s.yanlis + "</p>" + (ek || "") +
    '<div class="btns"><button class="primary" onclick="modalKapat();' + tekrar + '">Tekrar</button><button onclick="gezin(\'' + don + '\')">Geri dön</button></div>');
}

/* ---------- Pratik ---------- */
let pr = { tur: "paragraf", hedef: "sure", sure: 60, kelime: 25, izinli: true, hata: "dur", kor: false, sayi: false, kat: "", alTur: "", alUz: "orta" };
function zayifTuslar() {
  return Object.keys(save.tus).filter(k => save.tus[k].n >= 8 && k !== " " && /[\p{L}\p{N}]/u.test(k))
    .map(k => ({ k, oran: save.tus[k].w / save.tus[k].n })).filter(x => x.oran > 0.05).sort((a, b) => b.oran - a.oran).slice(0, 5);
}
function pratik() {
  if (!pr._ayar) { pr._ayar = true; if (typeof save.ayar.pratikSure === "number") pr.sure = save.ayar.pratikSure; }
  const z = zayifTuslar();
  const sg = (yol, sec, d) => '<div class="seg">' + sec.map(([v, t]) => '<button class="' + (v === d ? "on" : "") + '" onclick="' + yol + '=' + (typeof v === "string" ? "\'" + v + "\'" : v) + ';pratik()">' + t + "</button>").join("") + "</div>";
  const H = (b, h, a) => "<label><span>" + b + (a ? "<small>" + a + "</small>" : "") + "</span>" + h + "</label>";
  const kats = window.PA ? PA.konular() : (IC.pratikKategorileri || []).filter(c => c.id !== "kelimeler"), ozel = pr.tur === "ozel", alinti = pr.tur === "alinti" && !!window.ALINTILAR;
  const sureSec = [[15, "15 sn"], [30, "30 sn"], [60, "1 dk"], [120, "2 dk"], [300, "5 dk"], [0, "Metin bitene kadar"], [-1, "Süresiz (ben bitirene kadar)"]];
  const uretilen = !ozel && !alinti && !pr.kat;
  sayfa("pratik", '<section class="panel glass"><h1>Pratik</h1><p class="muted">Serbest çalışma. İçeriği, hedefi ve zorluğu sen seç.</p><div class="form">' +
    H("İçerik", sg("pr.tur", [["paragraf", "Paragraflar"], ["cumle", "Cümleler"]].concat(window.ALINTILAR ? [["alinti", "Kitap ve alıntılar"]] : []).concat([["ozel", "Kendi metnim"]]), pr.tur)) +
    (ozel ? '<div style="padding:6px 0"><textarea id="ozelMetin" rows="5" placeholder="Çalışmak istediğin metni buraya yapıştır (en çok 3000 karakter). Büyük harfler küçültülür, noktalama işaretleri otomatik çıkarılır." style="width:100%;font:inherit;color:var(--text);background:rgba(0,0,0,.25);border:1px solid var(--border);border-radius:12px;padding:10px" oninput="save.ozelMetin=this.value.slice(0,3000)" onchange="store()">' + (save.ozelMetin || "").replace(/</g, "&lt;") + "</textarea></div>" : "") +
    (alinti ? H("Tür", sg("pr.alTur", ALINTILAR.turler.map(t => [t.id, t.ad]), pr.alTur), "Telifsiz klasikler, atasözleri, deyimler; kaynağı metnin altında") +
      H("Uzunluk", sg("pr.alUz", [["kisa", "Kısa"], ["orta", "Orta"], ["uzun", "Uzun"]], pr.alUz), "Metin bitince deneme biter") : "") +
    (kats.length && !ozel && !alinti ? H("Konu", sg("pr.kat", [["", "Karışık"]].concat(kats.map(c => [c.id, c.ad])), pr.kat), "Seçilen konudan art arda anlamlı paragraflar gelir") : "") +
    (alinti ? "" : H("Hedef", sg("pr.hedef", [["sure", "Süre"], ["kelime", "Kelime sayısı"]], pr.hedef)) +
    (pr.hedef === "sure" ? H("Süre", sg("pr.sure", sureSec, pr.sure), pr.sure === -1 ? "Süre dolmaz, sayaç yukarı sayar. Metin bitince yenisi gelir. Bitirmek için Bitir düğmesi ya da Esc" : "Varsayılan süreyi Ayarlar'dan seçebilirsin") : H("Kelime", sg("pr.kelime", [[25, "25 kelime"], [50, "50 kelime"]], pr.kelime)))) +
    (uretilen ? H("Tuşlar", sg("pr.izinli", [[true, "Öğrendiklerim"], [false, "Tüm harfler"]], pr.izinli), pr.izinli ? (window.PA && !PA.yeterli(ogrenilenIzin()) ? "Açtığın harfler: " + [...new Set(ogrenilenIzin())].filter(c => /\p{L}/u.test(c)).join(" ") + ". Bu harflerle tam paragraf henüz kurulamıyor; yalnız bu harflerle yazılabilen gerçek kelime ve kısa ifadeler gelir." : "Yalnız açtığın harflerle yazılabilen cümleler gelir; öğrenmediğin harf çıkmaz.") : "Bütün harfler; öğrenmediğin harfler de çıkar") : "") +
    H("Hata olursa", sg("pr.hata", [["devam", "Devam et"], ["dur", "Doğrusuna kadar dur"], ["duzelt", "Hatamı düzeltmeme izin ver"], ["hatasiz", "Hatasız (ilk hatada biter)"]], pr.hata)) +
    H("Kör mod", sg("pr.kor", [[false, "Kapalı"], [true, "Açık"]], pr.kor), "Klavye çizimi ve parmak ipucu gizlenir") +
    '</div><div class="btns"><button class="primary" onclick="pratikBaslat()">Başla (Enter)</button></div></section>' +
    '<section class="panel glass"><h2>Zayıf tuşlarım</h2>' + (z.length
      ? '<p class="muted">En çok hata yaptığın tuşlar: <b>' + z.map(x => x.k.toUpperCase() + " (%" + Math.round(x.oran * 100) + ")").join(", ") + '</b>. Bu harfleri bolca içeren anlamlı cümleler gelir.</p><div class="btns" style="justify-content:flex-start"><button class="primary" onclick="zayifBaslat()">Bu tuşlara özel çalış</button></div>'
      : '<p class="muted">Biraz daha yazdıkça hata yaptığın tuşlar burada çıkar.</p>') + "</section>" +
    (window.AN ? AN.html() : "") + (window.KY ? KY.rekorlarHTML() : ""));
}
function ogrenilenIzin() {
  /* Yalnız gerçekten öğrenilmiş harfler: tamamlanan en ileri dersin harfleri (sıradaki dersin yeni harfi DAHİL DEĞİL).
     Seviye tespitiyle ileriden başlayan kişi için başladığı dersten önceki dersin harfleri bilinir sayılır. */
  let en = -1; ALL.forEach((l, i) => { if (save.done[l.id] && i > en) en = i; });
  const b = baslangic(); if (b - 1 > en) en = b - 1;
  return ALL[Math.max(0, Math.min(ALL.length - 1, en))].izinli;
}
function temizMetin(t) { return duz(String(t || "").slice(0, 6000)).slice(0, 3000).trim(); }
function zenginlestir(m, sayi) {
  if (!sayi) return m;
  return m.split(" ").map(w => Math.random() < 0.14 ? w + " " + String(Math.floor(Math.random() * (Math.random() < 0.5 ? 100 : 10000))) : w).join(" ");
}
function pratikBaslat() {
  sonBaslat = pratikBaslat;
  if (pr.tur === "alinti" && window.ALINTILAR) return alintiBaslat();
  const ozel = pr.tur === "ozel", kelimeMod = pr.hedef === "kelime", suresiz = !kelimeMod && pr.sure === -1;
  let izin = (pr.kat || ozel) ? null : pr.izinli ? ogrenilenIzin() : null;
  const uz = kelimeMod ? pr.kelime * 9 : (suresiz ? 600 : pr.sure ? Math.max(400, pr.sure * 8) : 250);
  const uret = () => pr.kat && window.PA ? PA.metin({ tur: "paragraf", konu: pr.kat, uzunluk: 600 })
    : pr.kat ? shuffle(IC.pratikKategorileri.find(c => c.id === pr.kat).metinler).join(" ")
    : ozel ? temizMetin(save.ozelMetin)
    : metin({ tur: pr.tur === "cumle" ? "cumle" : "paragraf", izinli: izin, uzunluk: 600, pratik: true });
  let m;
  if (ozel) { m = temizMetin(save.ozelMetin); if (m.length < 5) { modal('<h2>Önce metin yapıştır</h2><p class="muted">"Kendi metnim" için en az birkaç kelimelik bir metin gerekiyor.</p><div class="btns"><button class="primary" onclick="modalKapat()">Tamam</button></div>'); return; } }
  else if (pr.kat && window.PA) m = PA.metin({ tur: "paragraf", konu: pr.kat, uzunluk: uz });
  else if (pr.kat) { const k = IC.pratikKategorileri.find(c => c.id === pr.kat); m = ""; while (m.length < uz) m += (m ? " " : "") + shuffle(k.metinler).join(" "); }
  else m = metin({ tur: pr.tur === "cumle" ? "cumle" : "paragraf", izinli: izin, uzunluk: uz, pratik: true });
  if (kelimeMod) m = m.split(" ").slice(0, pr.kelime).join(" ");
  else if (!ozel && !suresiz && m.length > uz * 1.3) { m = m.slice(0, Math.floor(uz * 1.3)); const i = m.lastIndexOf(" "); if (i > 20) m = m.slice(0, i); }
  if (kelimeMod) m = m.split(" ").slice(0, pr.kelime).join(" ");
  const etiket = "Pratik" + (kelimeMod ? " · " + pr.kelime + " kelime" : suresiz ? " · süresiz" : pr.sure ? " · " + pr.sure + " sn" : "") + (pr.hata === "hatasiz" ? " · hatasız" : pr.hata === "duzelt" ? " · düzeltmeli" : "") + (pr.kor ? " · kör" : "");
  yazBaslat({ anahtar: "pr|" + (pr.kat || pr.tur) + "|" + (kelimeMod ? "k" + pr.kelime : pr.sure) + (pr.hata === "devam" ? "|d" : pr.hata === "duzelt" ? "|x" : ""), metin: m, mod: "pratik", sure: !kelimeMod && pr.sure > 0 ? pr.sure : null, suresiz, ek: suresiz ? uret : null, engelle: pr.hata !== "devam" && pr.hata !== "duzelt", duzelt: pr.hata === "duzelt", hatasiz: pr.hata === "hatasiz", kor: pr.kor, klavye: save.ayar.klavye && !pr.kor, izinli: izin, cik: pratik,
    bitti: s => {
      gecmisEkle({ ad: etiket, wpm: s.wpm, acc: s.acc, sn: s.sn });
      const ek = s.hataBitti ? '<p class="muted">Hatasız modda ilk hata denemeyi bitirir. Tab ile yeniden başla.</p>' : pr.hata === "hatasiz" ? "<p><b>Hatasız bitirdin ✓</b></p>" : s.silme ? "<p class=\"muted\">" + s.silme + " kez geri silip düzelttin. Yaptığın hatalar doğruluğa yine sayıldı.</p>" : "";
      sonucModal(s.hataBitti ? "İlk hatada bitti" : "Pratik bitti", s, "pratikBaslat()", "pratik", ek);
    } });
}
function alintiBaslat() {
  sonBaslat = alintiBaslat;
  const a = alintiSec({ tur: pr.alTur, uzunluk: pr.alUz });
  if (!a) return;
  const etiket = "Alıntı" + (pr.hata === "hatasiz" ? " · hatasız" : pr.hata === "duzelt" ? " · düzeltmeli" : "") + (pr.kor ? " · kör" : "");
  yazBaslat({ metin: a.metin, kaynak: a.kaynaklar.join(" • "), mod: "pratik", engelle: pr.hata !== "devam" && pr.hata !== "duzelt", duzelt: pr.hata === "duzelt", hatasiz: pr.hata === "hatasiz", kor: pr.kor, klavye: save.ayar.klavye && !pr.kor, cik: pratik,
    bitti: s => {
      gecmisEkle({ ad: etiket, wpm: s.wpm, acc: s.acc, sn: s.sn });
      const ek = '<p class="muted">Kaynak: ' + a.kaynaklar.join(" • ") + "</p>" + (s.hataBitti ? '<p class="muted">Hatasız modda ilk hata denemeyi bitirir. Tab ile yeniden başla.</p>' : "");
      sonucModal(s.hataBitti ? "İlk hatada bitti" : "Alıntı bitti", s, "pratikBaslat()", "pratik", ek);
    } });
}
function zayifBaslat() {
  if (window.zayifCumleBaslat && zayifTuslar().some(x => /^\p{L}$/u.test(x.k))) return zayifCumleBaslat();
  sonBaslat = zayifBaslat;
  const z = zayifTuslar().map(x => x.k).join("");
  yazBaslat({ metin: metin({ tur: "harf", yeni: z, izinli: z + "aeilnrkdm", uzunluk: 160 }), mod: "pratik", engelle: true, klavye: save.ayar.klavye, cik: pratik,
    bitti: s => { gecmisEkle({ ad: "Zayıf tuş pratiği", wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Bitti", s, "zayifBaslat()", "pratik"); } });
}

/* ---------- Zabıt kâtipliği provası ---------- */
let zSure = null, ZS = null;
function zabit() {
  const Z = IC.zabit, sure = zSure || save.ayar.zabitSure, B = Z.bilgi || {};
  const gecmis = save.gecmis.filter(g => g.ad.startsWith("Zabıt")).slice(0, 5);
  const liste = a => (a || []).map(x => "<li>" + x + "</li>").join("");
  sayfa("zabit", '<section class="panel glass"><h1>Zabıt kâtipliği sınav provası</h1><p class="muted">Sınav koşullarında deneme: önünde küçük harfli bir metin var, sen onu aşağıya yazarsın. Klavye çizimi yok, süre var, geri silebilirsin. Değerlendirme kelime bazlıdır.</p>' +
    '<div class="form"><label><span>Süre</span><div class="seg">' + [3, 5, 10].map(d => '<button class="' + (d === sure ? "on" : "") + '" onclick="zSure=' + d + ';zabit()">' + d + " dk</button>").join("") + "</div></label></div>" +
    (B.uyari ? '<p class="muted" style="margin-top:12px">' + B.uyari + "</p>" : "") + '<p class="muted">Prova metinleri bu site için özgün hazırlanmıştır; önceki yıllarda çıkmış sınav metni değildir.</p>' + "</section>" +
    '<div class="list">' + Z.provalar.map((p, i) => '<div class="row glass" onclick="zabitBaslat(' + i + ')"><div class="no">' + (i + 1) + '</div><div class="t">' + p.baslik + "<small>~" + p.metinler.reduce((n, m) => n + Z.metinler[m].split(" ").length, 0) + " kelime</small></div><div class=\"st\">Başla →</div></div>").join("") + "</div>" +
    (gecmis.length ? '<section class="panel glass" style="margin-top:16px"><h2>Son denemeler</h2><table><tr><th>Prova</th><th>Net hız</th><th>Doğruluk</th><th>Tarih</th></tr>' + gecmis.map(g => "<tr><td>" + g.ad + "</td><td>" + g.wpm + " k/dk</td><td>" + g.acc + "%</td><td>" + new Date(g.t).toLocaleDateString("tr-TR") + "</td></tr>").join("") + "</table></section>" : "") +
    (zabitZayif().length ? '<section class="panel glass" style="margin-top:16px"><h2>Zayıf kelimelerim</h2><p class="muted">' + zabitZayif().join(", ") + '</p><button class="primary" onclick="zabitZayifCalis()">Bu kelimeleri çalış</button></section>' : "") +
    (B.kurallar ? '<section class="panel glass" style="margin-top:16px"><h2>Sınav kuralları</h2><ul class="muted">' + liste(B.kurallar) + "</ul>" +
      (B.belirsiz ? '<h2 style="margin-top:14px">Belirsiz noktalar</h2><ul class="muted">' + liste(B.belirsiz) + "</ul>" : "") +
      (B.kaynaklar ? '<h2 style="margin-top:14px">Kaynaklar</h2><ul class="muted">' + B.kaynaklar.map(k => '<li><a style="color:var(--accent)" target="_blank" rel="noopener" href="' + k.url + '">' + k.baslik + "</a> (" + k.guvenilirlik + ")</li>").join("") + "</ul>" : "") + "</section>" : ""));
}
function zabitBaslat(i) {
  sonBaslat = () => zabitBaslat(i);
  const Z = IC.zabit, P = Z.provalar[i], sure = (zSure || save.ayar.zabitSure) * 60;
  const m = P.metinler.map(x => Z.metinler[x]).join(" ");
  yazDurdur();
  ZS = { metin: m, kelimeler: m.split(" "), typed: "", bas: null, sure, i, baslik: P.baslik, tm: null };
  window._sonSayfa = null; window.scrollTo(0, 0); app.innerHTML = '<section class="panel glass"><div class="statbar"><div class="stat"><b id="zKalan">' + sureStr(sure) + '</b><span>Kalan süre</span></div>' +
    '<div class="stat"><b id="zKel">0</b><span>Yazılan kelime</span></div><div class="stat"><b id="zTop">' + ZS.kelimeler.length + '</b><span>Metindeki kelime</span></div></div>' +
    '<p class="muted" style="text-align:center">Aşağıdaki metni olduğu gibi yaz (küçük harf, noktalama yok). Yazmaya başlayınca süre işler.</p>' +
    '<div class="text" id="zRef"></div><div class="text" id="zYaz" style="min-height:90px;color:var(--text)"></div>' +
    '<div class="btns"><button onclick="yazCikZ()">← Çık (Esc)</button></div></section>';
  zCiz(); window.addEventListener("keydown", zTus);
}
function yazCikZ() { yazDurdur(); zabit(); }
function zCiz() {
  const cur = ZS.typed.split(" ").length - 1;
  $("#zRef").innerHTML = ZS.kelimeler.map((w, i) => '<span class="' + (i < cur ? "done" : i === cur ? "cur" : "") + '">' + w + "</span>").join(" ");
  const el = $("#zRef"), c = el.querySelector(".cur"); if (c) el.scrollTop = Math.max(0, c.offsetTop - el.clientHeight / 3);
  $("#zYaz").innerHTML = ZS.typed.replace(/ /g, "&nbsp;").replace(/</g, "&lt;") + '<span style="opacity:.6">▏</span>';
  const yz = $("#zYaz"); yz.scrollTop = yz.scrollHeight;
  $("#zKel").textContent = ZS.typed.split(" ").filter(w => w).length;
  const sn = ZS.bas ? (Date.now() - ZS.bas) / 1000 : 0; $("#zKalan").textContent = sureStr(Math.max(0, ZS.sure - sn));
  if (ZS.bas && sn >= ZS.sure) zBitir(true);
}
function zTus(e) {
  if (!ZS || !$("#modal").classList.contains("hidden")) return;
  if (e.key === "Escape") { yazCikZ(); return; }
  if (e.key === "Tab") { e.preventDefault(); if (sonBaslat) sonBaslat(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Backspace") { e.preventDefault(); ZS.typed = ZS.typed.slice(0, -1); zCiz(); return; }
  if (e.key.length !== 1) return;
  e.preventDefault();
  if (!ZS.bas) { ZS.bas = Date.now(); ZS.tm = setInterval(zCiz, 500); }
  ZS.typed += e.key; zCiz();
  if (ZS && ZS.typed.length >= ZS.metin.length) zBitir(false);
}
/* Kelime bazlı değerlendirme (resmî formül belgede yok, bu yaklaşık bir hesaptır) */
function zabitDegerlendir(T, typed, sureBitti) {
  const bosluk = (typed.match(/ {2,}/g) || []).length;
  let U = typed.split(" ").filter(w => w);
  if (sureBitti && U.length && !typed.endsWith(" ")) { const son = U[U.length - 1]; if (T.some(w => w.startsWith(son) && w !== son)) U.pop(); }
  const n = U.length, m = T.length, D = [];
  for (let i = 0; i <= n; i++) { D.push([]); for (let j = 0; j <= m; j++) {
    if (i === 0 && j === 0) { D[i][j] = { c: 0, ma: 0, op: "" }; continue; }
    const aday = [];
    if (i && j) { const p = D[i - 1][j - 1], es = U[i - 1] === T[j - 1]; aday.push({ c: p.c + (es ? 0 : 1), ma: p.ma + (es ? 1 : 0), op: es ? "m" : "s" }); }
    if (i) { const p = D[i - 1][j]; aday.push({ c: p.c + 1, ma: p.ma, op: "i" }); }
    if (j) { const p = D[i][j - 1]; aday.push({ c: p.c + 1, ma: p.ma, op: "d" }); }
    D[i][j] = aday.sort((x, y) => x.c - y.c || y.ma - x.ma)[0];
  } }
  let bj = 0; for (let j = 1; j <= m; j++) if (D[n][j].c < D[n][bj].c || (D[n][j].c === D[n][bj].c && D[n][j].ma >= D[n][bj].ma)) bj = j;
  /* geri izleme: hangi kelimeler atlandı, yanlış yazıldı, fazla yazıldı */
  const atlanan = [], yanlisL = [], fazla = []; let i = n, j = bj;
  while (i > 0 || j > 0) {
    const op = D[i][j].op;
    if (op === "m") { i--; j--; } else if (op === "s") { yanlisL.unshift({ hedef: T[j - 1], yazilan: U[i - 1] }); i--; j--; }
    else if (op === "i") { fazla.unshift(U[i - 1]); i--; } else { atlanan.unshift(T[j - 1]); j--; }
  }
  const yanlis = yanlisL.length + fazla.length, oran = n ? yanlis / n : 0;
  return { dogru: D[n][bj].ma, yanlis, atlanan: atlanan.length, bosluk, net: Math.max(0, D[n][bj].ma - bosluk), basarisiz: atlanan.length >= 22 || oran > 0.25, oran, atlananL: atlanan, yanlisL, fazla };
}
let ZR = [];
function zabitKelimeCalis(liste) {
  sonBaslat = () => zabitKelimeCalis(liste);
  const k = shuffle([...new Set(liste)]); if (!k.length) return;
  /* Kelimeyi tek başına değil, zabıt metinlerinde geçtiği cümle parçasıyla yaz: anlam bütünlüğü korunur */
  const parca = [], Z = IC.zabit.metinler.map(x => x.split(" "));
  k.forEach(w => { for (const t of shuffle(Z.slice())) { const i = t.indexOf(w); if (i >= 0) { const a = Math.max(0, i - 4); parca.push(t.slice(a, a + 10).join(" ")); break; } } });
  let m = parca.length ? shuffle(parca) : [];
  while (m.join(" ").length < 220 && m.length < 80) m = m.concat(shuffle(k));
  modalKapat(); yazDurdur();
  yazBaslat({ metin: m.join(" "), mod: "pratik", engelle: true, klavye: save.ayar.klavye, cik: zabit,
    bitti: s => { gecmisEkle({ ad: "Zabıt kelime çalışması", wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Bitti", s, "zabitKelimeCalis(ZR)", "zabit"); } });
}
function zabitZayif() { return Object.keys(save.zabitHata || {}).sort((a, b) => save.zabitHata[b] - save.zabitHata[a]).slice(0, 25); }
function zabitZayifCalis() { ZR = zabitZayif(); zabitKelimeCalis(ZR); }
const kelimeListe = a => a.length ? a.slice(0, 15).join(", ") + (a.length > 15 ? " … (+" + (a.length - 15) + ")" : "") : "yok";
function zBitir(sureBitti) {
  const z = ZS; if (!z) return;
  const sn = Math.min(z.sure, (Date.now() - z.bas) / 1000), r = zabitDegerlendir(z.kelimeler, z.typed, sureBitti);
  const kdk = Math.round(r.net / (Math.max(sn, 1) / 60)), acc = Math.round(100 * r.dogru / Math.max(1, r.dogru + r.yanlis + r.atlanan));
  yazDurdur(); gunEkle(); gecmisEkle({ ad: "Zabıt: " + z.baslik, wpm: kdk, acc, sn: Math.round(sn) }); store();
  ZR = [...new Set(r.atlananL.concat(r.yanlisL.map(x => x.hedef)))];
  save.zabitHata = save.zabitHata || {}; r.atlananL.concat(r.yanlisL.map(x => x.hedef)).forEach(w => { save.zabitHata[w] = (save.zabitHata[w] || 0) + 1; });
  Object.keys(save.zabitHata).sort((a, b) => save.zabitHata[b] - save.zabitHata[a]).slice(200).forEach(w => delete save.zabitHata[w]);
  store();
  const Z = IC.zabit, oner = Z.hedefNetOnerilen ? Math.round(Z.hedefNetOnerilen * z.sure / 60) : 0;
  modal("<h2>" + (r.basarisiz ? "Bu denemede sınır aşıldı" : "Prova bitti") + '</h2><div class="res"><div><b>' + r.net + "</b>net kelime</div><div><b>" + kdk + "</b>kelime/dk</div><div><b>%" + acc + "</b>doğruluk</div></div>" +
    '<p class="muted">Doğru kelime: ' + r.dogru + " • Hatalı: " + r.yanlis + " • Atlanan: " + r.atlanan + " • Fazla boşluk: " + r.bosluk + "</p>" +
    '<div style="text-align:left;margin-top:10px"><h2>Hata analizi</h2>' +
    '<p class="muted"><b>Atlanan kelimeler:</b> ' + kelimeListe(r.atlananL) + "</p>" +
    '<p class="muted"><b>Yanlış yazılanlar:</b> ' + (r.yanlisL.length ? r.yanlisL.slice(0, 12).map(x => x.hedef + " → " + (x.yazilan || "").replace(/</g, "&lt;")).join(", ") + (r.yanlisL.length > 12 ? " … (+" + (r.yanlisL.length - 12) + ")" : "") : "yok") + "</p>" +
    '<p class="muted"><b>Fazladan yazılanlar:</b> ' + kelimeListe(r.fazla.map(x => x.replace(/</g, "&lt;"))) + "</p></div>" +
    (r.basarisiz ? '<p class="muted">Sınav kuralına göre 22 veya daha fazla kelime atlamak ya da hatalı kelime oranının %25\'i aşması başarısızlık sayılır.</p>' : "") +
    (oner ? '<p class="muted">Resmî olmayan öneri: ' + (z.sure / 60) + " dakikada " + oner + " net kelime (" + (r.net >= oner ? "ulaştın ✓" : "henüz değil") + "). Gerçek sınavın asgari değeri belgede yok.</p>" : "") +
    '<div class="btns"><button class="primary" onclick="modalKapat();zabitBaslat(' + z.i + ')">Tekrar</button>' + (ZR.length ? '<button onclick="zabitKelimeCalis(ZR)">Hatalı kelimeleri çalış</button>' : "") + '<button onclick="gezin(\'zabit\')">Geri dön</button></div>');
}


/* ---------- Analiz ---------- */
const GUN = 864e5;
function haftaOzet(bas, bit) {
  const l = save.gecmis.filter(g => g.t >= bas && g.t < bit && g.wpm > 0);
  const gunler = new Set(l.map(g => dayStr(new Date(g.t))));
  const ort = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
  const biten = Object.keys(save.done).filter(k => save.done[k].t && save.done[k].t >= bas && save.done[k].t < bit).length;
  return { adet: l.length, gun: gunler.size, dk: Math.round(l.reduce((n, g) => n + (g.sn || 0), 0) / 60), wpm: ort(l.map(g => g.wpm)), acc: ort(l.map(g => g.acc)), en: l.length ? Math.max(...l.map(g => g.wpm)) : 0, biten };
}
function haftaTus(bas) {
  const top = {};
  Object.keys(save.tusGun || {}).forEach(d => { if (new Date(d + "T00:00:00").getTime() >= bas) Object.keys(save.tusGun[d]).forEach(k => { const t = top[k] || (top[k] = { n: 0, w: 0 }); t.n += save.tusGun[d][k].n; t.w += save.tusGun[d][k].w; }); });
  return Object.keys(top).filter(k => top[k].n >= 5 && top[k].w > 0 && /[\p{L}\p{N}.,]/u.test(k)).map(k => ({ k, n: top[k].n, w: top[k].w, oran: top[k].w / top[k].n })).sort((a, b) => b.oran - a.oran).slice(0, 5);
}
function fark(a, b, birim) { if (!b) return ""; const d = a - b; return ' <span class="muted" style="font-size:.78rem">(' + (d > 0 ? "+" : "") + d + (birim || "") + " geçen haftaya göre)</span>"; }
function isiKlavye() {
  let h = '<div class="kb" id="isi">';
  ROWS.forEach((r, i) => {
    h += '<div class="krow" style="margin-left:' + (i * 14) + 'px">';
    [...r].forEach(k => {
      const t = save.tus[k], oran = t && t.n >= 5 ? t.w / t.n : null;
      const c = oran === null ? "rgba(255,255,255,.06)" : "rgba(255,140,150," + Math.min(0.85, 0.08 + oran * 3.2).toFixed(2) + ")";
      h += '<div class="key" style="--c:' + c + '" title="' + k.toUpperCase() + ": " + (t ? t.w + " hata / " + t.n + " vuruş" : "veri yok") + '">' + k + "</div>";
    });
    h += "</div>";
  });
  return h + "</div>";
}
function enKarisan(k) {
  let en = null, say = 0;
  Object.keys(save.karisik || {}).forEach(x => { const [w, g] = x.split(">"); if (w === k && save.karisik[x] > say) { say = save.karisik[x]; en = g; } });
  return en ? en.toUpperCase() + " (" + say + "x)" : "-";
}
function analiz() {
  const now = Date.now(), bu = haftaOzet(now - 7 * GUN, now + 1), once = haftaOzet(now - 14 * GUN, now - 7 * GUN);
  const kart = (b, d, f) => '<div class="stat"><b>' + d + "</b><span>" + b + "</span>" + (f || "") + "</div>";
  const zt = haftaTus(now - 7 * GUN);
  let h = '<section class="panel glass"><h1>Haftalık özet</h1><p class="muted">Son 7 gün</p>';
  if (!bu.adet) h += '<p class="muted">Bu hafta henüz alıştırma yok. Bir ders ya da pratik yaptığında burada görünecek.</p>';
  else h += '<div class="statbar">' + kart("Alıştırma", bu.adet) + kart("Çalışılan gün", bu.gun + " / 7") + kart("Toplam süre", bu.dk + " dk") + kart("Biten ders", bu.biten) + "</div>" +
    '<div class="statbar">' + kart("Ortalama hız (k/dk)", bu.wpm) + kart("Ortalama doğruluk", "%" + bu.acc) + kart("En iyi hız", bu.en) + "</div>" +
    '<p class="muted">Ortalama hız' + fark(bu.wpm, once.wpm, " k/dk") + " • doğruluk" + fark(bu.acc, once.acc, " puan") + "</p>" +
    (zt.length ? '<p>Bu hafta en çok hata yaptığın tuşlar: <b>' + zt.map(x => x.k.toUpperCase() + " (%" + Math.round(x.oran * 100) + ")").join(", ") + "</b></p>" : "");
  h += "</section>";
  const liste = save.gecmis.filter(g => g.wpm > 0).slice(0, 30).reverse();
  h += '<section class="panel glass"><h2>Gelişim eğrisi</h2><div class="muted" style="font-size:.85rem">Hız (k/dk), son ' + liste.length + " alıştırma</div>" +
    grafik(liste.map((g, i) => ({ x: i + 1, y: g.wpm })), { h: 150, etiket: "eski → yeni" }) +
    '<div class="muted" style="font-size:.85rem;margin-top:10px">Doğruluk (%)</div>' + grafik(liste.map((g, i) => ({ x: i + 1, y: g.acc })), { h: 120, ymin: 50, ymax: 100, renk: "#a9e8c4", birim: "%" }) + "</section>";
  const z = Object.keys(save.tus).filter(k => save.tus[k].n >= 8 && /[\p{L}\p{N}.,]/u.test(k)).map(k => ({ k, n: save.tus[k].n, w: save.tus[k].w, oran: save.tus[k].w / save.tus[k].n })).filter(x => x.w > 0).sort((a, b) => b.oran - a.oran).slice(0, 8);
  h += '<section class="panel glass"><h2>Hata ısı haritası</h2><p class="muted">Koyu kırmızı: o tuşta daha sık hata yapıyorsun. Gri: henüz yeterli veri yok.</p>' + isiKlavye() + "</section>";
  h += '<section class="panel glass"><h2>Zayıf tuşlar</h2>' + (z.length
    ? '<table><tr><th>Tuş</th><th>Vuruş</th><th>Hata</th><th>Oran</th><th>En çok karıştırdığın</th></tr>' + z.map(x => "<tr><td><b>" + x.k.toUpperCase() + "</b></td><td>" + x.n + "</td><td>" + x.w + "</td><td>%" + Math.round(x.oran * 100) + "</td><td>" + enKarisan(x.k) + "</td></tr>").join("") + '</table><div class="btns" style="justify-content:flex-start"><button class="primary" onclick="zayifBaslat()">Bu tuşlara özel çalış</button></div>'
    : '<p class="muted">Henüz belirgin bir zayıf tuşun yok. Biraz daha yazdıkça burada görünür.</p>') + "</section>";
  if (window.analizEkHTML) h += analizEkHTML();
  sayfa("analiz", h);
}


/* ---------- Profil ve ders tavsiyesi ---------- */
function oneriler() {
  const o = [], esik = save.ayar.esik;
  if (!seviyeKapi() && bugunSn() >= 1500) o.push({ b: "Bugünlük yeter, dinlen", a: "25 dakikadan fazla çalıştın. Kısa ve sık seanslar daha iyi öğretir.", f: "gezin('home')" });
  if (seviyeKapi()) return [{ b: "Seviye tespiti yap", a: "Dersler sonuca göre doğru yerden başlar.", f: "seviyeBaslat()" }];
  const son = save.gecmis.find(g => g.ad.startsWith("Ders: "));
  if (son && son.acc < esik) { const i = ALL.findIndex(l => "Ders: " + l.baslik === son.ad); if (i >= 0 && acik(i)) o.push({ b: "Son dersini tekrarla: " + ALL[i].baslik, a: "Doğruluğun %" + son.acc + " kaldı, geçmek için %" + esik + " gerekiyor.", f: "dersAc(" + i + ")" }); }
  const ilk = ALL.findIndex((l, i) => !save.done[l.id] && acik(i));
  if (ilk >= 0 && !o.some(x => x.f === "dersAc(" + ilk + ")")) o.push({ b: "Sıradaki ders: " + ALL[ilk].baslik, a: ALL[ilk].bolum.baslik, f: "dersAc(" + ilk + ")" });
  const z = zayifTuslar();
  if (z.length >= 2) o.push({ b: "Zayıf tuş çalışması", a: "En çok hata: " + z.slice(0, 3).map(x => x.k.toUpperCase()).join(", ") + ". 3-4 dakika yeter.", f: "zayifBaslat()" });
  const zayifDers = ALL.map((l, i) => ({ l, i, d: save.done[l.id] })).filter(x => x.d && x.d.acc < 95).sort((a, b) => a.d.acc - b.d.acc)[0];
  if (zayifDers) o.push({ b: "Tekrar et: " + zayifDers.l.baslik, a: "En iyi doğruluğun %" + zayifDers.d.acc + ". %95 üstüne çıkmak hızını da artırır.", f: "dersAc(" + zayifDers.i + ")" });
  const eskiDers = tekrarZamani()[0];
  if (eskiDers && (!zayifDers || eskiDers.i !== zayifDers.i)) o.push({ b: "Aralıklı tekrar: " + eskiDers.l.baslik, a: eskiDers.gun + " gündür çalışmadın. Unutmaya başlamadan kısa bir tekrar kalıcılığı artırır; her başarılı tekrardan sonra bir sonraki tekrar daha geç gelir.", f: "dersAc(" + eskiDers.i + ")" });
  if (ilk < 0) { o.push({ b: "Zabıt provası çöz", a: "Tüm dersler bitti. Sınav tempoyu dene.", f: "gezin('zabit')" }); o.push({ b: "Hız testi yap", a: "Hızını ölç ve gelişimini gör.", f: "gezin('test')" }); }
  if (!o.length) o.push({ b: "Pratik yap", a: "Serbest bir çalışmayla ritmini koru.", f: "gezin('pratik')" });
  return o.slice(0, 3);
}
function oneriHTML() {
  return oneriler().map(x => '<div class="row glass" onclick="' + x.f + '"><div class="t"><b>' + x.b + "</b><small>" + x.a + '</small></div><div class="st">Başla →</div></div>').join("");
}
function profil() {
  const gec = save.gecmis, enIyi = Math.max(save.enIyiWpm || 0, ...gec.map(g => g.wpm || 0)), enAcc = gec.length ? Math.max(...gec.map(g => g.acc || 0)) : 0;
  const toplamSn = Math.max(save.toplamSn || 0, gec.reduce((n, g) => n + (g.sn || 0), 0)), dk = Math.round(toplamSn / 60);
  const testler = gec.filter(g => g.ad === "Hız testi" || g.ad === "Seviye tespiti").slice(0, 10);
  const kart = (b, d) => '<div class="stat"><b>' + d + "</b><span>" + b + "</span></div>";
  const tarih = t => new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
  sayfa("profil", '<section class="panel glass"><h1>Profil</h1>' + (save.seviye ? '<p class="muted">Seviye tespiti: <b>' + save.seviye.ad + "</b> (" + save.seviye.wpm + " k/dk, %" + save.seviye.acc + ")</p>" : "") +
    '<div class="statbar">' + kart("En iyi hız (k/dk)", enIyi) + kart("En iyi doğruluk", "%" + enAcc) + kart("Toplam çalışma", dk >= 60 ? Math.floor(dk / 60) + " sa " + (dk % 60) + " dk" : dk + " dk") + kart("Tamamlanan ders", Object.keys(save.done).length + " / " + ALL.length) + "</div></section>" +
    '<section class="panel glass"><h2>Bugün ne yapmalı?</h2><div class="list">' + oneriHTML() + "</div></section>" +
    '<section class="panel glass"><h2>Geçmiş testler</h2>' + (testler.length ? "<table><tr><th>Ne</th><th>Hız</th><th>Doğruluk</th><th>Tarih</th></tr>" + testler.map(g => "<tr><td>" + g.ad + "</td><td>" + g.wpm + " k/dk</td><td>%" + g.acc + "</td><td>" + tarih(g.t) + "</td></tr>").join("") + "</table>" : '<p class="muted">Henüz test yok. Hız testi sekmesinden ilkini yapabilirsin.</p>') + "</section>" +
    '<section class="panel glass"><h2>Son alıştırmalar</h2>' + (gec.length ? "<table><tr><th>Ne</th><th>Hız</th><th>Doğruluk</th><th>Tarih</th></tr>" + gec.slice(0, 12).map(g => "<tr><td>" + g.ad + "</td><td>" + g.wpm + "</td><td>%" + g.acc + "</td><td>" + tarih(g.t) + "</td></tr>").join("") + "</table>" : '<p class="muted">Henüz alıştırma yok.</p>') + "</section>" + hesapHTML());
}

/* ---------- Klavye kısayolları ---------- */
document.addEventListener("keydown", e => {
  if (S || ZS || OYUN || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target && e.target.tagName) || "";
  const modalAcik = !$("#modal").classList.contains("hidden");
  if (modalAcik) {
    if (e.key === "Enter") { const b = $("#modalBox .primary"); if (b) { e.preventDefault(); b.click(); } }
    else if (e.key === "Tab") { e.preventDefault(); if (sonBaslat) { modalKapat(); sonBaslat(); } }
    else if (e.key === "Escape") { modalKapat(); gezin(aktif); }
    return;
  }
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= SAYFALAR.length) { gezin(SAYFALAR[n - 1][0]); return; }
  if (e.key === "Enter" && tag !== "BUTTON") { const b = document.querySelector("#app .primary"); if (b) { e.preventDefault(); b.click(); } }
  else if (e.key === "Escape") { if (aktif !== "home") gezin("home"); }
});

/* ---------- Ayarlar ---------- */
function ayarlar() {
  const A = save.ayar, tg = (k, ad, a) => "<label><span>" + ad + (a ? "<small>" + a + "</small>" : "") + '</span><input type="checkbox" ' + (A[k] ? "checked" : "") + ' onchange="ayarYaz(\'' + k + '\',this.checked)"></label>';
  sayfa("ayarlar", '<section class="panel glass"><h1>Ayarlar</h1><div class="form">' +
    tg("klavye", "Klavye çizimini göster", "Derslerde ve pratikte parmak yerleşimi") + tg("eller", "Ekranda elleri göster", "Sıradaki tuşa hangi parmağın gideceği canlı gösterilir") + tg("hataDur", "Hatalı tuşta dur", "Doğru tuşa basana kadar ilerleme") + tg("duzelt", "Derslerde hatamı düzeltmeme izin ver", "Yanlış harf ekranda kalır; Backspace ya da Delete ile silip doğrusunu yazarsın. Hata yine sayılır") + tg("ipucuSoldur", "İpucunu giderek azalt", "İlerledikçe parlayan tuş ancak duraksayınca çıkar; parmak hafızası ekrana bağımlı kalmaz") + '<label><span>Ses<small>Yanlış tuşta ya da her tuşta</small></span><select onchange="ayarYaz(\'sesTur\',this.value)">' + [["kapali", "Kapalı"], ["hata", "Sadece hata sesi"], ["tus", "Her tuşta tık sesi"]].map(([v, t]) => '<option value="' + v + '" ' + (A.sesTur === v ? "selected" : "") + ">" + t + "</option>").join("") + "</select></label>" +
    '<label><span>Geçme doğruluğu<small>Dersi geçmek için gereken en düşük yüzde</small></span><select onchange="ayarYaz(\'esik\',+this.value)">' + [90, 95, 98].map(v => '<option ' + (A.esik === v ? "selected" : "") + ' value="' + v + '">%' + v + "</option>").join("") + "</select></label>" +
    '<label><span>Pratikte varsayılan süre<small>Pratik sayfası bu süreyle açılır</small></span><select onchange="ayarYaz(\'pratikSure\',+this.value);pr._ayar=false">' + [[15, "15 sn"], [30, "30 sn"], [60, "1 dk"], [120, "2 dk"], [300, "5 dk"], [0, "Metin bitene kadar"], [-1, "Süresiz (ben bitirene kadar)"]].map(([v, t]) => '<option value="' + v + '" ' + ((typeof A.pratikSure === "number" ? A.pratikSure : 60) === v ? "selected" : "") + ">" + t + "</option>").join("") + "</select></label>" +
    (window.KY ? KY.ayarHTML() : "") +
    '<label><span>Yazı boyutu</span><select onchange="ayarYaz(\'boyut\',this.value)">' + ["küçük", "orta", "büyük"].map(v => "<option " + (A.boyut === v ? "selected" : "") + ">" + v + "</option>").join("") + "</select></label>" +
    '</div></section>' +
    '<section class="panel glass"><h2>İlerlemeyi sıfırla</h2><p class="muted">Bu tarayıcıdaki tüm ders ve test kayıtları silinir.</p><button onclick="sifirla()">Her şeyi sıfırla</button></section>');
}
function hesapHTML() {
  const A = save.ayar;
  return '<section class="panel glass"><h2>Hesap ve yedek</h2>' +
    '<p class="muted">İlerlemen her zaman bu tarayıcıda saklanır. İstersen Google hesabınla Drive\'a otomatik yedekleyebilirsin: farklı bilgisayardan girince kaldığın yerden devam edersin. Drive\'da sadece bu site için ayrılmış gizli bir alan kullanılır, diğer dosyalarına erişmez.</p>' +
    '<div class="form"><label><span>Google istemci kodu<small>Hazır, değiştirmene gerek yok</small></span><input type="text" id="cid" value="' + (A.driveClientId || DRIVE_ISTEMCI).replace(/"/g, "") + '" onchange="ayarYaz(\'driveClientId\',this.value.trim())" size="26"></label></div>' +
    '<p id="driveDurum" class="muted">' + Drive.durum + '</p><div class="btns"><button class="primary" onclick="Drive.baglan()">Google Drive\'a bağlan</button><button onclick="Drive.yukle(true)">Şimdi kaydet</button></div>' +
    '<h2 style="margin-top:22px">Dosya yedeği</h2><p class="muted">Drive bağlamadan da ilerlemeni bir dosya olarak indirip başka yerde yükleyebilirsin.</p>' +
    '<div class="btns"><button onclick="disaAktar()">İlerlemeyi indir</button><button onclick="$(\'#dosya\').click()">Dosyadan yükle</button><input type="file" id="dosya" accept=".json" class="hidden" onchange="iceAktar(this.files[0])"></div></section>';
}
function ayarYaz(k, v) { save.ayar[k] = v; store(); }
function sifirla() {
  modal('<h2>Emin misin?</h2><p class="muted">Tüm ilerleme silinecek. Geri alınamaz.</p><div class="btns"><button onclick="modalKapat()">Vazgeç</button><button class="primary" onclick="const c=save.ayar.driveClientId;save=bos();save.ayar.driveClientId=c;store();modalKapat();gezin(\'home\')">Evet, sıfırla</button></div>');
}
function disaAktar() {
  const b = new Blob([JSON.stringify(save)], { type: "application/json" }), a = document.createElement("a");
  a.href = URL.createObjectURL(b); a.download = "ilerleme.json"; a.click(); URL.revokeObjectURL(a.href);
}
function birlestir(uzak) {
  if (!uzak || !uzak.done) return;
  const gunler = new Set([...(save.days || []), ...(uzak.days || [])]), cid = save.ayar.driveClientId;
  if ((uzak.updated || 0) > (save.updated || 0)) { save = Object.assign(bos(), uzak); save.ayar = Object.assign({}, VARSAYILAN_AYAR, uzak.ayar); save.ayar.driveClientId = cid || save.ayar.driveClientId; }
  save.days = [...gunler].sort();
}
function iceAktar(f) {
  if (!f) return; const r = new FileReader();
  r.onload = () => { try { const u = JSON.parse(r.result); u.updated = Date.now() + 1; birlestir(u); store(); gezin("ayarlar"); } catch (e) { alert("Dosya okunamadı."); } };
  r.readAsText(f);
}

/* ---------- Google Drive ---------- */
const Drive = {
  tok: null, fid: null, durum: "Bağlı değil.",
  yaz(t) { this.durum = t; const e = $("#driveDurum"); if (e) e.textContent = t; },
  gis(cb) {
    if (window.google && google.accounts && google.accounts.oauth2) return cb();
    const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.onload = cb;
    s.onerror = () => this.yaz("Google bağlantı kodu yüklenemedi. İnternet bağlantını kontrol et."); document.head.appendChild(s);
  },
  baglan() {
    const id = (save.ayar.driveClientId || DRIVE_ISTEMCI).trim();
    if (!id) return this.yaz("Önce Google istemci kodunu yukarıya yaz. (Rehber: Drive kurulumu)");
    if (location.protocol === "file:") return this.yaz("Google girişi için sitenin internette yayınlanmış olması gerekir; bilgisayardaki dosyadan açıldığında çalışmaz.");
    this.yaz("Bağlanılıyor…");
    this.gis(() => {
      const c = google.accounts.oauth2.initTokenClient({ client_id: id, scope: "https://www.googleapis.com/auth/drive.appdata",
        callback: r => { if (r.error) return this.yaz("Bağlanamadı: " + r.error); this.tok = r.access_token; this.senkron(); } });
      c.requestAccessToken();
    });
  },
  async api(url, opt) {
    const r = await fetch(url, Object.assign({}, opt, { headers: Object.assign({ Authorization: "Bearer " + this.tok }, opt && opt.headers) }));
    if (!r.ok) throw new Error("HTTP " + r.status); return r;
  },
  async senkron() {
    try {
      const l = await (await this.api("https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name%3D%27ilerleme.json%27&fields=files(id)")).json();
      if (l.files.length) {
        this.fid = l.files[0].id;
        const uzak = await (await this.api("https://www.googleapis.com/drive/v3/files/" + this.fid + "?alt=media")).json();
        birlestir(uzak);
      }
      await this.yukle(); this.yaz("Drive'a bağlı ✓ Değişiklikler otomatik kaydedilir.");
    } catch (e) { this.yaz("Senkron hatası: " + e.message); }
  },
  async yukle(elle) {
    if (!this.tok) { if (elle) this.yaz("Önce Drive'a bağlan."); return; }
    try {
      const body = JSON.stringify(save);
      if (this.fid) await this.api("https://www.googleapis.com/upload/drive/v3/files/" + this.fid + "?uploadType=media", { method: "PATCH", headers: { "Content-Type": "application/json" }, body });
      else {
        const b = "yedek" + Date.now();
        const r = await this.api("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", { method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + b },
          body: "--" + b + '\r\nContent-Type: application/json\r\n\r\n{"name":"ilerleme.json","parents":["appDataFolder"]}\r\n--' + b + "\r\nContent-Type: application/json\r\n\r\n" + body + "\r\n--" + b + "--" });
        this.fid = (await r.json()).id;
      }
      this.yaz("Drive'a kaydedildi ✓ " + new Date().toLocaleTimeString("tr-TR"));
    } catch (e) { this.yaz("Kaydedilemedi: " + e.message + (String(e.message).includes("401") ? " (bağlantı süresi doldu, yeniden bağlan)" : "")); if (String(e.message).includes("401")) this.tok = null; }
  }
};

/* ---------- Başlat ---------- */
uygulaAyar();
home();
