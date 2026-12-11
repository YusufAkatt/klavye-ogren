/* surum.js — sürüm göstergesi (Ayarlar + alt bilgi), "Güncellemeleri kontrol et" ve sessiz yeni sürüm bildirimi.
   Sürüm bilgisi surum-bilgi.js (çalışan sürüm) ve surum.json (sunucudaki son sürüm) dosyalarından gelir;
   ikisini de GitHub Actions (.github/workflows/surum.yml) her main gönderiminde otomatik yazar. */
(function () {
  var cur = window.SURUM || { s: "", t: "" };
  var yeni = null, son = 0, bekleyen = false, sonTus = 0;

  function tarih(t) {
    if (!t) return "bilinmiyor";
    try {
      return new Date(t).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) + " (TSİ)";
    } catch (e) { return t; }
  }
  function gecerli(s) { return s && /^[0-9a-f]{7}$/.test(s.s) && s.s !== "0000000"; }

  /* Alt bilgi: küçük sürüm etiketi */
  function altBilgi() {
    var f = document.querySelector("footer");
    if (!f || f.querySelector(".svAlt")) return;
    var e = document.createElement("span"); e.className = "svAlt";
    e.textContent = gecerli(cur) ? "Sürüm " + cur.s + " · " + tarih(cur.t) : "Sürüm bilgisi yok";
    f.appendChild(e);
  }

  /* Sunucudaki son sürümü önbelleği atlayarak çek */
  function getir() {
    return fetch("surum.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  function kontrol() {
    son = Date.now();
    return getir().then(function (s) {
      if (gecerli(s) && gecerli(cur) && s.s !== cur.s) { yeni = s; return "yeni"; }
      yeni = null; return "guncel";
    }).catch(function () { return "hata"; });
  }

  /* Bildirim (yalnız boştayken) */
  var kutu = null;
  function bildirimGoster() {
    if (kutu || !yeni) return;
    kutu = document.createElement("div"); kutu.className = "svBildirim"; kutu.setAttribute("role", "status");
    kutu.innerHTML = '<span>Yeni sürüm hazır</span><button type="button" class="svY">Yenile</button><button type="button" class="svK" aria-label="Kapat">×</button>';
    kutu.querySelector(".svY").onclick = function () { location.reload(); };
    kutu.querySelector(".svK").onclick = function () { kutu.classList.remove("ac"); };
    document.body.appendChild(kutu);
    requestAnimationFrame(function () { kutu.classList.add("ac"); });
  }
  function yaziyor() {
    var app = document.getElementById("app");
    return !!(app && app.querySelector(".yazAlan,#oyunAlan,.text")) && Date.now() - sonTus < 8000;
  }
  function bildir() {
    if (!yeni) return;
    if (yaziyor()) {
      if (!bekleyen) { bekleyen = true; setTimeout(function () { bekleyen = false; bildir(); }, 10000); }
      return;
    }
    bildirimGoster();
  }
  function sessiz() {
    if (document.hidden || Date.now() - son < 60000) return;
    kontrol().then(function (d) { if (d === "yeni") bildir(); });
  }
  window.addEventListener("keydown", function () { sonTus = Date.now(); }, true);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) sessiz(); });
  setInterval(sessiz, 5 * 60 * 1000);

  /* Ayarlar paneli */
  function panelEkle() {
    var app = document.getElementById("app");
    if (!app || app.querySelector(".svPanel") || !app.querySelector(".form")) return;
    var p = document.createElement("section"); p.className = "panel glass svPanel";
    p.innerHTML = '<h2>Sürüm</h2><div class="svSatir"><span>Sürüm kodu: <code>' + (gecerli(cur) ? cur.s : "—") + '</code></span><span>Yayın: ' + tarih(cur.t) + '</span></div>' +
      '<button type="button" class="svKontrol">Güncellemeleri kontrol et</button><p class="svDurum" aria-live="polite"></p>';
    app.appendChild(p);
    var d = p.querySelector(".svDurum"), b = p.querySelector(".svKontrol");
    b.onclick = function () {
      d.className = "svDurum"; d.textContent = "Kontrol ediliyor…";
      kontrol().then(function (r) {
        if (r === "yeni") {
          d.className = "svDurum yeni"; d.innerHTML = 'Yeni sürüm var: <code>' + yeni.s + '</code> (' + tarih(yeni.t) + ') <button type="button" class="svYenile">Yenile</button>';
          d.querySelector(".svYenile").onclick = function () { location.reload(); };
        } else if (r === "guncel") d.textContent = "Siteyi güncel sürümde kullanıyorsun.";
        else d.textContent = "Kontrol edilemedi, bağlantını kontrol edip tekrar dene.";
      });
    };
    if (yeni) b.click();
  }
  var eski = window.ayarlar;
  if (typeof eski === "function") window.ayarlar = function () { var r = eski.apply(this, arguments); try { panelEkle(); } catch (e) {} return r; };

  altBilgi();
  setTimeout(sessiz, 20000);
})();
