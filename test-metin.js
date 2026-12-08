/* =====================================================================
   test-metin.js  -  TESTLER VE OYUNLAR İÇİN ANLAMLI METİN
   Seviye tespiti, hız testi ve oyunlar rastgele kelime/cümle karışımı yerine
   aynı konudaki paragrafları sırasıyla verir: okunan metin bir bütün olur.
   Kaynak: window.PARAGRAF_KONULARI (paragraflar.js, konu konu telifsiz paragraflar);
   yoksa icerik.js'teki paragraflar. Yeni paragraf eklemek için paragraflar.js yeterli,
   bu dosyaya dokunmak gerekmez.
   ===================================================================== */

/* Konuları [{ad, paragraflar:[...]}] biçimine getir (kaynak biçimi değişse de çalışsın) */
function anlamliKonular() {
  const P = window.PARAGRAF_KONULARI, out = [];
  const dizi = v => Array.isArray(v) ? v.map(x => typeof x === "string" ? x : x && (x.metin || x.m || x.paragraf || "")).filter(x => typeof x === "string" && x.trim().length > 20) : [];
  const ekle = (ad, v) => {
    let p = dizi(v);
    if (!p.length && v && typeof v === "object") for (const k of ["paragraflar", "metinler", "liste", "p"]) if (Array.isArray(v[k])) { p = dizi(v[k]); break; }
    if (p.length) out.push({ ad: String(ad || (v && (v.ad || v.baslik || v.konu)) || "Konu " + (out.length + 1)), paragraflar: p });
  };
  if (Array.isArray(P)) P.forEach(k => ekle(k && (k.ad || k.baslik || k.konu || k.ad_), k));
  else if (P && typeof P === "object") Object.keys(P).forEach(k => ekle(P[k] && !Array.isArray(P[k]) && (P[k].ad || P[k].baslik) || k, P[k]));
  if (!out.length) (IC.paragraflar || []).forEach((p, i) => out.push({ ad: "Paragraf " + (i + 1), paragraflar: [p] }));
  return out;
}

/* Son kullanılan konular sona atılır: art arda aynı metin gelmesin */
const TEST_SON_ANAHTAR = "onparmak_testKonu";
function testSonListe() { try { const a = JSON.parse(localStorage.getItem(TEST_SON_ANAHTAR) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function testSonEkle(ad) { try { const a = testSonListe().filter(x => x !== ad); a.push(ad); localStorage.setItem(TEST_SON_ANAHTAR, JSON.stringify(a.slice(-8))); } catch (e) {} }

/* uzunluk: en az kaç karakter; konu: istenen konu adı ("" = karışık).
   Bir konunun paragrafları sırasıyla yazılır; yetmezse başka bir konu tümüyle eklenir. */
function testMetni(uzunluk, konu) {
  const K = anlamliKonular(); if (!K.length) return duz(IC.seviyeMetni || "");
  const son = testSonListe();
  let sira = shuffle(K.slice()).sort((a, b) => son.indexOf(a.ad) - son.indexOf(b.ad));
  if (konu) { const s = K.find(k => k.ad === konu || k.ad.replace(/'/g, "") === konu); if (s) sira = [s].concat(sira.filter(k => k !== s)); }
  let m = "";
  for (const k of sira) {
    if (m.length >= uzunluk) break;
    testSonEkle(k.ad);
    for (const p of k.paragraflar) { m += (m ? " " : "") + duz(p); }
  }
  while (m.length < uzunluk && K.length) m += " " + duz(K[0].paragraflar.join(" "));
  return m.trim();
}

/* Oyunlarda akan metin için anlamlı cümleler (ritim oyunu vb.) */
function oyunMetinleri() {
  const s = new Set();
  anlamliKonular().forEach(k => k.paragraflar.forEach(p => String(p).split(/(?<=[.!?…])\s+/).forEach(c => { c = duz(c); if (c.length > 8) s.add(c); })));
  (IC.cumleler || []).forEach(c => { if (c.length > 8) s.add(c); });
  return [...s];
}
