/* =====================================================================
   DERS İÇERİĞİ DOSYASI
   Yeni ders, kelime, cümle veya sınav metni eklemek için sadece bu dosya
   düzenlenir. Site kodlarına (uygulama.js) dokunmak gerekmez.

   - "yeni"   : o derste öğretilen yeni tuşlar. Sonraki dersler bu tuşları da kullanır.
   - "tur"    : harf (tuş alıştırması) | kelime | cumle | paragraf
   - "hedef"  : (isteğe bağlı) hedef hız, kelime/dakika. Sadece bilgi olarak gösterilir.
   - "buyuk"  : true ise kelimelerin ilk harfi büyük yazılır (Shift çalışması)
   - "icerir" : cümleler/paragraflar sadece bu işareti içerenlerden seçilir
   - "uzunluk": alıştırmanın yaklaşık karakter sayısı (boşsa 60)
   ===================================================================== */
window.ICERIK = {

  bolumler: [
    { id: "a", onek: "a", baslik: "1. Ana sıra", aciklama: "Parmakların başlangıç yeri. Her şey buradan başlar.",
      dersler: [
        { baslik: "Sol el: A S D F", yeni: "asdf", tur: "harf", ipucu: "Sol elinin parmaklarını A S D F tuşlarına koy: serçe A, yüzük S, orta D, işaret F. F tuşundaki küçük çıkıntıyı parmağınla hisset." },
        { baslik: "Sağ el: J K L Ş", yeni: "jklş", tur: "harf", ipucu: "Sağ elin J K L Ş üzerinde: işaret J, orta K, yüzük L, serçe Ş. J tuşunda da küçük bir çıkıntı var." },
        { baslik: "İki el birlikte", yeni: "", tur: "harf", ipucu: "İki el de ana sırada. Boşluk tuşuna başparmağınla bas. Gözün ekranda olsun." },
        { baslik: "Ana sıra kelimeleri 1", yeni: "", tur: "kelime", ipucu: "Şimdi gerçek kelimeler. Acele etme, doğruluk hızdan önemli." },
        { baslik: "G ve H", yeni: "gh", tur: "harf", ipucu: "İşaret parmakların bir tuş yana uzanır: sol işaret G, sağ işaret H. Sonra ana yerine döner." },
        { baslik: "İ tuşu", yeni: "i", tur: "harf", ipucu: "Sağ serçe parmağın Ş'nin yanındaki İ tuşuna uzanır." },
        { baslik: "Ana sıra kelimeleri 2", yeni: "", tur: "kelime", ipucu: "Ana sıradaki tüm harflerle kelimeler." },
        { baslik: "Ana sıra karışık", yeni: "", tur: "harf", uzunluk: 80, ipucu: "Ana sıra harflerini karışık yaz. Bakmadan yazmaya çalış." },
        { baslik: "Ana sıra akıcılığı", yeni: "", tur: "kelime", uzunluk: 90, ipucu: "Biraz daha uzun bir alıştırma. Ritmini bul: eşit aralıklarla yaz." }
      ]},
    { id: "b", onek: "b", baslik: "2. Üst sıra", aciklama: "Parmaklar yukarı uzanır, her seferinde ana sıraya döner.",
      dersler: [
        { baslik: "E ve R", yeni: "er", tur: "harf", ipucu: "E'ye sol orta, R'ye sol işaret parmağı uzanır. Her tuştan sonra ana sıraya dön." },
        { baslik: "T ve Y", yeni: "ty", tur: "harf", ipucu: "T'yi sol işaret, Y'yi sağ işaret parmağı basar." },
        { baslik: "U ve ı", yeni: "uı", tur: "harf", ipucu: "U'yu sağ işaret, noktasız ı'yı sağ orta parmak basar." },
        { baslik: "O ve P", yeni: "op", tur: "harf", ipucu: "O'yu sağ yüzük, P'yi sağ serçe parmak basar." },
        { baslik: "Q ve W", yeni: "qw", tur: "harf", ipucu: "Q'yu sol serçe, W'yu sol yüzük parmağı basar." },
        { baslik: "Ğ ve Ü", yeni: "ğü", tur: "harf", ipucu: "Sağ serçe parmağın sağa doğru Ğ ve Ü'ye uzanır." },
        { baslik: "Üst sıra kelimeleri 1", yeni: "", tur: "kelime", ipucu: "Üst ve ana sıra harfleriyle kelimeler." },
        { baslik: "Üst sıra kelimeleri 2", yeni: "", tur: "kelime", uzunluk: 90, ipucu: "Daha uzun bir kelime çalışması." },
        { baslik: "Üst sıra cümleleri", yeni: "", tur: "cumle", ipucu: "İlk cümleler. Boşluk için başparmağını kullanmayı unutma." },
        { baslik: "Üst sıra karışık", yeni: "", tur: "harf", uzunluk: 90, ipucu: "Üst ve ana sıra harfleri karışık." }
      ]},
    { id: "c", onek: "c", baslik: "3. Alt sıra", aciklama: "Parmaklar aşağı iner. Böylece tüm harfler tamamlanır.",
      dersler: [
        { baslik: "C ve V", yeni: "cv", tur: "harf", ipucu: "C'ye sol orta, V'ye sol işaret parmağı aşağı iner." },
        { baslik: "B ve N", yeni: "bn", tur: "harf", ipucu: "B'yi sol işaret, N'yi sağ işaret parmağı basar." },
        { baslik: "M, Ö, Ç", yeni: "möç", tur: "harf", ipucu: "M sağ işaret, Ö sağ orta, Ç sağ yüzük parmağıyla basılır." },
        { baslik: "Z ve X", yeni: "zx", tur: "harf", ipucu: "Z'yi sol serçe, X'i sol yüzük parmağı basar." },
        { baslik: "Alt sıra kelimeleri", yeni: "", tur: "kelime", ipucu: "Alt sıra harfleriyle kelimeler." },
        { baslik: "Tüm harfler: kelimeler", yeni: "", tur: "kelime", uzunluk: 100, ipucu: "Artık tüm harfler elinin altında." },
        { baslik: "Tüm harfler: cümleler", yeni: "", tur: "cumle", uzunluk: 100, ipucu: "Cümlelerle devam. Ekrana bak, klavyeye değil." },
        { baslik: "Tüm harfler: paragraf", yeni: "", tur: "paragraf", uzunluk: 220, ipucu: "İlk uzun metnin. Sakin ve düzenli yaz." }
      ]},
    { id: "d", onek: "d", baslik: "4. Büyük harf ve noktalama", aciklama: "Shift tuşu, nokta ve virgül. Gerçek metinler için şart.",
      dersler: [
        { baslik: "Büyük harf: sağ Shift", yeni: "", tur: "kelime", buyuk: true, ipucu: "Sol elle yazacağın büyük harflerde SAĞ Shift'i serçenle bas. Sağ elle yazacağın harflerde SOL Shift'i kullan." },
        { baslik: "Cümle başı büyük harf", yeni: "", tur: "cumle", icerir: ".", ipucu: "Cümleler büyük harfle başlar, nokta ile biter. Nokta tuşuna sağ serçeyle bas." },
        { baslik: "Virgül", yeni: "", tur: "cumle", icerir: ",", ipucu: "Virgül ve nokta işaretlerini içeren cümleler." },
        { baslik: "Noktalamalı cümleler", yeni: "", tur: "cumle", uzunluk: 140, icerir: ",", ipucu: "Büyük harf, virgül ve nokta birlikte." },
        { baslik: "Noktalamalı paragraf", yeni: "", tur: "paragraf", uzunluk: 260, ipucu: "Gerçek bir metin gibi. Büyük harflere ve noktalamaya dikkat." }
      ]},
    { id: "e", onek: "e", baslik: "5. Rakamlar", aciklama: "Üst sıradaki sayı tuşları.",
      dersler: [
        { baslik: "1 2 3", yeni: "123", tur: "harf", ipucu: "1'i sol serçe, 2'yi sol yüzük, 3'ü sol orta parmak basar." },
        { baslik: "4 5 6", yeni: "456", tur: "harf", ipucu: "4 ve 5'i sol işaret, 6'yı sağ işaret parmak basar." },
        { baslik: "7 8 9 0", yeni: "7890", tur: "harf", ipucu: "7'yi sağ işaret, 8'i sağ orta, 9'u sağ yüzük, 0'ı sağ serçe basar." },
        { baslik: "Rakamlar karışık", yeni: "", tur: "harf", uzunluk: 80, ipucu: "Tüm rakamlar karışık." },
        { baslik: "Rakamlı cümleler", yeni: "", tur: "cumle", icerir: "0123456789", uzunluk: 120, ipucu: "Tarih, saat ve sayı içeren cümleler." }
      ]},
    { id: "h", onek: "h", baslik: "6. Hız ve akıcılık", aciklama: "Artık hız zamanı. Doğruluğu koruyarak hızlan.", serbest: true,
      dersler: [
        { baslik: "Kısa cümleler", yeni: "", tur: "cumle", uzunluk: 140, hedef: 15, ipucu: "Hedef: dakikada 15 kelime, hatasız." },
        { baslik: "Orta cümleler", yeni: "", tur: "cumle", uzunluk: 180, hedef: 20, ipucu: "Hedef: dakikada 20 kelime." },
        { baslik: "Kelime sprinti", yeni: "", tur: "kelime", uzunluk: 200, hedef: 25, ipucu: "Tek tek kelimeler, tek bir akışta." },
        { baslik: "Paragraf 1", yeni: "", tur: "paragraf", uzunluk: 300, hedef: 25, ipucu: "Uzun metinde ritmini koru." },
        { baslik: "Paragraf 2", yeni: "", tur: "paragraf", uzunluk: 380, hedef: 30, ipucu: "Hedef: dakikada 30 kelime." },
        { baslik: "Paragraf 3", yeni: "", tur: "paragraf", uzunluk: 450, hedef: 35, ipucu: "Hedef: dakikada 35 kelime." },
        { baslik: "Uzun metin 1", yeni: "", tur: "paragraf", uzunluk: 600, hedef: 40, ipucu: "Sınav temposuna hazırlık. Dayanıklılık çalışması." },
        { baslik: "Uzun metin 2", yeni: "", tur: "paragraf", uzunluk: 800, hedef: 40, ipucu: "Daha uzun metin. Hata yapmadan devam et." }
      ]}
  ],

  /* Seviye tespitinden sonra hangi dersten başlanacağı (büyükten küçüğe bakılır).
     wpm = dakikadaki kelime, acc = doğruluk yüzdesi, id = başlanacak dersin kodu */
  seviyeler: [
    { wpm: 32, acc: 92, id: "h1", ad: "İleri" },
    { wpm: 22, acc: 88, id: "d1", ad: "Orta üstü" },
    { wpm: 14, acc: 85, id: "c1", ad: "Orta" },
    { wpm: 8,  acc: 80, id: "b1", ad: "Temel" },
    { wpm: 0,  acc: 0,  id: "a1", ad: "Başlangıç" }
  ],

  /* Zabıt katipliği sınav provaları. Süre dakika cinsindendir.
     "hedefNet": geçer net hız (kelime/dakika). Gerçek sınav şartnamesine bakıp doldur; boşsa gösterilmez. */
  zabit: {
    sureDakika: 5,
    hedefNet: null,
    provalar: [
      { baslik: "Prova 1", metinler: [0, 1, 2] },
      { baslik: "Prova 2", metinler: [3, 4, 5] },
      { baslik: "Prova 3", metinler: [2, 5, 1, 4] }
    ],
    metinler: [
      "Mahkeme heyeti, duruşmanın açılmasından sonra taraf vekillerinin hazır bulunduğunu tespit etmiş ve dosyadaki eksik evrakların tamamlanması için ilgili kuruma yazı yazılmasına karar vermiştir. Duruşma, bir sonraki oturumda tanıkların dinlenmesi amacıyla ertelenmiştir. Karar, hazır bulunanların yüzüne karşı açıkça okunmuştur.",
      "Zabıt katibi, duruşma sırasında söylenen sözleri eksiksiz ve doğru biçimde yazıya geçirmekle yükümlüdür. Tutanakta tarih, saat, yer ve hazır bulunan kişilerin adları açıkça belirtilir. Yazım hatası ve eksiklik, belgenin güvenilirliğini azaltacağından her satır dikkatle kontrol edilmelidir.",
      "Dilekçede belirtilen taleplerin değerlendirilmesi sonucunda, davalı tarafın savunmasını sunması için kendisine on beş günlük süre verilmiştir. Bu süre içinde cevap verilmezse, dosya mevcut belgelere göre incelenerek karara bağlanacaktır. Tebligat işlemleri, kanunda belirtilen usule uygun olarak yapılmıştır.",
      "Sanık, kendisine yöneltilen suçlamayı kabul etmediğini, olay günü evinde bulunduğunu ve komşularının bunu doğrulayabileceğini söylemiştir. Tanık olarak dinlenen kişi ise sanığı o gün sokakta gördüğünü belirtmiştir. Çelişkili ifadelerin giderilmesi için ek bir keşif yapılmasına karar verilmiştir.",
      "Kurumumuza yapılan başvurular, gelen evrak defterine kaydedilir ve ilgili birime havale edilir. Başvuru sahibine, işlemin hangi aşamada olduğu konusunda bilgi verilir. Eksik belge bulunması halinde, başvurana yazılı bildirim yapılarak tamamlaması için makul bir süre tanınır.",
      "Duruşma salonunda sessizlik sağlandıktan sonra hâkim, oturumu açtığını bildirmiş ve tarafların kimlik bilgilerini sormuştur. Katip, söylenenleri tutanağa geçirmiş, imza için hazır bulunanlara okumuştur. İtiraz olmaması üzerine tutanak, hâkim ve katip tarafından imzalanarak dosyaya konulmuştur."
    ]
  },

  /* Seviye tespiti metni */
  seviyeMetni: "Sabah erken kalkıp kahvaltı yaptım ve işe gitmek için yola çıktım. Hava güzeldi, sokaklar sakindi. Akşam eve dönünce biraz kitap okudum.",

  kelimeler: (
    "ad as al ak ek il ev el er et ey at ay ah aş de da ne ni no ok on ot oy ol öl ön öz üç ün üst ya yer yol yüz yıl yaz yıldız yürek yaş yağ yok yan yağmur " +
    "ağ ağaç aç ara arı arka ayak aile asla asker baba bana bak bal bir bu bul bin boy ben beş bütün cam can cep çay çok çocuk çiçek dal dağ dün dost dil diş elma ekmek " +
    "ses sen sev sol son su süt süre saat sabah sakin salon sarı sepet şeker şehir şarkı şu şans taş tat tek ter ton top tuz uç un uzun usta umut ufuk ulus ucuz vapur var ver ve yaprak zaman zil zor zeki " +
    "kalem kitap kapı kelime kedi köpek kulak kol kuş kum kız kavun fil fırın fikir fark fasulye göz gül gün güneş gece geç gel git hava hep her hız hayat halı harf ışık ılık ısı iki ilk iş içi ince inek ip irmak " +
    "lale lamba limon lokma mavi masa mutlu müzik mum muz nar nehir not oda okul orman otuz ödev öğle ördek pembe para pazar pil pul rüzgar renk resim radyo sınıf soru söz tarla tavuk toprak çanta çatı çorba çeşme " +
    "alfa sala kafa kala fal sal kal kas fas saf dar kar lafa salsa kalas dalga kaş şal şalgam alkış kılıç fındık dikkat kahve şiş sis kış dış " +
    "dede deli dere dört eşek eski eşya fare fide gaga gece gelir gerek hasta hatta hesap hedef hisse jeton kader kağıt kahraman kale kamera kapak karar kasa kazan kemer kesin kıyı kira kısa kural " +
    "labirent lastik lise maç madde makas meydan meyve merak mesaj mutfak nokta numara nüfus okyanus olay öğrenci öğretmen önemli örnek özel paket pamuk pencere perde piyasa polis problem rakam rapor " +
    "sahil salata sanat savaş sayfa sebze sevgi sınır sıcak sigorta sokak sorun spor tablo takvim tatil telefon temiz tiyatro tören trafik uçak uyku ülke ürün vazo vergi yarın yazar yemek yıldırım yönetim " +
    "zabıt katip mahkeme dosya karar tutanak dilekçe duruşma hâkim savcı avukat tanık ifade kanun madde belge imza süre başvuru kurum evrak defter sınav klavye parmak harf hız doğru yanlış alıştırma"
  ).split(" "),

  cumleler: [
    "Bugün hava çok güzel.", "Kitap okumak bana huzur verir.", "Her gün biraz çalışırsan hızlı yazarsın.",
    "Sabah erken kalkıp çay içtim.", "Küçük adımlar büyük başarılar getirir.", "Ekrana bak, klavyeye değil.",
    "Parmaklarım ana sırada bekler.", "Güneş doğdu ve kuşlar öttü.", "Yavaş yaz, ama hatasız yaz.",
    "Öğrenmek için hiç geç değil.", "Bir bardak sıcak süt iç.", "Denize doğru yürüyelim.",
    "Akşam yemeğinde çorba ve salata var.", "Kedim pencerenin önünde uyuyor.", "Dün akşam arkadaşımla sinemaya gittik.",
    "Okul bahçesinde çocuklar top oynuyor.", "Tatilde dağlara gitmeyi çok seviyorum.", "Annem bana güzel bir kazak ördü.",
    "Sabırlı olursan her şeyi öğrenebilirsin.", "Kapıyı çaldım, ama kimse açmadı.", "Hava soğuk, bu yüzden montumu giydim.",
    "Pazardan elma, armut ve üzüm aldım.", "Toplantı yarın saat dokuzda başlayacak.", "Mektubu zarfa koyup postaneye götürdüm.",
    "Gökyüzü bugün masmavi, hiç bulut yok.", "Bu yemeğin tarifini bana da verir misin?", "Lütfen kapıyı yavaşça kapat.",
    "Yazı yazarken omuzlarını gevşek tut.", "Doğru yazmak, hızlı yazmaktan önemlidir.", "Nehrin kenarında uzun bir yürüyüş yaptık.",
    "Çocuklar bahçede saklambaç oynadı.", "Eski bir fotoğraf albümü buldum.", "Kütüphanede sessizce ders çalıştım.",
    "Müzik dinlerken kendimi çok rahat hissediyorum.", "Ağaçların yaprakları sonbaharda dökülür.", "Dün gece çok güzel bir rüya gördüm.",
    "Ali, Ayşe ve Mehmet pazar günü piknik yapacak.", "Kahvaltıda peynir, zeytin, domates ve yumurta yedik.", "Sınav öncesinde iyi uyumak çok önemlidir.",
    "İstanbul, Ankara ve İzmir Türkiye'nin büyük şehirleridir.", "Kitabı bitirdikten sonra, arkadaşıma ödünç verdim.", "Dikkatli ol, çünkü yol kaygan.",
    "Saat 08.30'da evden çıktım.", "Toplam 25 kitabım ve 12 dergim var.", "Konser 15 Mayıs 2025 tarihinde yapılacak.",
    "Otobüs 7 numaralı hattan geçiyor.", "Sınıfta 30 öğrenci ve 2 öğretmen vardı.", "Faturayı 10 gün içinde ödemem gerekiyor.",
    "Her gün 20 dakika yazı yazmayı alıştırma yaptım.", "Depoda 150 kutu ve 48 koli bulunuyor.", "Doğum günü 3 Haziran'da kutlanacak.",
    "Dosyadaki belgeler eksiksiz olarak teslim edilmiştir.", "Başvurular, yarın saat 17.00'ye kadar kabul edilecektir.",
    "Karar, oy birliğiyle alınmış ve tutanağa geçirilmiştir.", "Yeni dönem dersleri, 9 Eylül'de başlayacak.",
    "Elif, kitaplığa yeni bir raf taktı.", "Köyde sabahları horoz sesiyle uyanırız.", "Sessiz ve sakin bir akşam geçirdik.",
    "Güzel bir kahve, iyi bir sohbet, sıcak bir ev.", "Sorular zor değildi, ama zaman çok kısaydı."
  ],

  paragraflar: [
    "Düzenli çalışmak, hızlı yazmanın en önemli anahtarıdır. Her gün yirmi dakika alıştırma yapan biri, birkaç hafta içinde klavyeye bakmadan yazmaya başlar. Önemli olan acele etmemek ve her harfi doğru parmakla basmaktır.",
    "Sabahın erken saatlerinde şehir henüz uyanmamıştı. Sokak lambaları yavaşça sönüyor, fırının önünde taze ekmek kokusu yayılıyordu. Birkaç kişi kapının önünde sırada bekliyor, sessizce günün planını düşünüyordu.",
    "Kitaplar, insanı başka dünyalara götüren en güzel yolculuk araçlarıdır. Bir sayfa çevirdiğinde yeni bir şehir, yeni bir insan ve yeni bir fikirle karşılaşırsın. Okumak, yazmak ve öğrenmek birbirini tamamlayan alışkanlıklardır.",
    "Sağlıklı beslenmek için sebze ve meyveyi her gün tüketmek gerekir. Bol su içmek, düzenli uyumak ve hareket etmek de en az yemek kadar önemlidir. Küçük alışkanlıklar zamanla büyük değişimlere dönüşür.",
    "Dağların arasında kalan küçük köyde yaşam çok yavaş akıyordu. İnsanlar sabah erkenden tarlaya çıkar, akşam olunca ateşin etrafında toplanırdı. Çocuklar, yaz boyunca derenin kenarında oynar, kışın karda kayardı.",
    "Teknoloji, hayatımızı kolaylaştırırken bize yeni sorumluluklar da yüklüyor. Bilgiye çok hızlı ulaşabiliyoruz, ama doğru bilgiyi ayırt etmek hâlâ bizim görevimiz. Bu yüzden dikkatli okumak ve düşünmek her zamankinden daha değerli.",
    "Gece yarısına doğru yağmur şiddetini artırdı. Camlara vuran damlaların sesi, odadaki sessizliği doldurdu. Masanın üzerindeki lambanın ışığında kitabın son sayfalarını okudum ve derin bir nefes alıp gözlerimi kapattım."
  ]
};
