/* oyunlar-ek.js: ek oyunlar. Her oyun OYUNLAR listesine bir kayıttır (bkz. oyunlar.js).
   Hepsi ortak oyunMotor'u kullanır: oynadıkça sürekli hızlanır, hata yapınca yavaşlar,
   puan = kelime + kombo çarpanı + hız bonusu. Büyük/küçük harf ve noktalama yok. */

/* ---------- Balon patlatma ---------- */
OYUNLAR.push({
  id: "balon", ad: "Balon patlatma", aciklama: "Harfli balonlar yükselir ve giderek hızlanır. Harfi yaz, patlat. Yanlış tuş hızı düşürür.",
  baslat(zor, alan) {
    const P = { kolay: { v: 40, ara: 1.4, can: 7 }, orta: { v: 55, ara: 1.05, can: 5 }, zor: { v: 70, ara: 0.85, can: 4 } }[zor], H = 380;
    const m = oyunMotor("balon", zor), K = oyunKur(alan, "balon", zor, [...m.statlar(), ["can", "Can", "♥".repeat(P.can)]], H); m.bagla(K.set);
    const harfler = typeof oyunHarfleri === "function" ? oyunHarfleri() : [...TUM]; /* harf seçimi (harf-secici.js) */
    const zayif = zayifTuslar().map(x => x.k).filter(k => harfler.includes(k));
    let b = [], can = P.can, pat = 0, sayac = 0.5, son = performance.now(), raf = 0, bitti = false;
    function ekle() {
      const c = zayif.length && Math.random() < 0.4 ? zayif[Math.floor(Math.random() * zayif.length)] : harfler[Math.floor(Math.random() * harfler.length)];
      const el = document.createElement("div"), hue = Math.floor(Math.random() * 360);
      el.style.cssText = "position:absolute;top:0;width:46px;height:54px;border-radius:50% 50% 48% 48%;display:flex;align-items:center;justify-content:center;font:600 1.25rem Consolas,monospace;color:#fff;background:hsla(" + hue + ",45%,65%,.45);border:1px solid rgba(255,255,255,.35);transition:opacity .2s;will-change:transform";
      el.textContent = c; el.style.left = Math.random() * (K.saha.clientWidth - 56) + "px"; K.saha.appendChild(el); b.push({ c, el, y: H });
    }
    function dongu(t) {
      const dt = Math.min(0.1, (t - son) / 1000); son = t; m.ilerle(dt); const v = P.v * m.hiz;
      sayac -= dt; if (sayac <= 0) { ekle(); sayac = Math.max(0.28, P.ara / m.hiz); }
      for (const x of b.slice()) {
        x.y -= v * dt; x.el.style.transform = "translateY(" + x.y + "px)";
        if (x.y < -56) {
          x.el.remove(); b = b.filter(z => z !== x); can--; m.hata(); K.set("can", "♥".repeat(Math.max(0, can)));
          if (can <= 0) { bitti = true; m.bitir(K.saha, pat + " balon"); return; }
        }
      }
      raf = requestAnimationFrame(dongu);
    }
    K.tus(e => {
      if (bitti) return; const c = trLower(e.key), a = b.filter(x => x.c === c).sort((p, q) => p.y - q.y)[0];
      if (!a) { m.hata(); return; }
      a.el.style.transform += " scale(1.7)"; a.el.style.opacity = "0"; setTimeout(() => a.el.remove(), 220); b = b.filter(z => z !== a);
      pat++; m.dogru(1);
    });
    raf = requestAnimationFrame(dongu);
    return () => { cancelAnimationFrame(raf); K.son(); };
  }
});

/* ---------- Zamana karşı kelime avı ---------- */
OYUNLAR.push({
  id: "avi", ad: "Zamana karşı kelime avı", aciklama: "60 saniyeyle başlarsın. Her kelime süre kazandırır ama oyun hızlandıkça kazandığın süre azalır. Yanlış tuş süre götürür.",
  baslat(zor, alan) {
    const P = { kolay: { b: 3, max: 5 }, orta: { b: 2.2, max: 7 }, zor: { b: 1.6, max: 9 } }[zor], havuz = oyunHavuz(2, P.max);
    const m = oyunMotor("avi", zor), K = oyunKur(alan, "avi", zor, [...m.statlar(), ["sure", "Süre", "60.0"]], 300); m.bagla(K.set);
    let sure = 60, kel = 0, w = "", yaz = "", bitti = false, onceki = performance.now(), sonEk = "";
    const goster = () => { K.saha.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px"><div style="font:600 2.6rem Consolas,monospace;letter-spacing:3px"><span style="color:var(--ok)">' + w.slice(0, yaz.length) + "</span><span>" + w.slice(yaz.length) + '</span></div><div class="muted">' + (sonEk || "&nbsp;") + "</div></div>"; };
    const yeni = () => { let p = oyunRastgele(havuz); if (p === w && havuz.length > 1) p = oyunRastgele(havuz); w = p || "yok"; yaz = ""; goster(); };
    const tm = setInterval(() => {
      const n = performance.now(), dt = (n - onceki) / 1000; onceki = n; if (bitti) return;
      m.ilerle(dt); sure -= dt;
      if (sure <= 0) { bitti = true; clearInterval(tm); m.bitir(K.saha, kel + " kelime"); } else K.set("sure", sure.toFixed(1));
    }, 100);
    K.tus(e => {
      if (bitti) return; const c = trLower(e.key);
      if (w[yaz.length] === c) {
        yaz += c;
        if (yaz === w) { const ek = Math.max(0.6, P.b / Math.max(1, m.hiz)); sure += ek; kel++; sonEk = "+" + m.dogru(w.length) + " puan • +" + ek.toFixed(1) + " sn"; yeni(); } else goster();
      } else if (e.key.length === 1) { sure -= 0.5; m.hata(); K.saha.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], 150); }
    });
    yeni();
    return () => { clearInterval(tm); K.son(); };
  }
});

/* ---------- Karışık harf çözme ---------- */
OYUNLAR.push({
  id: "karisik", ad: "Karışık harf çözme", aciklama: "Harfleri karışık kelimeyi bul ve yaz. Hızlandıkça süre kısalır; süre dolarsa can gider. Enter: geç.",
  baslat(zor, alan) {
    const P = { kolay: { t: 30, min: 4, max: 5 }, orta: { t: 22, min: 4, max: 7 }, zor: { t: 15, min: 5, max: 9 } }[zor];
    let havuz = oyunHavuz(P.min, P.max); if (havuz.length < 5) havuz = oyunHavuz(3, 12);
    const set = new Set(havuz), m = oyunMotor("karisik", zor), K = oyunKur(alan, "karisik", zor, [...m.statlar(), ["sure", "Süre", P.t], ["can", "Can", "♥♥♥"]], 300); m.bagla(K.set);
    const sirala = s => [...s].sort().join("");
    let can = 3, cozulen = 0, w = "", yaz = "", kal = P.t, bitti = false, bekle = false, onceki = performance.now(), kar = "";
    const ciz = ek => { K.saha.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px"><div style="font:600 2.6rem Consolas,monospace;letter-spacing:6px">' + kar + '</div><div style="font:600 1.8rem Consolas,monospace;min-height:2.4rem;letter-spacing:3px;color:var(--accent)">' + yaz + '▌</div><div class="muted">' + (ek || "&nbsp;") + "</div></div>"; };
    const sonraki = ek => {
      w = oyunRastgele(havuz) || "kelime"; let d = 0; do { kar = oyunKarb([...w]).join(""); } while (kar === w && ++d < 20);
      yaz = ""; kal = Math.max(5, P.t / m.hiz); bekle = false; K.set("sure", Math.ceil(kal)); ciz(ek);
    };
    const canGit = mesaj => {
      can--; m.hata(); K.set("can", "♥".repeat(Math.max(0, can)));
      if (can <= 0) { bitti = true; clearInterval(tm); m.bitir(K.saha, cozulen + " kelime çözdün"); return; }
      bekle = true; ciz(mesaj); setTimeout(() => { if (!bitti) sonraki(); }, 1000);
    };
    const kontrol = () => {
      if (yaz === w || (sirala(yaz) === sirala(w) && set.has(yaz))) { cozulen++; const p = m.dogru(w.length + Math.ceil(kal / 3)); sonraki("+" + p + " puan"); }
      else { kal = Math.max(0.5, kal - 3); yaz = ""; m.hata(); ciz("Olmadı, tekrar dene (-3 sn)"); }
    };
    const tm = setInterval(() => {
      const n = performance.now(), dt = (n - onceki) / 1000; onceki = n; if (bitti || bekle) return;
      m.ilerle(dt); kal -= dt;
      if (kal <= 0) canGit("Süre doldu: " + w); else K.set("sure", Math.ceil(kal));
    }, 100);
    K.tus(e => {
      if (bitti || bekle) return;
      if (e.key === "Backspace") yaz = yaz.slice(0, -1);
      else if (e.key === "Enter") { if (!yaz) { m.hata(); sonraki("Geçildi: " + w); } else kontrol(); return; }
      else if (/\p{L}/u.test(e.key) && yaz.length < w.length) { yaz += trLower(e.key); if (yaz.length === w.length) { kontrol(); return; } }
      ciz();
    });
    sonraki();
    return () => { clearInterval(tm); K.son(); };
  }
});

/* ---------- Hayatta kal ---------- */
OYUNLAR.push({
  id: "hayat", ad: "Hayatta kal", aciklama: "Her kelimeyi süre bitmeden yaz. Oyun hızlandıkça süre kısalır, kelimeler uzar. 3 canın var.",
  baslat(zor, alan) {
    const P = { kolay: { t: 7, min: 2 }, orta: { t: 5.5, min: 1.6 }, zor: { t: 4.5, min: 1.3 } }[zor];
    const m = oyunMotor("hayat", zor), K = oyunKur(alan, "hayat", zor, [...m.statlar(), ["can", "Can", "♥♥♥"], ["kel", "Kelime", 0]], 300); m.bagla(K.set);
    let can = 3, kel = 0, tl = P.t, w = "", yaz = "", son = performance.now(), gecen = 0, raf = 0, bitti = false;
    const goster = () => { K.saha.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px"><div style="font:600 2.6rem Consolas,monospace;letter-spacing:3px"><span style="color:var(--ok)">' + w.slice(0, yaz.length) + "</span>" + w.slice(yaz.length) + '</div><div style="width:70%;height:8px;border-radius:6px;background:rgba(255,255,255,.12)"><div id="hBar" style="height:100%;border-radius:6px;background:var(--accent);width:100%"></div></div></div>'; };
    const yeni = () => {
      let hav = oyunHavuz(3, Math.min(10, 4 + Math.floor((m.hiz - 0.7) * 3))); if (!hav.length) hav = oyunHavuz(1, 12);
      w = oyunRastgele(hav) || "kelime"; yaz = ""; gecen = 0; tl = Math.max(P.min, (P.t + w.length * 0.15) / m.hiz); goster();
    };
    function dongu(t) {
      const dt = Math.min(0.1, (t - son) / 1000); son = t; m.ilerle(dt); gecen += dt;
      const bar = K.saha.querySelector("#hBar"); if (bar) bar.style.width = Math.max(0, 100 - gecen / tl * 100) + "%";
      if (gecen >= tl) {
        can--; m.hata(); K.set("can", "♥".repeat(Math.max(0, can)));
        if (can <= 0) { bitti = true; m.bitir(K.saha, kel + " kelime"); return; }
        yeni();
      }
      raf = requestAnimationFrame(dongu);
    }
    K.tus(e => {
      if (bitti) return; const c = trLower(e.key);
      if (w[yaz.length] === c) { yaz += c; if (yaz === w) { kel++; K.set("kel", kel); m.dogru(w.length); yeni(); } else goster(); }
      else if (e.key.length === 1) m.hata();
    });
    yeni(); raf = requestAnimationFrame(dongu);
    return () => { cancelAnimationFrame(raf); K.son(); };
  }
});

/* ---------- Ritim yazma ---------- */
OYUNLAR.push({
  id: "ritim", ad: "Ritim yazma", aciklama: "Metronomun vuruşuna uyarak yaz. Ritim giderek hızlanır; vuruşu kaçırırsan yavaşlar. 5 kaçırışta biter.",
  baslat(zor, alan) {
    let bpm0 = { kolay: 60, orta: 80, zor: 100 }[zor], durdu = false, tm = 0, K = null, ac = null;
    function giris() {
      alan.innerHTML = '<div style="text-align:center;padding:24px"><h2>Başlangıç ritmi</h2><p class="muted">Dakikadaki vuruş sayısı. Oyun bundan başlayıp hızlanır.</p><div class="seg" id="rBpm" style="justify-content:center"></div><div class="btns" style="justify-content:center;margin-top:16px"><button class="primary" id="rBas">Başla</button><button onclick="oyunlar()">Geri</button></div></div>';
      const seg = alan.querySelector("#rBpm"), ciz = () => { seg.innerHTML = [50, 60, 70, 80, 90, 100, 120, 140].map(v => '<button class="' + (v === bpm0 ? "on" : "") + '" data-v="' + v + '">' + v + "</button>").join(""); seg.querySelectorAll("button").forEach(b => b.onclick = () => { bpm0 = +b.dataset.v; ciz(); }); };
      ciz(); alan.querySelector("#rBas").onclick = basla;
    }
    function basla() {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
      const m = oyunMotor("ritim", zor), h0 = m.hiz, HAK = 5;
      K = oyunKur(alan, "ritim", zor, [...m.statlar(), ["bpm", "Vuruş/dk", bpm0], ["kac", "Kaçırma", "0/" + HAK], ["geri", "Durum", "Hazır"]], 300); m.bagla(K.set);
      const bpm = () => Math.min(220, bpm0 * Math.pow(m.hiz / h0, 0.6)) /* ritim için daha yumuşak hızlanma */, hav = oyunHavuz(2, 6);
      let metin = "", poz = 0, kac = 0, tam = 0, vurus = 0, sonVurus = performance.now() + 1500, oncekiVurus = sonVurus - 60000 / bpm(), son = performance.now();
      /* harf seçilmediyse anlamlı cümleler akar; seçildiyse o harflerden kelimeler */
      const cumle = !harfTemiz(save.oyunHarf) && window.oyunMetinleri ? shuffle(oyunMetinleri()) : [];
      let ci = 0;
      const uzat = () => { while (metin.length - poz < 60) metin += (metin ? " " : "") + (cumle.length ? cumle[ci++ % cumle.length] : (oyunRastgele(hav) || "ritim")); };
      const ciz = () => {
        const a = Math.max(0, poz - 12), parca = metin.slice(a, a + 44);
        K.saha.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px"><div id="rDaire" style="width:70px;height:70px;border-radius:50%;background:rgba(207,220,255,.25);border:2px solid var(--accent);transition:transform .08s"></div><div style="font:600 1.5rem Consolas,monospace;letter-spacing:2px;padding:0 20px;text-align:center;white-space:nowrap;overflow:hidden;max-width:100%">' + [...parca].map((c, j) => { const i = a + j; return '<span style="' + (i < poz ? "color:var(--ok)" : i === poz ? "background:rgba(255,255,255,.28);border-radius:4px" : "color:var(--muted)") + '">' + (c === " " ? "&nbsp;" : c) + "</span>"; }).join("") + "</div></div>";
      };
      uzat(); ciz(); K.set("geri", "Vuruşu bekle");
      const bitir = () => { durdu = true; clearInterval(tm); m.bitir(K.saha, tam + " tam vuruş • en hızlı " + Math.round(bpm()) + " vuruş/dk"); };
      const kacir = mesaj => { kac++; m.hata(); K.set("kac", kac + "/" + HAK); K.set("geri", mesaj); if (kac >= HAK) bitir(); };
      tm = setInterval(() => {
        const n = performance.now(); if (durdu) return; m.ilerle((n - son) / 1000); son = n; K.set("bpm", Math.round(bpm()));
        if (n >= sonVurus) {
          oncekiVurus = sonVurus; sonVurus += 60000 / bpm(); vurus++;
          const d = K.saha.querySelector("#rDaire"); if (d) { d.style.transform = "scale(1.35)"; setTimeout(() => { d.style.transform = ""; }, 90); }
          if (ac && save.ayar.sesTur !== "kapali") { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.05); }
        }
      }, 10);
      K.tus(e => {
        if (durdu || vurus < 1) return; const c = e.key === " " ? " " : trLower(e.key);
        if (e.key.length !== 1) return;
        if (c !== metin[poz]) { kacir("Yanlış tuş"); return; }
        const n = performance.now(), per = sonVurus - oncekiVurus, d = Math.min(Math.abs(n - oncekiVurus), Math.abs(sonVurus - n)), yaklas = Math.min(110, per * 0.2), iyi = Math.min(200, per * 0.35);
        poz++; uzat();
        if (d <= yaklas) { tam++; m.dogru(1); K.set("geri", "Tam vuruş ✓"); }
        else if (d <= iyi) { m.puan += 5; m.goster(); K.set("geri", n - oncekiVurus < per / 2 ? "Biraz geç" : "Biraz erken"); }
        else kacir(n - oncekiVurus < per / 2 ? "Geç kaldın" : "Çok erken");
        if (!durdu) ciz();
      });
    }
    giris();
    return () => { clearInterval(tm); if (K) K.son(); if (ac) try { ac.close(); } catch (e) {} };
  }
});
