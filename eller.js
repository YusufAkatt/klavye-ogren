/* ===================== Ekranda iki el – sıradaki tuşa giden parmak =====================
   uygulama.js'teki FMAP (Türkçe Q parmak eşlemesi) kullanılır.
   ellerHTML()  -> klavye çiziminin altına eklenecek SVG
   ellerGoster(ch, yanlisTus) -> sıradaki karakterin parmağını vurgular, yanlış basılan tuşun parmağını kırmızı yapar */
"use strict";
(function () {
  /* Sol el (sağ el aynalanır). x: parmağın sol kenarı, y: uç, w: genişlik. Ölçüler viewBox 0 0 420 150 içinde */
  const SOL = [
    { f: "p", x: 30, y: 52, w: 21 },
    { f: "r", x: 55, y: 30, w: 23 },
    { f: "m", x: 82, y: 20, w: 24 },
    { f: "i", x: 110, y: 32, w: 23 }
  ];
  const parmak = (p, ad) => '<rect class="el-p" data-f="' + ad + '" x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + (112 - p.y) + '" rx="' + p.w / 2 + '"/>' +
    '<circle class="el-uc" data-f="' + ad + '" cx="' + (p.x + p.w / 2) + '" cy="' + (p.y + 10) + '" r="3"/>';
  function el(yon) {
    const on = yon === "sol" ? "l" : "r";
    let h = "";
    SOL.forEach(p => { h += parmak(p, on + p.f); });
    h += '<rect class="el-avuc" x="26" y="86" width="112" height="58" rx="26"/>';
    /* başparmak: boşluk tuşuna doğru */
    h += '<rect class="el-p el-bas" data-f="th" x="128" y="96" width="46" height="21" rx="10.5" transform="rotate(28 128 106)"/>';
    return yon === "sol" ? "<g>" + h + "</g>" : '<g transform="translate(420,0) scale(-1,1)">' + h + "</g>";
  }
  /* yan: "sol" | "sag" -> tek elin SVG'si (yazma ekranında iki yanda); verilmezse iki el yan yana (Profil vb.) */
  window.ellerYan = function (yan) {
    const vb = yan === "sol" ? "0 0 210 150" : "210 0 210 150";
    return '<svg viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet">' + el(yan) +
      '<g class="el-etiket" data-y="' + (yan === "sol" ? "l" : "r") + '" style="display:none"><rect x="-13" y="-13" width="26" height="22" rx="7"/><text x="0" y="3"></text></g></svg>';
  };
  window.ellerHTML = function () {
    return '<div class="eller" id="eller" aria-hidden="true"><svg viewBox="0 0 420 150" preserveAspectRatio="xMidYMid meet">' +
      el("sol") + el("sag") + '<g class="el-etiket" data-y="*" style="display:none"><rect x="-13" y="-13" width="26" height="22" rx="7"/><text x="0" y="3"></text></g></svg>' + "</div>";
  };
  /* parmağın ucunun ekran koordinatı (etiket için) */
  function uc(f) {
    if (f === "th") return null;
    const p = SOL.find(s => s.f === f[1]); if (!p) return null;
    const x = p.x + p.w / 2;
    return { x: f[0] === "l" ? x : 420 - x, y: p.y - 6 };
  }
  window.ellerGoster = function (ch, yanlisTus) {
    const kutu = document.getElementById("eller"); if (!kutu) return;
    const lo = ch ? ch.toLocaleLowerCase("tr") : "";
    const hedef = ch === " " ? "th" : (FMAP[lo] || null);
    /* büyük harf: karşı elin serçe parmağı Shift'e basar */
    const shift = ch && ch !== lo && hedef && hedef !== "th" ? (hedef[0] === "l" ? "rp" : "lp") : null;
    const yanlis = yanlisTus ? (yanlisTus === " " ? "th" : FMAP[yanlisTus] || null) : null;
    document.querySelectorAll(".eller [data-f]").forEach(e => {
      const f = e.dataset.f;
      e.classList.toggle("on", f === hedef || f === shift);
      e.classList.toggle("hata", !!yanlis && f === yanlis && f !== hedef);
    });
    const u = hedef && uc(hedef);
    document.querySelectorAll(".eller .el-etiket").forEach(et => {
      const y = et.dataset.y;
      if (u && ch && (y === "*" || y === hedef[0])) {
        et.style.display = ""; et.setAttribute("transform", "translate(" + u.x + "," + u.y + ")");
        et.querySelector("text").textContent = ch.toLocaleUpperCase("tr");
      } else et.style.display = "none";
    });
  };
})();
