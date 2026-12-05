/* oyun-3b.js: 3 boyutlu oyun (Three.js, yalnızca oyun açılınca CDN'den yüklenir). */
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js";
function threeYukle() {
  return new Promise((ok, hata) => {
    if (window.THREE) return ok();
    const s = document.createElement("script"); s.src = THREE_URL; s.onload = () => ok(); s.onerror = () => hata(new Error("yuklenemedi")); document.head.appendChild(s);
  });
}
function webglVar() { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } }

OYUNLAR.push({
  id: "tunel3d", ad: "Uzay tüneli (3B)", aciklama: "Kelimeler tünelin derinliğinden sana doğru gelir. Sana ulaşmadan yazıp patlat. Fiziksel klavye gerekir.",
  baslat(zor, alan) {
    const uyari = m => { alan.innerHTML = '<div style="text-align:center;padding:30px"><h2>3B oyun açılamadı</h2><p class="muted">' + m + '</p><div class="btns" style="justify-content:center"><button onclick="oyunlar()">Oyunlar</button></div></div>'; };
    if (!webglVar()) { uyari("Tarayıcın veya cihazın WebGL desteği yok ya da kapalı. Diğer oyunlar çalışmaya devam eder."); return null; }
    let iptal = false, temizle = () => {};
    alan.innerHTML = '<div style="text-align:center;padding:40px" class="muted">3B motor yükleniyor…</div>';
    threeYukle().then(() => { if (!iptal) temizle = kur(); }).catch(() => { if (!iptal) uyari("3B motor indirilemedi. İnternet bağlantını kontrol edip tekrar dene."); });
    return () => { iptal = true; temizle(); };

    function kur() {
      const P = { kolay: { v: 6, ara: 2.4, can: 7, max: 5 }, orta: { v: 9, ara: 1.8, can: 5, max: 7 }, zor: { v: 13, ara: 1.3, can: 4, max: 10 } }[zor];
      const K = oyunKur(alan, "tunel3d", zor, [["skor", "Skor", 0], ["can", "Can", "♥".repeat(P.can)], ["sev", "Seviye", 1]], 420);
      const hav = oyunHavuz(3, P.max), zayif = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4, dar = alan.clientWidth < 600;
      const W = K.saha.clientWidth || 600, H = 420;
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "low-power" }); } catch (e) { K.son(); uyari("3B görüntü başlatılamadı."); return () => {}; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, zayif || dar ? 1 : 1.5)); renderer.setSize(W, H);
      K.saha.appendChild(renderer.domElement);
      const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070a14);
      const cam = new THREE.PerspectiveCamera(70, W / H, 0.1, 130); cam.position.set(0, 0, 0);
      /* yıldızlar */
      const N = zayif || dar ? 220 : 520, pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 70; pos[i * 3 + 1] = (Math.random() - 0.5) * 40; pos[i * 3 + 2] = -Math.random() * 110; }
      const yg = new THREE.BufferGeometry(); yg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const yildiz = new THREE.Points(yg, new THREE.PointsMaterial({ color: 0xcfdcff, size: 0.35, transparent: true, opacity: 0.8 })); scene.add(yildiz);
      /* tünel halkaları */
      const hg = new THREE.TorusGeometry(10, 0.05, 4, 36), hm = new THREE.MeshBasicMaterial({ color: 0x8fa8ff, transparent: true, opacity: 0.3 }), halkalar = [];
      for (let i = 0; i < 11; i++) { const h = new THREE.Mesh(hg, hm); h.position.z = -i * 10; scene.add(h); halkalar.push(h); }
      /* kelimeler */
      let kel = [], olen = [], hedef = null, yaz = "", skor = 0, can = P.can, sev = 1, pat = 0, sayac = 0.6, bitti = false, raf = 0, son = performance.now();
      const dokuCiz = (k) => {
        const g = k.c.getContext("2d"); g.clearRect(0, 0, 512, 128); g.font = "bold 72px Consolas, monospace"; g.textAlign = "center"; g.textBaseline = "middle";
        const n = k.w.length, ge = g.measureText(k.w).width, x0 = 256 - ge / 2; g.textAlign = "left";
        g.fillStyle = "rgba(10,14,30,.55)"; g.fillRect(x0 - 16, 14, ge + 32, 100);
        const yazilan = k === hedef ? yaz.length : 0, ilk = k.w.slice(0, yazilan);
        g.fillStyle = "#a9e8c4"; g.fillText(ilk, x0, 66); g.fillStyle = k === hedef ? "#ffffff" : "#cfdcff"; g.fillText(k.w.slice(yazilan), x0 + g.measureText(ilk).width, 66);
        k.t.needsUpdate = true;
      };
      function ekle() {
        const w = hav[Math.floor(Math.random() * hav.length)], c = document.createElement("canvas"); c.width = 512; c.height = 128;
        const t = new THREE.CanvasTexture(c), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, fog: false, depthTest: false }));
        sp.scale.set(8, 2, 1); sp.position.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5, -95); scene.add(sp);
        const k = { w, c, t, sp }; kel.push(k); dokuCiz(k);
      }
      function sil(k) { scene.remove(k.sp); k.t.dispose(); k.sp.material.dispose(); }
      function patlat(k) {
        kel = kel.filter(x => x !== k); if (k === hedef) { hedef = null; yaz = ""; } olen.push({ k, t: 0 });
        skor += k.w.length * 10; pat++; if (pat % 10 === 0) { sev++; K.set("sev", sev); } K.set("skor", skor);
      }
      function dongu(t) {
        const dt = Math.min(0.1, (t - son) / 1000); son = t; const v = P.v * (1 + (sev - 1) * 0.14);
        sayac -= dt; if (sayac <= 0) { if (kel.length < 7) ekle(); sayac = Math.max(0.7, P.ara * Math.pow(0.92, sev - 1)); }
        for (const h of halkalar) { h.position.z += v * 1.6 * dt; if (h.position.z > 2) h.position.z -= 110; }
        const a = yg.attributes.position.array; for (let i = 0; i < N; i++) { a[i * 3 + 2] += v * 2 * dt; if (a[i * 3 + 2] > 1) a[i * 3 + 2] -= 110; } yg.attributes.position.needsUpdate = true;
        for (const k of kel.slice()) {
          k.sp.position.z += v * dt; const f = Math.min(1, (k.sp.position.z + 100) / 25); k.sp.material.opacity = f;
          if (k.sp.position.z > -2.5) { kel = kel.filter(x => x !== k); sil(k); if (k === hedef) { hedef = null; yaz = ""; } can--; K.set("can", "♥".repeat(Math.max(0, can))); if (can <= 0) { bitti = true; son3(); oyunBitis(K.saha, "tunel3d", zor, skor, pat + " kelime • seviye " + sev); return; } }
        }
        for (const o of olen.slice()) { o.t += dt; const s = 1 + o.t * 5; o.k.sp.scale.set(8 * s, 2 * s, 1); o.k.sp.material.opacity = Math.max(0, 1 - o.t * 4); if (o.t > 0.25) { sil(o.k); olen = olen.filter(x => x !== o); } }
        renderer.render(scene, cam); raf = requestAnimationFrame(dongu);
      }
      K.tus(e => {
        if (bitti) return; const c = trLower(e.key);
        if (hedef) { if (hedef.w[yaz.length] === c) { yaz += c; if (yaz === hedef.w) patlat(hedef); else dokuCiz(hedef); } return; }
        const aday = kel.filter(k => k.w[0] === c).sort((p, q) => q.sp.position.z - p.sp.position.z)[0];
        if (aday) { hedef = aday; yaz = c; if (aday.w === c) patlat(aday); else dokuCiz(aday); }
      });
      const boyut = () => { const w = K.saha.clientWidth || W; renderer.setSize(w, H); cam.aspect = w / H; cam.updateProjectionMatrix(); };
      window.addEventListener("resize", boyut);
      function son3() { cancelAnimationFrame(raf); window.removeEventListener("resize", boyut); kel.concat(olen.map(o => o.k)).forEach(sil); kel = []; olen = []; hg.dispose(); hm.dispose(); yg.dispose(); yildiz.material.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); }
      raf = requestAnimationFrame(dongu);
      return () => { if (!bitti) son3(); K.son(); };
    }
  }
});
