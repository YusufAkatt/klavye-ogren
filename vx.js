/* Vercel tarzı etkileşimler (vercel.css ile birlikte).
   Ana sayfada canlı yazma kutusu, imleçle parlayan kartlar, kaydırınca beliren bölümler, sayı sayma, ince grafikler.
   Performans: pointermove ve scroll rAF ile sınırlı, yalnız CSS değişkeni yazar; sürekli animasyon yok;
   yazma/oyun ekranında süs ve beliriş çalışmaz.
   Diğer dosyalar için yardımcılar: window.VX.say(el), window.VX.belir(kok), window.VX.sparkline(degerler). */
(function () {
  var app = document.getElementById("app");
  if (!app) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var CUMLE = [
    "klavyeye bakmadan yazmak zamanla alışkanlık olur",
    "her gün biraz çalışan herkes mutlaka hızlanır",
    "önce doğruluk sonra hız kendiliğinden gelir",
    "parmaklar ana sırada bekler ve her tuşa gider",
    "sabırla tekrar eden eller tuşları ezberler",
    "iyi bir ritim hızdan daha değerlidir"
  ];
  var cumleNo = Math.floor(Math.random() * CUMLE.length);

  /* ---- Sayı sayma: <b data-say="42" data-dec="0"> ---- */
  function say(el) {
    var n = parseFloat(el.getAttribute("data-say")) || 0, dec = +el.getAttribute("data-dec") || 0;
    if (RM || n === 0) { el.textContent = n.toFixed(dec); return; }
    var t0 = performance.now(), D = 900;
    (function ad(t) {
      var k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (n * e).toFixed(dec);
      if (k < 1) requestAnimationFrame(ad);
    })(t0);
  }

  /* ---- Gözlemciler ---- */
  var io = null, ioSay = null;
  if (!RM && "IntersectionObserver" in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target; io.unobserve(n); n.classList.add("in");
        setTimeout(function () { n.classList.remove("rv", "in"); n.style.removeProperty("--d"); }, 900);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    ioSay = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        ioSay.unobserve(e.target); e.target.classList.remove("rvz");
        if (e.target.hasAttribute("data-say")) say(e.target);
      });
    });
  }
  function sayiGoz(kok) {
    Array.prototype.forEach.call(kok.querySelectorAll("[data-say]"), function (el) {
      if (el._g) return; el._g = 1;
      if (ioSay) { el.textContent = "0"; ioSay.observe(el); } else say(el);
    });
    Array.prototype.forEach.call(kok.querySelectorAll(".vhBar.rvz"), function (el) {
      if (el._g) return; el._g = 1;
      if (ioSay) ioSay.observe(el); else el.classList.remove("rvz");
    });
  }

  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  /* ---- Hero: canlı yazma kutusu ---- */
  function yazKutu(kok) {
    var st = { i: 0, hata: 0, t0: 0, bitti: false, c: CUMLE[cumleNo % CUMLE.length] };
    var tx = kok.querySelector(".vhYt"), sw = kok.querySelector("[data-w]"), sa = kok.querySelector("[data-a]"), rs = kok.querySelector(".vhYr");
    function ciz() {
      var h = "";
      for (var k = 0; k < st.c.length; k++) h += '<span class="' + (k === 0 ? "c" : "") + '">' + (st.c[k] === " " ? "&nbsp;" : esc(st.c[k])) + "</span>";
      tx.innerHTML = h;
    }
    function stat() {
      var dk = st.t0 ? (performance.now() - st.t0) / 60000 : 0;
      sw.textContent = dk > 0.003 ? Math.round((st.i / 5) / dk) : 0;
      sa.textContent = st.i + st.hata ? Math.round(100 * st.i / (st.i + st.hata)) : 100;
    }
    function yeni() { cumleNo++; st = { i: 0, hata: 0, t0: 0, bitti: false, c: CUMLE[cumleNo % CUMLE.length] }; kok.classList.remove("vhS"); ciz(); stat(); }
    kok.addEventListener("keydown", function (e) {
      if (e.key === "Tab" || e.key === "Escape" || e.ctrlKey || e.metaKey || e.altKey) return;
      e.stopPropagation(); /* sitenin genel kısayolları (1-9, Enter...) burada çalışmasın */
      if (e.key.length !== 1 && e.key !== "Backspace" && e.key !== "Enter") return;
      e.preventDefault();
      if (st.bitti) { if (e.key === "Enter" || e.key === " ") yeni(); return; }
      if (e.key === "Backspace" || e.key === "Enter") return;
      if (!st.t0) st.t0 = performance.now();
      var beklenen = st.c[st.i], bas = e.key.toLocaleLowerCase("tr");
      var cur = tx.children[st.i];
      if (bas === beklenen) {
        if (cur) cur.className = "d"; st.i++;
        if (tx.children[st.i]) tx.children[st.i].className = "c";
        stat();
        if (st.i >= st.c.length) {
          st.bitti = true; kok.classList.add("vhS");
          rs.textContent = "Bitti: " + sw.textContent + " kelime/dk, %" + sa.textContent + " doğruluk. Yeni cümle için Enter.";
        }
      } else {
        st.hata++; if (cur) { cur.className = "c e"; } stat();
      }
    });
    ciz(); stat();
  }

  function hero() {
    var el = app.querySelector(".hero");
    if (!el || el._v) return; el._v = 1;
    var h1 = el.querySelector("h1");
    if (h1 && !RM) {
      var kel = h1.textContent.split(" ");
      h1.setAttribute("aria-label", h1.textContent);
      h1.innerHTML = kel.map(function (w, i) { return '<span class="vhW" style="--w:' + i + '" aria-hidden="true">' + esc(w) + "</span>"; }).join(" ");
    }
    var lg = document.createElement("img"); lg.src = "favicon.svg"; lg.alt = ""; lg.className = "vhLogo"; lg.width = 56; lg.height = 56; el.insertBefore(lg, el.firstChild);
    var kutu = document.createElement("div");
    kutu.className = "vhY"; kutu.tabIndex = 0; kutu.setAttribute("role", "textbox"); kutu.setAttribute("aria-label", "Deneme yazma kutusu: tıkla ve yazmaya başla");
    kutu.innerHTML = '<div class="vhYb"><span>Dene</span><span>canlı</span></div><div class="vhYt"></div>' +
      '<div class="vhYs"><span><b data-w>0</b> kelime/dk</span><span>%<b data-a>100</b> doğruluk</span></div><div class="vhYr"></div>' +
      '<div class="vhYh">Yazmak için tıkla</div>';
    el.appendChild(kutu);
    yazKutu(kutu);
    try {
      var ders = typeof ALL !== "undefined" ? ALL.length : 0, oyun = typeof OYUNLAR !== "undefined" ? OYUNLAR.length : 0;
      var s = document.createElement("div");
      s.className = "vhStat";
      s.innerHTML = (ders ? '<div><b data-say="' + ders + '">' + ders + "</b>ders</div>" : "") + (oyun ? '<div><b data-say="' + oyun + '">' + oyun + "</b>yazma oyunu</div>" : "") + "<div><b>0</b>reklam, kayıt yok</div>";
      el.appendChild(s);
    } catch (e) {}
  }

  /* ---- İnce çizgi grafik (SVG metni döner) ---- */
  function sparkline(v, etiket) {
    if (!v || v.length < 2) return "";
    var mx = Math.max.apply(null, v) || 1, mn = Math.min.apply(null, v), r = Math.max(mx - mn, 1), W = 300, H = 56;
    var d = v.map(function (x, i) { return (i ? "L" : "M") + (i / (v.length - 1) * W).toFixed(1) + " " + (H - 6 - (x - mn) / r * (H - 14)).toFixed(1); }).join(" ");
    return '<svg class="vhSp" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="' + (etiket || "Grafik") + '"><defs>' +
      '<linearGradient id="vhG" x1="0" x2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>' +
      '<linearGradient id="vhA" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6366f1" stop-opacity=".25"/><stop offset="1" stop-color="#6366f1" stop-opacity="0"/></linearGradient></defs>' +
      '<path class="ar" d="' + d + " L" + W + " " + H + " L0 " + H + ' Z"/><path d="' + d + '"/></svg>';
  }

  /* ---- Ana sayfa İlerleme paneli: büyük rakamlar + ince grafik ---- */
  function ilerleme() {
    try {
      if (typeof save === "undefined" || typeof ALL === "undefined") return;
      var panel = null;
      Array.prototype.forEach.call(app.querySelectorAll(".panel"), function (p) { var h = p.querySelector("h2"); if (h && h.textContent.trim() === "İlerleme") panel = p; });
      if (!panel || panel._v) return; panel._v = 1;
      var biten = Object.keys(save.done || {}).length, toplam = ALL.length;
      var g = (save.gecmis || []).slice(0, 24).reverse();
      var enIyi = Math.round(save.enIyiWpm || 0);
      var seri = typeof streak === "function" ? streak() : 0;
      var h = '<div class="vhP"><div><b data-say="' + biten + '">' + biten + "</b>/ " + toplam + " ders</div>" +
        '<div><b data-say="' + enIyi + '">' + enIyi + "</b>en iyi k/dk</div>" +
        '<div><b data-say="' + (seri || 0) + '">' + (seri || 0) + "</b>gün seri</div></div>" +
        '<div class="vhBar rvz" style="--p:' + (toplam ? biten / toplam : 0) + '"><i></i></div>' +
        sparkline(g.map(function (x) { return x.wpm || 0; }), "Son denemelerde hız");
      panel.querySelector("h2").insertAdjacentHTML("afterend", h);
    } catch (e) {}
  }

  function kartOk() {
    Array.prototype.forEach.call(app.querySelectorAll(".cards .card"), function (c) {
      if (c.querySelector(".vhOk")) return;
      var o = document.createElement("span"); o.className = "vhOk"; o.setAttribute("aria-hidden", "true"); o.textContent = "→"; c.appendChild(o);
    });
  }

  function belir(kok) {
    if (!io) return;
    kok = kok || app;
    var hedef = [];
    Array.prototype.forEach.call(kok.children, function (c) {
      if (c.classList.contains("cards") || c.classList.contains("list")) Array.prototype.forEach.call(c.children, function (k) { hedef.push(k); });
      else hedef.push(c);
    });
    hedef.slice(0, 60).forEach(function (n, i) {
      if (n.classList.contains("hero") || n.classList.contains("rv")) return;
      n.classList.add("rv"); n.style.setProperty("--d", Math.min((i % 6) * 0.06, 0.3) + "s");
      io.observe(n);
    });
  }

  var bekle = false;
  function isle() {
    bekle = false;
    var yaz = !!app.querySelector(".text,.yazAlan,#oyunAlan");
    document.body.classList.toggle("vYaz", yaz);
    if (yaz) return; /* yazma/oyun ekranında süs ve beliriş yok */
    hero(); ilerleme(); kartOk(); belir(); sayiGoz(app);
  }
  new MutationObserver(function () { if (!bekle) { bekle = true; requestAnimationFrame(isle); } }).observe(app, { childList: true });
  if (app.children.length) isle();

  /* ---- İmleçle parlayan kart ve hero ---- */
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
      son.t.style.setProperty("--mx", (son.x - r.left) + "px"); son.t.style.setProperty("--my", (son.y - r.top) + "px");
    });
  }, { passive: true });

  /* ---- Kaydırınca arka plan ışıması yavaşça kayar ---- */
  if (!RM) {
    var sb = false, bg = document.querySelector(".bg");
    window.addEventListener("scroll", function () {
      if (sb || !bg || window.scrollY > 1500) return; sb = true;
      requestAnimationFrame(function () { sb = false; bg.style.setProperty("--sy", window.scrollY); });
    }, { passive: true });
  }

  window.VX = { say: say, belir: belir, sayiGoz: sayiGoz, sparkline: sparkline };
})();
