/* Üst menü (yeniden tasarım, kullanıcı tercihleri 08.12): uygulama.js'teki nav()'ı değiştirir.
   - Masaüstü: logo · yazı sekmeler, gruplu açılır menüler · sağda Profil/Ayarlar ikonları
   - Aktif sekmenin (ya da grubunun) arkasında kayan, hafif renk geçişli buzlu hap
   - Aşağı kaydırınca gizlenir, yukarı kaydırınca gelir
   - Telefon: menü düğmesi → gruplara ayrılmış ikon ızgarası
   Yeni sayfa SAYFALAR'a eklenince MN_GRUP'ta yoksa "Çalış" grubuna düşer. İkon yoksa nokta. */
const MN_IKON = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  dersler: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H20v13H6.5A2.5 2.5 0 0 0 4 19.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  test: '<circle cx="12" cy="13" r="8"/><path d="M12 13l3.5-3.5M10 2h4"/>',
  pratik: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  akilli: '<path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
  oyunlar: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r=".6"/><circle cx="18" cy="14" r=".6"/>',
  zabit: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  analiz: '<path d="M3 21h18M6 17v-6M11 17V5M16 17v-9M21 17v-3"/>',
  gunlukHayat: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  ayarlar: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'
};
const MN_SAG = ["profil", "ayarlar"];
/* Üst düzey: [ad, sayfa] tek sekme ya da [ad, null, [sayfalar]] grup */
const MN_GRUP = [["Ana sayfa", "home"], ["Dersler", "dersler"], ["Çalış", null, ["pratik", "akilli", "oyunlar"]], ["Sınav", null, ["test", "zabit"]], ["İlerleme", null, ["analiz", "gunlukHayat"]]];
const MN_VARSAYILAN = "Çalış";
function mnIkon(k) { return '<svg class="mnI" viewBox="0 0 24 24" aria-hidden="true">' + (MN_IKON[k] || '<circle cx="12" cy="12" r="3"/>') + "</svg>"; }
function mnKisa(k) { return "Kısayol: " + (SAYFALAR.findIndex(x => x[0] === k) + 1); }
function mnAd(k) { const x = SAYFALAR.find(y => y[0] === k); return x ? x[1] : k; }
/* SAYFALAR'dan güncel grup listesi: olmayan sayfalar düşer, bilinmeyenler varsayılan gruba eklenir */
function mnYapi() {
  const var_ = new Set(SAYFALAR.map(x => x[0])), kullan = new Set(MN_SAG);
  const y = MN_GRUP.map(g => { if (g[1]) kullan.add(g[1]); else g[2].forEach(k => kullan.add(k)); return g[1] ? { ad: g[0], k: g[1] } : { ad: g[0], alt: g[2].filter(k => var_.has(k)) }; });
  const yeni = SAYFALAR.map(x => x[0]).filter(k => !kullan.has(k));
  const v = y.find(g => g.ad === MN_VARSAYILAN); if (v) v.alt.push(...yeni);
  return y.filter(g => g.k ? var_.has(g.k) : g.alt.length);
}

let MN_Y = [];
const MN_GRUP_IKON = { "Çalış": "pratik", "Sınav": "test", "İlerleme": "analiz" };
const mnOk = '<svg class="mnOk" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
/* Üst düzey öğe: tek sayfa → data-git, grup → data-grup */
function mnOge(g, i, klon, alt) {
  const on = g.k ? g.k === aktif : g.alt.includes(aktif);
  const veri = g.k ? ' data-git="' + g.k + '"' : ' data-grup="' + i + '"';
  const tik = klon ? ' tabindex="-1"' : g.k ? ' onclick="mnGit(\'' + g.k + '\')" title="' + mnKisa(g.k) + '"' : ' aria-haspopup="true" onclick="mnAc(event,\'' + (alt ? "mnAG" : "mnG") + i + '\')"';
  if (alt) return '<button class="mnAT' + (on ? " on" : "") + '"' + veri + tik + ">" + mnIkon(g.k || MN_GRUP_IKON[g.ad]) + "<span>" + g.ad + "</span></button>";
  return '<button class="tab mnT' + (on ? " on" : "") + '"' + veri + tik + ">" + g.ad + (g.k ? "" : mnOk) + "</button>";
}
function mnListe(g, alt) { return g.alt.map(k => '<button class="mnDi' + (k === aktif ? " on" : "") + '" title="' + mnKisa(k) + '" onclick="mnGit(\'' + k + '\')">' + (alt ? mnIkon(k) : "") + mnAd(k) + "</button>").join(""); }
function mnLensHTML(id, ic) { return '<div class="mnLens" id="' + id + '" aria-hidden="true"><div class="mnLensIc" id="' + id + 'Ic">' + ic + "</div></div>"; }

function nav() {
  const el = $("#nav"); if (!el) return;
  el.classList.add("mn");
  const yapi = MN_Y = mnYapi(), sag = SAYFALAR.filter(x => MN_SAG.includes(x[0]));
  const ust = yapi.map((g, i) => g.k ? mnOge(g, i) : '<div class="mnGrup">' + mnOge(g, i) + '<div class="mnDrop glass" id="mnG' + i + '">' + mnListe(g) + "</div></div>").join("");
  const klon = yapi.map((g, i) => g.k ? mnOge(g, i, 1) : '<div class="mnGrup">' + mnOge(g, i, 1) + "</div>").join("");
  el.innerHTML =
    '<div class="logo mnLogo" onclick="mnGit(\'home\')"><span class="mnMark">' +
      '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="3"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7.5 14h9"/></svg></span>' +
      "<b>10 Parmak</b><span>Klavye Öğren</span></div>" +
    '<div class="mnOrta" id="mnOrta">' + ust + mnLensHTML("mnLens", klon) + "</div>" +
    '<div class="mnSayfa">' + mnAd(aktif) + "</div>" +
    '<div class="mnSag">' + sag.map(([k, t]) => '<button class="mnIb' + (k === aktif ? " on" : "") + '" title="' + t + " · " + mnKisa(k) + '" aria-label="' + t + '" onclick="mnGit(\'' + k + '\')">' + mnIkon(k) + "</button>").join("") + "</div>";
  /* Telefon: altta sabit sekme çubuğu (nav'ın dışında; buzlu cam sabit konumu bozmasın diye) */
  let alt = document.getElementById("mnAltCubuk");
  if (!alt) { alt = document.createElement("nav"); alt.id = "mnAltCubuk"; alt.className = "glass"; alt.setAttribute("aria-label", "Sekmeler"); document.body.appendChild(alt); }
  alt.innerHTML = '<div class="mnAltIc" id="mnAlt">' + yapi.map((g, i) => mnOge(g, i, 0, 1)).join("") + mnLensHTML("mnALens", yapi.map((g, i) => mnOge(g, i, 1, 1)).join("")) + "</div>" +
    yapi.map((g, i) => g.k ? "" : '<div class="mnDrop mnAltDrop" id="mnAG' + i + '" data-i="' + i + '">' + mnListe(g, 1) + "</div>").join("");
  document.body.classList.add("mnAltVar");
  mnPill();
}

/* ---------- Sıvı cam mercek (telefon sekme çubuğu tarzı) ----------
   Durunca: aktif sekmenin arkasında buzlu hap. Geçişte ya da sürüklerken: hap büyüyüp çubuktan taşan,
   altındaki yazıyı büyüten (içinde sekmelerin kopyası), kenarı gökkuşağı kıran bir merceğe dönüşür;
   hızla yatay uzar, yaylanarak oturur. Üst menü ve telefondaki alt çubuk aynı motoru kullanır. */
const mnDurum = () => ({ tut: 0, x: 0, w: 0, vx: 0, vw: 0, L: 0, vL: 0, tx: 0, tw: 0, ilk: true, surukle: false });
const MN_KAP = [{ kap: "mnOrta", lens: "mnLens", S: mnDurum(), ky: 1 }, { kap: "mnAlt", lens: "mnALens", S: mnDurum(), ky: 1.25 }];
let mnKosuyor = false, mnSon = 0;
function mnHedefler(c) {
  const o = document.getElementById(c.kap); if (!o || !o.offsetWidth) return [];
  const k = o.getBoundingClientRect();
  return [...o.querySelectorAll("[data-git]:not(.mnLensIc *),[data-grup]:not(.mnLensIc *)")].map(b => { const r = b.getBoundingClientRect(); return { b, x: r.left - k.left, w: r.width }; });
}
function mnPill(anlik) {
  MN_KAP.forEach(c => {
    const S = c.S, on = mnHedefler(c).find(h => h.b.classList.contains("on"));
    const l = document.getElementById(c.lens);
    if (!on || !on.w) { if (l) l.style.opacity = 0; S.ilk = true; return; }
    if (Math.abs(on.x - S.tx) > 1 && !S.ilk && !anlik) S.tut = performance.now() + 260;
    S.tx = on.x; S.tw = on.w;
    if (S.ilk || anlik) { S.x = on.x; S.w = on.w; S.vx = S.vw = 0; S.ilk = false; }
    mnCiz(c);
  });
  mnKos();
}
function mnKos() { if (!mnKosuyor) { mnKosuyor = true; mnSon = performance.now(); requestAnimationFrame(mnAdim); } }
function mnAdim(t) {
  const dt = Math.min(0.032, (t - mnSon) / 1000); mnSon = t;
  const yay = (x, v, h, k, c) => { const a = k * (h - x) - c * v; v += a * dt; return [x + v * dt, v]; };
  let devam = false;
  MN_KAP.forEach(c => {
    const S = c.S;
    [S.x, S.vx] = yay(S.x, S.vx, S.tx, S.surukle ? 900 : 230, S.surukle ? 52 : 22);
    [S.w, S.vw] = yay(S.w, S.vw, S.tw, 260, 26);
    const hareket = S.surukle || t < S.tut || Math.abs(S.tx - S.x) > 3 || Math.abs(S.vx) > 40;
    [S.L, S.vL] = yay(S.L, S.vL, hareket ? 1 : 0, hareket ? 520 : 170, hareket ? 34 : 22);
    const dur = !S.surukle && t >= S.tut && Math.abs(S.tx - S.x) < .3 && Math.abs(S.vx) < 2 && Math.abs(S.tw - S.w) < .3 && Math.abs(S.L) < .004 && Math.abs(S.vL) < .01;
    if (dur) { S.x = S.tx; S.w = S.tw; S.L = 0; S.vx = S.vw = S.vL = 0; } else devam = true;
    mnCiz(c);
  });
  if (devam) requestAnimationFrame(mnAdim); else mnKosuyor = false;
}
function mnCiz(c) {
  const S = c.S, l = document.getElementById(c.lens), ic = document.getElementById(c.lens + "Ic"), o = document.getElementById(c.kap);
  if (!l || !o || !ic || S.ilk) return;
  const L = Math.max(0, Math.min(1.15, S.L)), hiz = Math.abs(S.vx);
  const sx = 1 + .2 * L + Math.min(.32, hiz / 2600), sy = 1 + .44 * c.ky * L - Math.min(.1, hiz / 7000);
  l.style.opacity = 1;
  l.style.width = S.w + "px";
  l.style.transform = "translateX(" + S.x + "px) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
  l.style.setProperty("--L", Math.min(1, L).toFixed(3));
  ic.style.width = o.clientWidth + "px"; ic.style.transform = "translateX(" + (-S.x) + "px)";
}
/* Basılı tutup sekmeler arasında sürükleyerek seçme (fare ve dokunma) */
(function () {
  let bas = null, oldu = false;
  const kapBul = el => MN_KAP.find(c => el.closest && el.closest("#" + c.kap));
  const yakin = (c, px) => { const hs = mnHedefler(c); return hs.reduce((a, h) => Math.abs(h.x + h.w / 2 - px) < Math.abs(a.x + a.w / 2 - px) ? h : a, hs[0]); };
  document.addEventListener("pointerdown", e => {
    const c = kapBul(e.target); if (!c || e.button) return;
    bas = { x: e.clientX, id: e.pointerId, c }; oldu = false;
    if (e.target.closest(".on")) { c.S.tut = performance.now() + 220; mnKos(); }
  });
  document.addEventListener("pointermove", e => {
    if (!bas || e.pointerId !== bas.id) return;
    const c = bas.c, o = document.getElementById(c.kap); if (!o) return;
    if (!oldu && Math.abs(e.clientX - bas.x) > 6) { oldu = true; c.S.surukle = true; mnKapat(); try { o.setPointerCapture(e.pointerId); } catch (_) {} }
    if (!oldu) return;
    const k = o.getBoundingClientRect(), px = e.clientX - k.left, h = yakin(c, px);
    c.S.tw = h.w; c.S.tx = Math.max(-8, Math.min(k.width - h.w + 8, px - h.w / 2)); mnKos();
  });
  const birak = e => {
    if (!bas || e.pointerId !== bas.id) return;
    const c = bas.c; bas = null;
    if (!oldu) return;
    c.S.surukle = false;
    const h = yakin(c, c.S.tx + c.S.tw / 2);
    const yut = ev => { ev.stopPropagation(); ev.preventDefault(); };
    document.addEventListener("click", yut, { capture: true, once: true });
    setTimeout(() => document.removeEventListener("click", yut, { capture: true }), 60);
    let k = h && h.b.dataset.git;
    if (h && h.b.dataset.grup != null) { const g = MN_Y[+h.b.dataset.grup]; k = g && (g.alt.includes(aktif) ? aktif : g.alt[0]); }
    if (k && k !== aktif) mnGit(k); else mnPill();
  };
  document.addEventListener("pointerup", birak); document.addEventListener("pointercancel", birak);
})();
function mnAc(e, id) {
  e.stopPropagation(); const d = document.getElementById(id), ac = !d.classList.contains("acik"); mnKapat();
  if (!ac) return;
  d.classList.add("acik"); $("#nav").classList.remove("mnGizli"); document.body.classList.remove("mnAltGizli");
  if (d.classList.contains("mnAltDrop")) { /* alt çubukta: düğmenin üstüne ortala, ekrandan taşırma */
    const b = document.querySelector('#mnAlt [data-grup="' + d.dataset.i + '"]'), k = d.parentNode.getBoundingClientRect(), r = b.getBoundingClientRect();
    const sol = Math.max(0, Math.min(k.width - d.offsetWidth, r.left - k.left + r.width / 2 - d.offsetWidth / 2)); d.style.left = sol + "px";
  }
}
function mnKapat() { document.querySelectorAll("#nav .acik,#mnAltCubuk .acik").forEach(d => d.classList.remove("acik")); }
function mnGit(k) { mnKapat(); gezin(k); }
document.addEventListener("click", e => { if (!e.target.closest(".mnDrop")) mnKapat(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") mnKapat(); }, true);
/* Aşağı kaydırınca gizle (üst menü ve alt çubuk), yukarı kaydırınca göster */
let mnY = window.scrollY;
window.addEventListener("scroll", () => {
  const y = window.scrollY, n = $("#nav"); if (!n) return;
  if (Math.abs(y - mnY) < 6) return;
  const gizle = y > mnY && y > 90 && !document.querySelector("#nav .acik,#mnAltCubuk .acik");
  if (gizle) { n.classList.add("mnGizli"); document.body.classList.add("mnAltGizli"); }
  else if (y < mnY || y <= 90) { n.classList.remove("mnGizli"); document.body.classList.remove("mnAltGizli"); }
  mnY = y;
}, { passive: true });
let mnZaman; window.addEventListener("resize", () => { clearTimeout(mnZaman); mnZaman = setTimeout(() => mnPill(true), 80); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => mnPill(true));
nav();
