/* Vercel tarzı etkileşimler: ana sayfa hero klavye süsü, imleçle yanan kartlar, kaydırınca beliren bölümler.
   Performans: pointermove rAF ile sınırlı ve yalnız hero/kart üzerinde CSS değişkeni yazar; sürekli animasyon yok. */
(function () {
  var app = document.getElementById("app");
  if (!app) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var ANA = "adsfjklş";
  var F = [["f","g","ğ","ı","o","d","r","n","h","p","q","w"],["u","i","e","a","ü","t","k","m","l","y","ş"],["j","ö","v","c","ç","z","s","b"]];

  function tuslar() {
    var h = "", i = 0;
    F.forEach(function (satir) {
      h += '<div class="vhRow">';
      satir.forEach(function (k) { h += '<span class="vhK' + "" + '" style="--i:' + (i++) + '">' + k.toUpperCase() + "</span>"; });
      h += "</div>";
    });
    return '<div class="vhBoard">' + h + "</div>";
  }

  function hero() {
    var el = app.querySelector(".hero");
    if (!el || el.querySelector(".vhDeco")) return;
    var d = document.createElement("div");
    d.className = "vhDeco"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = tuslar() + '<div class="vhLit">' + tuslar().replace(/vhK/g, "vhK") + "</div>";
    el.insertBefore(d, el.firstChild);
    try {
      var ders = typeof ALL !== "undefined" ? ALL.length : 0, oyun = typeof OYUNLAR !== "undefined" ? OYUNLAR.length : 0;
      var s = document.createElement("div");
      s.className = "vhStat";
      s.innerHTML = (ders ? "<div><b>" + ders + "</b>ders</div>" : "") + (oyun ? "<div><b>" + oyun + "</b>yazma oyunu</div>" : "") + "<div><b>0</b>reklam, kayıt yok</div>";
      el.appendChild(s);
    } catch (e) {}
  }

  var io = null;
  if (!RM && "IntersectionObserver" in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target; io.unobserve(n); n.classList.add("in");
        setTimeout(function () { n.classList.remove("rv", "in"); n.style.removeProperty("--d"); }, 900);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
  }
  function belir() {
    if (!io) return;
    var hedef = [];
    Array.prototype.forEach.call(app.children, function (c) {
      if (c.classList.contains("cards") || c.classList.contains("list")) Array.prototype.forEach.call(c.children, function (k) { hedef.push(k); });
      else hedef.push(c);
    });
    hedef.slice(0, 60).forEach(function (n, i) {
      if (n.classList.contains("hero")) return;
      n.classList.add("rv"); n.style.setProperty("--d", Math.min((i % 6) * 0.05, 0.25) + "s");
      io.observe(n);
    });
  }

  var bekle = false;
  new MutationObserver(function () {
    if (bekle) return; bekle = true;
    requestAnimationFrame(function () {
      bekle = false;
      if (app.querySelector(".text,.yazAlan,#oyunAlan")) return; /* yazma/oyun ekranında süs ve beliriş yok */
      hero(); belir();
    });
  }).observe(app, { childList: true });
  if (app.children.length) { hero(); belir(); }

  /* İmleçle yanan kart/hero: CSS değişkenlerini rAF ile yaz */
  var son = null, bkl = false;
  document.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    var t = e.target && e.target.closest ? e.target.closest(".card,.row,.hero") : null;
    if (!t) return;
    son = { t: t, x: e.clientX, y: e.clientY };
    if (bkl) return; bkl = true;
    requestAnimationFrame(function () {
      bkl = false; if (!son) return;
      var r = son.t.getBoundingClientRect();
      var x = son.x - r.left, y = son.y - r.top;
      son.t.style.setProperty("--mx", x + "px"); son.t.style.setProperty("--my", y + "px");
      if (son.t.classList.contains("hero")) {
        var d = son.t.querySelector(".vhDeco");
        if (d) { var q = d.getBoundingClientRect(); d.style.setProperty("--mx", (son.x - q.left) + "px"); d.style.setProperty("--my", (son.y - q.top) + "px"); }
      }
    });
  }, { passive: true });
  /* hero'dan çıkınca ışık sönsün */
  document.addEventListener("pointerout", function (e) {
    var h = e.target && e.target.closest ? e.target.closest(".hero") : null;
    if (h && !h.contains(e.relatedTarget)) { var d = h.querySelector(".vhDeco"); if (d) { d.style.removeProperty("--mx"); d.style.removeProperty("--my"); } }
  });
})();
