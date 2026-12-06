/* =====================================================================
   oyunlar.js  -  YAZMA OYUNLARI
   Yeni oyun eklemek: aşağıdaki OYUNLAR listesine bir kayıt ekle:
     { id, ad, aciklama, baslat(zorluk, alan) }
   baslat(), `alan` (bir DOM öğesi) içine oyunu kurar ve bir durdur()
   fonksiyonu döndürür. Skor kaydı için skorKaydet(oyunId, zorluk, skor).
   Rekorlar save.oyun[oyunId][zorluk] altında tutulur (Drive'a da gider).
   ===================================================================== */
var OYUN = null; /* çalışan oyunun durdur fonksiyonu */
const ZORLUKLAR = [["kolay", "Kolay"], ["orta", "Orta"], ["zor", "Zor"]];
let oyunSecim = { id: null, zorluk: "orta" };
/* Zorluk otomatik: seviye tespiti + son alıştırma/test sonuçlarından (hız, doğruluk) belirlenir. */
function oyunSeviyeBilgi() {
  const g = (save.gecmis || []).filter(x => x.wpm > 0).slice(0, 8), sv = save.seviye;
  let wpm = sv ? sv.wpm : 15, acc = sv ? sv.acc : 92;
  if (g.length) { const ort = k => g.reduce((n, x) => n + (x[k] || 0), 0) / g.length, w = g.length >= 3 ? 1 : 0.5; wpm = sv ? wpm * (1 - w) + ort("wpm") * w : ort("wpm"); acc = ort("acc") || acc; }
  if (acc < 90) wpm *= 0.85;
  return { wpm: Math.round(wpm), acc: Math.round(acc), z: wpm < 16 ? "kolay" : wpm < 32 ? "orta" : "zor" };
}
const oyunUyum = () => ({ x: 1, iyi() { this.x = Math.min(1.4, this.x * 1.012); }, kotu() { this.x = Math.max(0.7, this.x * 0.9); } });
function oyunRastgele(hav) {
  const z = zayifTuslar().map(x => x.k);
  if (z.length && Math.random() < 0.4) { const a = hav.filter(w => [...w].some(c => z.includes(c))); if (a.length) return a[Math.floor(Math.random() * a.length)]; }
  return hav[Math.floor(Math.random() * hav.length)];
}

function skorKaydet(id, z, skor) {
  save.oyun = save.oyun || {}; const o = save.oyun[id] || (save.oyun[id] = {});
  const yeniRekor = skor > (o[z] || 0); if (yeniRekor) o[z] = skor;
  save.oyunSon = save.oyunSon || {}; (save.oyunSon[id] = save.oyunSon[id] || {})[z] = skor;
  gunEkle(); store(); return yeniRekor;
}
const sonPuan = (id, z) => (save.oyunSon && save.oyunSon[id] && save.oyunSon[id][z]) || 0;
const rekor = (id, z) => (save.oyun && save.oyun[id] && save.oyun[id][z]) || 0;
function oyunDurdur() { if (OYUN) { try { OYUN(); } catch (e) {} OYUN = null; } }

const OYUNLAR = [
  {
    id: "dusen", ad: "Düşen kelimeler", aciklama: "Kelimeler yukarıdan düşer. Yazarak patlat, yere inmesine izin verme.",
    baslat(zor, alan) {
      const P = { kolay: { v: 26, ara: 2.6, can: 7, max: 5 }, orta: { v: 38, ara: 2.0, can: 5, max: 7 }, zor: { v: 52, ara: 1.5, can: 4, max: 10 } }[zor];
      const havuz = oyunHavuz(3, P.max);
      alan.innerHTML = '<div class="statbar"><div class="stat"><b id="oSkor">0</b><span>Skor</span></div><div class="stat"><b id="oCan"></b><span>Can</span></div><div class="stat"><b id="oSev">1</b><span>Seviye</span></div><div class="stat"><b id="oRek">' + rekor("dusen", zor) + '</b><span>Rekor</span></div></div>' +
        '<div id="oSaha" style="position:relative;height:380px;overflow:hidden;border-radius:16px;background:rgba(0,0,0,.22)"></div>' +
        '<div class="muted" style="text-align:center;margin-top:8px">Kelimeyi yaz, kendiliğinden patlar. Esc: çık • Tab: yeniden başla</div>';
      const saha = alan.querySelector("#oSaha"), H = 380;
      const uy = oyunUyum(); let kel = [], skor = 0, can = P.can, sev = 1, patlayan = 0, son = performance.now(), sayac = P.ara * 0.6, bitti = false, raf = 0, hedef = null, yazilan = "", seri = 0;
      const cizCan = () => { alan.querySelector("#oCan").textContent = "♥".repeat(Math.max(0, can)); };
      const ciz = () => {
        kel.forEach(k => {
          const typed = k === hedef ? yazilan.length : 0;
          k.el.innerHTML = '<span style="color:var(--ok)">' + k.w.slice(0, typed) + "</span>" + k.w.slice(typed);
          k.el.style.top = k.y + "px"; k.el.style.background = k === hedef ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.1)";
        });
        alan.querySelector("#oSkor").textContent = skor; alan.querySelector("#oSev").textContent = sev;
      };
      function ekle() {
        const w = havuz[Math.floor(Math.random() * havuz.length)]; if (!w) return;
        const el = document.createElement("div");
        el.style.cssText = "position:absolute;padding:4px 12px;border-radius:12px;font-family:Consolas,monospace;font-size:1.15rem;white-space:nowrap;transition:background .15s;backdrop-filter:blur(6px)";
        const gen = 90 + w.length * 13; el.style.left = Math.random() * Math.max(10, saha.clientWidth - gen) + "px";
        saha.appendChild(el); kel.push({ w, el, y: -30 });
      }
      function patlat(k) {
        k.el.style.transition = "transform .25s,opacity .25s"; k.el.style.transform = "scale(1.6)"; k.el.style.opacity = "0";
        setTimeout(() => k.el.remove(), 260);
        kel = kel.filter(x => x !== k); hedef = null; yazilan = ""; seri++;
        skor += k.w.length * 10 + Math.min(seri, 10) * 2; patlayan++; uy.iyi();
        if (patlayan % 10 === 0) sev++;
      }
      function bit() {
        bitti = true; cancelAnimationFrame(raf);
        const yeni = skorKaydet("dusen", zor, skor);
        saha.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center"><h2>Oyun bitti</h2><div class="big" style="font-size:2.4rem">' + skor + "</div><div class=\"muted\">" + patlayan + " kelime • seviye " + sev + (yeni ? " • yeni rekor ✓" : "") + '</div><div class="btns"><button class="primary" onclick="oyunBaslat(\'dusen\')">Tekrar oyna</button><button onclick="oyunlar()">Oyunlar</button></div></div>';
        alan.querySelector("#oRek").textContent = rekor("dusen", zor);
      }
      function dongu(t) {
        const dt = Math.min(0.1, (t - son) / 1000); son = t;
        const v = P.v * (1 + (sev - 1) * 0.16) * uy.x;
        sayac -= dt; if (sayac <= 0) { ekle(); sayac = Math.max(0.55, P.ara * Math.pow(0.9, sev - 1)); }
        for (const k of kel.slice()) {
          k.y += v * dt;
          if (k.y > H - 34) { k.el.remove(); kel = kel.filter(x => x !== k); if (k === hedef) { hedef = null; yazilan = ""; } can--; seri = 0; uy.kotu(); cizCan(); if (can <= 0) { bit(); return; } }
        }
        ciz(); raf = requestAnimationFrame(dongu);
      }
      function tus(e) {
        if (e.key === "Escape") { oyunlar(); return; }
        if (e.key === "Tab") { e.preventDefault(); oyunBaslat("dusen"); return; }
        if (bitti || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
        e.preventDefault();
        const c = trLower(e.key);
        if (hedef) {
          if (hedef.w[yazilan.length] === c) { yazilan += c; if (yazilan === hedef.w) patlat(hedef); }
          else seri = 0;
          return;
        }
        const aday = kel.filter(k => k.w[0] === c).sort((a, b) => b.y - a.y)[0];
        if (aday) { hedef = aday; yazilan = c; if (aday.w === c) patlat(aday); } else seri = 0;
      }
      window.addEventListener("keydown", tus); cizCan(); ciz(); raf = requestAnimationFrame(dongu);
      return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", tus); };
    }
  }
];

function oyunBaslat(id) {
  const o = OYUNLAR.find(x => x.id === id); if (!o) return;
  if (typeof harfKanca === "function" && harfKanca(id)) return; /* önce harf seçimi (harf-secici.js) */
  oyunDurdur(); oyunSecim.id = id; oyunSecim.zorluk = oyunSeviyeBilgi().z;
  sayfa("oyunlar", '<section class="panel glass"><div class="muted">' + o.ad + " • " + (ZORLUKLAR.find(z => z[0] === oyunSecim.zorluk) || [])[1] + '</div><div id="oyunAlan"></div></section>');
  OYUN = o.baslat(oyunSecim.zorluk, document.getElementById("oyunAlan"));
}
function oyunlar() {
  oyunDurdur(); if (typeof HARF !== "undefined") HARF.onay = false;
  const sv = oyunSeviyeBilgi(); oyunSecim.zorluk = sv.z;
  const zb = '<p class="muted">Zorluk senin seviyene göre otomatik ayarlanır: <b>' + ZORLUKLAR.find(z => z[0] === sv.z)[1] + "</b> (yaklaşık " + sv.wpm + " k/dk, %" + sv.acc + " doğruluk). Oynadıkça oyun içinde de sana uyum sağlar." + (save.seviye ? "" : " Seviye tespiti yaparsan daha doğru ayarlanır.") + "</p>";
  sayfa("oyunlar", '<section class="panel glass"><h1>Oyunlar</h1><p class="muted">Yazmayı eğlenceyle pekiştir. Bir oyun seç.</p>' + zb + "</section>" +
    '<div class="list">' + OYUNLAR.map(o => '<div class="row glass" onclick="oyunBaslat(\'' + o.id + '\')"><div class="t"><b>' + o.ad + "</b><small>" + o.aciklama + " Rekorun: " + rekor(o.id, oyunSecim.zorluk) + '</small></div><div class="st">Oyna →</div></div>').join("") + "</div>");
}

/* ---------- Ortak yardımcılar (yeni oyunlar için) ---------- */
function oyunHavuz(min, max) { return (IC.kelimeler || []).map(w => trLower(w)).filter(w => /^\p{L}+$/u.test(w) && w.length >= min && w.length <= max); }
function oyunKur(alan, id, zor, statlar, h) {
  alan.innerHTML = '<div class="statbar">' + statlar.map(([k, t, v]) => '<div class="stat"><b data-s="' + k + '">' + v + "</b><span>" + t + "</span></div>").join("") + '<div class="stat"><b>' + rekor(id, zor) + '</b><span>Rekor</span></div><div class="stat"><b>' + sonPuan(id, zor) + '</b><span>Son</span></div></div>' +
    '<div class="oSaha" style="position:relative;height:' + h + 'px;overflow:hidden;border-radius:16px;background:rgba(0,0,0,.22)"></div><div class="muted" style="text-align:center;margin-top:8px">Esc: çık • Tab: yeniden başla</div>';
  const saha = alan.querySelector(".oSaha"); let fn = null;
  const tus = e => {
    if (e.key === "Escape") { oyunlar(); return; }
    if (e.key === "Tab") { e.preventDefault(); oyunBaslat(id); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || (e.key.length !== 1 && e.key !== "Backspace" && e.key !== "Enter")) return;
    e.preventDefault(); if (fn) fn(e);
  };
  window.addEventListener("keydown", tus);
  return { saha, set: (k, v) => { const e = alan.querySelector('[data-s="' + k + '"]'); if (e) e.textContent = v; }, tus: f => { fn = f; }, son: () => window.removeEventListener("keydown", tus) };
}
function oyunBitis(saha, id, zor, skor, satir) {
  const onceki = sonPuan(id, zor), yeni = skorKaydet(id, zor, skor);
  satir += (satir ? " • " : "") + "rekor " + rekor(id, zor) + " • önceki puan " + onceki;
  saha.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center"><h2>Oyun bitti</h2><div class="big" style="font-size:2.4rem">' + skor + '</div><div class="muted">' + satir + (yeni ? " • yeni rekor ✓" : "") + '</div><div class="btns"><button class="primary" onclick="oyunBaslat(\'' + id + '\')">Tekrar oyna</button><button onclick="oyunlar()">Oyunlar</button></div></div>';
}
const oyunKarb = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Ortak puan / kombo / sürekli hızlanma motoru ----------
   const m = oyunMotor(id, zor);
   oyunKur(alan, id, zor, [...m.statlar(), ...kendi_statlarin], h)  -> Puan, Kombo, Hız kutuları
   m.dogru(uzunluk)  : doğru kelime/hedef; puan ekler (kelime + kombo + hız bonusu), puanı döndürür
   m.hata()          : seri kırılır, hız biraz düşer
   m.ilerle(dt)      : her karede çağır; hız hiç durmadan artar (Subway Surfers mantığı)
   m.hiz             : hız çarpanı (1 = başlangıç); oyun kendi hızını bunla çarpar
   m.puan, m.seri    : güncel değerler;  m.goster(set) : kutuları günceller
   m.bitir(saha, id, zor, satir) : rekoru/son puanı kaydeder, bitiş ekranını gösterir (rekor + son puan ile)
   Hız eğrisi: ln(hız) saniyede ~%1.1 artar (~1 dk'da 2×), tavan 4×; hata: ×0.88. */
function oyunBaslangicHizi() {
  const sv = oyunSeviyeBilgi(), seviyeHiz = Math.min(1.5, Math.max(0.7, 0.6 + sv.wpm / 40));
  const son = save.oyunHiz; /* son oyunların bittiği hız (üstel ortalama) */
  return son ? 0.5 * seviyeHiz + 0.5 * Math.min(1.8, Math.max(0.7, son * 0.7)) : seviyeHiz;
}
function oyunMotor(id, zor) {
  const m = {
    id, zor, puan: 0, seri: 0, enSeri: 0, dogruSay: 0, hataSay: 0, hiz: oyunBaslangicHizi(), baslangic: 0, set: null,
    carpan() { return Math.min(4, 1 + Math.floor(this.seri / 5) * 0.5); },
    statlar() { return [["puan", "Puan", 0], ["kombo", "Kombo", "×1"], ["hiz", "Hız", this.hiz.toFixed(1) + "×"]]; },
    dogru(uzunluk) {
      const taban = Math.max(1, uzunluk || 1) * 10, kombo = this.carpan(), hizBonus = Math.round(taban * Math.max(0, this.hiz - 1) * 0.5);
      const p = Math.round(taban * kombo) + hizBonus;
      this.puan += p; this.seri++; this.dogruSay++; this.enSeri = Math.max(this.enSeri, this.seri); this.goster(); return p;
    },
    hata() { this.seri = 0; this.hataSay++; this.hiz = Math.max(0.6, this.hiz * 0.88); this.goster(); },
    ilerle(dt) { this.hiz = Math.min(4, this.hiz * Math.exp(0.011 * dt)); this.baslangic += dt; if (this.set) this.set("hiz", this.hiz.toFixed(1) + "×"); },
    goster(set) { if (set) this.set = set; if (!this.set) return; this.set("puan", this.puan); this.set("kombo", "×" + this.carpan() + (this.seri ? " (" + this.seri + ")" : "")); this.set("hiz", this.hiz.toFixed(1) + "×"); },
    bagla(set) { this.set = set; this.goster(); return this; },
    bitir(saha, satir) {
      save.oyunHiz = save.oyunHiz ? save.oyunHiz * 0.5 + this.hiz * 0.5 : this.hiz;
      oyunBitis(saha, id, zor, this.puan, (satir ? satir + " • " : "") + "en uzun seri " + this.enSeri + " • son hız " + this.hiz.toFixed(1) + "×");
    }
  };
  return m;
}
