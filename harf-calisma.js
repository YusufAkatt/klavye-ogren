/* =====================================================================
   harf-calisma.js  -  PRATİK > "SEÇTİĞİM HARFLERLE ÇALIŞ"
   1-8 harf seç (örn. karıştırdığın iki harf). Önce yalnız bu harflerle
   yazılabilen anlamlı kelimeler (kütüphane + harf dizini); yetmezse ya da
   istenirse yalnız bu harfleri içeren karışık diziler (t y t y ty yt ...).
   Seçilen harflerin geçişlerine (ikililer: ty, yt, tt ...) ağırlık verilir.
   Süresiz mod ve normal süreler; sonuçta harf bazlı hız ve hata gösterilir.
   Seçim save.harfCal = {sec, mod, sure}.
   ===================================================================== */
(function () {
  const SIRALAR = ["qwertyuıopğü", "asdfghjklşi", "zxcvbnmöç"];
  const TUM = SIRALAR.join("");
  const ENCOK = 8;
  const AYAR = () => (save.harfCal = save.harfCal || { sec: "", mod: "otomatik", sure: 60 });
  const temiz = s => { const c = new Set([...String(s || "").toLocaleLowerCase("tr")].filter(ch => TUM.includes(ch))); return [...TUM].filter(ch => c.has(ch)).join("").slice(0, ENCOK); };
  const B = h => h.toLocaleUpperCase("tr");
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  /* Bir birimin seçilen harfler arası geçiş sayısı (iki farklı seçili harf yan yana) */
  function gecisPuan(w, set) {
    let p = 0;
    for (let i = 1; i < w.length; i++) if (w[i] !== w[i - 1] && set.has(w[i]) && set.has(w[i - 1])) p++;
    return p;
  }
  /* Karışık dizi: seçilen harfler arasında sık geçiş (ty, yt, tyt...) + ara sıra tekrar (tt) */
  function dizi(h) {
    const a = [...h];
    if (a.length === 1) return a[0].repeat(2 + Math.floor(Math.random() * 3));
    const L = 2 + Math.floor(Math.random() * 4);
    let w = rnd(a);
    for (let i = 1; i < L; i++) {
      const fark = a.filter(c => c !== w[w.length - 1]);
      w += Math.random() < 0.8 ? rnd(fark) : w[w.length - 1];
    }
    return w;
  }
  /* Yalnız bu harflerle yazılabilen gerçek kelimeler (2-10 harf) */
  function gercekler(h) {
    if (!h) return [];
    const set = new Set(h);
    const g = new Set(), ekle = w => { if (w.length >= 2 && w.length <= 10 && /^\p{L}+$/u.test(w) && [...w].every(c => set.has(c))) g.add(w); };
    try { if (window.HARF_DIZIN) { HARF_DIZIN.hazirla(h); HARF_DIZIN.kelimeler(h).forEach(ekle); } } catch (e) {}
    try { oyunHarfHavuz(h, 2, 10, false).slice(0, oyunHarfHavuz(h, 2, 10, false).gercek || 0).forEach(ekle); } catch (e) {}
    try { harfTumKelimeler().forEach(ekle); } catch (e) {}
    return [...g];
  }
  /* Harf seçimini cümle düzeyinde de dene: yalnız bu harflerden oluşan kayıtlı cümleler */
  function cumleler(h) {
    const set = new Set(h);
    return (IC.cumleler || []).filter(c => c.length <= 90 && [...c].every(ch => ch === " " || set.has(ch)));
  }

  function metinUret(h, mod, hedef) {
    const set = new Set(h), gr = mod === "dizi" ? [] : gercekler(h), cum = mod === "dizi" ? [] : cumleler(h);
    /* ağırlıklı seçim: geçiş sayısı çok olan kelimeler öne */
    const agirlikli = gr.map(w => ({ w, p: 1 + 3 * gecisPuan(w, set) }));
    const topla = agirlikli.reduce((s, x) => s + x.p, 0);
    const sec = () => { let r = Math.random() * topla; for (const x of agirlikli) if ((r -= x.p) <= 0) return x.w; return agirlikli[0].w; };
    const out = []; let n = 0, onceki = "";
    const yeterli = gr.length >= 25;
    while (n < hedef) {
      let t;
      if (cum.length && Math.random() < 0.15) t = rnd(cum);
      else if (gr.length && (yeterli || Math.random() < gr.length / 25)) { t = sec(); if (t === onceki && gr.length > 3) continue; }
      else t = dizi(h);
      onceki = t; out.push(t); n += t.length + 1;
    }
    return out.join(" ");
  }

  let basla0 = null;
  function baslat() {
    const A = AYAR(), h = temiz(A.sec);
    if (!h) return;
    sonBaslat = baslat;
    const sure = A.sure, suresiz = sure === -1;
    const hedef = suresiz ? 400 : Math.max(300, (sure || 60) * 7);
    const uret = () => metinUret(h, A.mod, 360);
    const ilk = gecikmeKopya();
    const hata = pr.hata;
    yazBaslat({ metin: metinUret(h, A.mod, hedef), mod: "pratik", sure: sure > 0 ? sure : null, suresiz, ek: suresiz ? uret : null,
      anahtar: "harf|" + h + "|" + (suresiz ? "s" : sure),
      engelle: hata !== "devam" && hata !== "duzelt", duzelt: hata === "duzelt", hatasiz: hata === "hatasiz", kor: pr.kor, klavye: save.ayar.klavye && !pr.kor,
      etiket: "Seçtiğim harfler: " + [...h].map(B).join(" ") + (suresiz ? " · süresiz" : sure ? " · " + sure + " sn" : ""), cik: pratik,
      bitti: s => {
        gecmisEkle({ ad: "Seçtiğim harfler (" + [...h].map(B).join("") + ")", wpm: s.wpm, acc: s.acc, sn: s.sn });
        sonucModal("Bitti", s, "harfCalismaBaslat()", "pratik", rapor(h, ilk, ref));
      } });
    const ref = S;
  }
  function gecikmeKopya() { const o = {}; Object.entries(save.gecikme || {}).forEach(([k, v]) => o[k] = { n: v.n, top: v.top }); return o; }

  /* Sonuç: seçilen her harf için hız (ort. ms) ve hata, + karıştırılan çiftler */
  function rapor(h, ilk, ref) {
    if (!ref) return "";
    const g = save.gecikme || {};
    const satir = [...h].map(c => {
      const ist = ref.tusIst[c] || { n: 0, w: 0 };
      const n0 = (ilk[c] || { n: 0 }).n, t0 = (ilk[c] || { top: 0 }).top, g1 = g[c] || { n: 0, top: 0 };
      const dn = g1.n - n0, ms = dn > 0 ? Math.round((g1.top - t0) / dn) : null;
      const oran = ist.n ? Math.round(ist.w / ist.n * 100) : 0;
      return { c, n: ist.n, w: ist.w, oran, ms };
    });
    const enYavas = satir.filter(x => x.ms).sort((a, b) => b.ms - a.ms)[0];
    const kar = Object.entries(ref.karisik || {}).filter(([k, v]) => { const [a, b] = k.split(">"); return h.includes(a) && h.includes(b) && a !== b; }).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const td = 'style="padding:3px 10px;text-align:right"';
    let html = '<table style="margin:8px auto;border-collapse:collapse"><tr><th ' + td + '>Harf</th><th ' + td + '>Basış</th><th ' + td + '>Hata</th><th ' + td + '>Ort. süre</th></tr>' +
      satir.map(x => "<tr><td " + td + "><b>" + B(x.c) + "</b></td><td " + td + ">" + x.n + "</td><td " + td + ">" + x.w + (x.n ? " (%" + x.oran + ")" : "") + "</td><td " + td + ">" + (x.ms ? x.ms + " ms" : "-") + "</td></tr>").join("") + "</table>";
    if (kar.length) html += '<p class="muted">En çok karıştırdığın: ' + kar.map(([k, v]) => { const [a, b] = k.split(">"); return B(a) + " yerine " + B(b) + " (" + v + " kez)"; }).join(", ") + ".</p>";
    if (enYavas && satir.length > 1) html += '<p class="muted">En yavaş harfin: <b>' + B(enYavas.c) + "</b>.</p>";
    return html;
  }
  window.harfCalismaBaslat = baslat;

  /* ---------- Pratik sayfasındaki panel ---------- */
  function panel() {
    const A = AYAR(), h = temiz(A.sec), set = new Set(h);
    const tus = SIRALAR.map(r => '<div style="display:flex;justify-content:center;gap:5px;margin:4px 0">' + [...r].map(c =>
      '<button class="' + (set.has(c) ? "primary" : "") + '" style="min-width:34px;padding:7px 0" onclick="harfCalismaTus(\'' + c + '\')">' + B(c) + "</button>").join("") + "</div>").join("");
    const sg = (fn, sec, d) => '<div class="seg">' + sec.map(([v, t]) => '<button class="' + (v === d ? "on" : "") + '" onclick="' + fn + "(" + (typeof v === "string" ? "'" + v + "'" : v) + ')">' + t + "</button>").join("") + "</div>";
    const H = (b, ic, a) => "<label><span>" + b + (a ? "<small>" + a + "</small>" : "") + "</span>" + ic + "</label>";
    let bilgi = "Önce 1-" + ENCOK + " harf seç. Örneğin karıştırdığın iki harfi.";
    if (h) {
      const n = A.mod === "dizi" ? 0 : gercekler(h).length;
      bilgi = A.mod === "dizi" ? "Yalnız " + [...h].map(B).join(" ") + " harflerinden karışık diziler gelir (örnek: " + [dizi(h), dizi(h), dizi(h)].join(" ") + ")."
        : n >= 25 ? n + " anlamlı kelime bulundu; ikililer (geçişler) ağırlıklı gelir."
        : n > 0 ? "Yalnız " + n + " anlamlı kelime kurulabiliyor; geri kalanı karışık dizilerle tamamlanır."
        : "Bu harflerle anlamlı kelime kurulamıyor; karışık diziler gelir (örnek: " + [dizi(h), dizi(h), dizi(h)].join(" ") + ").";
    }
    return '<section class="panel glass" id="harfCalisma"><h2>Seçtiğim harflerle çalış</h2>' +
      '<p class="muted">Karıştırdığın harfleri seç; yalnız onlarla çalış. ' + (h ? "Seçili: <b>" + [...h].map(B).join(" ") + "</b>" : "") + '</p>' + tus +
      '<div class="btns" style="justify-content:center"><button onclick="harfCalismaTemizle()">Temizle</button></div><div class="form">' +
      H("Metin türü", sg("harfCalismaAyar.mod", [["otomatik", "Anlamlı kelime (yetmezse dizi)"], ["dizi", "Yalnız karışık diziler"]], A.mod).replace(/harfCalismaAyar\.mod\(/g, "harfCalismaMod("), "") +
      H("Süre", sg("harfCalismaSure", [[30, "30 sn"], [60, "1 dk"], [120, "2 dk"], [300, "5 dk"], [-1, "Süresiz"]], A.sure), A.sure === -1 ? "Süre dolmaz; Bitir düğmesi ya da Esc ile bitirirsin" : "") +
      '</div><p class="muted">' + bilgi + '</p><div class="btns"><button class="primary" ' + (h ? "" : "disabled") + ' onclick="harfCalismaBaslat()">Seçtiğim harflerle başla</button></div></section>';
  }
  window.harfCalismaTus = c => { const A = AYAR(), s = new Set(temiz(A.sec)); if (s.has(c)) s.delete(c); else if (s.size < ENCOK) s.add(c); A.sec = temiz([...s].join("")); store(); pratik(); };
  window.harfCalismaTemizle = () => { AYAR().sec = ""; store(); pratik(); };
  window.harfCalismaMod = v => { AYAR().mod = v; store(); pratik(); };
  window.harfCalismaSure = v => { AYAR().sure = v; store(); pratik(); };

  const eski = window.pratik || pratik;
  window.pratik = function () {
    eski.apply(this, arguments);
    const ilk = app.querySelector("section.panel");
    if (ilk && aktif === "pratik") ilk.insertAdjacentHTML("afterend", panel());
  };
  window.addEventListener("harfdizin", () => { if (aktif === "pratik" && document.getElementById("harfCalisma") && !S && !document.getElementById("text") && !document.getElementById("zYaz")) pratik(); });
})();
