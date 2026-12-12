/* ai-koc.js — kural tabanlı koç (AI'sız) + isteğe bağlı ücretsiz Gemini anahtarıyla "AI ile metin üret" ve "Koça sor".
   Anahtar yalnız bu tarayıcının localStorage'ında (onparmak_aikey) durur; save içine KONMAZ, yani Drive'a da gitmez.
   Anahtar yoksa AI düğmeleri hiç görünmez, koç kuralları AI'sız çalışır.
   Dışa açılan: window.KOC {kartHTML, ozet}, aiMetinBaslat(), aiTekrar(), koca Sor (kocaSor), aiAyarKaydet. */
(function () {
  const LS_KEY = "onparmak_aikey", LS_MODEL = "onparmak_aimodel", LS_METIN = "onparmak_aimetin", LS_LISTE = "onparmak_aimodeller", LS_OTO = "onparmak_aioto";
  const VARSAYILAN_MODEL = "gemini-flash-lite-latest";
  const ONERILEN = ["gemini-flash-lite-latest", "gemini-2.5-flash-lite", "gemini-flash-latest", "gemini-2.5-flash", "gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.6-flash"];
  const ls = {
    al: k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } },
    yaz: (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const anahtar = () => ls.al(LS_KEY).trim();
  const elModel = () => { const m = ls.al(LS_MODEL).trim().replace(/^models\//, "").replace(/\s+/g, ""); return /^(otomatik|auto)/i.test(m) ? "" : m; }; /* boş = otomatik */
  const model = () => elModel() || ls.al(LS_OTO) || VARSAYILAN_MODEL;
  const ort = a => a.length ? a.reduce((n, x) => n + x, 0) / a.length : 0;
  const GUN = 864e5;

  const stil = document.createElement("style");
  stil.textContent =
    ".koc .oge{border:1px solid var(--border);border-radius:12px;padding:10px 14px;margin:0 0 8px;background:var(--glass)}" +
    ".koc .oge b{display:block;margin-bottom:2px}.koc .oge p{margin:0;font-size:.9rem;line-height:1.55;color:var(--muted)}" +
    ".koc .oge .btns{margin-top:8px;justify-content:flex-start}.koc .hafta{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}" +
    ".koc .hafta div{flex:1 1 110px;border:1px solid var(--border);border-radius:10px;padding:8px 10px;font-size:.82rem;color:var(--muted)}" +
    ".koc .hafta b{display:block;font-size:1.1rem;color:var(--text)}.koc .yan{color:var(--ok)}.koc .yan.k{color:var(--bad)}" +
    ".aicevap{white-space:pre-wrap;line-height:1.65;font-size:.95rem;max-height:55vh;overflow:auto;margin:8px 0}" +
    ".aiadim{font-size:.88rem;line-height:1.7;color:var(--muted);margin:6px 0 10px;padding-left:18px}.aiadim li{margin:2px 0}" +
    ".aipanel input[type=text],.aipanel input[type=password],.aipanel textarea{font:inherit;color:var(--text);background:rgba(0,0,0,.25);border:1px solid var(--border);border-radius:10px;padding:8px 10px}";
  document.head.appendChild(stil);

  /* ================= 1) Kural tabanlı koç ================= */
  function hafta(bas, son) {
    const l = (save.gecmis || []).filter(g => g.t >= bas && g.t < son && g.wpm > 0);
    const a = dayStr(new Date(bas + GUN)), z = dayStr(new Date(son - 1)), gunler = new Set((save.days || []).filter(d => d >= a && d <= z));
    return { n: l.length, dk: Math.round(l.reduce((n, g) => n + (g.sn || 0), 0) / 60), wpm: Math.round(ort(l.map(g => g.wpm))), acc: Math.round(ort(l.map(g => g.acc || 0)) * 10) / 10, gun: gunler.size };
  }
  function haftalik() {
    const simdi = Date.now();
    return { bu: hafta(simdi - 7 * GUN, simdi + 1), onceki: hafta(simdi - 14 * GUN, simdi - 7 * GUN) };
  }
  const hataAd = { a: "atlama", y: "yer değiştirme", f: "fazladan tuş", k: "yanlış tuş" };
  const hataNeden = {
    a: "Harfleri atlıyorsun; genelde gözün parmaktan hızlı gidiyor. Yavaşla, her harfi görüp bas.",
    y: "Harflerin sırasını karıştırıyorsun; iki elin sırası şaşıyor. Hız yerine ritme odaklan, metronom gibi eşit aralıkla bas.",
    f: "Parmağı tuşta fazla bırakıyor ya da yan tuşa değiyorsun. Parmakları hafif tut, bastıktan sonra ana sıraya dön.",
    k: "Yanlış tuşa basıyorsun; parmak yerleşimi tam oturmamış. Ana sıra konumuna sık dön, zayıf tuş turlarını çalış."
  };
  function enIyiSaat() {
    const S = save.saat || {}; let en = null;
    Object.keys(S).forEach(h => { const x = S[h]; if (x && x.rn >= 3) { const r = x.r / x.rn; if (!en || r > en.r) en = { h: +h, r, n: x.rn }; } });
    return en;
  }
  function ogeler() {
    const o = [], g = save.gecmis || [], bugunKey = dayStr(new Date());
    const yaptiBugun = (save.days || []).includes(bugunKey);
    const sr = streak();
    const son = g.filter(x => x.wpm > 0 && !/^Isınma/.test(x.ad)).slice(0, 10);
    const wpm = Math.round(ort(son.map(x => x.wpm))), acc = Math.round(ort(son.map(x => x.acc || 0)));
    if (!g.length) {
      o.push({ b: "Başlamak için ilk adım", a: "Henüz veri yok. Seviye tespitiyle ya da ilk dersle başla; birkaç alıştırmadan sonra sana özel yorumlar burada çıkacak.", f: "gezin('ders')", d: "Derslere git" });
      return o;
    }
    /* Süreklilik */
    const sonGun = g[0] ? Math.floor((Date.now() - g[0].t) / GUN) : 0;
    if (sonGun >= 3) o.push({ b: sonGun + " gündür çalışmadın", a: "Ara verince parmak hafızası biraz solar. Bugün 2 dakikalık ısınmayla yavaşça geri dön; hız kaybına takılma, birkaç günde toparlanır.", f: "isinmaBaslat()", d: "Isınmaya başla", ok: "isinmaBaslat" });
    else if (!yaptiBugun) o.push({ b: "Bugün henüz çalışmadın", a: (sr >= 2 ? sr + " günlük serin var, bozulmasın. " : "") + "Her gün 15 dakika, haftada bir kez 2 saat çalışmaktan çok daha iyi sonuç verir.", f: "planBaslat()", d: "Günlük planı başlat", ok: "planBaslat" });
    else if (sr >= 3) o.push({ b: sr + " gündür aralıksızsın", a: "Düzenli çalışma en büyük avantajın. Bu tempoyu koru.", f: "", d: "" });
    /* Doğruluk – hız dengesi */
    if (son.length >= 3) {
      if (acc < 92) o.push({ b: "Önce doğruluk: şu an ortalama %" + acc, a: "%95 altındayken hızlanmaya çalışmak hatayı büyütür ve kötü alışkanlık yerleştirir. Birkaç gün hızı bırak, %95 üstünü hedefle.", f: "pratik()", d: "Yavaş ve temiz pratik" });
      else if (acc >= 97 && wpm < 60) o.push({ b: "Doğruluğun çok iyi (%" + acc + ")", a: "Artık biraz risk alabilirsin. Hız patlaması turlarıyla tempoyu yavaş yavaş artır; doğruluk %94 altına inmediği sürece sorun yok.", f: "gezin('test')", d: "Hız testi yap" });
    }
    /* Hata türü */
    const HT = save.hataTur || {}, top = ["a", "y", "f", "k"].reduce((n, k) => n + (HT[k] || 0), 0);
    if (top >= 20) {
      const k = ["a", "y", "f", "k"].sort((x, y) => (HT[y] || 0) - (HT[x] || 0))[0], pay = Math.round((HT[k] || 0) / top * 100);
      if (pay >= 35) o.push({ b: "Hatalarının %" + pay + "'i " + hataAd[k], a: hataNeden[k], f: "hataTurCalis('" + k + "')", d: hataAd[k][0].toLocaleUpperCase("tr") + hataAd[k].slice(1) + " turu", ok: "hataTurCalis" });
    }
    /* Zayıf tuşlar */
    try {
      const z = zayifTuslar();
      if (z.length >= 2) o.push({ b: "Zayıf tuşların: " + z.slice(0, 3).map(x => x.k.toLocaleUpperCase("tr")).join(", "), a: "En çok bu harflerde hata yapıyorsun. Günde 3-4 dakikalık hedefli çalışma, genel çalışmadan çok daha hızlı fark yaratır.", f: "zayifBaslat()", d: "Zayıf tuş turu" });
    } catch (e) {}
    /* Yorgunluk */
    const yd = g.filter(x => x.yd != null && x.sn >= 40).slice(0, 8).map(x => x.yd);
    if (yd.length >= 3 && ort(yd) >= 12) o.push({ b: "Uzun yazarken hızın düşüyor", a: "Ortalama %" + Math.round(ort(yd)) + " düşüş var. Parmaklar ya da dikkat yoruluyor. Uzun tek seri yerine 1-2 dakikalık kısa turlar yap; dayanıklılık turu süreyi kademeli uzatır.", f: "dayaniklilikBaslat()", d: "Dayanıklılık turu", ok: "dayaniklilikBaslat" });
    /* En iyi saat */
    const es = enIyiSaat(), simdiSaat = new Date().getHours();
    if (es && es.n >= 5 && Math.abs(es.h - simdiSaat) > 3) o.push({ b: "En verimli saatin " + String(es.h).padStart(2, "0") + ":00 civarı", a: "O saatlerde ortalamanın %" + Math.max(0, Math.round(es.r - 100)) + " üstünde yazıyorsun. Zor çalışmaları (hız testi, yeni harf) o saate bırak, şimdi hafif tekrar yap.", f: "", d: "" });
    /* Hafta karşılaştırma */
    const H = haftalik();
    if (H.bu.n >= 3 && H.onceki.n >= 3) {
      const fark = H.bu.wpm - H.onceki.wpm;
      o.push({ b: fark > 0 ? "Bu hafta hızın " + fark + " k/dk arttı" : fark < 0 ? "Bu hafta hızın " + (-fark) + " k/dk geriledi" : "Hızın geçen haftayla aynı", a: fark > 0 ? "Güzel gidiyorsun. Aynı düzeni sürdür." : "Gerilemek normaldir; çoğu zaman yorgunluk ya da ara sonrası olur. Doğruluğu koru, plato geçince hız kendiliğinden artar.", f: "", d: "" });
    }
    return o.slice(0, 5);
  }
  function ozet() {
    const H = haftalik(), HT = save.hataTur || {};
    let z = []; try { z = zayifTuslar().slice(0, 5).map(x => x.k + " %" + Math.round(x.oran * 100)); } catch (e) {}
    const es = enIyiSaat();
    const son = (save.gecmis || []).filter(x => x.wpm > 0 && !/^Isınma/.test(x.ad)).slice(0, 10);
    return {
      son10OrtHiz_kdk: Math.round(ort(son.map(x => x.wpm))), son10OrtDogruluk: Math.round(ort(son.map(x => x.acc || 0))),
      enIyiHiz_kdk: save.enIyiWpm || 0, seriGun: streak(), toplamDers: Object.keys(save.done || {}).length,
      klavye: (save.ayar && save.ayar.klavye === false) ? "bilinmiyor" : "F/Q",
      buHafta: H.bu, gecenHafta: H.onceki, hataTurleriSayi: { atlama: HT.a || 0, yerDegistirme: HT.y || 0, fazladan: HT.f || 0, yanlisTus: HT.k || 0 },
      zayifTuslar: z, enVerimliSaat: es ? es.h : null, ogrenilenHarfSayisi: (() => { try { return new Set([...ogrenilenIzin()].filter(c => /\p{L}/u.test(c))).size; } catch (e) { return null; } })()
    };
  }
  function kartHTML() {
    const O = ogeler(), H = haftalik(), ai = !!anahtar();
    const d = (a, b, tersIyi) => { if (!a.n || !b.n) return ""; const f = Math.round((a.wpm - b.wpm) * 10) / 10; return f ? ' <span class="yan' + (f < 0 ? " k" : "") + '">' + (f > 0 ? "▲" : "▼") + Math.abs(f) + "</span>" : ""; };
    let h = '<section class="panel glass koc" id="kocPanel"><h2>Koçun</h2><p class="muted" style="margin-top:0">Verilerine bakıp bugün ne yapman gerektiğini söyler. Bu kısım yapay zekâsız çalışır, tamamen ücretsizdir.</p>';
    h += O.map(x => '<div class="oge"><b>' + esc(x.b) + "</b><p>" + esc(x.a) + "</p>" + (x.f && x.d && (!x.ok || typeof window[x.ok] === "function") ? '<div class="btns"><button onclick="' + x.f + '">' + esc(x.d) + "</button></div>" : "") + "</div>").join("");
    h += '<div class="hafta"><div><b>' + H.bu.gun + " gün</b>son 7 günde çalışılan</div><div><b>" + H.bu.dk + " dk</b>çalışma süresi</div><div><b>" + (H.bu.wpm || "–") + " k/dk" + d(H.bu, H.onceki) + "</b>ortalama hız</div><div><b>%" + (H.bu.acc || "–") + "</b>ortalama doğruluk</div></div>";
    if (ai) h += '<div class="btns" style="justify-content:flex-start"><button class="primary" onclick="kocaSor()">Koça sor (AI)</button><button onclick="aiMetinBaslat()">AI ile metin üret</button></div>';
    return h + "</section>";
  }
  KOC_yerlestir();
  function KOC_yerlestir() {
    window.KOC = { kartHTML, ozet, ogeler };
    const sar = ad => {
      const eski = window[ad];
      window[ad] = function () {
        const r = eski.apply(this, arguments);
        try {
          if (typeof seviyeKapi === "function" && seviyeKapi()) return r;
          if (!save.gecmis || !app) return r;
          const mevcut = app.querySelector("#kocPanel"); if (mevcut) mevcut.remove();
          const plan = app.querySelector("#planPanel");
          if (plan) plan.insertAdjacentHTML("afterend", kartHTML()); else {
            const h = app.querySelector("section"); (h ? h : app).insertAdjacentHTML(h ? "afterend" : "beforeend", kartHTML());
          }
        } catch (e) {}
        return r;
      };
    };
    sar("home"); sar("profil");
  }

  /* ================= 2) Gemini bağlantısı ================= */
  let sonCagri = 0;
  async function geminiTek(istek, m) {
    const key = anahtar();
    if (!key) throw new Error("Önce Ayarlar'dan Gemini anahtarını gir.");
    const bekle = 1500 - (Date.now() - sonCagri); if (bekle > 0) await new Promise(r => setTimeout(r, bekle));
    sonCagri = Date.now();
    /* Düşünmeyi kapat: 2.5 ailesi thinkingBudget:0, 3.x ailesi thinkingLevel:"minimal" ister; pro kapatılamaz. Hangisi kabul edilirse hatırlanır. */
    const dusunSecenek = /pro/i.test(m) ? [null] : /latest/i.test(m) ? [null, { thinkingBudget: 0 }, { thinkingLevel: "minimal" }] : /(^|-)(3|4|5)\.\d/.test(m) ? [{ thinkingLevel: "minimal" }, { thinkingBudget: 0 }, null] : [{ thinkingBudget: 0 }, { thinkingLevel: "minimal" }, null];
    const govde = tc => JSON.stringify({
      systemInstruction: { parts: [{ text: istek.sistem }] },
      contents: [{ role: "user", parts: [{ text: istek.kullanici }] }],
      generationConfig: Object.assign({ temperature: istek.sicaklik == null ? 0.8 : istek.sicaklik, maxOutputTokens: istek.maks || 1024 }, tc ? { thinkingConfig: tc } : {})
    });
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(m) + ":generateContent";
    const git = async tc => {
      const ac = new AbortController(), zt = setTimeout(() => ac.abort(), istek.zamanAsimi || 30000);
      try { return await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: govde(tc), signal: ac.signal }); }
      finally { clearTimeout(zt); }
    };
    let r;
    try {
      for (const tc of dusunSecenek) {
        r = await git(tc);
        if (r.status !== 400) break;
        const t = await r.clone().text(); if (/api key|API_KEY_INVALID/i.test(t)) break;
      }
    } catch (e) { const zt = e && e.name === "AbortError"; throw Object.assign(new Error(zt ? "Yapay zekâ zamanında yanıt vermedi (30 sn)." : "Gemini'ye ulaşılamadı. İnternet bağlantını kontrol et."), { ag: !zt }); }
    if (!r.ok) {
      let msg = ""; try { msg = (await r.json()).error.message || ""; } catch (e) {}
      if (r.status === 429) throw new Error("Ücretsiz kullanım sınırına ulaştın. Bir dakika bekleyip tekrar dene (ya da Ayarlar'dan daha hafif bir model seç).");
      if (r.status === 404) throw Object.assign(new Error("\"" + m + "\" modeli bulunamadı. Ayarlar'dan başka bir model seç ya da modelleri listele."), { modelYok: true });
      if (r.status === 403 || (r.status === 400 && /api key/i.test(msg))) throw Object.assign(new Error("Anahtar geçersiz ya da bu özellik için yetkisiz. Ayarlar'dan anahtarı yeniden gir."), { yetki: true });
      throw new Error("Gemini hatası (" + r.status + ", model: " + m + "). " + msg.slice(0, 300));
    }
    const j = await r.json();
    const p = j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts;
    const t = p ? p.map(x => x.text || "").join("") : "";
    if (!t.trim()) throw new Error("Yapay zekâ boş yanıt verdi" + (j.promptFeedback && j.promptFeedback.blockReason ? " (içerik filtresi)" : "") + ". Tekrar dene.");
    return t;
  }

  /* ListModels'ten kullanılabilir flash modelleri alır, hızlıdan yavaşa sıralar */
  const SIRA = [/^gemini-flash-lite-latest$/, /^gemini-2\.5-flash-lite$/, /flash-lite/, /^gemini-flash-latest$/, /^gemini-2\.5-flash$/, /flash/];
  const sirala = l => { const r = []; SIRA.forEach(re => l.filter(n => re.test(n)).forEach(n => { if (!r.includes(n)) r.push(n); })); return r; };
  async function modelAdaylari() {
    let l = modelListesi();
    if (!l.length) {
      try {
        const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": anahtar() } });
        if (r.ok) { l = ((await r.json()).models || []).filter(x => (x.supportedGenerationMethods || []).includes("generateContent")).map(x => x.name.replace(/^models\//, "")).filter(n => /flash/i.test(n) && !/tts|live|image|audio|robotics|embed|preview|exp|thinking|\d{3}$/i.test(n)); ls.yaz(LS_LISTE, JSON.stringify(l)); }
      } catch (e) {}
    }
    return sirala(l.length ? l : ONERILEN);
  }
  /* Otomatik: hatırlanan çalışan model, sonra sıralı liste; hata (404/400/429/zaman aşımı) olursa sıradakine geçer, çalışanı hatırlar.
     Elle seçilmişse önce o denenir; olmazsa otomatiğe düşülür. */
  async function gemini(istek) {
    const el = elModel(), denenen = [], hatalar = [];
    const dene = async m => {
      denenen.push(m);
      try { const t = await geminiTek(istek, m); ls.yaz(LS_OTO, el ? "" : m); if (!el) { const e = document.getElementById("aiModel"); if (e && /^otomatik/i.test(e.value)) e.placeholder = "Otomatik · şu an: " + m; } return t; }
      catch (e) { if (e.yetki || e.ag) throw e; hatalar.push(e); return null; }
    };
    let t = null;
    if (el) t = await dene(el);
    else if (ls.al(LS_OTO)) t = await dene(ls.al(LS_OTO));
    if (t != null) return t;
    if (!ls.al(LS_LISTE)) ls.yaz(LS_LISTE, "");
    for (const m of await modelAdaylari()) {
      if (denenen.includes(m)) continue;
      if (denenen.length >= 5) break;
      t = await dene(m); if (t != null) return t;
    }
    ls.yaz(LS_OTO, "");
    throw hatalar[0] || new Error("Kullanılabilir model bulunamadı.");
  }

  /* ================= 3) Koça sor ================= */
  const KOC_SISTEM = "Sen 10 parmak klavye öğrenen birinin Türkçe konuşan, samimi ve motive edici koçusun. Sana kullanıcının yazma istatistikleri JSON olarak verilir. Verilere dayanarak somut, kısa ve uygulanabilir öneriler ver. Rakamları uydurma, yalnız verilenleri kullan. Veri yoksa bunu söyle. Madalya, rozet ya da tıbbi tavsiye verme. Yanıtın en çok 180 kelime olsun, markdown başlığı kullanma, gerekirse kısa maddeler kullan.";
  window.kocaSor = function () {
    if (!anahtar()) return;
    modal('<h2>Koça sor</h2><p class="muted">İstersen bir şey sor; boş bırakırsan verilerine göre bugün için kısa bir plan yazar. Yalnız istatistiklerin (hız, doğruluk, zayıf tuşlar) gönderilir, kişisel bilgi gönderilmez.</p>' +
      '<div class="aipanel"><textarea id="kocSoru" rows="2" style="width:100%" placeholder="Örn: Hızım neden artmıyor?"></textarea></div><div id="kocCevap" class="aicevap muted"></div>' +
      '<div class="btns"><button onclick="modalKapat()">Kapat</button><button class="primary" id="kocGonder" onclick="kocaGonder()">Sor</button></div>');
  };
  window.kocaGonder = async function () {
    const c = document.getElementById("kocCevap"), b = document.getElementById("kocGonder"), s = (document.getElementById("kocSoru").value || "").trim().slice(0, 300);
    c.textContent = "Koç düşünüyor…"; b.disabled = true;
    try {
      const t = await gemini({ sistem: KOC_SISTEM, kullanici: "Kullanıcı istatistikleri:\n" + JSON.stringify(ozet()) + "\n\nSoru: " + (s || "Verilerime göre bugün ne çalışmalıyım ve neden?"), sicaklik: 0.6, maks: 1200 });
      c.className = "aicevap"; c.textContent = t.trim();
    } catch (e) { c.className = "aicevap muted"; c.textContent = e.message; }
    b.disabled = false;
  };

  /* ================= 4) AI ile metin üret ================= */
  const aip = { konu: "", tur: "paragraf", uz: "orta", izinli: true };
  function izinStr() { try { return ogrenilenIzin(); } catch (e) { return ""; } }
  function harfKumesi(izin) { return new Set([...(izin || "")].filter(c => /\p{L}/u.test(c)).map(c => c.toLocaleLowerCase("tr"))); }
  /* Cümleleri böler; izinli harf dışına çıkan cümleleri eler. Çıktı: düz (küçük harf, noktalamasız) cümle listesi */
  function temizle(ham, izin, minKelime) {
    const set = izin ? harfKumesi(izin) : null;
    const parcalar = ham.replace(/[*_#>`]+/g, " ").split(/(?<=[.!?…])\s+|\n+/).map(x => x.trim()).filter(Boolean);
    const ok = [];
    parcalar.forEach(p => {
      const d = duz(p);
      if (d.split(" ").length < (minKelime || 3) || /\p{N}/u.test(d)) return;
      if (set && [...d].some(c => /\p{L}/u.test(c) && !set.has(c))) return;
      if (/[^a-zçğıöşüâîû ]/.test(d.replace(/\p{N}/gu, ""))) return; /* yabancı alfabe/harf */
      if (!ok.includes(d)) ok.push(d);
    });
    return ok;
  }
  const UZ = { kisa: 350, orta: 700, uzun: 1200 };
  /* Açık harflerle yazılabilen gerçek kelimeler (havuzdan): modele örnek ve kısıt olarak verilir */
  async function izinliKelimeler(izin) {
    const set = harfKumesi(izin), ok = w => [...w].every(c => !/\p{L}/u.test(c) || set.has(c));
    let l = [];
    try {
      if (window.HARF_DIZIN) { await Promise.race([HARF_DIZIN.hazirla(izin), new Promise(r => setTimeout(r, 3500))]); l = HARF_DIZIN.kelimeler(izin).slice(); }
    } catch (e) {}
    try { if (l.length < 40 && window.IC && IC.kelimeler) l = l.concat(IC.kelimeler.filter(ok)); } catch (e) {}
    l = [...new Set(l.map(w => trLower(String(w))).filter(w => w.length >= 2 && /^[a-zçğıöşüâîû]+$/.test(w) && ok(w)))];
    /* sık kelimeler başta gelir: ilk 300'den karışık 60 al, sonra uzunlukları karıştır */
    const ust = l.slice(0, 300); for (let i = ust.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ust[i], ust[j]] = [ust[j], ust[i]]; }
    return { toplam: l.length, ornek: ust.slice(0, 60) };
  }
  async function uret(ilerle) {
    const izin = aip.izinli ? izinStr() : null, hedef = UZ[aip.uz] || 700;
    const harfler = izin ? [...harfKumesi(izin)].sort() : [], set = harfler.join(" ");
    const az = izin && harfler.length < 14;
    ilerle && ilerle("Açık harflerle yazılabilen kelimeler aranıyor…");
    const kel = izin ? await izinliKelimeler(izin) : { toplam: 0, ornek: [] };
    if (izin && kel.toplam < 4) throw new Error("Şu an yalnız " + harfler.length + " harf açık (" + set + ") ve bu harflerle yazılabilen yeterli Türkçe kelime yok. AI için en az 8-10 harf açık olmalı; birkaç ders daha ilerle ya da \"Tüm harfler\"i seç.");
    const sistem = "Sen Türkçe yazı alıştırması metni üreten bir yazarsın. Yalnızca istenen metni ver; açıklama, başlık, numara, madde işareti, rakam, tırnak ve emoji ekleme. Metin özgün olsun, bilinen bir eser ya da şarkıdan alıntı yapma. Düşünme, doğrudan yaz.";
    const kosul = izin
      ? "İZİNLİ HARFLER (yalnız bunlar kullanılabilir): " + set + ". Bu listede olmayan harf içeren HİÇBİR kelime yazma (ör. listede r yoksa 'bir' yazma). Kullanabileceğin gerçek kelimelerden örnekler: " + kel.ornek.join(", ") + ". Bu kelimeleri ve yalnız izinli harflerle yazılabilen benzer kelimeleri kullanarak " + (az ? "kısa (2-6 kelimelik)" : "anlamlı, kısa") + " Türkçe cümleler kur. "
      : "Günlük, sade, doğru ve anlamlı Türkçe kullan. ";
    const hedefKar = Math.min(hedef, az ? 400 : hedef);
    const kullanici = (konu => "Konu: " + (konu || "gündelik hayattan çeşitli konular") + ". Tür: ")(aip.konu.trim().slice(0, 80)) + (aip.tur === "cumle" ? "birbirinden bağımsız kısa cümleler" : "birbirine bağlı kısa cümlelerden oluşan paragraf") + ". Toplam yaklaşık " + hedefKar + " karakter. " + kosul + "Her cümleyi noktayla bitir. Konu bu harflerle anlatılamıyorsa konuyu boşver, yalnız izinli harflerle yazılabilen anlamlı cümleler kur.";
    let secilen = [];
    const MAKS = 4;
    for (let deneme = 0; deneme < MAKS && secilen.join(" ").length < hedefKar * 0.6; deneme++) {
      ilerle && ilerle(deneme ? "Yeni deneme " + (deneme + 1) + "/" + MAKS + " — şu ana kadar " + secilen.length + " uygun cümle bulundu…" : "Yapay zekâ yazıyor…");
      const t = await gemini({ sistem, kullanici: deneme ? kullanici + " Önceki denemelerde bazı cümleler izin verilmeyen harf içeriyordu; her kelimeyi harf harf kontrol et, emin olmadığın kelimeyi kullanma." : kullanici, sicaklik: deneme ? 0.6 : 0.8, maks: 700, zamanAsimi: 25000 });
      const ok = temizle(t, izin, az ? 2 : 3);
      secilen = secilen.concat(ok.filter(x => !secilen.includes(x)));
    }
    if (!secilen.length) throw new Error(izin ? "Yapay zekâ " + harfler.length + " açık harfle (" + set + ") uygun cümle kuramadı. AI için en az 8-10 harf açık olmalı. Biraz daha ders ilerle ya da \"Tüm harfler\"i seç." : "Yapay zekâdan kullanılabilir metin gelmedi. Tekrar dene.");
    let m = ""; for (const c of secilen) { if (m.length >= hedef) break; m += (m ? " " : "") + c; }
    return m;
  }
  function kutuphane() { try { return JSON.parse(ls.al(LS_METIN) || "[]"); } catch (e) { return []; } }
  function kutuphaneEkle(m, konu) { const l = kutuphane().filter(x => x.m !== m); l.unshift({ m, konu: konu || "", t: Date.now() }); ls.yaz(LS_METIN, JSON.stringify(l.slice(0, 20))); }
  let sonAI = "";
  function calistir(m, konu) {
    sonAI = m; sonBaslat = () => calistir(m, konu);
    yazBaslat({ metin: m, mod: "pratik", engelle: pr.hata !== "devam" && pr.hata !== "duzelt", duzelt: pr.hata === "duzelt", hatasiz: pr.hata === "hatasiz", kor: false, klavye: save.ayar.klavye, cik: pratik,
      bitti: s => {
        gecmisEkle({ ad: "AI metni" + (konu ? " · " + konu.slice(0, 24) : ""), wpm: s.wpm, acc: s.acc, sn: s.sn });
        sonucModal("AI metni bitti", s, "aiMetinBaslat()", "pratik", '<p class="muted">Yeni bir metin için "Tekrar"a bas; aynı metni yeniden yazmak için pratik sayfasındaki "Önceki AI metinlerim"i kullan.</p>');
      } });
  }
  window.aiTekrar = function (i) { const l = kutuphane(); if (l[i]) { modalKapat(); calistir(l[i].m, l[i].konu); } };
  let aiNo = 0;
  window.aiIptal = function () { aiNo++; modalKapat(); };
  window.aiMetinBaslat = async function () {
    if (!anahtar()) { gezin("ayarlar"); return; }
    modal('<h2>Metin hazırlanıyor…</h2><p class="muted" id="aiIlerle">Başlıyor…</p><div class="btns"><button onclick="aiIptal()">Vazgeç</button></div>');
    const no = ++aiNo, ilerle = t => { if (no === aiNo) { const e = document.getElementById("aiIlerle"); if (e) e.textContent = t; } };
    try {
      const m = await uret(ilerle);
      if (no !== aiNo) return;
      kutuphaneEkle(m, aip.konu.trim().slice(0, 40));
      modalKapat(); calistir(m, aip.konu.trim());
    } catch (e) {
      if (no !== aiNo) return;
      modal('<h2>Metin üretilemedi</h2><p class="muted">' + esc(e.message) + '</p><div class="btns"><button onclick="modalKapat()">Kapat</button><button class="primary" onclick="aiMetinBaslat()">Tekrar dene</button></div>');
    }
  };
  window.aiAyarYaz = function (k, v) { aip[k] = v; };

  function aiPratikHTML() {
    const seg = (k, sec) => '<div class="seg">' + sec.map(([v, t]) => '<button class="' + (aip[k] === v ? "on" : "") + '" onclick="aiAyarYaz(\'' + k + "'," + (typeof v === "string" ? "'" + v + "'" : v) + ');pratik()">' + t + "</button>").join("") + "</div>";
    const L = kutuphane();
    return '<section class="panel glass aipanel" id="aiPanel"><h2>AI ile metin üret</h2><p class="muted" style="margin-top:0">Yapay zekâ istediğin konuda özgün bir Türkçe metin yazar; sınırsız ve ücretsiz (kendi Gemini anahtarınla). Metin yalnız ' + (aip.izinli ? "açtığın harflerle" : "tüm harflerle") + ' yazılır, uygun olmayan cümleler elenir.</p><div class="form">' +
      '<label><span>Konu<small>İstersen boş bırak</small></span><input type="text" id="aiKonu" maxlength="80" placeholder="Örn: deniz, bilim, kahvaltı" value="' + esc(aip.konu) + '" oninput="aiAyarYaz(\'konu\',this.value)"></label>' +
      "<label><span>Tür</span>" + seg("tur", [["paragraf", "Paragraf"], ["cumle", "Cümleler"]]) + "</label>" +
      "<label><span>Uzunluk</span>" + seg("uz", [["kisa", "Kısa"], ["orta", "Orta"], ["uzun", "Uzun"]]) + "</label>" +
      "<label><span>Harfler</span>" + seg("izinli", [[true, "Öğrendiklerim"], [false, "Tüm harfler"]]) + "</label></div>" +
      '<div class="btns" style="justify-content:flex-start"><button class="primary" onclick="aiMetinBaslat()">Üret ve yaz</button></div>' +
      (L.length ? '<details style="margin-top:10px"><summary class="muted" style="cursor:pointer">Önceki AI metinlerim (' + L.length + ')</summary><div class="list">' + L.slice(0, 8).map((x, i) => '<div class="row glass" onclick="aiTekrar(' + i + ')"><div class="t"><b>' + esc(x.konu || "Genel") + "</b><small>" + esc(x.m.slice(0, 80)) + '…</small></div><div class="st">Yaz →</div></div>').join("") + "</div></details>" : "") + "</section>";
  }
  const eskiPratik = window.pratik;
  window.pratik = function () {
    const r = eskiPratik.apply(this, arguments);
    try { if (anahtar() && app && !app.querySelector("#aiPanel")) { const f = app.querySelector("section"); if (f) f.insertAdjacentHTML("afterend", aiPratikHTML()); } } catch (e) {}
    return r;
  };

  /* ================= 5) Ayarlar paneli ================= */
  function modelListesi() { try { return JSON.parse(ls.al(LS_LISTE) || "[]"); } catch (e) { return []; } }
  function aiAyarHTML() {
    const var_ = !!anahtar(), liste = [...new Set(ONERILEN.concat(modelListesi()))];
    return '<section class="panel glass aipanel" id="aiAyarPanel"><h2>Yapay zekâ özellikleri (isteğe bağlı)</h2>' +
      '<p class="muted" style="margin-top:0">İstersen kendi <b>ücretsiz</b> Google Gemini anahtarını girerek sınırsız anlamlı metin üretebilir ve kişisel koça soru sorabilirsin. Girmezsen site olduğu gibi çalışır, hiçbir şey eksilmez.</p>' +
      '<ol class="aiadim"><li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> adresini aç ve Google hesabınla giriş yap.</li><li>"Create API key" (API anahtarı oluştur) düğmesine bas; kart bilgisi istenmez.</li><li>Çıkan anahtarı kopyalayıp aşağıya yapıştır ve "Kaydet ve dene"ye bas.</li></ol>' +
      '<div class="form"><label><span>Gemini API anahtarı<small>Yalnız bu tarayıcıda saklanır; Drive\'a ya da sunucuya gitmez</small></span><input type="password" id="aiKey" autocomplete="off" placeholder="AIza…" value="' + esc(anahtar()) + '" size="30"></label>' +
      '<label><span>Model<small>Önerilen: "otomatik" — hesabında çalışan en hızlı modeli kendisi seçer, hata olursa sıradakine geçer. İstersen listeden elle seç</small></span><input type="text" id="aiModel" list="aiModeller" value="' + esc(elModel() || "otomatik") + '" size="26"><datalist id="aiModeller">' + ["otomatik"].concat(liste).map(m => '<option value="' + esc(m) + '">').join("") + "</datalist></label></div>" +
      '<p id="aiDurum" class="muted">' + (var_ ? "Anahtar kayıtlı." : "Anahtar girilmedi, AI özellikleri kapalı.") + '</p><div class="btns" style="justify-content:flex-start"><button class="primary" onclick="aiAnahtarKaydet()">Kaydet ve dene</button><button onclick="aiModelleriListele()">Modelleri listele</button>' + (var_ ? '<button onclick="aiAnahtarSil()">Anahtarı sil</button>' : "") + "</div>" +
      '<p class="muted" style="font-size:.8rem">Gizlilik: istekler doğrudan tarayıcından Google\'a gider. Yalnız yazdığın konu ve genel istatistiklerin (hız, doğruluk, zayıf tuşlar) gönderilir. Google, ücretsiz katmandaki istekleri ürünlerini geliştirmek için kullanabilir; bu yüzden kişisel bilgi yazma.</p></section>';
  }
  const eskiAyarlar = window.ayarlar;
  window.ayarlar = function () {
    const r = eskiAyarlar.apply(this, arguments);
    try { const p = app.querySelector("section"); if (p) p.insertAdjacentHTML("afterend", aiAyarHTML()); } catch (e) {}
    return r;
  };
  const durum = t => { const e = document.getElementById("aiDurum"); if (e) e.textContent = t; };
  window.aiAnahtarKaydet = async function () {
    const k = (document.getElementById("aiKey").value || "").trim(), m = (document.getElementById("aiModel").value || "").trim();
    if (!k) return durum("Önce anahtarı yapıştır.");
    ls.yaz(LS_KEY, k); ls.yaz(LS_MODEL, m && !/^otomatik$/i.test(m) ? m : ""); ls.yaz(LS_OTO, "");
    durum("Deneniyor…");
    try { await gemini({ sistem: "Kısa cevap ver.", kullanici: "Sadece 'tamam' yaz.", maks: 20, sicaklik: 0 }); durum("Çalışıyor ✓ Artık Pratik sayfasında \"AI ile metin üret\", Ana sayfada \"Koça sor\" çıkacak."); }
    catch (e) { durum(e.message); }
  };
  window.aiAnahtarSil = function () { ls.yaz(LS_KEY, ""); ls.yaz(LS_LISTE, ""); gezin("ayarlar"); };
  window.aiModelleriListele = async function () {
    const k = (document.getElementById("aiKey").value || "").trim(); if (!k) return durum("Önce anahtarı yapıştır.");
    ls.yaz(LS_KEY, k); durum("Modeller alınıyor…");
    try {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": k } });
      if (!r.ok) throw new Error("Liste alınamadı (" + r.status + "). Anahtarı kontrol et.");
      const j = await r.json();
      const l = (j.models || []).filter(x => (x.supportedGenerationMethods || []).includes("generateContent") && /flash/i.test(x.name) && !/tts|live|image|audio|robotics|embed/i.test(x.name)).map(x => x.name.replace(/^models\//, ""));
      ls.yaz(LS_LISTE, JSON.stringify(l));
      const dl = document.getElementById("aiModeller"); if (dl) dl.innerHTML = ["otomatik"].concat([...new Set(ONERILEN.concat(l))]).map(m => '<option value="' + esc(m) + '">').join("");
      durum(l.length + " model bulundu; kutuya tıklayıp listeden seçebilirsin. (Ücretsiz sınırlar modele göre değişir.)");
    } catch (e) { durum(e.message); }
  };

  if (typeof aktif !== "undefined" && (aktif === "home" || aktif === "profil") && !S && !ZS && typeof window[aktif] === "function") window[aktif]();
})();
