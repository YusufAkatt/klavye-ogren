/* Vercel tarzı sayfa katmanı: Dersler, Sınav (hız testi, zabıt provası), Oyunlar, Ayarlar, Günlük hayat.
   Sayfalar uygulama.js'te üretildiği gibi kalır; çizildikten sonra DOM'a rozet, ilerleme çubuğu, simge eklenir.
   Performans: yalnız #app çocuk değişiminde bir kez (rAF) çalışır, sürekli animasyon yok. */
(function () {
  var app = document.getElementById("app");
  if (!app) return;
  function sayfa() { try { return typeof aktif === "string" ? aktif : ""; } catch (e) { return ""; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function kok(p) { return app.querySelector("." + p) || null; }
  function rozet(h1, metin) {
    if (!h1 || h1.previousElementSibling && h1.previousElementSibling.classList.contains("vsRz")) return;
    var r = document.createElement("div"); r.className = "vsRz"; r.textContent = metin; h1.parentNode.insertBefore(r, h1);
  }

  /* ---------- Dersler ---------- */
  function dersler() {
    var listeler = app.querySelectorAll(".sec + .list");
    if (!listeler.length || app.querySelector(".vsKurs")) return;
    var tum = app.querySelectorAll(".list .row"), biten = app.querySelectorAll(".list .row.ok").length, top = tum.length;
    var siradaki = null;
    for (var i = 0; i < tum.length; i++) { if (!tum[i].classList.contains("ok") && !tum[i].classList.contains("locked")) { siradaki = tum[i]; break; } }
    var ad = siradaki ? (siradaki.querySelector(".t") ? siradaki.querySelector(".t").firstChild.textContent : "") : "";
    var no = siradaki ? siradaki.querySelector(".no").textContent : "";
    var hero = document.createElement("section");
    hero.className = "vsKurs";
    hero.innerHTML = '<div class="vsRz">Kurs</div><div class="vsKb"><div><h1>Dersler</h1><p class="muted">Parmak yerleşiminden kelimelere, cümlelere ve paragraflara adım adım.</p></div>' +
      '<div class="vsKs"><b data-say="' + biten + '">' + biten + '</b><span>/ ' + top + ' ders</span></div></div>' +
      '<div class="vhBar rvz" style="--p:' + (top ? biten / top : 0) + '"><i></i></div>' +
      (siradaki ? '<button class="primary vsDevam" type="button"><span>Devam et</span><span class="vsDa">Ders ' + esc(no) + " · " + esc(ad) + " →</span></button>"
        : '<p class="muted">Tüm dersler tamam. Pratik ve oyunlarla hızını artır.</p>');
    var ilk = app.firstElementChild;
    app.insertBefore(hero, ilk);
    var db = hero.querySelector(".vsDevam"); if (db) db.addEventListener("click", function () { siradaki.click(); });
    /* kuralları katlanır yap */
    Array.prototype.forEach.call(app.querySelectorAll(".panel"), function (p) {
      var h = p.querySelector("h2"); if (h && /4 kural/.test(h.textContent)) p.classList.add("vsKural"); h.addEventListener("click", function () { p.classList.toggle("acik"); });
    });
    /* bölüm sayaçları */
    Array.prototype.forEach.call(app.querySelectorAll(".sec"), function (s) {
      var l = s.nextElementSibling; if (!l || !l.classList.contains("list")) return;
      var t = l.querySelectorAll(".row").length, b = l.querySelectorAll(".row.ok").length;
      var c = document.createElement("span"); c.className = "vsSay"; c.textContent = b + "/" + t; s.appendChild(c);
      var bar = document.createElement("div"); bar.className = "vhBar vsMini"; bar.style.setProperty("--p", t ? b / t : 0); bar.innerHTML = "<i></i>";
      s.parentNode.insertBefore(bar, l);
    });
  }

  /* ---------- Oyunlar ---------- */
  var SIM = {
    dusen: '<path d="M12 4v10m0 0l-4-4m4 4l4-4"/><path d="M5 20h14"/>',
    balon: '<circle cx="12" cy="10" r="6"/><path d="M12 16c0 2-1 3-2 4"/>',
    avi: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l3 2M9 3h6"/>',
    karisik: '<path d="M4 7h4l8 10h4M4 17h4l2-2.5M14 9.5L16 7h4"/><path d="M18 5l2 2-2 2M18 15l2 2-2 2"/>',
    hayat: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/>',
    ritim: '<path d="M5 9v6M9 5v14M13 8v8M17 4v16M21 10v4"/>',
    cam3d: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z"/><path d="M12 12l8-4.500M12 12v9M12 12L4 7.500"/>'
  };
  function oyunlar() {
    var liste = app.querySelector(".list"); if (!liste || liste.classList.contains("vsOyun")) return;
    var oyunlar; try { oyunlar = OYUNLAR; } catch (e) { return; }
    liste.classList.add("vsOyun");
    var rows = liste.querySelectorAll(".row");
    Array.prototype.forEach.call(rows, function (r, i) {
      var o = oyunlar[i]; if (!o) return;
      var small = r.querySelector("small"), txt = small ? small.textContent : "", m = txt.match(/\s*Rekorun:\s*(.*)$/), rek = m ? m[1] : "0";
      var acik = m ? txt.slice(0, m.index) : txt;
      r.innerHTML = '<div class="vsOi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SIM[o.id] || SIM.dusen) + "</svg></div>" +
        '<div class="vsOt"><b>' + esc(o.ad) + "</b><p>" + esc(acik) + '</p></div><div class="vsOa"><span class="vsRk">Rekor <b>' + esc(rek) + '</b></span><span class="vsGo">Oyna →</span></div>';
    });
    var p = app.querySelector(".panel"); if (p) { p.classList.add("vsBas"); rozet(p.querySelector("h1"), "Oyunlar"); }
  }

  /* ---------- Sınav sayfaları ---------- */
  function sinav(ad) {
    var p = app.querySelector(".panel"); if (!p || p.classList.contains("vsBas")) return;
    p.classList.add("vsBas"); rozet(p.querySelector("h1"), "Sınav");
    if (ad === "zabit") {
      var l = app.querySelector(".list"); if (l) l.classList.add("vsProva");
    }
  }

  /* ---------- Ayarlar: ara kutusu ---------- */
  function ayarlar() {
    var p = app.querySelector(".panel"); if (!p || p.classList.contains("vsBas")) return;
    p.classList.add("vsBas"); rozet(p.querySelector("h1"), "Tercihler");
    var f = p.querySelector(".form"), h1 = p.querySelector("h1");
    if (!f || !h1) return;
    var ara = document.createElement("input"); ara.type = "search"; ara.className = "vsAra"; ara.placeholder = "Ayarlarda ara…"; ara.setAttribute("aria-label", "Ayarlarda ara");
    h1.parentNode.insertBefore(ara, f);
    ara.addEventListener("input", function () {
      var q = ara.value.toLocaleLowerCase("tr").trim();
      Array.prototype.forEach.call(f.children, function (l) { l.style.display = !q || l.textContent.toLocaleLowerCase("tr").indexOf(q) > -1 ? "" : "none"; });
    });
  }

  function gunluk() {
    var p = app.querySelector(".panel"); if (!p || p.classList.contains("vsBas")) return;
    p.classList.add("vsBas"); rozet(p.querySelector("h1,h2"), "Günlük hayat");
  }

  var bekle = false;
  function isle() {
    bekle = false;
    var s = sayfa();
    if (app.querySelector(".yazAlan,#oyunAlan") || (s !== "ayarlar" && s !== "gunlukHayat" && app.querySelector(".text"))) return;
    document.body.setAttribute("data-vs", s);
    try {
      if (s === "dersler") dersler();
      else if (s === "oyunlar") oyunlar();
      else if (s === "test" || s === "zabit") sinav(s);
      else if (s === "ayarlar") ayarlar();
      else if (s === "gunlukHayat") gunluk();
      else return;
      if (window.VX) { window.VX.sayiGoz(app); }
    } catch (e) { if (window.console) console.warn("vercel-sayfalar", e); }
  }
  new MutationObserver(function () { if (!bekle) { bekle = true; requestAnimationFrame(isle); } }).observe(app, { childList: true });
  if (app.children.length) isle();
})();
