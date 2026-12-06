/* oyunlar-ek.js: ek oyunlar. Her oyun OYUNLAR listesine bir kayıttır (bkz. oyunlar.js). */

/* ---------- Balon patlatma ---------- */
OYUNLAR.push({
  id: "balon", ad: "Balon patlatma", aciklama: "Harfli balonlar yükselir. Harfi yaz, patlat. Zayıf tuşların daha sık çıkar.",
  baslat(zor, alan) {
    const P = { kolay: { v: 40, ara: 1.4, can: 7 }, orta: { v: 58, ara: 1.0, can: 5 }, zor: { v: 80, ara: 0.75, can: 4 } }[zor], H = 380;
    const K = oyunKur(alan, "balon", zor, [["skor", "Skor", 0], ["can", "Can", "♥".repeat(P.can)], ["sev", "Seviye", 1]], H);
    const harfler = typeof oyunHarfleri === "function" ? oyunHarfleri() : [...TUM], zayif = zayifTuslar().map(x => x.k).filter(k => /\p{L}/u.test(k) && harfler.includes(k));
    const uy = oyunUyum(); let b = [], skor = 0, can = P.can, sev = 1, pat = 0, sayac = 0.5, son = performance.now(), raf = 0, bitti = false;
    function ekle() {
      const c = zayif.length && Math.random() < 0.5 ? zayif[Math.floor(Math.random() * zayif.length)] : harfler[Math.floor(Math.random() * harfler.length)];
      const el = document.createElement("div"), hue = Math.floor(Math.random() * 360);
      el.style.cssText = "position:absolute;width:46px;height:54px;border-radius:50% 50% 48% 48%;display:flex;align-items:center;justify-content:center;font:600 1.2rem Consolas,monospace;color:#fff;background:hsla(" + hue + ",45%,65%,.45);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(4px);transition:transform .2s,opacity .2s";
      el.textContent = c.toUpperCase(); el.style.left = Math.random() * (K.saha.clientWidth - 56) + "px"; K.saha.appendChild(el); b.push({ c, el, y: H });
    }
    function dongu(t) {
      const dt = Math.min(0.1, (t - son) / 1000); son = t; const v = P.v * (1 + (sev - 1) * 0.12) * uy.x;
      sayac -= dt; if (sayac <= 0) { ekle(); sayac = Math.max(0.35, P.ara * Math.pow(0.92, sev - 1)); }
      for (const x of b.slice()) {
        x.y -= v * dt; x.el.style.top = x.y + "px";
        if (x.y < -40) { x.el.remove(); b = b.filter(z => z !== x); can--; uy.kotu(); K.set("can", "♥".repeat(Math.max(0, can))); if (can <= 0) { bitti = true; oyunBitis(K.saha, "balon", zor, skor, pat + " balon • seviye " + sev); return; } }
      }
      raf = requestAnimationFrame(dongu);
    }
    K.tus(e => {
      if (bitti) return; const c = trLower(e.key), a = b.filter(x => x.c === c).sort((p, q) => p.y - q.y)[0]; if (!a) return;
      a.el.style.transform = "scale(1.7)"; a.el.style.opacity = "0"; setTimeout(() => a.el.remove(), 220); b = b.filter(z => z !== a);
      skor += 10; pat++; uy.iyi(); if (pat % 15 === 0) { sev++; K.set("sev", sev); } K.set("skor", skor);
    });
    raf = requestAnimationFrame(dongu);
    return () => { cancelAnimationFrame(raf); K.son(); };
  }
});

/* ---------- Zamana karşı kelime avı ---------- */
OYUNLAR.push({
  id: "avi", ad: "Zamana karşı kelime avı", aciklama: "60 saniyen var. Her doğru kelime sana süre kazandırır; yanlış tuş süre götürür.",
  baslat(zor, alan) {
    const P = { kolay: { b: 3, max: 5 }, orta: { b: 2, max: 7 }, zor: { b: 1.2, max: 10 } }[zor], havuz = oyunHavuz(3, P.max);
    const K = oyunKur(alan, "avi", zor, [["skor", "Skor", 0], ["sure", "Süre", "60.0"], ["kel", "Kelime", 0]], 300);
    let sure = 60, skor = 0, kel = 0, w = "", yaz = "", bitti = false, onceki = performance.now();
    const goster = () => { K.saha.innerHTML = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:600 2.6rem Consolas,monospace;letter-spacing:3px"><span style="color:var(--ok)">' + w.slice(0, yaz.length) + "</span><span>" + w.slice(yaz.length) + "</span></div>"; };
    const yeni = () => { const p = oyunRastgele(havuz); w = p === w ? havuz[0] : p; yaz = ""; goster(); };
    const tm = setInterval(() => { const n = performance.now(); sure -= (n - onceki) / 1000; onceki = n; if (sure <= 0 && !bitti) { bitti = true; clearInterval(tm); oyunBitis(K.saha, "avi", zor, skor, kel + " kelime"); } else K.set("sure", Math.max(0, sure).toFixed(1)); }, 100);
    K.tus(e => {
      if (bitti) return; const c = trLower(e.key);
      if (w[yaz.length] === c) { yaz += c; if (yaz === w) { sure += P.b; skor += w.length * 10; kel++; K.set("skor", skor); K.set("kel", kel); yeni(); } else goster(); }
      else { sure -= 0.5; K.saha.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], 150); }
    });
    yeni();
    return () => { clearInterval(tm); K.son(); };
  }
});

/* ---------- Karışık harf çözme ---------- */
OYUNLAR.push({
  id: "karisik", ad: "Karışık harf çözme", aciklama: "Harfleri karışık kelimeyi bul ve yaz. Hızlı çözersen daha çok puan. Enter: geç.",
  baslat(zor, alan) {
    const P = { kolay: { t: 30, min: 4, max: 5 }, orta: { t: 20, min: 5, max: 7 }, zor: { t: 12, min: 6, max: 9 } }[zor], havuz = oyunHavuz(P.min, P.max), set = new Set(havuz), TUR = 10;
    const K = oyunKur(alan, "karisik", zor, [["skor", "Skor", 0], ["sure", "Süre", P.t], ["tur", "Kelime", "1/" + TUR]], 300);
    const sirala = s => [...s].sort().join("");
    let tur = 0, skor = 0, cozulen = 0, w = "", yaz = "", kal = P.t, bitti = false, onceki = performance.now();
    let kar = "";
    const sonraki = () => {
      if (tur >= TUR) { bitti = true; clearInterval(tm); oyunBitis(K.saha, "karisik", zor, skor, cozulen + "/" + TUR + " kelime"); return; }
      tur++; K.set("tur", tur + "/" + TUR); w = oyunRastgele(havuz); do { kar = oyunKarb([...w]).join(""); } while (kar === w); yaz = ""; kal = P.t; ciz();
    };
    const ciz = ek => { K.saha.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px"><div style="font:600 2.6rem Consolas,monospace;letter-spacing:6px">' + kar.toUpperCase() + '</div><div style="font:600 1.8rem Consolas,monospace;min-height:2.4rem;letter-spacing:3px;color:var(--accent)">' + yaz + '▌</div><div class="muted">' + (ek || "&nbsp;") + "</div></div>"; };
    const kontrol = () => {
      if (yaz === w || (sirala(yaz) === sirala(w) && set.has(yaz))) { skor += w.length * 10 + Math.ceil(kal) * 5; cozulen++; K.set("skor", skor); sonraki(); }
      else { kal = Math.max(0, kal - 3); yaz = ""; ciz("Olmadı, tekrar dene (-3 sn)"); }
    };
    const tm = setInterval(() => { const n = performance.now(); kal -= (n - onceki) / 1000; onceki = n; if (bitti) return; if (kal <= 0) { const dogru = w; ciz("Süre doldu: " + dogru); setTimeout(() => { if (!bitti) sonraki(); }, 900); kal = 99; } else if (kal < 90) K.set("sure", Math.ceil(kal)); }, 100);
    K.tus(e => {
      if (bitti || kal > 90) return;
      if (e.key === "Backspace") yaz = yaz.slice(0, -1);
      else if (e.key === "Enter") { if (!yaz) sonraki(); else kontrol(); return ciz(); }
      else if (/\p{L}/u.test(e.key) && yaz.length < w.length) { yaz += trLower(e.key); if (yaz.length === w.length) { kontrol(); return; } }
      ciz();
    });
    sonraki();
    return () => { clearInterval(tm); K.son(); };
  }
});

/* ---------- Hayatta kal ---------- */
OYUNLAR.push({
  id: "hayat", ad: "Hayatta kal", aciklama: "Her kelime için süren giderek kısalır. 3 canın var. Ne kadar dayanırsan skorun o kadar yüksek (saniye).",
  baslat(zor, alan) {
    const P = { kolay: { t: 7, min: 3, d: 0.95 }, orta: { t: 5, min: 2, d: 0.93 }, zor: { t: 4, min: 1.4, d: 0.92 } }[zor];
    const K = oyunKur(alan, "hayat", zor, [["skor", "Süre (sn)", 0], ["can", "Can", "♥♥♥"], ["kel", "Kelime", 0]], 300);
    let can = 3, kel = 0, tl = P.t, w = "", yaz = "", bas = performance.now(), wBas = bas, raf = 0, bitti = false;
    const goster = () => { K.saha.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px"><div style="font:600 2.6rem Consolas,monospace;letter-spacing:3px"><span style="color:var(--ok)">' + w.slice(0, yaz.length) + "</span>" + w.slice(yaz.length) + '</div><div style="width:70%;height:8px;border-radius:6px;background:rgba(255,255,255,.12)"><div id="hBar" style="height:100%;border-radius:6px;background:var(--accent);width:100%"></div></div></div>'; };
    const yeni = () => { const hav = oyunHavuz(3, Math.min(10, 4 + Math.floor(kel / 5))); w = oyunRastgele(hav); yaz = ""; wBas = performance.now(); goster(); };
    function dongu(t) {
      const gecen = (t - wBas) / 1000, bar = K.saha.querySelector("#hBar"); if (bar) bar.style.width = Math.max(0, 100 - gecen / tl * 100) + "%";
      K.set("skor", ((performance.now() - bas) / 1000).toFixed(1));
      if (gecen >= tl) { can--; K.set("can", "♥".repeat(can)); if (can <= 0) { bitti = true; oyunBitis(K.saha, "hayat", zor, Math.round((performance.now() - bas) / 100) / 10, kel + " kelime"); return; } yeni(); }
      raf = requestAnimationFrame(dongu);
    }
    K.tus(e => { if (bitti) return; const c = trLower(e.key); if (w[yaz.length] === c) { yaz += c; if (yaz === w) { kel++; K.set("kel", kel); tl = Math.max(P.min, tl * P.d); yeni(); } else goster(); } });
    yeni(); raf = requestAnimationFrame(dongu);
    return () => { cancelAnimationFrame(raf); K.son(); };
  }
});

/* ---------- Ritim yazma ---------- */
OYUNLAR.push({
  id: "ritim", ad: "Ritim yazma", aciklama: "Metronomun vuruşuna uyarak yaz: her tuş bir vuruşa denk gelsin. Hızı ayarlayabilirsin.",
  baslat(zor, alan) {
    let bpm = { kolay: 60, orta: 80, zor: 100 }[zor], durdu = false, tm = 0, K = null, ac = null;
    function giris() {
      alan.innerHTML = '<div style="text-align:center;padding:24px"><h2>Ritim hızı</h2><p class="muted">Dakikadaki vuruş sayısı. Yavaş başla, doğru yazmaya odaklan.</p><div class="seg" id="rBpm" style="justify-content:center"></div><div class="btns" style="justify-content:center;margin-top:16px"><button class="primary" id="rBas">Başla</button><button onclick="oyunlar()">Geri</button></div></div>';
      const seg = alan.querySelector("#rBpm"), ciz = () => { seg.innerHTML = [50, 60, 70, 80, 90, 100, 120, 140].map(v => '<button class="' + (v === bpm ? "on" : "") + '" data-v="' + v + '">' + v + "</button>").join(""); seg.querySelectorAll("button").forEach(b => b.onclick = () => { bpm = +b.dataset.v; ciz(); }); };
      ciz(); alan.querySelector("#rBas").onclick = basla;
    }
    function basla() {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
      K = oyunKur(alan, "ritim", zor, [["skor", "Puan", 0], ["tam", "Tam vuruş", 0], ["geri", "Geri bildirim", "Hazır"]], 300);
      const per = 60000 / bpm, yaklas = Math.min(110, per * 0.2), iyi = Math.min(200, per * 0.35), hav = oyunHavuz(3, 6);
      let m = ""; while (m.length < 48) m += (m ? " " : "") + oyunRastgele(hav);
      let poz = 0, skor = 0, tam = 0, dogru = 0, sonVurus = performance.now() + 1500, kare = 0;
      const ciz = () => { K.saha.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px"><div id="rDaire" style="width:70px;height:70px;border-radius:50%;background:rgba(207,220,255,.25);border:2px solid var(--accent);transition:transform .08s"></div><div style="font:600 1.5rem Consolas,monospace;letter-spacing:2px;padding:0 20px;text-align:center;word-break:break-word">' + [...m].map((c, i) => '<span style="' + (i < poz ? "color:var(--ok)" : i === poz ? "background:rgba(255,255,255,.28);border-radius:4px" : "color:var(--muted)") + '">' + (c === " " ? "&nbsp;" : c) + "</span>").join("") + "</div></div>"; };
      ciz(); K.set("geri", "Vuruşu bekle");
      tm = setInterval(() => {
        const n = performance.now();
        if (n >= sonVurus) {
          sonVurus += per; const d = K.saha.querySelector("#rDaire"); if (d) { d.style.transform = "scale(1.35)"; setTimeout(() => { d.style.transform = ""; }, 90); }
          if (ac) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.05); }
        }
      }, 10);
      K.tus(e => {
        if (durdu) return; const c = e.key === " " ? " " : trLower(e.key);
        if (c !== m[poz]) { K.set("geri", "Yanlış tuş"); return; }
        const n = performance.now(), onceki = sonVurus - per, d = Math.min(Math.abs(n - onceki), Math.abs(sonVurus - n));
        if (d <= yaklas) { skor += 10; tam++; dogru++; K.set("geri", "Tam vuruş ✓"); } else if (d <= iyi) { skor += 5; dogru++; K.set("geri", n > onceki && n - onceki < per / 2 ? "Biraz geç" : "Biraz erken"); } else { skor += 1; K.set("geri", d && n - onceki < per / 2 ? "Geç kaldın" : "Çok erken"); }
        poz++; K.set("skor", skor); K.set("tam", tam);
        if (poz >= m.length) { durdu = true; clearInterval(tm); const puan = Math.round(skor * bpm / 60); oyunBitis(K.saha, "ritim", zor, puan, "%" + Math.round(tam / m.length * 100) + " tam vuruş • " + bpm + " vuruş/dk (puan hıza göre çarpılır)"); } else ciz();
      });
    }
    giris();
    return () => { clearInterval(tm); if (K) K.son(); if (ac) try { ac.close(); } catch (e) {} };
  }
});
