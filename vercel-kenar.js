/* Kenar süsleri, imleci izleyen ışık ve yan paneller (vercel-kenar.css ile).
   Işık: pointermove (pasif) → rAF → tek transform; boşta CPU yok. Paneller yalnız sayfa değişince yenilenir. */
(function () {
  var app = document.getElementById("app");
  if (!app) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var DOKUNMATIK = window.matchMedia && matchMedia("(hover:none)").matches;

  /* ---- Süs katmanı ---- */
  var kat = document.createElement("div");
  kat.className = "vkKat"; kat.setAttribute("aria-hidden", "true");
  kat.innerHTML = '<div class="vkIz s"></div><div class="vkIz g"></div><div class="vkCz s"></div><div class="vkCz g"></div><div class="vkIsik"></div>';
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
  function paneller() {
    if (typeof save === "undefined") return;
    try {
      var hedef = save.ayar.gunlukHedef || 10, dk = bugunDk(), oran = Math.min(1, dk / hedef);
      var seri = typeof streak === "function" ? streak() : 0, gec = save.gecmis || [];
      var son = gec[0], en = Math.round(save.enIyiWpm || 0);
      var r = 32, c = 2 * Math.PI * r;
      sol.innerHTML =
        '<div class="vkK"><h4>Bugün</h4><div class="vkHal"><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="' + r + '" fill="none" stroke="var(--glass2)" stroke-width="6"/>' +
        '<circle cx="38" cy="38" r="' + r + '" fill="none" stroke="' + (oran >= 1 ? "var(--ok)" : "url(#vhG)") + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - oran)).toFixed(1) + '"/></svg>' +
        "<b>" + Math.floor(dk) + "<small>/ " + hedef + " dk</small></b></div></div>" +
        '<div class="vkK"><div class="vkS" style="margin:0"><span>Seri</span><b>' + seri + " gün</b></div>" +
        '<div class="vkS"><span>Son hız</span><b>' + (son && son.wpm ? Math.round(son.wpm) : "–") + "</b></div>" +
        '<div class="vkS"><span>En iyi</span><b>' + (en || "–") + "</b></div></div>";
      var v = gec.slice(0, 20).map(function (h) { return h.wpm || 0; }).reverse();
      var sp = window.VX && VX.sparkline && v.length > 1 ? VX.sparkline(v, "Son sonuçlar") : "";
      var o = typeof oneriler === "function" ? oneriler()[0] : null;
      var gun = Math.floor(Date.now() / 864e5);
      sag.innerHTML =
        '<div class="vkK vkHide0"><h4>Son sonuçlar</h4>' + (sp || '<div class="vkIp">Henüz sonuç yok.</div>') + "</div>" +
        '<div class="vkK"><h4>Günün ipucu</h4><div class="vkIp">' + IPUCU[gun % IPUCU.length] + "</div>" +
        (o ? '<button class="vkBt" type="button" data-f="' + o.f.replace(/"/g, "&quot;") + '"><b>' + o.b + "</b></button>" : "") + "</div>";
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
