/* ===================== Kitap ve alıntılar =====================
   Pratik > "Kitap ve alıntılar" bölümünün metinleri.
   Telif kuralı: yalnızca kamu malı metinler.
     - Yazarı en az 70 yıl önce ölmüş eserler (Türkiye'de koruma, ölümü izleyen yıldan itibaren 70 yıl sürer).
     - Atasözleri, deyimler ve halk anlatıları (anonim).
     - Nasreddin Hoca fıkraları bu site için yeniden anlatılmıştır (fıkranın kendisi halkındır).
   Çeviri metin eklemeyin: çevirmenin ayrıca telif hakkı vardır.
   Yeni metin eklemek için listeye bir satır ekleyin:
     { tur: "edebiyat" | "soz" | "atasozu" | "deyim" | "halk", metin: "...", yazar: "...", eser: "..." }
   Metin orijinal yazımıyla yazılabilir; yazarken küçük harfe çevrilir ve noktalama çıkarılır.
   Uzunluk (kısa/orta/uzun) metnin harf sayısından otomatik hesaplanır. */
window.ALINTILAR = {
  turler: [
    { id: "", ad: "Hepsi" },
    { id: "edebiyat", ad: "Şiir ve edebiyat" },
    { id: "soz", ad: "Özlü sözler" },
    { id: "atasozu", ad: "Atasözleri" },
    { id: "deyim", ad: "Deyimler" },
    { id: "halk", ad: "Halk anlatıları" }
  ],
  metinler: [
    /* ---------- Atatürk (ö. 1938) ---------- */
    { tur: "edebiyat", yazar: "Mustafa Kemal Atatürk", eser: "Gençliğe Hitabe (Nutuk, 1927)", metin: "Ey Türk gençliği! Birinci vazifen, Türk istiklalini, Türk Cumhuriyetini, ilelebet muhafaza ve müdafaa etmektir. Mevcudiyetinin ve istikbalinin yegâne temeli budur. Bu temel, senin en kıymetli hazinendir. İstikbalde dahi, seni bu hazineden mahrum etmek isteyecek dahili ve harici bedhahların olacaktır. Bir gün, istiklal ve cumhuriyeti müdafaa mecburiyetine düşersen, vazifeye atılmak için, içinde bulunacağın vaziyetin imkân ve şeraitini düşünmeyeceksin! Bu imkân ve şerait, çok namüsait bir mahiyette tezahür edebilir." },
    { tur: "edebiyat", yazar: "Mustafa Kemal Atatürk", eser: "Nutuk (1927), giriş", metin: "1919 senesi Mayısının 19'uncu günü Samsun'a çıktım. Vaziyet ve manzara-i umumiye: Osmanlı Devleti'nin dahil bulunduğu grup, Harb-i Umumi'de mağlup olmuş, Osmanlı ordusu her tarafta zedelenmiş, şeraiti ağır bir mütareke namesi imza edilmiş." },
    { tur: "edebiyat", yazar: "Mustafa Kemal Atatürk", eser: "Onuncu Yıl Nutku (1933)", metin: "Türk Milleti! Kurtuluş Savaşı'na başladığımızın on beşinci yılı içindeyiz. Bugün Cumhuriyetimizin onuncu yılını doldurduğu en büyük bayramdır. Kutlu olsun! Bu anda büyük Türk milletinin bir ferdi olarak, bu kutlu güne kavuşmanın en derin sevinci ve heyecanı içindeyim. Yurttaşlarım! Az zamanda çok ve büyük işler yaptık. Bu işlerin en büyüğü, temeli Türk kahramanlığı ve yüksek Türk kültürü olan Türkiye Cumhuriyeti'dir." },
    { tur: "edebiyat", yazar: "Mustafa Kemal Atatürk", eser: "Onuncu Yıl Nutku (1933)", metin: "Yurdumuzu dünyanın en mamur ve en medeni memleketleri seviyesine çıkaracağız. Milletimizi en geniş refah vasıtalarına ve kaynaklarına sahip kılacağız. Millî kültürümüzü muasır medeniyet seviyesinin üstüne çıkaracağız." },
    { tur: "soz", yazar: "Mustafa Kemal Atatürk", eser: "Söylev (1924)", metin: "Dünyada her şey için, medeniyet için, hayat için, muvaffakiyet için en hakiki mürşit ilimdir, fendir. İlim ve fennin haricinde mürşit aramak gaflettir, cehalettir, dalalettir." },
    { tur: "soz", yazar: "Mustafa Kemal Atatürk", eser: "Söylev", metin: "Öğretmenler! Cumhuriyet sizden fikri hür, vicdanı hür, irfanı hür nesiller ister." },
    { tur: "soz", yazar: "Mustafa Kemal Atatürk", eser: "Söylev", metin: "Sanatsız kalan bir milletin hayat damarlarından biri kopmuş olur." },
    { tur: "soz", yazar: "Mustafa Kemal Atatürk", eser: "Sakarya Savaşı (1921)", metin: "Hattı müdafaa yoktur, sathı müdafaa vardır. O satıh bütün vatandır." },
    { tur: "soz", yazar: "Mustafa Kemal Atatürk", eser: "Söylev", metin: "Benim naçiz vücudum elbet bir gün toprak olacaktır, fakat Türkiye Cumhuriyeti ilelebet payidar kalacaktır." },
    { tur: "soz", yazar: "Mustafa Kemal Atatürk", eser: "Söz", metin: "Yurtta sulh, cihanda sulh." },
    { tur: "soz", yazar: "Mustafa Kemal Atatürk", eser: "Söz", metin: "Egemenlik kayıtsız şartsız milletindir." },

    /* ---------- Mehmet Âkif Ersoy (ö. 1936) ---------- */
    { tur: "edebiyat", yazar: "Mehmet Âkif Ersoy", eser: "İstiklal Marşı, 1. ve 2. kıta", metin: "Korkma, sönmez bu şafaklarda yüzen al sancak; Sönmeden yurdumun üstünde tüten en son ocak. O benim milletimin yıldızıdır, parlayacak; O benimdir, o benim milletimindir ancak. Çatma, kurban olayım, çehreni ey nazlı hilal! Kahraman ırkıma bir gül! Ne bu şiddet, bu celal? Sana olmaz dökülen kanlarımız sonra helal. Hakkıdır, Hakk'a tapan milletimin istiklal." },
    { tur: "edebiyat", yazar: "Mehmet Âkif Ersoy", eser: "İstiklal Marşı, 3. kıta", metin: "Ben ezelden beridir hür yaşadım, hür yaşarım. Hangi çılgın bana zincir vuracakmış? Şaşarım! Kükremiş sel gibiyim, bendimi çiğner, aşarım. Yırtarım dağları, enginlere sığmam, taşarım." },
    { tur: "edebiyat", yazar: "Mehmet Âkif Ersoy", eser: "Çanakkale Şehitlerine (Safahat)", metin: "Ey bu topraklar için toprağa düşmüş asker! Gökten ecdad inerek öpse o pâk alnı değer." },
    { tur: "edebiyat", yazar: "Mehmet Âkif Ersoy", eser: "Safahat", metin: "Adam aldırma da geç git, diyemem, aldırırım. Çiğnerim, çiğnenirim, hakkı tutar kaldırırım." },
    { tur: "edebiyat", yazar: "Mehmet Âkif Ersoy", eser: "Safahat", metin: "Allah'a dayan, sa'ye sarıl, hikmete ram ol. Yol varsa budur, bilmiyorum başka çıkar yol." },

    /* ---------- Divan ve Tanzimat şiiri ---------- */
    { tur: "edebiyat", yazar: "Namık Kemal", eser: "Vatan Mersiyesi", metin: "Vatanın bağrına düşman dayadı hançerini, yoğimiş kurtaracak bahtı kara maderini." },
    { tur: "edebiyat", yazar: "Namık Kemal", eser: "Hürriyet Kasidesi", metin: "Ne efsunkâr imişsin âh ey dîde-i giryân-ı hürriyet, esîr-i aşkın olduk gerçi âzâd idik kayd-ı esâretten." },
    { tur: "edebiyat", yazar: "Ziya Paşa", eser: "Terkib-i Bend", metin: "Âyinesi iştir kişinin lâfa bakılmaz, şahsın görünür rütbe-i aklı eserinde." },
    { tur: "edebiyat", yazar: "Ziya Paşa", eser: "Terci-i Bend", metin: "Nush ile yola gelmeyeni etmeli tekdir, tekdir ile uslanmayanı etmeli tedib." },
    { tur: "edebiyat", yazar: "Fuzûlî", eser: "Gazel", metin: "Aşk derdiyle hoşem el çek ilâcımdan tabîb, kılma dermân kim helâkim zehri dermânındadır." },
    { tur: "edebiyat", yazar: "Bâkî", eser: "Kanuni Mersiyesi", metin: "Kadrini seng-i musallâda bilip ey Bâkî, durup el bağlayalar karşına yârân saf saf." },
    { tur: "edebiyat", yazar: "Nedîm", eser: "Şarkı", metin: "Bir safâ bahşedelim gel şu dil-i nâşâda, gidelim serv-i revânım yürü Sâdâbâd'a." },
    { tur: "edebiyat", yazar: "Şeyh Gâlib", eser: "Gazel", metin: "Hoşça bak zâtına kim zübde-i âlemsin sen, merdüm-i dîde-i ekvân olan âdemsin sen." },
    { tur: "edebiyat", yazar: "Ahmet Haşim", eser: "Merdiven (Göl Saatleri)", metin: "Ağır ağır çıkacaksın bu merdivenlerden, eteklerinde güneş rengi bir yığın yaprak, ve bir zaman bakacaksın semâya ağlayarak." },

    /* ---------- Halk şiiri ---------- */
    { tur: "edebiyat", yazar: "Yunus Emre", eser: "Şiir", metin: "Gelin tanış olalım, işi kolay kılalım, sevelim sevilelim, dünya kimseye kalmaz." },
    { tur: "edebiyat", yazar: "Yunus Emre", eser: "Şiir", metin: "Ete kemiğe büründüm, Yunus diye göründüm." },
    { tur: "edebiyat", yazar: "Yunus Emre", eser: "Şiir", metin: "Severim ben seni candan içeri, yolum vardır bu erkândan içeri." },
    { tur: "edebiyat", yazar: "Karacaoğlan", eser: "Türkü", metin: "İncecikten bir kar yağar, tozar Elif Elif diye." },
    { tur: "edebiyat", yazar: "Dadaloğlu", eser: "Koşma", metin: "Hakkımızda devlet etmiş fermanı, ferman padişahın dağlar bizimdir." },
    { tur: "edebiyat", yazar: "Kayıkçı Kul Mustafa", eser: "Genç Osman Destanı", metin: "Genç Osman dediğin bir küçük uşak, Allah Allah deyip geçer Bağdat'ı." },

    /* ---------- Atfedilen sözler (geleneksel) ---------- */
    { tur: "soz", yazar: "Hacı Bektaş-ı Velî", eser: "Ona atfedilen söz", metin: "Eline, beline, diline sahip ol." },
    { tur: "soz", yazar: "Hacı Bektaş-ı Velî", eser: "Ona atfedilen söz", metin: "Okunacak en büyük kitap insandır." },

    /* ---------- Atasözleri ---------- */
    ...[
      "Damlaya damlaya göl olur.", "Sakla samanı, gelir zamanı.", "Ak akçe kara gün içindir.", "Ayağını yorganına göre uzat.",
      "Bir elin nesi var, iki elin sesi var.", "Bugünün işini yarına bırakma.", "Bin bilsen de bir bilene danış.", "Çok yaşayan bilmez, çok gezen bilir.",
      "Dost kara günde belli olur.", "Emek olmadan yemek olmaz.", "Erken kalkan yol alır.", "Gülü seven dikenine katlanır.",
      "Hamama giren terler.", "İşleyen demir ışıldar.", "İki dinle bir söyle.", "Keskin sirke küpüne zarar.",
      "Komşu komşunun külüne muhtaçtır.", "Mum dibine ışık vermez.", "Ne ekersen onu biçersin.", "Öfkeyle kalkan zararla oturur.",
      "Sabır acıdır, meyvesi tatlıdır.", "Su uyur, düşman uyumaz.", "Tatlı dil yılanı deliğinden çıkarır.", "Üzüm üzüme baka baka kararır.",
      "Yuvayı dişi kuş yapar.", "Az veren candan, çok veren maldan.", "Ağaç yaşken eğilir.", "Balık baştan kokar.",
      "Bir musibet bin nasihatten iyidir.", "Dağ dağa kavuşmaz, insan insana kavuşur.", "El elden üstündür.", "Gönül ne kahve ister ne kahvehane, gönül sohbet ister kahve bahane.",
      "İnsanın eti yenmez, derisi giyilmez, tatlı dilinden başka nesi var.", "Kervan yolda düzülür.", "Lafla peynir gemisi yürümez.", "Meyve veren ağaç taşlanır.",
      "Nerde birlik, orada dirlik.", "Olmaz olmaz deme, olmaz olmaz.", "Rüzgâr eken fırtına biçer.", "Söz gümüşse sükût altındır.",
      "Şükür bir sofradır, kurana bereket gelir.", "Taşıma su ile değirmen dönmez.", "Umut fakirin ekmeğidir.", "Vakit nakittir.",
      "Yalancının mumu yatsıya kadar yanar.", "Zahmetsiz rahmet olmaz.", "Bilmemek ayıp değil, öğrenmemek ayıp.", "Akıl akıldan üstündür.",
      "Kaz gelen yerden tavuk esirgenmez.", "Ateş düştüğü yeri yakar.", "Elden gelen öğün olmaz, o da vaktinde bulunmaz.", "Güneş balçıkla sıvanmaz."
    ].map(metin => ({ tur: "atasozu", yazar: "Atasözü", eser: "Anonim", metin })),

    /* ---------- Deyimler (anlamıyla) ---------- */
    ...[
      "Ağzı kulaklarına varmak: çok sevinmek.", "Burnundan solumak: çok öfkelenmek.", "Etekleri zil çalmak: çok sevinmek.",
      "Göz yummak: görmezden gelmek.", "Kulak vermek: dikkatle dinlemek.", "Pireyi deve yapmak: küçük bir şeyi büyütmek.",
      "Taş çatlasa: en fazla, ne olursa olsun.", "Yüreği ağzına gelmek: çok korkmak.", "Ayağına çabuk olmak: işini hızlı yapmak.",
      "Dilinde tüy bitmek: aynı şeyi söylemekten yorulmak.", "El ele vermek: birlikte çalışmak.", "Gözden düşmek: değerini yitirmek.",
      "İpe un sermek: bahaneler uydurmak.", "Kılı kırk yarmak: çok titiz davranmak.", "Nabzına göre şerbet vermek: kişinin hoşuna gidecek şekilde davranmak.",
      "Sudan çıkmış balığa dönmek: ne yapacağını bilememek.", "Tepesi atmak: birden öfkelenmek.", "Üstüne tuz biber ekmek: bir sıkıntıyı artırmak.",
      "Yelkenleri suya indirmek: direnmekten vazgeçmek.", "Zıvanadan çıkmak: kendini kaybedecek kadar öfkelenmek.", "Ağzında bakla ıslanmamak: sır saklayamamak.",
      "Boş vermek: önemsememek.", "Çam devirmek: istemeden kırıcı söz söylemek.", "Dört gözle beklemek: çok istekle beklemek."
    ].map(metin => ({ tur: "deyim", yazar: "Deyim", eser: "Anonim", metin })),

    /* ---------- Halk anlatıları (bu site için yeniden anlatıldı) ---------- */
    { tur: "halk", yazar: "Nasreddin Hoca fıkrası", eser: "Kazan doğurdu (yeniden anlatım)", metin: "Hoca bir gün komşusundan bir kazan ödünç almış. Birkaç gün sonra kazanı geri verirken içine küçük bir tencere koymuş. Komşu şaşırıp sormuş: Bu tencere de ne? Hoca da senin kazan doğurdu demiş. Komşu sevinmiş ve tencereyi almış. Bir süre sonra Hoca kazanı yine istemiş ama bu kez geri getirmemiş. Komşu kapıya gelip kazanını sorunca Hoca üzgün bir yüzle kazanın öldüğünü söylemiş. Komşu hiç kazan ölür mü diye bağırınca Hoca sakin sakin cevap vermiş: Doğurduğuna inandın da öldüğüne neden inanmıyorsun?" },
    { tur: "halk", yazar: "Nasreddin Hoca fıkrası", eser: "Ye kürküm ye (yeniden anlatım)", metin: "Hoca bir düğüne eski giysileriyle gitmiş. Kimse yüzüne bakmamış, sofrada ona yer bile göstermemişler. Hoca sessizce evine dönmüş, en güzel kürkünü giyip yeniden düğüne gelmiş. Bu kez herkes ayağa kalkmış, onu sofranın başına oturtmuşlar. Yemek gelince Hoca kürkünün yenini çorbaya batırıp ye kürküm ye demeye başlamış. Şaşıranlar ne yaptığını sorunca Hoca şöyle demiş: Bu ilgi bana değil kürküme olduğuna göre yemeği de o yesin." },
    { tur: "halk", yazar: "Nasreddin Hoca fıkrası", eser: "Göle maya çalmak (yeniden anlatım)", metin: "Hoca bir gün gölün kenarına oturmuş, elindeki kaptan suya yoğurt mayası katıyormuş. Oradan geçen biri ne yaptığını sormuş. Hoca göle maya çalıyorum demiş. Adam gülmüş ve hiç göl maya tutar mı diye sormuş. Hoca da ya tutarsa diye cevap vermiş." },
    { tur: "halk", yazar: "Nasreddin Hoca fıkrası", eser: "Parayı veren düdüğü çalar (yeniden anlatım)", metin: "Hoca pazara gideceği zaman mahallenin çocukları etrafına toplanmış. Her biri ondan bir düdük getirmesini istemiş ama yalnızca bir çocuk düdüğün parasını Hoca'nın eline vermiş. Akşam Hoca pazardan dönünce çocuklar koşup düdüklerini sormuşlar. Hoca cebinden tek bir düdük çıkarıp parayı veren çocuğa uzatmış ve gülümseyerek parayı veren düdüğü çalar demiş." },
    { tur: "halk", yazar: "Nasreddin Hoca fıkrası", eser: "Sen de haklısın (yeniden anlatım)", metin: "Hoca kadılık yaptığı günlerde iki kişi huzuruna gelmiş. Birincisi derdini anlatmış, Hoca dinledikten sonra haklısın demiş. Sonra ikincisi konuşmuş, Hoca onu da dinleyip sen de haklısın demiş. Bunu duyan karısı ikisi birden nasıl haklı olur diye itiraz etmiş. Hoca biraz düşünmüş ve karısına dönüp hanım, sen de haklısın demiş." },
    { tur: "halk", yazar: "Nasreddin Hoca fıkrası", eser: "Eşeğe ters binmek (yeniden anlatım)", metin: "Hoca bir gün öğrencileriyle birlikte camiye giderken eşeğine ters binmiş. Yoldakiler gülüp neden böyle bindiğini sormuşlar. Hoca şöyle açıklamış: Düz binsem öğrencilerime sırtımı dönmüş olurum, onlar önden yürüse bana sırtlarını dönmüş olurlar. Böyle binince hem ben onları görüyorum hem de onlar beni." }
  ]
};

/* Seçim yardımcısı: o = { tur: "" | "edebiyat" | ..., uzunluk: "kisa" | "orta" | "uzun" }
   Döner: { metin, kaynaklar: ["Yazar, Eser", ...] } ya da havuz boşsa null. */
window.alintiSec = function (o) {
  const A = window.ALINTILAR, temiz = s => String(s).toLocaleLowerCase("tr").replace(/['’‘`]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const sinif = n => n <= 90 ? "kisa" : n <= 300 ? "orta" : "uzun";
  const karis = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let havuz = A.metinler.filter(x => !o.tur || x.tur === o.tur);
  let uygun = havuz.filter(x => sinif(temiz(x.metin).length) === o.uzunluk);
  /* Seçilen türde o uzunlukta metin yoksa (ör. atasözünde uzun) kısa metinleri art arda ekle */
  const hedef = { kisa: 200, orta: 300, uzun: 550 }[o.uzunluk] || 200;
  if (!uygun.length) uygun = havuz;
  if (!uygun.length) return null;
  const secim = [];
  let n = 0;
  for (const x of karis(uygun)) {
    secim.push(x); n += temiz(x.metin).length + 1;
    if (o.uzunluk === "uzun" && n > 300 && secim.length === 1 && sinif(n) === "uzun") break;
    if (o.uzunluk === "orta" && n >= 150) break;
    if (n >= hedef) break;
  }
  const kaynaklar = [...new Set(secim.map(x => x.eser && x.eser !== "Anonim" ? x.yazar + ", " + x.eser : x.yazar))];
  return { metin: secim.map(x => x.metin).join(" "), kaynaklar };
};
