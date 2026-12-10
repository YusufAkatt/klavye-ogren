/* sik-kelimeler.js — Pratik > "En sık 1000 kelime".
   Türkçede en sık geçen 1000 kelime, sıklık sırasıyla 20 paket × 50 kelime. Her paket karışık sırayla yazılır;
   o paketin takıldığın kelimeleri fazladan, önceki paketlerden 10 kelime de tekrar olarak araya girer.
   Doğruluk ayarlardaki eşiğe (varsayılan %95) ulaşınca paket tamamlanmış sayılır.

   Kaynak: Hermit Dave, FrequencyWords, OpenSubtitles 2018 Türkçe sıklık listesi (tr_50k)
   https://github.com/hermitdave/FrequencyWords (içerik CC BY-SA 4.0). Liste sıklık sırasıyla alındı;
   tek harfli ekler/parçalar, yabancı özel isimler, küfür ve yazım hatalı biçimler (birşey, burda, tabi…) çıkarıldı,
   yerlerine sıradaki kelimeler girdi. Altyazı derlemi olduğu için konuşma dili kelimeleri (evet, hayır, tamam) öndedir.

   Kayıt: save.sik = { p: { paketNo: { n: deneme, en: en iyi k/dk, acc: en iyi doğruluk, ok: tamamlandı, t } },
                       z: { kelime: takılma sayısı } }  (save ile Drive'a gider)
   Yeni paket eklemek: PAKETLER listesine 50 kelimelik bir satır ekle. */
(function () {
  const PAKETLER = [
    "bir bu ne ve için mi de o ben çok ama evet var da mı değil şey hayır daha sen kadar bana gibi yok bunu onu iyi tamam beni seni her benim sana ki ya neden zaman sadece senin burada olduğunu nasıl hiç sonra şimdi en öyle mu şu misin",
    "önce biraz hadi güzel musun oldu yani böyle ona lütfen onun bile bak çünkü peki eğer artık gerçekten geri biliyorum istiyorum kim olarak başka belki tek doğru büyük olan biri olur buraya bay olacak adam ile hiçbir biz yardım demek hey sanırım bilmiyorum bunun tüm teşekkürler fazla yeni gün ederim",
    "nerede tanrım şeyi merhaba efendim orada son kötü şeyler gece biliyor sorun iki harika gerek et tam bütün diye hemen siz üzgünüm ol olabilir olsun küçük size yüzden bayan aynı teşekkür hakkında tabii gel onları kendi kız devam bize oluyor ver izin iş bizi buna anne selam vardı geldi bizim",
    "sizi dur kimse göre asla özür seninle baba değilim aslında önemli tekrar git yoksa hala işte benimle içinde mısın yine mü bence şekilde olmak bugün söyle birlikte olmaz uzun lazım biliyorsun zaten para ilk geliyor onunla gerçek al bakalım onlar haydi birkaç emin üç herkes dakika söyledi istiyorsun pek ister",
    "saat yapıyorsun eve yıl miyim çocuk yer hep şunu neler dilerim bekle sizin bırak olduğu ilgili gidelim yere etmek an nedir nereye hepsi istemiyorum olmalı buradan karşı kaç az burası hazır fakat eski çocuklar kendini ediyorum gerekiyor benden yapmak kadın söz kesinlikle zor işe anda tane diğer dinle bunlar işi",
    "kişi görmek kabul niye istiyor seviyorum aman sağ zorunda misiniz tanrı yarın kez bundan elbette falan gidip hem yanlış onlara senden hoş doktor yapma özel yemek hafta kontrol ediyor gereken yerde oraya geç dedim mutlu ye bazı birini ayrıca ondan eminim nereden etti dışarı beri gitti yalan edin bakın yalnız",
    "insan gördüm değildi merak insanlar polis ihtiyacım erkek görüşürüz dün haber musunuz babam gidiyor olmuş akşam geçen sakin sanki beş karar nefret sabah yaptım veya dikkat umarım yerine çabuk etme olması farklı değilsin ay sonunda gördün ettim sence fark üzerinde kendimi tamamen oldukça su boyunca kendine tarafından yeter dünya olduğumu",
    "bunları vardır öldü olursa açık neyse annem kes istediğim adı yaptın yap hangi olamaz ancak söyledim görünüyor dört yüzünden aldım olsa birisi yoktu kolay dolar dedi sahip ise olmadığını yanında gelecek adamı bende buldum yol geldim bazen konuşmak başına gitmek anlıyorum beraber henüz yapıyor yolu bitti onların cevap evde yardımcı",
    "zamanı almak konusunda genç oldum takip kal öyleyse durum günü ateş adamın muhtemelen adım istedim söylemek azından düşündüm yaptı neredeyse eder olun yeniden düşünüyorsun ciddi vay herhangi ev hızlı sanmıyorum süre içeri altında mükemmel göz kan düşünüyorum ara boş miyiz konuda halde duydum oğlum şeyin uzak gelen aç işin hayatta",
    "çıktı sakın saniye yakın anladım garip olduğuna on arada hayal gidiyorum araba çalışıyorum söylüyor sürü hepimiz kaldı galiba canım hayatım rahat kimin alo olacağım güçlü savaş verdi ortaya şeye başladı dersin gelip hayat bilirsin çalışıyor durumda hatta geldin yaptığını sende olay şeyleri kesin arasında arkadaşım hareket altı bebek kardeşim çocuğu",
    "böylece acaba sürekli bin ihtiyacı haklısın soru olmadan hava terk silah olacağını yapacağım gelir varsa komik kısa aynen etmeye üzerine el zarar şaka birinin güle zamanda acele telefon ait gizli oyun kızı şuna diyorsun yeterince verdim geçti baban olmayacak dışında yolunda hepsini uygun dans günaydın kapıyı olurdu tuhaf memnun hissediyorum",
    "fikir yüksek olmadı beyler tür verin değildir korkunç rahatsız gidiyoruz gerektiğini geceler aldı gidiyorsun iyiyim kere sanıyordum eden gelin veriyorum edecek beyaz yaşlı mümkün neyi dolu içine çıkar ölüm sensin nasılsın bilmek belli sanıyorsun sevindim yakında varmış tahmin durun parayı şöyle yalnızca vermek biliyordum ediyorsun acı yapamam mısınız yapmaya neydi",
    "hasta üzere yapacağız istedi güvenlik berbat annen bizimle geliyorum yapacak dair başkan dedin neyin sizinle dikkatli anladın yapıyorum ihtiyacın olmayan ihtiyacımız ölü aile bırakın birine istediğini tatlı deli milyon normal söyledin dışarıda insanların diyorum sefer olup pardon otur yemin ana keşke ettin dünyanın şans baş affedersiniz evine biliyoruz aşağı yeri",
    "millet aşk bununla çık miydi at durumu bilmem arkadaş kendisi herkesin kusura doğum yapar isterim istersen yaşında cidden oradan kahve hata kızlar yavaş alıp bakma hayatını dek yeterli mıydı zamandır asıl bunların hoşça önünde sessiz kızım erken aldın sıcak tehlikeli amerika düşünüyor dön bilgi getir güç hak ufak buradayım bilmiyor",
    "cinayet diyor gelmiş üstüne mesaj nefes ele birçok olmasını yüz basit yukarı çek olduğum köpek duydun edeceğim evi gayet şarkı tıpkı benziyor anlaşıldı inanamıyorum olduğun bulmak söylüyorum kızın vakit yıldır görüyorum haklı ses olsaydı sonraki konu almaya gitmem işler muhteşem görünüyorsun gidin olacaksın neye dalga film adını kimsenin yerinde bilmiyordum",
    "yapmam yapacaksın istediğin koca buldun olmalısın ikinci anlamıyorum hatırlıyor insanları noel acil parti sebebi fena söylemiştim yedi özellikle zamanlar yaptığı bilir yaparım alabilir birden yanına sebep eğlenceli adına düşün rağmen olmaya tut görünüşe herhalde söylüyorsun yapalım buradaki yoktur zavallı yemeği baksana temiz babası arkadaşın içki söyleme allah parçası biriyle üstünde",
    "şeyden istiyorsan konuşma olduğundan öldürmek sesini bekliyor suç görüyor gerçeği alın katil sevgili yerini defa gerekir müzik kayıp güvenli tercih patron sayın gerekiyordu çoğu değiliz işim geldik kimseye çoktan dürüst alacağım eskiden teklif arkadaşı dolayı numara sonsuza geldiniz bilemiyorum sonu olma unutma kırmızı teslim canlı oda yapan saçma işini babamın",
    "yaptığın soğuk verir kimsin bahsediyorsun bağlı yapabilirim onlardan bizden süper bulduk seviyor alan yaşıyor olmasın onlarla davet yapmış ölmüş yürü sahibi kalk elinde umurumda sıra istemiyor çalışıyorsun çocukları tanıyor burayı görmeye kalan istiyoruz sert tamamdır olası fikrim aşık günler adamlar dava sene çekil iyisi bakayım zorundayım anlat kavga anlamı alır",
    "görmedim kendime kral kalmak geldiğini okul şehir gitsin park bekleyin gelmek kapı yaptığım anlamına takım yola altına kendim çocuğun kara istemedim hatırlıyorum söyleyeyim edebilir canına mesela iç güneş orası herkese sesi olayı şimdiye önceki ağır yarım sık adama düşünüyordum vereceğim anlaşma öğrenmek etmiş ikna aşkına anlıyor duruyor olabilirim getirdim affedersin",
    "gurur demektir sırada ifade aferin sıkı bölüm siyah yazık kalp arka verici suçlu kadının oldun düşünmüştüm yapmayı kalın başıma şef telefonu silahı annesi edeyim resmi gittim hoşuma vakti veriyor hepiniz gider serbest üst göster kaldım kadınlar kitap kelime dünyada olman birileri günün gidecek istiyorsunuz arabayı sürece satın zengin sona tehdit"
  ].map(s => s.split(" "));
  const TUM = [].concat(...PAKETLER);
  window.SIK_KELIMELER = TUM; /* başka modüller (uyarlanan metin) kelime havuzu olarak kullanır */
  window.SIK_KAYNAK = "OpenSubtitles 2018 Türkçe sıklık listesi (Hermit Dave, FrequencyWords, CC BY-SA 4.0)";

  function kayit() { const k = save.sik || (save.sik = {}); k.p = k.p || {}; k.z = k.z || {}; return k; }
  const bitti = i => { const p = kayit().p[i]; return !!(p && p.ok); };
  function siradaki() { for (let i = 0; i < PAKETLER.length; i++) if (!bitti(i)) return i; return PAKETLER.length - 1; }
  const aralik = i => (i * 50 + 1) + "–" + (i * 50 + PAKETLER[i].length);
  const esik = () => (save.ayar && save.ayar.esik) || 95;

  /* ---------- Pratik sayfasındaki bölüm ---------- */
  function html() {
    const k = kayit(), n = PAKETLER.filter((_, i) => bitti(i)).length, s = siradaki();
    const zayif = Object.keys(k.z).filter(w => k.z[w] > 0).length;
    const kutu = (p, i) => {
      const r = k.p[i], ok = r && r.ok, on = i === s && !ok;
      return '<button class="sik-p' + (ok ? " ok" : "") + (on ? " on" : "") + '" onclick="SIK.baslat(' + i + ')" title="' + p.slice(0, 8).join(" ") + ' …">' +
        "<b>" + (ok ? "✓ " : "") + (i + 1) + "</b><small>" + aralik(i) + "</small>" + (r ? "<small>" + r.en + " k/dk · %" + r.acc + "</small>" : "<small>&nbsp;</small>") + "</button>";
    };
    return '<section class="panel glass" id="sikPanel"><h2>En sık 1000 kelime</h2>' +
      '<p class="muted">Türkçede en sık geçen 1000 kelime, sıklık sırasıyla 50\'lik paketlerde. Bu kelimeler günlük metinlerin büyük kısmını oluşturur; parmakların bunları ezberleyince hızın hızla artar. ' +
      "Doğruluk %" + esik() + " ve üstüyse paket tamamlanır. Takıldığın kelimeler sonraki denemede fazladan gelir.</p>" +
      '<p><b>' + n + " / " + PAKETLER.length + "</b> paket tamamlandı" + (zayif ? ' <span class="muted">· tekrar bekleyen ' + zayif + " kelime</span>" : "") + "</p>" +
      '<div class="sik-izgara">' + PAKETLER.map(kutu).join("") + "</div>" +
      '<div class="btns" style="justify-content:flex-start"><button class="primary" onclick="SIK.baslat(' + s + ')">' + (n === PAKETLER.length ? "Son paketi tekrarla" : "Sıradaki paket: " + (s + 1)) + "</button>" +
      (n >= 2 ? '<button onclick="SIK.karisik()">Bitirdiğim paketlerden karışık</button>' : "") + "</div>" +
      '<p class="muted" style="font-size:.75rem;margin-top:8px">Kaynak: ' + window.SIK_KAYNAK + ". Ekler, özel isimler ve küfürler çıkarıldı. Paketteki kelimeler, geçtikleri anlamlı cümlelerin içinde gelir. Hata ayarı, kör mod, önden okuma ve kayan şerit yukarıdaki seçimlerden alınır.</p></section>";
  }

  /* ---------- Yazma ---------- */
  function sirala(a) { a = shuffle(a); for (let i = 1; i < a.length; i++) if (a[i] === a[i - 1]) { const j = (i + 2) % a.length; [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function yaz(kelimeler, etiket, ad, sonra, tekrarJs) {
    const pm = pr.mod === "onden" || pr.mod === "serit" ? pr.mod : null;
    /* kelimeler tek tek değil, geçtikleri anlamlı cümlelerin içinde yazılır */
    const izin = pr.izinli && typeof ogrenilenIzin === "function" ? ogrenilenIzin() : null; /* Pratik > Tuşlar: Öğrendiklerim */
    const metinS = window.PA ? PA.kelimeli(kelimeler, 420, izin) : kelimeler.join(" ");
    const gecen = new Set(metinS.split(" "));
    kelimeler = kelimeler.filter(w => gecen.has(w));
    yazBaslat({ metin: metinS, mod: "pratik", pmod: pm, engelle: pr.hata !== "devam" && pr.hata !== "duzelt", duzelt: pr.hata === "duzelt", hatasiz: pr.hata === "hatasiz", kor: pr.kor, klavye: save.ayar.klavye && !pr.kor,
      etiket, cik: pratik,
      bitti: s => {
        gecmisEkle({ ad, wpm: s.wpm, acc: s.acc, sn: s.sn });
        zayifGuncelle(kelimeler);
        const ek = sonra(s);
        sonucModal(s.hataBitti ? "İlk hatada bitti" : ad, s, tekrarJs, "pratik", ek);
      } });
  }
  /* analiz-ek.js'in bu denemede bulduğu kaçırılan kelimeler (KACAN) → takılma sayısı; düzgün yazılan kelimeninki azalır */
  function zayifGuncelle(kelimeler) {
    const k = kayit(), kac = new Set((typeof KACAN !== "undefined" && KACAN || []).map(x => x.w || x));
    const set = new Set(TUM);
    kac.forEach(w => { if (set.has(w)) k.z[w] = Math.min(3, (k.z[w] || 0) + 1); });
    kelimeler.forEach(w => { if (!kac.has(w) && k.z[w]) { k.z[w]--; if (!k.z[w]) delete k.z[w]; } });
  }
  function baslat(i) {
    i = Math.max(0, Math.min(PAKETLER.length - 1, i | 0));
    sonBaslat = () => baslat(i);
    const k = kayit(), paket = PAKETLER[i];
    const zay = paket.filter(w => k.z[w] > 0);
    const onceki = i ? shuffle([].concat(...PAKETLER.slice(Math.max(0, i - 4), i))).slice(0, 10) : [];
    const liste = sirala(paket.concat(zay, onceki));
    yaz(liste, "En sık 1000 kelime · paket " + (i + 1) + " (" + aralik(i) + ")" + (zay.length ? " · " + zay.length + " tekrar kelimesi" : ""), "Sık kelimeler · paket " + (i + 1),
      s => {
        const r = k.p[i] || (k.p[i] = { n: 0, en: 0, acc: 0, ok: false });
        const gecti = !s.hataBitti && s.acc >= esik();
        const ilk = gecti && !r.ok;
        r.n++; r.en = Math.max(r.en, s.wpm); r.acc = Math.max(r.acc, s.acc); r.ok = r.ok || gecti; r.t = Date.now();
        const son = i + 1 < PAKETLER.length;
        return gecti
          ? "<p><b>" + (ilk ? "Paket " + (i + 1) + " tamamlandı ✓" : "Paket yine geçildi ✓") + "</b></p>" + (son ? '<div class="btns" style="justify-content:flex-start"><button onclick="modalKapat();SIK.baslat(' + (i + 1) + ')">Sonraki paket: ' + (i + 2) + "</button></div>" : "<p>1000 kelimenin hepsini bitirdin.</p>")
          : '<p class="muted">Paketi geçmek için doğruluk en az %' + esik() + " olmalı. Takıldığın kelimeler bir sonraki denemede fazladan gelir.</p>";
      }, "SIK.baslat(" + i + ")");
  }
  function karisik() {
    sonBaslat = karisik;
    const k = kayit(), havuz = [].concat(...PAKETLER.filter((_, i) => bitti(i)));
    if (!havuz.length) return baslat(0);
    const zay = Object.keys(k.z).filter(w => k.z[w] > 0 && havuz.includes(w));
    const liste = sirala(shuffle(havuz).slice(0, 50).concat(zay.slice(0, 15)));
    yaz(liste, "En sık 1000 kelime · bitirdiğin paketlerden karışık", "Sık kelimeler · karışık", () => "", "SIK.karisik()");
  }

  /* ---------- Bağlantı: Pratik sayfasına bölüm ekle ---------- */
  const eskiPratik = window.pratik;
  window.pratik = function () {
    const r = eskiPratik.apply(this, arguments);
    const ilk = app.querySelector("section.panel");
    if (ilk && !document.getElementById("sikPanel")) ilk.insertAdjacentHTML("afterend", html());
    return r;
  };

  const st = document.createElement("style");
  st.textContent = ".sik-izgara{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:10px 0}" +
    ".sik-p{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 10px;text-align:left;border-radius:12px}" +
    ".sik-p small{font-size:.7rem;color:var(--muted)}.sik-p.ok{opacity:.75}.sik-p.ok b{color:var(--ok)}.sik-p.on{outline:1px solid var(--accent)}";
  document.head.appendChild(st);

  window.SIK = { baslat, karisik, html, PAKETLER };
})();
