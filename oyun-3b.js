/* oyun-3b.js: 3 boyutlu oyun (Three.js, yalnızca oyun açılınca CDN'den yüklenir). */
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js";
function threeYukle() {
  return new Promise((ok, hata) => {
    if (window.THREE) return ok();
    const s = document.createElement("script"); s.src = THREE_URL; s.onload = () => ok(); s.onerror = () => hata(new Error("yuklenemedi")); document.head.appendChild(s);
  });
}
function webglVar() { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } }

/* Cam kırıcı: Smash Hit tarzı. Kamera tünelde ilerler, önüne cam kapılar çıkar,
   camlardaki kelimeyi yazınca cam kırılır; yazamazsan çarparsın. */
OYUNLAR.push({
  id: "cam3d", ad: "Cam kırıcı (3B)", aciklama: "Tünelde ilerlerken önüne camlar çıkar. Camdaki kelimeyi yazıp kır, yoksa çarparsın. Gittikçe hızlanır, hata yapınca yavaşlar.",
  baslat(zor, alan) {
    const uyari = m => { alan.innerHTML = '<div style="text-align:center;padding:30px"><h2>3B oyun açılamadı</h2><p class="muted">' + m + '</p><div class="btns" style="justify-content:center"><button onclick="oyunlar()">Oyunlar</button></div></div>'; };
    if (!webglVar()) { uyari("Tarayıcın veya cihazın WebGL desteği yok ya da kapalı. Diğer oyunlar çalışmaya devam eder."); return null; }
    let iptal = false, temizle = () => {};
    alan.innerHTML = '<div style="text-align:center;padding:40px" class="muted">3B motor yükleniyor…</div>';
    threeYukle().then(() => { if (!iptal) temizle = kur(); }).catch(() => { if (!iptal) uyari("3B motor indirilemedi. İnternet bağlantını kontrol edip tekrar dene."); });
    return () => { iptal = true; temizle(); };

    function kur() {
      const P = { kolay: { v: 9, cps: 2.2, can: 5, max: 6 }, orta: { v: 12, cps: 3.4, can: 4, max: 8 }, zor: { v: 15, cps: 5, can: 3, max: 10 } }[zor];
      const dar = alan.clientWidth < 600, H = dar ? 340 : 440;
      const m = oyunMotor("cam3d", zor), K = oyunKur(alan, "cam3d", zor, [...m.statlar(), ["can", "Can", "♥".repeat(P.can)], ["bol", "Bölüm", 1]], H); m.bagla(K.set);
      /* telefon / zayıf cihaz: düşük çözünürlük, az parçacık; oyun sırasında kare hızı düşerse kalite kendiliğinden azalır */
      let zayif = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || dar || matchMedia("(pointer:coarse)").matches;
      const W = K.saha.clientWidth || 600;
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "low-power" }); } catch (e) { K.son(); uyari("3B görüntü başlatılamadı."); return () => {}; }
      let pr = Math.min(window.devicePixelRatio || 1, zayif ? 1 : 1.5); renderer.setPixelRatio(pr); renderer.setSize(W, H);
      K.saha.appendChild(renderer.domElement);
      const scene = new THREE.Scene(); scene.background = new THREE.Color(); scene.fog = new THREE.Fog(0x000000, 22, 92);
      const cam = new THREE.PerspectiveCamera(75, W / H, 0.1, 130);
      /* tünel: zemin, tavan (kayan ızgara), sütunlar, yıldız tozu */
      const gc = document.createElement("canvas"); gc.width = gc.height = 128; const gg = gc.getContext("2d"); gg.strokeStyle = "#fff"; gg.lineWidth = 4; gg.strokeRect(0, 0, 128, 128);
      const gt = new THREE.CanvasTexture(gc); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(7, 50);
      const gm = new THREE.MeshBasicMaterial({ map: gt, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide });
      const zemin = new THREE.Mesh(new THREE.PlaneGeometry(28, 200), gm); zemin.rotation.x = -Math.PI / 2; zemin.position.set(0, -2.4, -95); scene.add(zemin);
      const tavan = new THREE.Mesh(zemin.geometry, gm); tavan.rotation.x = -Math.PI / 2; tavan.position.set(0, 3.6, -95); scene.add(tavan);
      const sm = new THREE.MeshBasicMaterial({ color: 0xffffff }), sutunlar = [], sg = new THREE.BoxGeometry(0.3, 6, 0.3);
      for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(sg, sm); m.position.set(i % 2 ? 7.5 : -7.5, 0.6, -i * 12); scene.add(m); sutunlar.push(m); }
      const N = zayif ? 150 : 380, pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 60; pos[i * 3 + 1] = (Math.random() - 0.5) * 30; pos[i * 3 + 2] = -Math.random() * 120; }
      const yg = new THREE.BufferGeometry(); yg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const ym = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3, transparent: true, opacity: 0.7 }); scene.add(new THREE.Points(yg, ym));
      let bol = 1;
      const tema = () => { const h = (((bol - 1) * 47 + 215) % 360) / 360; scene.background.setHSL(h, 0.5, 0.07); scene.fog.color.copy(scene.background); gm.color.setHSL(h, 0.8, 0.7); sm.color.setHSL(h, 0.6, 0.38); ym.color.setHSL(h, 0.4, 0.85); };
      tema();
      /* ortak geometri/malzeme */
      const dGeo = new THREE.PlaneGeometry(1, 1), kenarGeo = new THREE.EdgesGeometry(dGeo), kenarMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
      const parcaGeo = new THREE.BufferGeometry(); parcaGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0.28, 0, -0.22, -0.18, 0, 0.24, -0.16, 0]), 3));
      /* durum */
      const HAV = {};
      let kapilar = [], patlar = [], can = P.can, kapiSay = 0, kelSay = 0, sure = 0, sayac = 1.6, hedef = null, yaz = "", sarsi = 0, bitti = false, raf = 0, son = performance.now(), bekle = false;
      const hud = () => { K.set("can", "♥".repeat(Math.max(0, can))); K.set("bol", bol); };
      const kat = document.createElement("div"); kat.style.cssText = "position:absolute;inset:0;pointer-events:none"; K.saha.appendChild(kat);
      const flas = document.createElement("div"); flas.style.cssText = "position:absolute;inset:0;background:rgba(255,80,100,.38);opacity:0;transition:opacity .35s"; kat.appendChild(flas);
      const afis = document.createElement("div"); afis.style.cssText = "position:absolute;left:0;right:0;top:36%;text-align:center;font:600 2rem system-ui;letter-spacing:6px;opacity:0;transition:opacity .5s;text-shadow:0 2px 12px rgba(0,0,0,.6)"; kat.appendChild(afis);
      const duyur = m => { afis.textContent = m; afis.style.opacity = 1; setTimeout(() => { afis.style.opacity = 0; }, 1400); };
      /* ses (ayarlardaki ses seçeneği kapalıysa çalmaz) */
      let ac = null;
      const ses = tur => {
        if (save.ayar.sesTur === "kapali") return;
        try {
          ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const n = Math.floor(ac.sampleRate * 0.28), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
          for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, tur === "kir" ? 3 : 2);
          const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = tur === "kir" ? "highpass" : "lowpass"; f.frequency.value = tur === "kir" ? 2800 : 300; g.gain.value = tur === "kir" ? 0.13 : 0.3; s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
        } catch (e) {}
      };
      const havuz = (a, b) => HAV[a + "-" + b] || (HAV[a + "-" + b] = oyunHavuz(a, b));
      const kelimeSec = (a, b, kullanilan) => { for (let i = 0; i < 12; i++) { const w = oyunRastgele(havuz(a, b)); if (w && !kullanilan.some(x => x[0] === w[0])) return w; } return oyunRastgele(havuz(a, b)); };
      function dokuCiz(t) {
        const g = t.cv.getContext("2d"); g.clearRect(0, 0, 512, 128); let fs = 84; g.font = "bold " + fs + "px Consolas, monospace";
        const gen = g.measureText(t.w).width; if (gen > 470) { fs = Math.floor(fs * 470 / gen); g.font = "bold " + fs + "px Consolas, monospace"; }
        const ge = g.measureText(t.w).width, x0 = 256 - ge / 2, y = 66, adet = t === hedef ? yaz.length : 0, ilk = t.w.slice(0, adet);
        g.fillStyle = "rgba(6,8,22,.6)"; g.fillRect(x0 - 14, 12, ge + 28, 104); g.textBaseline = "middle"; g.textAlign = "left";
        g.fillStyle = "#a9e8c4"; g.fillText(ilk, x0, y); g.fillStyle = t === hedef ? "#fff" : "#dfe8ff"; g.fillText(t.w.slice(adet), x0 + g.measureText(ilk).width, y); t.tex.needsUpdate = true;
      }
      function kapiYap() {
        kapiSay++; const gr = new THREE.Group(); gr.position.z = -88; scene.add(gr);
        const wall = bol >= 2 && Math.random() < Math.min(0.5, 0.15 + bol * 0.08), n = wall ? 3 : 1, min = Math.min(P.max - 1, 3 + Math.floor((bol - 1) / 2)), max = Math.min(P.max, 4 + bol), kul = [], tiles = [];
        for (let i = 0; i < n; i++) {
          const w = wall ? kelimeSec(3, Math.min(4, max), kul) : kelimeSec(min, max, kul); kul.push(w);
          const genis = wall ? 2.6 : 8, yuk = wall ? 4.6 : 4.8, hue = (((bol - 1) * 47 + 215 + Math.random() * 70 - 20) % 360) / 360;
          const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }); mat.color.setHSL(hue, 0.75, 0.62);
          const mesh = new THREE.Mesh(dGeo, mat); mesh.scale.set(genis, yuk, 1); mesh.position.set(wall ? (i - 1) * 2.9 : 0, 0.6, 0); mesh.add(new THREE.LineSegments(kenarGeo, kenarMat)); gr.add(mesh);
          const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; const tex = new THREE.CanvasTexture(cv), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, fog: false, depthTest: false }));
          const sg = wall ? 2.5 : 6.4; sp.scale.set(sg, sg / 4, 1); sp.position.set(mesh.position.x, mesh.position.y, 0.05); sp.renderOrder = 5; gr.add(sp);
          const t = { w, cv, tex, mesh, sp, mat, hue, kirik: false }; tiles.push(t); dokuCiz(t);
        }
        const kar = tiles.reduce((a, t) => a + t.w.length, 0);
        kapilar.push({ gr, tiles, son: kapiSay % 8 === 0 });
        sayac = kar / (P.cps * m.hiz) * 1.12 + 0.9 / Math.sqrt(m.hiz);
      }
      function patlat(t, gr, renk, kuvvet) {
        const dep = zayif ? 28 : 60, p = new Float32Array(dep * 3), v = new Float32Array(dep * 3), cg = new THREE.BufferGeometry();
        const bx = gr.position.x + t.mesh.position.x, by = t.mesh.position.y, bz = gr.position.z, gen = t.mesh.scale.x, yuk = t.mesh.scale.y;
        for (let i = 0; i < dep; i++) { p[i * 3] = bx + (Math.random() - 0.5) * gen; p[i * 3 + 1] = by + (Math.random() - 0.5) * yuk; p[i * 3 + 2] = bz; v[i * 3] = (Math.random() - 0.5) * 7 * kuvvet; v[i * 3 + 1] = Math.random() * 5 * kuvvet; v[i * 3 + 2] = -Math.random() * 6; }
        cg.setAttribute("position", new THREE.BufferAttribute(p, 3));
        const pm = new THREE.PointsMaterial({ color: renk, size: 0.28, transparent: true, depthWrite: false }); const pts = new THREE.Points(cg, pm); pts.frustumCulled = false; scene.add(pts);
        const pa = zayif ? 4 : 9, par = [], mm = new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false });
        for (let i = 0; i < pa; i++) { const m = new THREE.Mesh(parcaGeo, mm); m.position.set(bx + (Math.random() - 0.5) * gen, by + (Math.random() - 0.5) * yuk, bz); m.scale.setScalar(0.7 + Math.random() * 1.6); scene.add(m); par.push({ m, vx: (Math.random() - 0.5) * 6 * kuvvet, vy: Math.random() * 4 * kuvvet, vz: -Math.random() * 5, r: (Math.random() - 0.5) * 9 }); }
        patlar.push({ pts, p, v, cg, pm, par, mm, t: 0 });
      }
      function kapiKir(t, gr, renk, kuvvet) { t.kirik = true; gr.remove(t.mesh); gr.remove(t.sp); patlat(t, gr, renk, kuvvet); t.tex.dispose(); t.sp.material.dispose(); t.mat.dispose(); if (hedef === t) { hedef = null; yaz = ""; } }
      function bolumGec() { bol++; tema(); can = Math.min(P.can, can + 1); sayac += 1.6; duyur("BÖLÜM " + bol); hud(); }
      /* kare hızı izleme: yavaşsa çözünürlüğü ve efektleri düşür */
      let kSay = 0, kTop = 0;
      const kalite = dt => {
        kSay++; kTop += dt; if (kSay < 60) return;
        const ort = kTop / kSay; kSay = 0; kTop = 0;
        if (ort > 0.024 && pr > 0.6) { pr = Math.max(0.6, pr - 0.25); renderer.setPixelRatio(pr); boyut(); zayif = true; }
      };
      function dongu(t) {
        const dt = Math.min(0.1, (t - son) / 1000); son = t; sure += dt; kalite(dt);
        m.ilerle(dt); const v = P.v * m.hiz;
        gt.offset.y += v * dt / 4;
        for (const s of sutunlar) { s.position.z += v * dt; if (s.position.z > 3) s.position.z -= 192; }
        const a = yg.attributes.position.array; for (let i = 0; i < N; i++) { a[i * 3 + 2] += v * 1.6 * dt; if (a[i * 3 + 2] > 2) a[i * 3 + 2] -= 122; } yg.attributes.position.needsUpdate = true;
        sayac -= dt; if (sayac <= 0 && kapilar.length < 4 && !(kapilar.length && kapilar[kapilar.length - 1].son)) kapiYap();
        for (const k of kapilar.slice()) {
          k.gr.position.z += v * dt;
          if (k.gr.position.z >= -0.9) { /* çarpma */
            const kalan = k.tiles.filter(x => !x.kirik); kalan.forEach(x => kapiKir(x, k.gr, 0xff6b7d, 1.6)); ses("carp"); can--; m.hata(); sarsi = 0.6; flas.style.opacity = 1; setTimeout(() => { flas.style.opacity = 0; }, 90); hud();
            if (can <= 0) { bitti = true; son3(); m.bitir(K.saha, kelSay + " cam kırdın • bölüm " + bol); return; }
          }
          if (k.tiles.every(x => x.kirik)) { scene.remove(k.gr); kapilar = kapilar.filter(x => x !== k); if (k.son) bolumGec(); }
        }
        if (!hedef && yaz) yaz = "";
        for (const o of patlar.slice()) {
          o.t += dt; const ar = o.p, vv = o.v;
          for (let i = 0; i < ar.length; i += 3) { vv[i + 1] -= 9 * dt; ar[i] += vv[i] * dt; ar[i + 1] += vv[i + 1] * dt; ar[i + 2] += (vv[i + 2] + v) * dt; }
          o.cg.attributes.position.needsUpdate = true; const f = Math.max(0, 1 - o.t / 1.1); o.pm.opacity = f; o.mm.opacity = 0.7 * f;
          for (const q of o.par) { q.vy -= 9 * dt; q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.position.z += (q.vz + v) * dt; q.m.rotation.z += q.r * dt; q.m.rotation.x += q.r * 0.5 * dt; }
          if (o.t > 1.1) { scene.remove(o.pts); o.par.forEach(q => scene.remove(q.m)); o.cg.dispose(); o.pm.dispose(); o.mm.dispose(); patlar = patlar.filter(x => x !== o); }
        }
        sarsi = Math.max(0, sarsi - dt * 1.6);
        cam.position.set(Math.sin(sure * 0.9) * 0.4 + (Math.random() - 0.5) * sarsi * 0.5, 0.3 + Math.sin(sure * 1.3) * 0.12 + (Math.random() - 0.5) * sarsi * 0.5, 0); cam.rotation.z = Math.sin(sure * 0.7) * 0.025;
        renderer.render(scene, cam); raf = requestAnimationFrame(dongu);
      }
      K.tus(e => {
        if (bitti || !kapilar.length || e.key.length !== 1) return; /* boşluk, Enter, Backspace sayılmaz */
        const c = trLower(e.key), g = kapilar[0]; if (!/^\p{L}$/u.test(c)) return; /* noktalama ve rakam yok sayılır, hata değildir */
        if (hedef) { if (hedef.w[yaz.length] === c) { yaz += c; if (yaz === hedef.w) kir(); else dokuCiz(hedef); } else m.hata(); return; }
        const aday = g.tiles.filter(x => !x.kirik && x.w[0] === c).sort((p, q) => p.mesh.position.x - q.mesh.position.x)[0];
        if (aday) { hedef = aday; yaz = c; if (aday.w === c) kir(); else dokuCiz(aday); } else m.hata();
      });
      function kir() {
        const t = hedef, g = kapilar[0]; kelSay++; m.dogru(t.w.length);
        kapiKir(t, g.gr || g, new THREE.Color().setHSL(t.hue, 0.7, 0.7), 1); ses("kir"); hud();
      }
      const boyut = () => { const w = K.saha.clientWidth || W; renderer.setSize(w, H); cam.aspect = w / H; cam.updateProjectionMatrix(); };
      window.addEventListener("resize", boyut);
      function son3() {
        cancelAnimationFrame(raf); window.removeEventListener("resize", boyut);
        scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); });
        renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); try { if (ac) ac.close(); } catch (e) {}
      }
      K.saha.kapilarBilgi = () => kapilar.map(k => ({ z: k.gr.position.z, w: k.tiles.filter(x => !x.kirik).map(x => x.w) })); duyur("HAZIR"); hud(); raf = requestAnimationFrame(dongu);
      return () => { if (!bitti) son3(); K.son(); };
    }
  }
});
