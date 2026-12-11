/* Kenar süsleri, imleci izleyen ışık ve yan paneller (vercel-kenar.css ile).
   Işık: pointermove (pasif) → rAF → tek transform; boşta CPU yok. Paneller yalnız sayfa değişince yenilenir. */
(function () {
  var app = document.getElementById("app");
  if (!app) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var DOKUNMATIK = window.matchMedia && matchMedia("(hover:none)").matches;


  /* ---- Yan süsler: geometri, tuş motifleri, köşe işaretleri, kayan ışık hatları (hepsi statik ya da yalnız transform) ---- */
  function sus(t) {
    var h = t === "s" ? "QWERTASDF" : "YUIOPJKLŞ", k = "";
    var yer = t === "s" ? [[12, 11, -9], [58, 19, 7], [24, 41, 5], [66, 52, -6], [18, 74, 8], [60, 86, -5]] : [[58, 9, 8], [16, 22, -7], [64, 44, -5], [22, 58, 9], [56, 76, -8], [20, 90, 6]];
    yer.forEach(function (p, i) { k += '<i class="vkTs" style="left:' + p[0] + "%;top:" + p[1] + "%;transform:rotate(" + p[2] + 'deg)">' + h.charAt(i) + "</i>"; });
    var svg = '<svg class="vkSv" viewBox="0 0 400 1000" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="1">' +
      '<circle cx="' + (t === "s" ? 60 : 340) + '" cy="180" r="120" opacity=".5"/><circle cx="' + (t === "s" ? 60 : 340) + '" cy="180" r="76" stroke-dasharray="3 7" opacity=".6"/><circle cx="' + (t === "s" ? 60 : 340) + '" cy="180" r="34"/>' +
      '<path d="M0 470 L' + (t === "s" ? "400 410" : "400 530") + '" stroke-dasharray="2 8" opacity=".6"/><path d="M0 500 L' + (t === "s" ? "400 440" : "400 560") + '" opacity=".35"/>' +
      '<rect x="' + (t === "s" ? 230 : 70) + '" y="640" width="90" height="90" rx="10" transform="rotate(' + (t === "s" ? 14 : -14) + " " + (t === "s" ? 275 : 115) + ' 685)" opacity=".5"/>' +
      '<rect x="' + (t === "s" ? 250 : 90) + '" y="660" width="50" height="50" rx="6" transform="rotate(' + (t === "s" ? 14 : -14) + " " + (t === "s" ? 275 : 115) + ' 685)" opacity=".7"/>' +
      '<path d="M' + (t === "s" ? "40 880 h40 M60 860 v40" : "320 880 h40 M340 860 v40") + '" opacity=".7"/>' +
      '<path d="M' + (t === "s" ? "0 330 q120 -40 200 40 t200 20" : "0 350 q120 40 200 -40 t200 -20") + '" opacity=".35"/></svg>';
    return '<div class="vkSd ' + t + '">' + svg + '<b class="vkKo a"></b><b class="vkKo b"></b><b class="vkKo c"></b><b class="vkKo d"></b>' + k +
      '<span class="vkHt" style="left:22%;animation-delay:-2s"></span><span class="vkHt" style="left:56%;animation-delay:-7s;animation-duration:17s"></span><span class="vkHt" style="left:84%;animation-delay:-11s;animation-duration:13s"></span></div>';
  }

  /* ---- Süs katmanı ---- */
  var kat = document.createElement("div");
  kat.className = "vkKat"; kat.setAttribute("aria-hidden", "true");
  kat.innerHTML = '<div class="vkIz s"></div><div class="vkIz g"></div><div class="vkCz s"></div><div class="vkCz g"></div>' + sus("s") + sus("g") + '<div class="vkIsik"></div>';
  var bg = document.querySelector(".bg");
  if (bg && bg.nextSibling) bg.parentNode.insertBefore(kat, bg.nextSibling); else document.body.insertBefore(kat, document.body.firstChild);

  /* ---- İmleci izleyen ışık ---- */
  var isik = kat.querySelector(".vkIsik");
  if (!RM && !DOKUNMATIK) {
    var x = 0, y = 0, cx = 0, cy = 0, bekle = false, kapat = 0, ilk = true;
    function ciz() {
      bekle = false;
      cx += (x - cx) * 0.35; cy += (y - cy) * 0.35;
      isik.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      if (Math.abs(x - cx) > 0.6 || Math.abs(y - cy) > 0.6) { bekle = true; requestAnimationFrame(ciz); }
    }
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      x = e.clientX; y = e.clientY;
      if (ilk) { cx = x; cy = y; ilk = false; }
      isik.classList.add("ac");
      clearTimeout(kapat); kapat = setTimeout(function () { isik.classList.remove("ac"); }, 4000);
      if (!bekle) { bekle = true; requestAnimationFrame(ciz); }
    }, { passive: true });
    document.addEventListener("mouseleave", function () { isik.classList.remove("ac"); });
  }

  /* ---- Yan paneller ---- */
  var sol = document.createElement("aside"), sag = document.createElement("aside");
  sol.className = "vkYan s"; sag.className = "vkYan g";
  sol.setAttribute("aria-label", "Bugünün özeti"); sag.setAttribute("aria-label", "Son sonuçlar ve öneri");
  document.body.appendChild(sol); document.body.appendChild(sag);

  var IPUCU = [
    "Gözün ekranda kalsın; tuşa bakmak yavaşlatır.",
    "Önce doğruluk, hız kendiliğinden gelir.",
    "Omuzlar gevşek, bilekler havada: gerginlik hızı düşürür.",
    "Her gün 15 dakika, haftada bir uzun seanstan iyidir.",
    "Hata yapınca durma, ritmi koru ve devam et.",
    "Küçük parmaklarını çalıştır: en zayıf halka onlar.",
    "Mola ver: yorgun parmak hata yapar."
  ];
  function dayStr(d) { var p = function (n) { return String(n).padStart(2, "0"); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function bugunDk() {
    var g = dayStr(new Date()), a = (save.gunSn && save.gunSn[g]) || 0;
    var k = (save.gecmis || []).filter(function (h) { return dayStr(new Date(h.t)) === g; }).reduce(function (n, h) { return n + (h.sn || 0); }, 0);
    return Math.max(a, k) / 60;
  }
  var KELIME = ["çocukluğumuzdan", "değerlendirmeler", "karşılaştırılabilir", "gerçekleştirilebilir", "başarılarımızdan", "öğrenebileceğiniz", "düşünebildiğimiz", "güçlendirilmiş", "sürdürülebilirlik", "anlayabildiklerimiz", "özgürlüklerimiz", "çalışkanlığınızla", "kolaylaştırıcı", "ulaşılabilirlik", "geliştirebileceğiz"];
  var SIRA = ["qwertyuıopğü", "asdfghjklşi", "zxcvbnmöç"], GUN = ["P", "S", "Ç", "P", "C", "C", "P"];
  function gunDk(d) {
    var g = dayStr(d), a = (save.gunSn && save.gunSn[g]) || 0;
    var k = (save.gecmis || []).filter(function (h) { return dayStr(new Date(h.t)) === g; }).reduce(function (n, h) { return n + (h.sn || 0); }, 0);
    return Math.max(a, k) / 60;
  }
  function kart(b, h, c) { return '<div class="vkK' + (c ? " " + c : "") + '">' + (b ? "<h4>" + b + "</h4>" : "") + h + "</div>"; }
  function paneller() {
    if (typeof save === "undefined") return;
    try {
      var hedef = save.ayar.gunlukHedef || 10, dk = bugunDk(), oran = Math.min(1, dk / hedef);
      var seri = typeof streak === "function" ? streak() : 0, gec = save.gecmis || [];
      var son = gec[0], en = Math.round(save.enIyiWpm || 0);
      var r = 32, c = 2 * Math.PI * r;
      /* hafta çubukları */
      var gunler = [], mx = 1, i, d;
      for (i = 6; i >= 0; i--) { d = new Date(Date.now() - i * 864e5); var m = gunDk(d); mx = Math.max(mx, m); gunler.push([m, d]); }
      var cubuk = gunler.map(function (x, j) {
        return '<span class="vkCb' + (j === 6 ? " bu" : "") + '" title="' + Math.round(x[0]) + ' dk"><i style="height:' + Math.max(6, Math.round(x[0] / Math.max(mx, hedef) * 100)) + '%"></i><em>' + GUN[(x[1].getDay() + 6) % 7] + "</em></span>";
      }).join("");
      var topDk = gunler.reduce(function (n, x) { return n + x[0]; }, 0);
      /* zayıf tuş ısı haritası */
      var tus = save.tus || {}, isi = SIRA.map(function (s, j) {
        return '<div class="vkKr" style="margin-left:' + j * 6 + 'px">' + s.split("").map(function (ch) {
          var t = tus[ch], o = t && t.n >= 5 ? t.w / t.n : -1;
          var st = o < 0 ? "" : ' style="background:rgba(239,68,68,' + Math.min(.9, .12 + o * 4).toFixed(2) + ');border-color:rgba(239,68,68,.5)"';
          return "<u" + st + ">" + ch + "</u>";
        }).join("") + "</div>";
      }).join("");
      var zay = typeof zayifTuslar === "function" ? zayifTuslar() : [];
      /* ders ilerlemesi */
      var top = typeof ALL !== "undefined" ? ALL.length : 0, bit = save.done ? Object.keys(save.done).length : 0, od = top ? Math.round(bit / top * 100) : 0;
      /* oyun rekorları */
      var oy = [], oad = {};
      if (typeof OYUNLAR !== "undefined") OYUNLAR.forEach(function (o) { oad[o.id] = o.ad; });
      Object.keys(save.oyun || {}).forEach(function (id) { var m = 0; Object.keys(save.oyun[id]).forEach(function (z) { m = Math.max(m, save.oyun[id][z] || 0); }); if (m) oy.push([oad[id] || id, m]); });
      oy.sort(function (a, b) { return b[1] - a[1]; });
      var gun = Math.floor(Date.now() / 864e5), kel = KELIME[gun % KELIME.length];

      sol.innerHTML =
        kart("Bugün", '<div class="vkHal"><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="' + r + '" fill="none" stroke="var(--glass2)" stroke-width="6"/>' +
          '<circle cx="38" cy="38" r="' + r + '" fill="none" stroke="' + (oran >= 1 ? "var(--ok)" : "url(#vhG)") + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - oran)).toFixed(1) + '"/></svg>' +
          "<b>" + Math.floor(dk) + "<small>/ " + hedef + " dk</small></b></div>", "vkM") +
        kart("", '<div class="vkS" style="margin:0"><span>Seri</span><b>' + seri + " gün</b></div>" +
          '<div class="vkS"><span>Son hız</span><b>' + (son && son.wpm ? Math.round(son.wpm) : "–") + "</b></div>" +
          '<div class="vkS"><span>En iyi</span><b>' + (en || "–") + "</b></div>", "vkM") +
        kart("Son 7 gün", '<div class="vkCbs">' + cubuk + '</div><div class="vkS"><span>Toplam</span><b>' + Math.round(topDk) + " dk</b></div>") +
        kart("Zayıf tuşlar", '<div class="vkIsi">' + isi + "</div>" + '<div class="vkIp"><small>' + (zay.length ? "En çok hata: " + zay.slice(0, 3).map(function (x) { return x.k.toUpperCase(); }).join(" ") : "Yazdıkça hatalı tuşlar kızarır.") + "</small></div>") +
        kart("Ders ilerlemesi", '<div class="vkBar"><i style="width:' + od + '%"></i></div><div class="vkS"><span>' + bit + " / " + top + ' ders</span><b>%' + od + "</b></div>", "vkM");

      var v = gec.slice(0, 20).map(function (h) { return h.wpm || 0; }).reverse();
      var sp = window.VX && VX.sparkline && v.length > 1 ? VX.sparkline(v, "Son sonuçlar") : "";
      var o = typeof oneriler === "function" ? oneriler()[0] : null;
      sag.innerHTML =
        kart("Son sonuçlar", sp || '<div class="vkIp">Henüz sonuç yok.</div>', "vkM") +
        kart("Günün ipucu", '<div class="vkIp">' + IPUCU[gun % IPUCU.length] + "</div>" +
          (o ? '<button class="vkBt" type="button" data-f="' + o.f.replace(/"/g, "&quot;") + '"><b>' + o.b + "</b></button>" : "")) +
        kart("Oyun rekorları", oy.length ? oy.slice(0, 4).map(function (x) { return '<div class="vkS" style="margin:0 0 6px"><span>' + x[0] + "</span><b>" + x[1] + "</b></div>"; }).join("") : '<div class="vkIp">Oyun oynadıkça rekorların burada görünür.</div>') +
        kart("Günün kelimesi", '<div class="vkKl">' + kel + "</div>", "vkM") +
        kart("Kısayollar", '<div class="vkKs"><span><kbd>1-9</kbd> sayfalar</span><span><kbd>Enter</kbd> başlat</span><span><kbd>Tab</kbd> yeniden</span><span><kbd>Esc</kbd> çık</span></div>');
    } catch (e) {}
  }
  sag.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".vkBt"); if (!b) return;
    try { new Function(b.getAttribute("data-f"))(); } catch (x) {}
  });

  /* Sayfa değişince (ve kayıt güncellenince) en fazla bir kez yenile */
  var zam = 0;
  function planla() { clearTimeout(zam); zam = setTimeout(function () { if (document.hidden || document.body.classList.contains("vYaz")) return; paneller(); }, 250); }
  new MutationObserver(planla).observe(app, { childList: true });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) planla(); });
  planla();
})();
