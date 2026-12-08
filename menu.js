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

function nav() {
  const el = $("#nav"); if (!el) return;
  el.classList.add("mn");
  const yapi = mnYapi(), sag = SAYFALAR.filter(x => MN_SAG.includes(x[0]));
  const ust = yapi.map((g, i) => {
    if (g.k) return '<button class="tab mnT' + (g.k === aktif ? " on" : "") + '" title="' + mnKisa(g.k) + '" onclick="mnGit(\'' + g.k + '\')">' + g.ad + "</button>";
    const on = g.alt.includes(aktif);
    return '<div class="mnGrup"><button class="tab mnT' + (on ? " on" : "") + '" aria-haspopup="true" onclick="mnAc(event,\'mnG' + i + '\')">' + g.ad +
      '<svg class="mnOk" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button><div class="mnDrop glass" id="mnG' + i + '">' +
      g.alt.map(k => '<button class="mnDi' + (k === aktif ? " on" : "") + '" title="' + mnKisa(k) + '" onclick="mnGit(\'' + k + '\')">' + mnAd(k) + "</button>").join("") + "</div></div>";
  }).join("");
  const sheet = yapi.map(g => g.k ? null : g).filter(Boolean);
  const tekler = yapi.filter(g => g.k).map(g => g.k).concat(sag.map(x => x[0]));
  const kare = k => '<button class="' + (k === aktif ? "on" : "") + '" onclick="mnGit(\'' + k + '\')">' + mnIkon(k) + "<span>" + mnAd(k) + "</span></button>";
  el.innerHTML =
    '<div class="logo mnLogo" onclick="mnGit(\'home\')"><span class="mnMark">' +
      '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="3"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7.5 14h9"/></svg></span>' +
      "<b>10 Parmak</b><span>Klavye Öğren</span></div>" +
    '<div class="mnOrta" id="mnOrta">' + ust + '<div class="mnLens" id="mnLens" aria-hidden="true"><div class="mnLensIc" id="mnLensIc">' + mnKlon(yapi) + "</div></div></div>" +
    '<div class="mnSag">' + sag.map(([k, t]) => '<button class="mnIb' + (k === aktif ? " on" : "") + '" title="' + t + " · " + mnKisa(k) + '" aria-label="' + t + '" onclick="mnGit(\'' + k + '\')">' + mnIkon(k) + "</button>").join("") + "</div>" +
    '<div class="mnMobil"><span class="mnSayfa">' + mnAd(aktif) + '</span><button class="mnIb mnBurger" aria-label="Menü" onclick="mnAc(event,\'mnSheet\')"><svg class="mnI" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>' +
    '<div class="mnSheet glass" id="mnSheet"><div class="mnBas">Genel</div><div class="mnIz">' + tekler.map(kare).join("") + "</div>" +
      sheet.map(g => '<div class="mnBas">' + g.ad + '</div><div class="mnIz">' + g.alt.map(kare).join("") + "</div>").join("") + "</div>";
  mnPill();
}
/* ---------- Sıvı cam mercek (telefon sekme çubuğu tarzı) ----------
   Durunca: aktif sekmenin arkasında buzlu hap. Geçişte ya da sürüklerken: hap büyüyüp çubuktan taşan,
   altındaki yazıyı büyüten, kenarları gökkuşağı kıran bir merceğe dönüşür; hızla yatay uzar, yaylanarak oturur. */
function mnKlon(yapi) {
  return yapi.map(g => g.k ? '<button class="tab mnT' + (g.k === aktif ? " on" : "") + '" tabindex="-1">' + g.ad + "</button>"
    : '<div class="mnGrup"><button class="tab mnT' + (g.alt.includes(aktif) ? " on" : "") + '" tabindex="-1">' + g.ad + '<svg class="mnOk" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button></div>').join("");
}
const ML = { tut: 0, x: 0, w: 0, vx: 0, vw: 0, L: 0, vL: 0, tx: 0, tw: 0, ilk: true, surukle: false, kos: false, son: 0 };
function mnHedefler() {
  const o = $("#mnOrta"); if (!o) return [];
  const k = o.getBoundingClientRect();
  return [...o.querySelectorAll(":scope > .mnT, :scope > .mnGrup > .mnT")].map(b => { const r = b.getBoundingClientRect(); return { b, x: r.left - k.left, w: r.width }; });
}
function mnPill(anlik) {
  const on = mnHedefler().find(h => h.b.classList.contains("on"));
  if (!on || !on.w) { const l = $("#mnLens"); if (l) l.style.opacity = 0; ML.ilk = true; return; }
  if (Math.abs(on.x - ML.tx) > 1 && !ML.ilk && !anlik) ML.tut = performance.now() + 260;
  ML.tx = on.x; ML.tw = on.w;
  if (ML.ilk || anlik) { ML.x = on.x; ML.w = on.w; ML.vx = ML.vw = 0; ML.ilk = false; }
  mnCiz(); mnKos();
}
function mnKos() { if (!ML.kos) { ML.kos = true; ML.son = performance.now(); requestAnimationFrame(mnAdim); } }
function mnAdim(t) {
  const dt = Math.min(0.032, (t - ML.son) / 1000); ML.son = t;
  const yay = (x, v, h, k, c) => { const a = k * (h - x) - c * v; v += a * dt; return [x + v * dt, v]; };
  [ML.x, ML.vx] = yay(ML.x, ML.vx, ML.tx, ML.surukle ? 900 : 230, ML.surukle ? 52 : 22);
  [ML.w, ML.vw] = yay(ML.w, ML.vw, ML.tw, 260, 26);
  const hareket = ML.surukle || t < ML.tut || Math.abs(ML.tx - ML.x) > 3 || Math.abs(ML.vx) > 40;
  [ML.L, ML.vL] = yay(ML.L, ML.vL, hareket ? 1 : 0, hareket ? 520 : 170, hareket ? 34 : 22);
  mnCiz();
  const dur = !ML.surukle && t >= ML.tut && Math.abs(ML.tx - ML.x) < .3 && Math.abs(ML.vx) < 2 && Math.abs(ML.tw - ML.w) < .3 && Math.abs(ML.L) < .004 && Math.abs(ML.vL) < .01;
  if (dur) { ML.x = ML.tx; ML.w = ML.tw; ML.L = 0; ML.vx = ML.vw = ML.vL = 0; mnCiz(); ML.kos = false; return; }
  requestAnimationFrame(mnAdim);
}
function mnCiz() {
  const l = $("#mnLens"), ic = $("#mnLensIc"), o = $("#mnOrta"); if (!l || !o) return;
  const L = Math.max(0, Math.min(1.15, ML.L)), hiz = Math.abs(ML.vx);
  const sx = 1 + .2 * L + Math.min(.32, hiz / 2600), sy = 1 + .44 * L - Math.min(.1, hiz / 7000);
  l.style.opacity = 1;
  l.style.width = ML.w + "px";
  l.style.transform = "translateX(" + ML.x + "px) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
  l.style.setProperty("--L", Math.min(1, L).toFixed(3));
  ic.style.width = o.clientWidth + "px"; ic.style.transform = "translateX(" + (-ML.x) + "px)";
}
/* Sürükleyerek sekme seçme */
(function () {
  let bas = null, oldu = false;
  document.addEventListener("pointerdown", e => {
    const o = e.target.closest && e.target.closest("#mnOrta"); if (!o || e.button || e.target.closest(".mnDrop")) return;
    bas = { x: e.clientX, id: e.pointerId }; oldu = false;
    if (e.target.closest(".mnT.on")) { ML.tut = performance.now() + 220; mnKos(); }
  });
  document.addEventListener("pointermove", e => {
    if (!bas || e.pointerId !== bas.id) return;
    const o = $("#mnOrta"); if (!o) return;
    if (!oldu && Math.abs(e.clientX - bas.x) > 6) { oldu = true; ML.surukle = true; mnKapat(); try { o.setPointerCapture(e.pointerId); } catch (_) {} }
    if (!oldu) return;
    const k = o.getBoundingClientRect(), px = e.clientX - k.left, hs = mnHedefler();
    const yak = hs.reduce((a, h) => Math.abs(h.x + h.w / 2 - px) < Math.abs(a.x + a.w / 2 - px) ? h : a, hs[0]);
    ML.tw = yak.w; ML.tx = Math.max(-8, Math.min(k.width - yak.w + 8, px - yak.w / 2)); mnKos();
  });
  const birak = e => {
    if (!bas || e.pointerId !== bas.id) return; bas = null;
    if (!oldu) return;
    ML.surukle = false;
    const hs = mnHedefler(), mx = ML.tx + ML.tw / 2;
    const yak = hs.reduce((a, h) => Math.abs(h.x + h.w / 2 - mx) < Math.abs(a.x + a.w / 2 - mx) ? h : a, hs[0]);
    const yut = ev => { ev.stopPropagation(); ev.preventDefault(); };
    document.addEventListener("click", yut, { capture: true, once: true });
    setTimeout(() => document.removeEventListener("click", yut, { capture: true }), 60);
    const g = yak.b.closest(".mnGrup");
    if (!g) { const k = (yak.b.getAttribute("onclick") || "").match(/mnGit\('([^']+)'\)/); if (k) mnGit(k[1]); else mnPill(); }
    else { const ilk = g.querySelector(".mnDi.on") || g.querySelector(".mnDi"); const k = ilk && (ilk.getAttribute("onclick") || "").match(/mnGit\('([^']+)'\)/); if (k) mnGit(k[1]); else mnPill(); }
  };
  document.addEventListener("pointerup", birak); document.addEventListener("pointercancel", birak);
})();
function mnAc(e, id) { e.stopPropagation(); const d = document.getElementById(id), ac = !d.classList.contains("acik"); mnKapat(); if (ac) { d.classList.add("acik"); $("#nav").classList.remove("mnGizli"); } }
function mnKapat() { document.querySelectorAll("#nav .acik").forEach(d => d.classList.remove("acik")); }
function mnGit(k) { mnKapat(); gezin(k); }
document.addEventListener("click", e => { if (!e.target.closest(".mnDrop,.mnSheet")) mnKapat(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") mnKapat(); }, true);
/* Aşağı kaydırınca gizle, yukarı kaydırınca göster */
let mnY = window.scrollY;
window.addEventListener("scroll", () => {
  const y = window.scrollY, n = $("#nav"); if (!n) return;
  if (Math.abs(y - mnY) < 6) return;
  if (y > mnY && y > 90 && !n.querySelector(".acik")) n.classList.add("mnGizli"); else if (y < mnY || y <= 90) n.classList.remove("mnGizli");
  mnY = y;
}, { passive: true });
let mnZaman; window.addEventListener("resize", () => { clearTimeout(mnZaman); mnZaman = setTimeout(() => mnPill(true), 80); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => mnPill(true));
nav();
