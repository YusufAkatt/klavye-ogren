/* Profil ve Analiz sayfalarına büyük rakam sayma + ince hız grafiği ekler (vercel.js VX yardımcılarıyla). Yazma ekranında çalışmaz. */
(function () {
  var app = document.getElementById("app");
  if (!app || !window.VX) return;
  var bekle = false;
  function isle() {
    bekle = false;
    if (document.body.classList.contains("vYaz") || app.querySelector(".text,#oyunAlan")) return;
    var p = app.querySelector(".panel");
    if (!p || p._vy) return;
    var h1 = p.querySelector("h1"), t = h1 && h1.textContent.trim();
    if (t !== "Profil" && t !== "Haftalık özet") return;
    p._vy = 1;
    /* rakam sayma: yalnız sayı ve ön/son ek içeren kutular */
    Array.prototype.forEach.call(p.querySelectorAll(".stat b"), function (b) {
      var m = b.textContent.match(/^(%?)(\d+)(.*)$/);
      if (!m || b.querySelector("*")) return;
      var n = +m[2], on = m[1], son = m[3];
      b.setAttribute("data-say", n); b._on = on; b._son = son;
      var orijinal = VX.say;
    });
    /* VX.say yalnız sayıyı yazar; ön/son eki korumak için kendi sayacımız */
    Array.prototype.forEach.call(p.querySelectorAll(".stat b[data-say]"), function (b) {
      var n = +b.getAttribute("data-say"), on = b._on, son = b._son, final = on + n + son;
      b.removeAttribute("data-say");
      if (matchMedia("(prefers-reduced-motion:reduce)").matches || !n) { b.textContent = final; return; }
      var t0 = performance.now();
      (function ad(t) { var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); b.textContent = on + Math.round(n * e) + son; if (k < 1) requestAnimationFrame(ad); })(t0);
    });
    if (t === "Profil" && typeof save !== "undefined" && save.gecmis) {
      var v = save.gecmis.filter(function (g) { return g.wpm > 0; }).slice(0, 30).reverse().map(function (g) { return g.wpm; });
      if (v.length > 2) {
        var d = document.createElement("div"); d.className = "vhProf";
        d.innerHTML = "<small>Son " + v.length + " alıştırmada hız (k/dk)</small>" + VX.sparkline(v, "Hız gelişimi");
        var sb = p.querySelector(".statbar"); if (sb) sb.insertAdjacentElement("afterend", d);
      }
    }
    VX.belir(app);
  }
  new MutationObserver(function () { if (!bekle) { bekle = true; requestAnimationFrame(isle); } }).observe(app, { childList: true });
  if (app.children.length) isle();
})();

/* Pratik formunu net başlıklı, konturlu bölümlere ayırır (Mod / İçerik / Hedef / Yazım kuralları). Sayfa her çizildiğinde bir kez çalışır. */
(function () {
  var app = document.getElementById("app");
  if (!app) return;
  var GRUP = [
    ["Mod", ["Mod", "Cümle uzunluğu", "Gösterim süresi", "Tur sayısı"]],
    ["İçerik", ["İçerik", "Tür", "Uzunluk", "Konu", "Tuşlar"]],
    ["Hedef ve süre", ["Hedef", "Süre", "Kelime", "Seviye", "Tempo işareti"]],
    ["Yazım kuralları", ["Hata olursa", "Kör mod"]]
  ];
  function anahtar(el) {
    if (el.tagName === "LABEL") { var s = el.querySelector("span"); return s ? s.childNodes[0].textContent.trim() : ""; }
    return null;
  }
  function duzenle() {
    var f = app.querySelector(".form");
    if (!f || f._vg) return;
    f._vg = 1;
    var kutular = GRUP.map(function (g) { return { ad: g[0], liste: g[1], el: [] }; }), son = null, kalan = [];
    Array.prototype.slice.call(f.children).forEach(function (el) {
      var a = anahtar(el), hedef = null;
      if (a !== null) kutular.some(function (k) { if (k.liste.indexOf(a) >= 0) { hedef = k; return true; } });
      else hedef = son;               /* etiket olmayan öğe (açıklama, metin kutusu) kendinden önceki grupla gider */
      if (!hedef) { kalan.push(el); return; }
      hedef.el.push(el); son = hedef;
    });
    kutular.forEach(function (k, i) { if (k.el.length === 0) return; });
    var out = document.createDocumentFragment();
    var sira = 0;
    kutular.forEach(function (k) {
      if (!k.el.length) return;
      sira++;
      var s = document.createElement("fieldset"); s.className = "vzGrp";
      var l = document.createElement("legend"); l.innerHTML = "<i>" + sira + "</i>" + k.ad; s.appendChild(l);
      k.el.forEach(function (e) { s.appendChild(e); });
      out.appendChild(s);
    });
    kalan.forEach(function (e) { out.appendChild(e); });
    f.appendChild(out);
    f.classList.add("vzForm");
  }
  var bekle = false;
  new MutationObserver(function () { if (!bekle) { bekle = true; requestAnimationFrame(function () { bekle = false; duzenle(); }); } }).observe(app, { childList: true, subtree: true });
  duzenle();
})();
