/* ===================== Zayıf harflerden cümleler =====================
   Pratik > Zayıf tuşlarım > "Zayıf harflerden cümleler".
   Kullanıcının en çok hata yaptığı harfleri (zayifTuslar(), Analiz verisi) yoğun içeren
   anlamlı cümleleri seçer. Havuz: aşağıdaki liste + icerik.js cümleleri + kısa alıntılar.
   Yeni cümle eklemek için ilgili harfin listesine bir satır yazın (küçük harf, noktalamasız). */
window.ZAYIF_CUMLELER = {
  "ç": ["çocuklar çarşıdan çikolata ve çiçek alıp koşarak çıktılar", "küçük çiftçi çapasını çekip çalıların arasına çömeldi", "çaydanlıktaki çay çoktan soğumuş ama çorba hâlâ sıcaktı", "çatıdaki çatlak çabuk onarılmazsa çok güç bir iş çıkar", "ağaçların gölgesinde çalışan çırak çekici çivinin üstüne çaktı", "çarşamba günü çantamı çekmecede unuttuğumu geç fark ettim"],
  "ğ": ["dağdaki ağaçların dalları yağmurdan sonra ağırlaştı", "öğretmen öğrencilere doğru soruyu sorduğunda sınıf sessizleşti", "yoğurdu soğuk bir kaba koyup buzdolabına yerleştirdi", "eğer yağmur yağarsa bağdaki üzümler değerini kaybeder", "çağrıyı duyan genç ağır adımlarla dağ yoluna doğru yürüdü", "sağlığına dikkat eden kişi yaşlılığında rahat eder"],
  "ı": ["kırmızı halının altında kırık bir anahtar bulduk", "yıldızlı bir gecede kayığı sahile bağladılar", "kışın ılık bir yastığa başını koyup sakin bir uyku uyudu", "ışıklar kapanınca sınıfta kısık bir fısıltı duyuldu", "kılıç kını kalın deriden yapılmış ağır bir parçaydı", "akıllı kız kapıyı açıp yağmurun dinmesini bekledi"],
  "ö": ["önümüzdeki hafta köydeki gölün kıyısında göreceğiz", "öğle yemeğinden önce dört ödevi de bitirmek gerekiyor", "gözlerini yumup bölgenin en yüksek tepesini düşündü", "kör düğümü çözmek için sabırla önce ucunu bulmalısın", "köprünün öbür tarafında gök mavisi bir kapı vardı", "öykü öyle güzel bitti ki gözlerimiz doldu"],
  "ş": ["şemsiyesini unutan kişi şiddetli yağmurda ıslandı", "şehirdeki işini bitirince şafak sökmeden yola düştü", "şeker ve süt karışımını yavaş ateşte pişirmek gerekir", "kardeşim şarkı söyleyerek bulaşıkları yıkadı", "eşini görünce koşarak şehrin meydanına geldi", "taşları yan yana dizip şirin bir duvar yaptık"],
  "ü": ["üzüm bağında çalışan üç kişi gün batana kadar yürüdü", "gümüş yüzük düğün günü küçük bir kutuda geldi", "türkü söyleyen adam üşümesin diye örtü örttüler", "bütün gün süren yağmur yüzünden yürüyüş ertelendi", "ünlü yazarın son kitabı bugün düzenlenen törende okundu", "üniversiteye gitmek için üç gün önce yola çıktı"],
  "c": ["cuma akşamı cami avlusunda cevizli kurabiye dağıtıldı", "cesur genç ceketini çıkarıp cebindeki anahtarı aradı", "cevabı bilen çocuk cümleyi hemen tahtaya yazdı", "acele eden cüce camı kırınca herkes ceza aldı", "gece boyunca cırcır böcekleri bahçede ses yaptı", "ciddi bir cesaretle cephede ileri yürüdüler"],
  "f": ["fırıncı sabah erkenden fırını yakıp ekmekleri hazırladı", "fakir ama şefkatli bir aile fidan dikip bahçeyi güzelleştirdi", "fikrini değiştiren firma fiyatları yarı yarıya indirdi", "futbol maçından sonra taraftarlar tefle şarkı söyledi", "farklı fikirler birbirine saygı gösterilince faydalı olur", "fasulye ile pilavı defalarca tadına bakarak pişirdi"],
  "g": ["genç gezgin gece geç saatte garaja geldi", "güneş gökyüzünde görününce gölgeler giderek kısaldı", "gümrükteki görevli gelen gemiyi gözden geçirdi", "gerçek bir dost güzel günde de zor günde de gelir", "gergin olan gelin gülümseyerek görümcesine baktı", "galiba gelecek ay güneye göç etmeyi düşünüyorlar"],
  "h": ["hasta adam hekimin verdiği ilacı her sabah içti", "hafta sonu hep birlikte halamın bahçesine gittik", "hızlı koşan haberci haberi hemen hana getirdi", "hiç kimse hayatın her hâlini önceden bilemez", "hamur hazırlanınca hepsi heyecanla fırının başına toplandı", "hoca hafızasındaki hikâyeyi harfi harfine anlattı"],
  "j": ["jandarma jeneratörün sesini duyunca yolu kesti", "jet uçağı jimnastik salonunun üstünden hızla geçti", "japon gül bahçesindeki jaguar heykeli çok ilgi gördü", "jüri üyeleri son jestini görünce yarışmacıyı tebrik etti", "garajdaki eski bisikletin jantları paslanmıştı", "jeoloji dersinde kayaların nasıl oluştuğunu öğrendik"],
  "p": ["pazar günü pazardan patates ve pırasa aldık", "pencereyi açınca papatya kokusu odaya doldu", "pilot pistin ucunda uçağı yavaşça park etti", "parkta top oynayan çocuklar pikniğe kadar durmadı", "peynir ekmek ve portakal ile kahvaltı yaptık", "postacı paketi kapıya bırakıp hızla uzaklaştı"],
  "v": ["veteriner havlayan köpeği sevgiyle muayene etti", "vapur iskeleden ayrılınca yolcular el salladı", "evin avlusundaki çevik kedi duvara tırmandı", "vakit varken ödevlerini bitirmek en iyisidir", "havuzun kenarında oturan yaşlı adam gazetesini okudu", "sevgi ve saygı her evin temelinde vardır"],
  "y": ["yaşlı kadın yaylada yayık yayıp yoğurt yaptı", "yarın yağmur yağarsa yolculuğu yeniden planlarız", "yeni yılda yeni yerler görmeyi isteyen yolcular yola çıktı", "yorgun yüzücü yarışı yine de yarıda bırakmadı", "yazın yemyeşil olan yamaçlar kışın beyaza bürünür", "ayakkabısını giyip yokuş yukarı yavaş yavaş yürüdü"],
  "z": ["zeki öğrenci zor soruyu sözlüde rahatça çözdü", "yazın zeytinyağlı yemekler bizim sofranın süsüdür", "zamanında yola çıkan kızlar sınava gecikmedi", "rüzgâr güzden kalan yaprakları sokağa saçtı", "ziyaretçiler müzenin bahçesinde sıraya dizildi", "biz bu yaz denize az girdik ama çok gezdik"],
  "b": ["babam bahçedeki bal kabaklarını bir sepete topladı", "bugün bütün bulaşıkları ben yıkayacağım", "bir bardak ayran bir de börek bize yeter", "balıkçı tekneyi bağlayıp boş kasaları bıraktı", "kitabın baskısı bitince bir başkası basıldı", "bebek beşikte bütün gece mışıl mışıl uyudu"],
  "d": ["dedem dağdaki değirmende dut ve ceviz öğütürdü", "dün akşam dostlarımla denize doğru yürüdük", "dolaptaki defteri dikkatle düzeltip masaya dizdi", "doktor dişini dikkatle muayene edip ilaç verdi", "derenin kenarında duran düz taşlara oturduk", "dans eden dalgalar sahildeki dalgakırana vurdu"],
  "k": ["kardeşim kırk kere koşup köşedeki kapıya vardı", "kitap okumak kişiye kelime ve akıl kazandırır", "kar kalkınca köylüler kepçeyle yolu açtı", "kahvaltıda kaşar kaymak ve kızarmış ekmek vardı", "kedimiz kanepenin köşesinde kıvrılıp kaldı", "kısa bir konuşmanın ardından kurul kararını açıkladı"],
  "m": ["mutfakta annem mantı ve mercimek çorbası yaptı", "mavi masanın üstünde muz ve mandalina duruyordu", "mahalledeki minik market sabah erkenden açılır", "mektubu alan memur mührü basıp masasına koydu", "müzik dinlemek moralimi her zaman yükseltir", "mimar meydandaki eski konağı yeniden yaptı"],
  "t": ["tatil için trenle teyzemin yaşadığı kente gittik", "tavuk tencerede tuz ve tereyağıyla pişiyordu", "tarla sürülünce toprak tertemiz bir koku yaydı", "takım taraftarların desteğiyle turnuvayı tamamladı", "tahta tabureyi tamir edip terasa taşıdık", "tren tam vaktinde tünelden çıkıp istasyona girdi"],
  "l": ["lale bahçesinde lacivert bir kelebek uçuyordu", "limonlu lokum alıp lezzetli bir ikram hazırladık", "ilk ders lise bahçesindeki kütüphanede yapıldı", "lambanın ışığı salondaki halıyı aydınlattı", "elma ile armut sepetlerde yan yana dizildi", "yollar kalabalık olunca otobüs geç kaldı"],
  "r": ["rüzgârlı bir sabah renkli uçurtmalar havada süzüldü", "ressam resmini bitirip duvara asmak için hazırladı", "araba ara sokaktan çıkıp ırmak boyunca ilerledi", "rahat bir koltukta oturup radyoda haberleri dinledi", "her ramazan sofrası kardeşlerle birlikte kurulur", "orman yangını erkenden fark edilince büyümeden söndürüldü"],
  "s": ["sabah saatlerinde sokaklar sessiz ve serin olur", "simitçi sesini yükseltip sıcak simitlerini sattı", "sınavdan sonra sınıfça sahilde sohbet ettik", "su sıçrayınca masadaki kâğıtlar ıslandı", "sevdiği şarkıyı söylemek için sahneye çıktı", "sonbaharda sarı yapraklar sokağı süsler"],
  "n": ["annem nane ve nar ile nefis bir salata yaptı", "neden bunu bana önceden söylemedin diye sordu", "nehrin kenarında nilüfer çiçekleri açmıştı", "insanın en büyük sermayesi zamanıdır", "akşam yemeğinden sonra nine torunlarına masal anlattı", "nöbetçi eczane sokağın sonundaki binadaydı"],
  "a": ["annem akşam yemeği için ayran ve salata hazırladı", "ağabeyim arabayı park edip alışverişe başladı", "aslanlar avlanmak için akşamı beklemeye başladı", "kapıdaki adam paltosunu askıya astı", "ayakkabılarını çıkaran çocuklar halıya oturdu", "ara sıra kasabadaki pazara gidip alışveriş yapardık"],
  "e": ["eve gelen misafirler ellerindeki hediyeleri verdi", "erkenden kalkan esnaf dükkânını temizledi", "ekmek fırından yeni çıkmış ve henüz sıcaktı", "her gece yemekten sonra bir bölüm kitap okurum", "en sevdiğim mevsim ilkbahardır çünkü her yer yeşillenir", "dersten sonra eve gidip ödevlerimi bitirdim"],
  "i": ["ilk iş için iki istekli işçi ilana başvurdu", "bilgisayarın içindeki dosyaları silmeden önce iyice incele", "iki kişilik bir masaya geçip simit siparişi verdik", "binanın girişindeki ilan bilgi için yeterliydi", "kitabın içindeki resimler çocukların ilgisini çekti", "tiyatro bitince izleyiciler ayakta alkışladı"],
  "o": ["okulun önündeki oyun alanında top oynadık", "orman yolunda oturup soğuk ayran içtik", "otobüs on dakika geç kalınca yolcular söylendi", "oduncu odunları sobanın yanına yığdı", "konuşmayı bitirip sorulara sırayla cevap verdi", "torunlar dedelerinin anlattığı oyunları oynadı"],
  "u": ["uzun bir yolculuktan sonra yorgun ama mutlu ulaştık", "unutulmuş bir kutunun içinden eski bir fotoğraf çıktı", "uçurtma uçuran çocuk sonunda ipi tutamadı", "su kuyusunun başında oturup uzun uzun sohbet ettik", "durgun suyun kıyısında kuğular yüzüyordu", "bu yolu kullanırsan okula daha çabuk varırsın"]
};

/* zayif: [{k, oran}] (zayifTuslar() çıktısı), hedef: karakter sayısı. Döner: metin (küçük harf, noktalamasız). */
window.zayifCumleMetin = function (zayif, hedef, izin) {
  hedef = hedef || 260;
  const temiz = s => String(s).toLocaleLowerCase("tr").replace(/['’‘`]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const harf = zayif.filter(x => /^\p{L}$/u.test(x.k));
  if (!harf.length) return "";
  const agirlik = {}; harf.forEach(x => agirlik[x.k] = 0.3 + x.oran);
  const havuz = new Set();
  Object.values(window.ZAYIF_CUMLELER).forEach(a => a.forEach(c => havuz.add(temiz(c))));
  ((window.ICERIK && window.ICERIK.cumleler) || []).forEach(c => havuz.add(temiz(c)));
  ((window.ALINTILAR && window.ALINTILAR.metinler) || []).forEach(x => { const t = temiz(x.metin); if (t.length <= 120) havuz.add(t); });
  if (window.PA) PA.cumleler().forEach(c => havuz.add(c));
  const ok = c => !izin || [...c.replace(/ /g, "")].every(ch => izin.includes(ch)); /* öğrenilmemiş harf yok */
  const puanli = [...havuz].filter(Boolean).filter(ok).map(c => {
    let p = 0; for (const ch of c) if (agirlik[ch]) p += agirlik[ch];
    return { c, p: p / Math.sqrt(c.length) };
  }).filter(x => x.p > 0).sort((a, b) => b.p - a.p);
  /* En yüksek puanlılardan rastgele seç; aynı cümle tekrar etmez */
  const aday = puanli.slice(0, Math.max(30, Math.ceil(puanli.length * 0.15)));
  const out = []; let n = 0;
  /* Önce her zayıf harften en az bir cümle gelsin */
  harf.forEach(x => {
    const liste = (window.ZAYIF_CUMLELER[x.k] || []).map(temiz).filter(c => ok(c) && !out.includes(c));
    if (!liste.length) return;
    const c = liste[Math.floor(Math.random() * liste.length)]; out.push(c); n += c.length + 1;
    const i = aday.findIndex(y => y.c === c); if (i >= 0) aday.splice(i, 1);
  });
  while (n < hedef && aday.length) {
    const toplam = aday.reduce((s, x) => s + x.p, 0); let r = Math.random() * toplam, i = 0;
    while (i < aday.length - 1 && (r -= aday[i].p) > 0) i++;
    const x = aday.splice(i, 1)[0]; out.push(x.c); n += x.c.length + 1;
  }
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out.join(" ");
};

window.zayifCumleBaslat = function () {
  sonBaslat = zayifCumleBaslat;
  const z = zayifTuslar().filter(x => /^\p{L}$/u.test(x.k));
  const izin = pr.izinli && typeof ogrenilenIzin === "function" ? ogrenilenIzin() : null;
  const zi = izin ? z.filter(x => izin.includes(x.k)) : z;
  let m = zayifCumleMetin(zi, 260, izin);
  if (izin && m.length < 120 && window.PA) m = PA.kisitli(izin, 260, zi.map(x => x.k).join(""));
  if (!m) { modal('<h2>Henüz veri yok</h2><p class="muted">Biraz daha yazdıkça zayıf harflerin belirlenir.</p><div class="btns"><button class="primary" onclick="modalKapat()">Tamam</button></div>'); return; }
  const harfler = z.map(x => x.k.toLocaleUpperCase("tr")).join(", ");
  yazBaslat({ metin: m, mod: "pratik", engelle: true, klavye: save.ayar.klavye, cik: pratik, etiket: "Zayıf harflerin: " + harfler,
    bitti: s => { gecmisEkle({ ad: "Zayıf harf cümleleri", wpm: s.wpm, acc: s.acc, sn: s.sn }); sonucModal("Bitti", s, "zayifCumleBaslat()", "pratik"); } });
};
