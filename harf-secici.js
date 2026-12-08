/* =====================================================================
   harf-secici.js  -  OYUN ÖNCESİ HARF SEÇİMİ
   Oyuna girmeden önce hangi harfleri çalışacağını seçersin; oyunlar
   yalnızca o harflerden oluşan kelimeler verir. Kelime azsa o harflerden
   harf dizileri üretilir. Seçim save.oyunHarf'ta saklanır ("" = tüm harfler).
   Kancalar (oyunlar.js): oyunBaslat başında harfKanca(id), oyunlar() içinde
   HARF.onay = false. Tüm oyunlar kelimeyi oyunHavuz(min, max) ile alır;
   bu dosya oyunHavuz'u seçime göre süzen sürümle sarar.
   ===================================================================== */
var HARF = { onay: false, oyun: null, sec: "", odak: false };
const HARF_SIRALAR = ["qwertyuıopğü", "asdfghjklşi", "zxcvbnmöç"];
const HARF_TUM = HARF_SIRALAR.join("");
const HARF_UNLU = "aeıioöuü";
const HARF_GRUPLAR = [
  ["", "Tüm harfler"],
  ["asdfghjklşi", "Ana sıra"],
  ["qwertyuıopğü", "Üst sıra"],
  ["zxcvbnmöç", "Alt sıra"],
  ["qwertasdfgzxcvb", "Sol el"],
  ["yuıopğühjklşinmöç", "Sağ el"],
  ["çğıöşü", "Türkçe harfler", true],
  ["asdfjkl", "Başlangıç (asdf jkl)"]
];

/* Seçimi temizle: yalnızca klavyedeki harfler, tekrarsız, klavye sırasında */
const harfTemiz = s => { const c = new Set([...trLower(String(s || ""))].filter(ch => HARF_TUM.includes(ch))); return [...HARF_TUM].filter(ch => c.has(ch)).join(""); };

/* Tüm içerikteki kelimeler (kelimeler + cümleler + paragraflar + pratik metinleri) */
let _harfKelimeler = null;
function harfTumKelimeler() {
  if (_harfKelimeler) return _harfKelimeler;
  const s = new Set();
  const ekle = t => String(t || "").split(/\s+/).forEach(w => { w = trLower(w); if (/^\p{L}+$/u.test(w)) s.add(w); });
  (IC.kelimeler || []).forEach(ekle);
  (IC.cumleler || []).forEach(ekle);
  (IC.paragraflar || []).forEach(ekle);
  (IC.pratikKategorileri || []).forEach(c => (c.metinler || []).forEach(ekle));
  return (_harfKelimeler = [...s]);
}

/* Yalnızca seçilen harflerden harf dizisi üret (ünlü/ünsüz sırayla, okunabilir olsun) */
function harfDizileri(harf, min, max, adet, var_) {
  const h = [...harf], un = h.filter(c => HARF_UNLU.includes(c)), uns = h.filter(c => !HARF_UNLU.includes(c));
  const r = a => a[Math.floor(Math.random() * a.length)];
  const ust = Math.max(min, Math.min(max, min + 3)), out = new Set(var_);
  for (let deneme = 0; out.size < var_.length + adet && deneme < adet * 40; deneme++) {
    const L = min + Math.floor(Math.random() * (ust - min + 1));
    let w = "", unluMu = Math.random() < 0.5;
    for (let i = 0; i < L; i++) {
      if (un.length && uns.length) { w += unluMu ? r(un) : r(uns); unluMu = Math.random() < 0.8 ? !unluMu : unluMu; }
      else w += r(h);
    }
    out.add(w);
  }
  return [...out].filter(w => !var_.includes(w));
}

/* Ortak fonksiyon: seçilen harflerden kelime havuzu. asgari: en az kaç kelime olsun */
const _harfOnbellek = {};
function harfHavuz(harf, min, max, asgari) {
  harf = harfTemiz(harf); asgari = asgari || 24;
  if (!harf) return harfHamHavuz(min, max);
  const key = harf + "|" + min + "|" + max + "|" + asgari;
  if (_harfOnbellek[key]) return _harfOnbellek[key];
  const set = new Set(harf);
  const uy = w => w.length >= min && w.length <= max && [...w].every(c => set.has(c));
  const gs = new Set(harfTumKelimeler().filter(uy));
  if (window.HARF_DIZIN) { HARF_DIZIN.hazirla(harf); HARF_DIZIN.kelimeler(harf).forEach(w => { if (w.length >= min && w.length <= max) gs.add(w); }); }
  const gercek = [...gs];
  const sonuc = gercek.length >= asgari ? gercek : gercek.concat(harfDizileri(harf, min, max, asgari - gercek.length, gercek));
  sonuc.gercek = gercek.length;
  return (_harfOnbellek[key] = sonuc);
}
/* Seçili harfler (balon gibi tek harfli oyunlar için) */
function oyunHarfleri() { const h = harfTemiz(save.oyunHarf); return [...(h || TUM)]; }

/* ---------- Oyun kelimeleri: anlamlı, bilinen kelimeler ----------
   Oyunlarda seyrek/tuhaf kütüphane kelimeleri yerine önce sık kullanılan gerçek kelimeler gelir:
   içerikteki kelimeler + metinlerdeki (cümle, paragraf) kelimeler + kütüphanenin en sık 12.000 kelimesi.
   Harf seçimiyle bu listeden yeterli kelime çıkmazsa yüklü tüm gerçek kelimelere bakılır;
   harf dizisi yalnızca o harflerle neredeyse hiç kelime yoksa eklenir. */
let _oyunSik = null, _oyunOnbellek = {};
function oyunSikKelimeler() {
  if (_oyunSik) return _oyunSik;
  const s = new Set(), ekle = t => String(t || "").split(/\s+/).forEach(w => { w = trLower(w); if (/^\p{L}{2,}$/u.test(w)) s.add(w); });
  const K = window.KUTUPHANE;
  ((K && K.temel) || IC.kelimeler || []).forEach(ekle);
  (IC.cumleler || []).forEach(ekle);
  (IC.paragraflar || []).forEach(ekle);
  (window.oyunMetinleri ? oyunMetinleri() : []).forEach(ekle);
  if (K && K.cekirdek) K.cekirdek.slice(0, 12000).forEach(ekle);
  return (_oyunSik = [...s]);
}
/* Odak modu: seçilen harflerin EN AZ BİRİ geçen tüm kelimeler (diğer harfler serbest).
   "Yalnız bu harfler" kuralı Türkçe harflerde dil gereği çok az kelime bırakır (yalnız ç ğ ı ö ş ü ile ~12 kelime);
   odakta yüklü kütüphanenin tamamı taranır, seçilen harften çok içerenler öne gelir. save.oyunOdak */
let _odakOnbellek = {};
function oyunOdakHavuz(harf, min, max) {
  harf = harfTemiz(harf);
  const key = harf + "|" + min + "|" + max;
  if (_odakOnbellek[key]) return _odakOnbellek[key];
  const set = new Set(harf), say = w => { let n = 0; for (const c of w) if (set.has(c)) n++; return n; };
  const g = new Set(), ekle = w => { if (w.length >= min && w.length <= max && /^\p{L}+$/u.test(w) && say(w)) g.add(w); };
  oyunSikKelimeler().forEach(ekle);
  harfTumKelimeler().forEach(ekle);
  (IC.kelimeler || []).forEach(ekle);
  /* sıra: önce sık kelimeler, sonra içerik ve kütüphane (eklenme sırası) */
  const gercek = [...g];
  const sonuc = gercek.length >= 4 ? gercek : gercek.concat(harfDizileri(harf, min, max, 12 - gercek.length, gercek));
  sonuc.gercek = gercek.length; sonuc.odak = true;
  return (_odakOnbellek[key] = sonuc);
}
function oyunHarfHavuz(harf, min, max, odak) {
  harf = harfTemiz(harf);
  if (harf && (odak === undefined ? save.oyunOdak : odak)) return oyunOdakHavuz(harf, min, max);
  const key = harf + "|" + min + "|" + max;
  if (_oyunOnbellek[key]) return _oyunOnbellek[key];
  const set = new Set(harf), uyar = w => w.length >= min && w.length <= max && (!harf || [...w].every(c => set.has(c)));
  let gercek = oyunSikKelimeler().filter(uyar);
  /* Harf seçiliyse: sık kelimelerin yanına 1 milyonluk kütüphanede bu harflerle yazılabilen TÜM kelimeler (harf-dizin.js) */
  if (harf) {
    const g = new Set(gercek);
    harfTumKelimeler().forEach(w => { if (uyar(w)) g.add(w); });
    if (window.HARF_DIZIN) { HARF_DIZIN.hazirla(harf); HARF_DIZIN.kelimeler(harf).forEach(w => { if (w.length >= min && w.length <= max) g.add(w); }); }
    gercek = [...g];
  }
  if (!gercek.length && !harf) gercek = harfHamHavuz(min, max);
  const sonuc = gercek.length >= 4 ? gercek.slice() : gercek.concat(harfDizileri(harf || HARF_TUM, min, max, 12 - gercek.length, gercek));
  sonuc.gercek = gercek.length;
  return (_oyunOnbellek[key] = sonuc);
}
window.addEventListener("kutuphane", () => { _oyunSik = null; _oyunOnbellek = {}; _odakOnbellek = {}; });
window.addEventListener("harfdizin", () => {
  _oyunOnbellek = {}; Object.keys(_harfOnbellek).forEach(k => delete _harfOnbellek[k]);
  if (document.getElementById("hsOn")) harfCiz(false);
});

/* oyunHavuz'u sar: seçim varsa yalnızca o harflerden kelime ver */
const harfHamHavuz = window.oyunHavuz;
window.oyunHavuz = function (min, max) { return oyunHarfHavuz(save.oyunHarf, min, max); };

/* ---------- Kanca: oyuna girmeden önce seçim ekranı ---------- */
function harfKanca(id) {
  if (HARF.onay) return false;
  harfSeciciAc(id); return true;
}
function harfSeciciAc(id) {
  const o = OYUNLAR.find(x => x.id === id); if (!o) return;
  oyunDurdur(); HARF.oyun = id; HARF.sec = harfTemiz(save.oyunHarf); HARF.odak = !!save.oyunOdak;
  const z = zayifTuslar().map(x => x.k).filter(k => HARF_TUM.includes(k)).join("");
  const gruplar = HARF_GRUPLAR.concat(z ? [[z, "Zayıf tuşlarım"]] : []);
  let kb = '<div class="kb" id="hsKb">';
  HARF_SIRALAR.forEach((r, i) => {
    kb += '<div class="krow" style="margin-left:' + (i * 14) + 'px">';
    [...r].forEach(k => kb += '<div class="key" data-h="' + k + '" style="cursor:pointer;--c:' + (TINT[FMAP[k]] || "") + '" onclick="harfTikla(\'' + k + '\')">' + k + "</div>");
    kb += "</div>";
  });
  kb += "</div>";
  sayfa("oyunlar", '<section class="panel glass"><div class="muted">' + o.ad + '</div><h1>Hangi harfleri çalışacaksın?</h1>' +
    '<p class="muted">Klavyeden harflere tıkla ya da kutuya yaz. Oyun yalnızca bu harflerden oluşan kelimeler verir. Boş bırakırsan tüm harfler gelir.</p>' +
    '<input id="hsKutu" autocomplete="off" spellcheck="false" placeholder="örnek: asdf jkl" style="width:100%;font-size:1.3rem;font-family:Consolas,monospace;letter-spacing:4px;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.2);color:var(--text);margin-bottom:12px">' +
    '<div class="btns" style="flex-wrap:wrap;margin-bottom:12px">' + gruplar.map(([h, ad, od]) => '<button onclick="harfAyarla(\'' + h + '\',' + !!od + ')">' + ad + "</button>").join("") + "</div>" +
    '<div class="btns" style="flex-wrap:wrap;margin-bottom:12px" id="hsMod">' +
    '<button data-od="0" onclick="harfOdak(false)">Yalnız bu harfler</button>' +
    '<button data-od="1" onclick="harfOdak(true)">Bu harfler geçen tüm kelimeler</button></div>' +
    kb +
    '<div id="hsOn" style="margin-top:14px"></div>' +
    '<div class="btns" style="margin-top:14px"><button class="primary" onclick="harfBasla()">Başla (Enter)</button><button onclick="oyunlar()">Oyunlar</button></div></section>');
  const kutu = document.getElementById("hsKutu");
  kutu.addEventListener("input", () => { HARF.sec = harfTemiz(kutu.value); harfCiz(true); });
  kutu.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); harfBasla(); }
    else if (e.key === "Escape") { e.preventDefault(); oyunlar(); }
  });
  harfCiz(true); kutu.focus();
}
function harfCiz(kutuyuYaz) {
  const kutu = document.getElementById("hsKutu"); if (!kutu) return;
  if (kutuyuYaz) kutu.value = HARF.sec;
  document.querySelectorAll("#hsMod button").forEach(b => b.classList.toggle("primary", (b.dataset.od === "1") === !!HARF.odak));
  document.querySelectorAll("#hsKb .key").forEach(e => {
    const on = HARF.sec.includes(e.dataset.h);
    e.style.outline = on ? "2px solid rgba(255,255,255,.9)" : "none";
    e.style.opacity = !HARF.sec || on ? "1" : ".35";
  });
  const on = document.getElementById("hsOn");
  if (!HARF.sec) { on.innerHTML = '<p class="muted">Tüm harfler seçili: oyun normal kelimelerle oynanır.</p>'; return; }
  if (HARF.odak) {
    const hv = oyunHarfHavuz(HARF.sec, 2, 12, true), orn = oyunKarb(hv.slice()).slice(0, 24);
    on.innerHTML = '<p class="muted">Odak harfleri: <b style="letter-spacing:3px;text-transform:uppercase">' + HARF.sec + "</b> • " +
      hv.gercek.toLocaleString("tr") + " gerçek kelime: her kelimede bu harflerden en az biri geçer, diğer harfler serbest.</p>" +
      '<div style="font-family:Consolas,monospace;font-size:1.05rem;line-height:1.9;word-spacing:10px">' + orn.join(" ") + "</div>";
    return;
  }
  const yuk = window.HARF_DIZIN && !HARF_DIZIN.hazirMi(HARF.sec);
  if (yuk) { clearTimeout(HARF.zaman); const h = HARF.sec; HARF.zaman = setTimeout(() => HARF_DIZIN.hazirla(h), 250); }
  const hav = oyunHarfHavuz(HARF.sec, 2, 12), ornek = oyunKarb(hav.slice()).slice(0, 24);
  on.innerHTML = '<p class="muted">Seçilen harfler: <b style="letter-spacing:3px;text-transform:uppercase">' + HARF.sec + "</b> • " +
    (hav.gercek ? hav.gercek.toLocaleString("tr") + " gerçek kelime bulundu" : yuk ? "kelimeler aranıyor" : "bu harflerle kelime bulunamadı") +
    (yuk ? " (kütüphane taranıyor, sayı artacak…)" : "") +
    (hav.length > hav.gercek ? ", kelime az olduğu için bu harflerden diziler eklendi" : "") + '.' +
    (!yuk && hav.gercek < 150 ? ' Bu harflerle Türkçede az kelime var; <a href="#" onclick="harfOdak(true);return false">bu harfler geçen tüm kelimelerle</a> çalışabilirsin.' : "") + '</p>' +
    '<div style="font-family:Consolas,monospace;font-size:1.05rem;line-height:1.9;word-spacing:10px">' + ornek.join(" ") + "</div>";
}
function harfTikla(k) {
  HARF.sec = HARF.sec.includes(k) ? HARF.sec.replace(k, "") : harfTemiz(HARF.sec + k);
  harfCiz(true); const kutu = document.getElementById("hsKutu"); if (kutu) kutu.focus();
}
function harfOdak(v) { HARF.odak = !!v; harfCiz(true); const kutu = document.getElementById("hsKutu"); if (kutu) kutu.focus(); }
function harfAyarla(h, od) { HARF.sec = harfTemiz(h); HARF.odak = !!od; harfCiz(true); const kutu = document.getElementById("hsKutu"); if (kutu) kutu.focus(); }
function harfBasla(hazir) {
  save.oyunHarf = HARF.sec; save.oyunOdak = !!(HARF.sec && HARF.odak); store();
  /* kütüphane taraması bitmediyse en fazla 4 sn bekle */
  if (!hazir && !save.oyunOdak && window.HARF_DIZIN && HARF.sec && !HARF_DIZIN.hazirMi(HARF.sec)) {
    if (HARF.bekle) return;
    HARF.bekle = true;
    const on = document.getElementById("hsOn"); if (on) on.insertAdjacentHTML("afterbegin", '<p><b>Kelimeler hazırlanıyor…</b></p>');
    return Promise.race([HARF_DIZIN.hazirla(HARF.sec), new Promise(ok => setTimeout(ok, 4000))]).then(() => {
      HARF.bekle = false; _oyunOnbellek = {};
      if (HARF.oyun && document.getElementById("hsOn")) harfBasla(true);
    });
  }
  HARF.onay = true; oyunBaslat(HARF.oyun);
  const bas = document.querySelector("#app .panel .muted");
  if (bas) bas.textContent += " • Harfler: " + (HARF.sec ? HARF.sec.toLocaleUpperCase("tr") + (save.oyunOdak ? " (odak)" : "") : "tümü");
}
