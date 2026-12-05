/* =====================================================================
   icerik.js  -  GENİŞLETİLMİŞ İÇERİK (dersler.js ile AYNI biçim)
   index.html önce bu dosyayı yükler; varsa dersler.js yerine bu kullanılır.
   Biçim ve alanların anlamı dersler.js'in başındaki yorumdadır:
     bolumler[] > dersler[]  {baslik, yeni, tur(harf|kelime|cumle|paragraf),
                              ipucu, hedef, uzunluk, buyuk, icerir}
     seviyeler[], zabit{}, seviyeMetni, kelimeler[], cumleler[], paragraflar[]
   Ekler (sitenin okumadığı, istenirse ileride bağlanabilecek alanlar):
     zabit.bilgi           : kaynaklar, sınav kuralları, BELİRSİZ noktalar
     zabit.hedefNetOnerilen: resmî olmayan hedef (30 k/dk = 3 dk'da 90 kelime)
     pratikKategorileri[]  : kategorili serbest pratik metinleri

   ÖNEMLİ KURAL (sitenin metin üretimi): cümle/paragraf/kelime havuzlarından
   yalnızca o derse kadar öğrenilmiş harflerle yazılabilenler seçilir. Bu
   yüzden havuzlar bol ve çeşitli tutuldu; yeni içerik eklemek için ilgili
   listeye madde eklemek yeterlidir.

   TÜM METİNLER ÖZGÜN YAZILMIŞTIR.
   ===================================================================== */
window.ICERIK = {

  bolumler: [
    { id: "a", onek: "a", baslik: "1. Ana sıra", aciklama: "Parmakların başlangıç yeri. Her şey buradan başlar.",
      dersler: [
        { baslik: "Sol el: A S D F", yeni: "asdf", tur: "harf", bilgi: "Sandalyede dik otur, ayakların yerde olsun; dirsekler yaklaşık 90 derece, bilekler masaya yaslanmasın. Parmak uçların ana sıradaki tuşların üstünde dursun. Her alıştırmada hedefimiz hız değil, doğru parmakla, eşit ritimle yazmaktır.", ipucu: "Sol elinin parmaklarını A S D F tuşlarına koy: serçe A, yüzük S, orta D, işaret F. F tuşundaki küçük çıkıntıyı hisset." },
        { baslik: "Sağ el: J K L Ş", yeni: "jklş", tur: "harf", ipucu: "Sağ elin J K L Ş üzerinde: işaret J, orta K, yüzük L, serçe Ş. J tuşunda da küçük bir çıkıntı var." },
        { baslik: "İki el birlikte", yeni: "", tur: "harf", bilgi: "Boşluk tuşuna her zaman bir başparmakla bas. Tuşlara aynı güçte ve eşit aralıklarla bas: ritmik yazmak, hızlı ama hatalı yazmaktan daha çabuk gelişir.", ipucu: "İki el de ana sırada. Boşluk tuşuna başparmağınla bas. Gözün ekranda olsun." },
        { baslik: "Ana sıra kelimeleri 1", yeni: "", tur: "kelime", ipucu: "Gerçek kelimeler. Acele etme, doğruluk hızdan önemlidir." },
        { baslik: "G ve H", yeni: "gh", tur: "harf", ipucu: "İşaret parmakların bir tuş yana uzanır: sol işaret G, sağ işaret H. Sonra ana yerine döner." },
        { baslik: "İ tuşu", yeni: "i", tur: "harf", ipucu: "Sağ serçe parmağın Ş'nin yanındaki İ tuşuna uzanır." },
        { baslik: "Ana sıra kelimeleri 2", yeni: "", tur: "kelime", ipucu: "Ana sıradaki tüm harflerle kelimeler." },
        { baslik: "Ana sıra karışık", yeni: "", tur: "harf", uzunluk: 80, ipucu: "Ana sıra harflerini karışık yaz. Bakmadan yazmaya çalış." },
        { baslik: "Ana sıra akıcılığı", yeni: "", tur: "kelime", uzunluk: 90, ipucu: "Biraz daha uzun alıştırma. Ritmini bul: eşit aralıklarla yaz." },
        { baslik: "Ana sıra pekiştirme", yeni: "", tur: "kelime", uzunluk: 130, hedef: 8, kapi: true, ipucu: "Üst sıraya geçmeden önce son tur. Hedef: dakikada 8 kelime, hatasız." },
        { id: "a11", baslik: "Zayıf tuş turu", yeni: "", tur: "kelime", zayif: true, uzunluk: 100, ipucu: "Bu derste çalışma geçmişine göre en çok hata yaptığın tuşlar öne çıkar. Hatalı tuşta durup düşün, sonra devam et." }
      ]},
    { id: "b", onek: "b", baslik: "2. Üst sıra", aciklama: "Parmaklar yukarı uzanır, her seferinde ana sıraya döner.",
      dersler: [
        { baslik: "E ve R", yeni: "er", tur: "harf", bilgi: "Üst sıraya uzanan parmak tuşa bastıktan sonra HEMEN ana sıradaki yerine dönsün. Bu alışkanlık sonraki tüm derslerin temelidir. Yanlış tuşa basarsan yavaşla, tahmin etme.", ipucu: "E'ye sol orta, R'ye sol işaret parmağı uzanır. Her tuştan sonra ana sıraya dön." },
        { baslik: "T ve Y", yeni: "ty", tur: "harf", ipucu: "T'yi sol işaret, Y'yi sağ işaret parmağı basar." },
        { baslik: "U ve ı", yeni: "uı", tur: "harf", ipucu: "U'yu sağ işaret, noktasız ı'yı sağ orta parmak basar. İ ile ı farklı tuşlardır." },
        { baslik: "O ve P", yeni: "op", tur: "harf", ipucu: "O'yu sağ yüzük, P'yi sağ serçe parmak basar." },
        { baslik: "Q ve W", yeni: "qw", tur: "harf", ipucu: "Q'yu sol serçe, W'yu sol yüzük parmağı basar. Türkçede az kullanılırlar." },
        { baslik: "Ğ ve Ü", yeni: "ğü", tur: "harf", ipucu: "Sağ serçe parmağın sağa doğru Ğ ve Ü'ye uzanır." },
        { baslik: "Üst sıra kelimeleri 1", yeni: "", tur: "kelime", ipucu: "Üst ve ana sıra harfleriyle kelimeler." },
        { baslik: "Üst sıra kelimeleri 2", yeni: "", tur: "kelime", uzunluk: 90, ipucu: "Daha uzun bir kelime çalışması." },
        { baslik: "Üst sıra karışık", yeni: "", tur: "harf", uzunluk: 90, ipucu: "Üst ve ana sıra harfleri karışık." },
        { baslik: "Üst sıra akıcılığı", yeni: "", tur: "kelime", uzunluk: 130, hedef: 10, kapi: true, ipucu: "Hedef: dakikada 10 kelime. Her tuştan sonra parmağı yerine getir." }
      ]},
    { id: "c", onek: "c", baslik: "3. Alt sıra", aciklama: "Parmaklar aşağı iner. Böylece tüm harfler tamamlanır.",
      dersler: [
        { baslik: "C ve V", yeni: "cv", tur: "harf", bilgi: "Alt sıraya uzanırken elini oynatma, yalnızca parmağını kıvır. Elin kıpırdıyorsa yavaşla.", ipucu: "C'ye sol orta, V'ye sol işaret parmağı aşağı iner." },
        { baslik: "B ve N", yeni: "bn", tur: "harf", ipucu: "B'yi sol işaret, N'yi sağ işaret parmağı basar." },
        { baslik: "M ve Ö", yeni: "mö", tur: "harf", ipucu: "M sağ işaret, Ö sağ orta parmakla basılır." },
        { baslik: "Ç", yeni: "ç", tur: "harf", ipucu: "Ç, sağ yüzük parmağıyla basılır." },
        { baslik: "Z ve X", yeni: "zx", tur: "harf", ipucu: "Z'yi sol serçe, X'i sol yüzük parmağı basar." },
        { baslik: "Alt sıra kelimeleri", yeni: "", tur: "kelime", ipucu: "Alt sıra harfleriyle kelimeler." },
        { baslik: "Tüm harfler: kelimeler", yeni: "", tur: "kelime", uzunluk: 100, ipucu: "Artık tüm harfler elinin altında." },
        { baslik: "Tüm harfler: cümleler", yeni: "", tur: "cumle", uzunluk: 100, ipucu: "Cümlelerle devam. Ekrana bak, klavyeye değil." },
        { baslik: "Tüm harfler: paragraf", yeni: "", tur: "paragraf", uzunluk: 220, ipucu: "İlk uzun metnin. Sakin ve düzenli yaz." },
        { baslik: "Tüm harfler: akıcılık", yeni: "", tur: "cumle", uzunluk: 160, hedef: 12, kapi: true, ipucu: "Hedef: dakikada 12 kelime." },
        { id: "c11", baslik: "Zayıf tuş turu", yeni: "", tur: "kelime", zayif: true, uzunluk: 120, ipucu: "Zayıf tuşların öne çıktığı tekrar. Aralıklı tekrar bilgiyi kalıcı yapar." }
      ]},
    { id: "d", onek: "d", baslik: "4. Türkçe karakterler", aciklama: "ç ş ğ ü ö ı: Türkçe yazıda en çok hata yapılan harfler.",
      dersler: [
        { baslik: "ı ve i farkı", yeni: "", tur: "cumle", icerir: "ı", uzunluk: 110, bilgi: "Türkçe Q klavyede noktalı i ana sırada (sağ serçe), noktasız ı üst sırada (sağ orta parmak) bulunur. Bu iki tuşu karıştırmak en sık yapılan hatadır; kelimeyi okurken hangisi olduğuna dikkat et.", ipucu: "i sağ serçeyle, ı sağ orta parmakla basılır. Karıştırma!" },
        { baslik: "ç ve ş", yeni: "çş", tur: "cumle", icerir: "çş", uzunluk: 110, ipucu: "ş sağ serçe (ana sıra), ç sağ yüzük (alt sıra)." },
        { baslik: "ğ, ü, ö", yeni: "ğüö", tur: "cumle", icerir: "ğüö", uzunluk: 110, ipucu: "ğ ve ü sağ serçeye, ö sağ orta parmağa aittir." },
        { baslik: "Türkçe karakter kelimeleri", yeni: "", tur: "cumle", icerir: "çşğüöı", uzunluk: 140, ipucu: "Tüm Türkçe karakterler birlikte." },
        { baslik: "Türkçe karakter paragrafı", yeni: "", tur: "paragraf", icerir: "çşğüöı", uzunluk: 240, hedef: 14, kapi: true, ipucu: "Hedef: dakikada 14 kelime." }
      ]},
    { id: "e", onek: "e", baslik: "5. Büyük harf ve noktalama", aciklama: "Shift tuşu, nokta, virgül ve diğer işaretler. Gerçek metinler için şart.",
      dersler: [
        { baslik: "Büyük harf: sağ Shift", yeni: "", tur: "kelime", buyuk: true, bilgi: "Shift'i hep karşı elin serçesiyle bas ve harfi yazdıktan sonra hemen bırak. Büyük harf yazan elin Shift'e uzanmasın, diğer el yardım etsin.", ipucu: "Sol elle yazacağın büyük harflerde SAĞ Shift'i serçenle bas. Sağ elle yazacağın harflerde SOL Shift'i kullan." },
        { baslik: "Büyük harf: kelimeler", yeni: "", tur: "kelime", buyuk: true, uzunluk: 100, ipucu: "Her kelime büyük harfle. Shift'i bırakmayı unutma." },
        { baslik: "Cümle başı büyük harf", yeni: "", tur: "cumle", icerir: ".", ipucu: "Cümleler büyük harfle başlar, nokta ile biter. Nokta tuşuna sağ serçeyle bas." },
        { baslik: "Virgül", yeni: "", tur: "cumle", icerir: ",", ipucu: "Virgül ve nokta işaretlerini içeren cümleler." },
        { baslik: "Soru ve ünlem", yeni: "", tur: "cumle", icerir: "?!", uzunluk: 110, ipucu: "Soru işareti ve ünlem için Shift gerekir." },
        { baslik: "Tırnak, iki nokta, kesme", yeni: "", tur: "cumle", icerir: "\":'", uzunluk: 120, ipucu: "Tırnak ve kesme işaretlerinin yerini ekrandaki klavye çiziminden takip et; bu tuşlarda Shift gerekebilir." },
        { baslik: "Noktalamalı cümleler", yeni: "", tur: "cumle", uzunluk: 140, icerir: ",", ipucu: "Büyük harf, virgül ve nokta birlikte." },
        { baslik: "Noktalamalı paragraf", yeni: "", tur: "paragraf", uzunluk: 260, hedef: 15, kapi: true, ipucu: "Gerçek bir metin gibi. Büyük harflere ve noktalamaya dikkat." },
        { id: "e9", baslik: "Zayıf tuş turu", yeni: "", tur: "cumle", zayif: true, uzunluk: 140, ipucu: "Zayıf tuşlar cümle içinde. Hata yaptığın tuşlarda yavaşla." }
      ]},
    { id: "f", onek: "f", baslik: "6. Rakamlar", aciklama: "Üst sıradaki sayı tuşları.",
      dersler: [
        { baslik: "1 2 3", yeni: "123", tur: "harf", ipucu: "1'i sol serçe, 2'yi sol yüzük, 3'ü sol orta parmak basar." },
        { baslik: "4 5 6", yeni: "456", tur: "harf", ipucu: "4 ve 5'i sol işaret, 6'yı sağ işaret parmak basar." },
        { baslik: "7 8 9 0", yeni: "7890", tur: "harf", ipucu: "7'yi sağ işaret, 8'i sağ orta, 9'u sağ yüzük, 0'ı sağ serçe basar." },
        { baslik: "Rakamlar karışık", yeni: "", tur: "harf", uzunluk: 80, ipucu: "Tüm rakamlar karışık." },
        { baslik: "Rakamlı cümleler", yeni: "", tur: "cumle", icerir: "0123456789", uzunluk: 120, ipucu: "Tarih, saat ve sayı içeren cümleler." },
        { baslik: "Rakamlı paragraf", yeni: "", tur: "paragraf", icerir: "0123456789", uzunluk: 220, hedef: 15, kapi: true, ipucu: "Sayılar metin içinde: rakamdan harfe dönüşte parmağın yerine dön." }
      ]},
    { id: "g", onek: "g", baslik: "7. Bakmadan yazma", aciklama: "Parmak hafızasını oturtma. İstersen Ayarlar'dan klavye çizimini kapat.",
      dersler: [
        { baslik: "Zayıf parmaklar: serçeler", yeni: "qazşpğü", tur: "harf", uzunluk: 100, bilgi: "Bu bölümde klavye çizimini kapatmayı dene (Ayarlar). Tuşu bulamazsan bakma: tahmin et, hata yaparsan yaptığın hatadan öğren. Parmak hafızası bu sıkıntıdan oluşur.", ipucu: "Serçe parmaklar en zayıf parmaklardır. Yavaş ve doğru yaz." },
        { baslik: "Zayıf parmaklar: yüzükler", yeni: "wsxolç", tur: "harf", uzunluk: 100, ipucu: "Yüzük parmakların tuşları. Parmağı tuşa indirip yerine geri çıkar." },
        { baslik: "Sol el harfleri", yeni: "qwertasdfgzxcvb", tur: "harf", uzunluk: 110, ipucu: "Yalnızca sol elin harfleri." },
        { baslik: "Sağ el harfleri", yeni: "yuıopğühjklşinmöç", tur: "harf", uzunluk: 110, ipucu: "Yalnızca sağ elin harfleri." },
        { baslik: "Rastgele harf akışı", yeni: "", tur: "harf", uzunluk: 140, ipucu: "Anlamsız harf dizileri: yalnızca parmak hafızasını sınar." },
        { baslik: "Bakmadan kelimeler", yeni: "", tur: "kelime", uzunluk: 140, hedef: 18, kapi: true, ipucu: "Gözün yalnızca ekranda. Hedef: dakikada 18 kelime." },
        { baslik: "Bakmadan cümleler", yeni: "", tur: "cumle", uzunluk: 160, hedef: 20, kapi: true, ipucu: "Klavye çizimini kapatıp dene." },
        { baslik: "Bakmadan paragraf", yeni: "", tur: "paragraf", uzunluk: 280, hedef: 22, kapi: true, ipucu: "Ayarlar'dan klavye çizimini kapat. Hedef: dakikada 22 kelime." },
        { id: "g9", baslik: "Zayıf tuş turu", yeni: "", tur: "cumle", zayif: true, uzunluk: 160, ipucu: "Hız bölümüne geçmeden son tekrar: en zayıf tuşlarına odaklan." }
      ]},
    { id: "h", onek: "h", baslik: "8. Hız ve akıcılık", aciklama: "Artık hız zamanı. Doğruluğu koruyarak hızlan.", serbest: true,
      dersler: [
        { baslik: "Kısa cümleler", yeni: "", tur: "cumle", uzunluk: 140, hedef: 15, bilgi: "Yazarken gözün bir sonraki kelimede olsun, şu an yazdığında değil. Hızlı yazanlar parmaklarını sırayla, birbirine bindirerek kullanır; bu, eşit ritim ve doğrulukla kendiliğinden gelir.", ipucu: "Hedef: dakikada 15 kelime, hatasız." },
        { baslik: "Orta cümleler", yeni: "", tur: "cumle", uzunluk: 180, hedef: 20, ipucu: "Hedef: dakikada 20 kelime." },
        { baslik: "Kelime sprinti", yeni: "", tur: "kelime", uzunluk: 200, hedef: 25, ipucu: "Tek tek kelimeler, tek bir akışta." },
        { baslik: "Paragraf 1", yeni: "", tur: "paragraf", uzunluk: 300, hedef: 25, ipucu: "Uzun metinde ritmini koru." },
        { baslik: "Paragraf 2", yeni: "", tur: "paragraf", uzunluk: 380, hedef: 30, ipucu: "Hedef: dakikada 30 kelime." },
        { baslik: "Paragraf 3", yeni: "", tur: "paragraf", uzunluk: 450, hedef: 35, ipucu: "Hedef: dakikada 35 kelime." },
        { baslik: "Uzun metin 1", yeni: "", tur: "paragraf", uzunluk: 600, hedef: 40, ipucu: "Sınav temposuna hazırlık. Dayanıklılık çalışması." },
        { baslik: "Uzun metin 2", yeni: "", tur: "paragraf", uzunluk: 800, hedef: 40, ipucu: "Daha uzun metin. Hata yapmadan devam et." },
        { baslik: "Uzun metin 3", yeni: "", tur: "paragraf", uzunluk: 1000, hedef: 45, ipucu: "Hedef: dakikada 45 kelime." },
        { baslik: "Uzun metin 4", yeni: "", tur: "paragraf", uzunluk: 1200, hedef: 50, ipucu: "Ciddi düzey: dakikada 50 kelime. Bitirince bakmadan iyi yazıyorsun demektir." }
      ]}
  ],

  /* Seviye tespitinden sonra başlanacak ders (büyükten küçüğe bakılır).
     TAHMİN eşikler: gerçek kullanıcı sonuçlarına göre ayarlanabilir. */
  seviyeler: [
    { wpm: 40, acc: 93, id: "h5", ad: "İleri" },
    { wpm: 30, acc: 92, id: "h1", ad: "İyi" },
    { wpm: 22, acc: 90, id: "g1", ad: "Orta üstü" },
    { wpm: 16, acc: 88, id: "e1", ad: "Orta" },
    { wpm: 11, acc: 85, id: "d1", ad: "Orta altı" },
    { wpm: 6,  acc: 80, id: "b1", ad: "Temel" },
    { wpm: 0,  acc: 0,  id: "a1", ad: "Başlangıç" }
  ],

  /* ===================== ZABIT KATİPLİĞİ PROVASI =====================
     Gerçek sınav (Adalet Bakanlığı, 2025 değerlendirme kriterleri belgesi):
     - Süre 3 dakika; Onparmak Klavye Programı.
     - Metinler TAMAMEN KÜÇÜK HARF, noktalamasız, rakamsız, paragrafsız.
     - Kelime bazlı değerlendirme; 22+ atlanan kelime veya yanlış kelime
       oranı %25'ten fazlaysa başarısız.
     Asgari hız/kelime sayısı resmî belgede YOK (bkz. zabit.bilgi.belirsiz).
     Bu yüzden hedefNet boş bırakıldı; resmî olmayan öneri aşağıdadır.
     Prova metinleri (aşağıda) kurala uygun: küçük harf, noktalamasız.
     "metinler" listesindeki sıra numaraları provalarda kullanılır. */
  zabit: {
    sureDakika: 3,
    hedefNet: null,
    hedefNetOnerilen: 30,
    provalar: [
      { baslik: "Prova 1 (kısa)",   metinler: [0, 1] },
      { baslik: "Prova 2",          metinler: [2, 3] },
      { baslik: "Prova 3",          metinler: [4, 5] },
      { baslik: "Prova 4",          metinler: [6, 7] },
      { baslik: "Prova 5",          metinler: [8, 9] },
      { baslik: "Prova 6",          metinler: [10, 11] },
      { baslik: "Prova 7 (uzun)",   metinler: [1, 3, 5, 7] },
      { baslik: "Prova 8 (uzun)",   metinler: [0, 2, 4, 6, 8] },
      { baslik: "Prova 9 (karışık)", metinler: [11, 9, 7, 5, 3] }
    ],
    metinler: [
      "mahkeme heyeti duruşmanın açılmasından sonra taraf vekillerinin hazır bulunduğunu tespit etmiş ve dosyadaki eksik evrakların tamamlanması için ilgili kuruma yazı yazılmasına karar vermiştir duruşma bir sonraki oturumda tanıkların dinlenmesi amacıyla ertelenmiştir karar hazır bulunanların yüzüne karşı açıkça okunmuştur",
      "zabıt katibi duruşma sırasında söylenen sözleri eksiksiz ve doğru biçimde yazıya geçirmekle yükümlüdür tutanakta tarih saat yer ve hazır bulunan kişilerin adları açıkça belirtilir yazım hatası ve eksiklik belgenin güvenilirliğini azaltacağından her satır dikkatle kontrol edilmelidir",
      "dilekçede belirtilen taleplerin değerlendirilmesi sonucunda davalı tarafın savunmasını sunması için kendisine yeterli süre verilmiştir bu süre içinde cevap verilmezse dosya mevcut belgelere göre incelenerek karara bağlanacaktır tebligat işlemleri kanunda belirtilen usule uygun olarak yapılmıştır",
      "sanık kendisine yöneltilen suçlamayı kabul etmediğini olay günü evinde bulunduğunu ve komşularının bunu doğrulayabileceğini söylemiştir tanık olarak dinlenen kişi ise sanığı o gün sokakta gördüğünü belirtmiştir çelişkili ifadelerin giderilmesi için ek bir keşif yapılmasına karar verilmiştir",
      "kurumumuza yapılan başvurular gelen evrak defterine kaydedilir ve ilgili birime havale edilir başvuru sahibine işlemin hangi aşamada olduğu konusunda bilgi verilir eksik belge bulunması halinde başvurana yazılı bildirim yapılarak tamamlaması için makul bir süre tanınır",
      "duruşma salonunda sessizlik sağlandıktan sonra hakim oturumu açtığını bildirmiş ve tarafların kimlik bilgilerini sormuştur katip söylenenleri tutanağa geçirmiş imza için hazır bulunanlara okumuştur itiraz olmaması üzerine tutanak hakim ve katip tarafından imzalanarak dosyaya konulmuştur",
      "kalem işlerinde düzen en önemli şeydir gelen her evrak önce kaydedilir sonra ilgili dosyaya eklenir eksik belge varsa ilgilisine bildirilir evrakın üzerine geliş tarihi yazılır ve dosya numarası belirtilir dosyalar sıra numarasına göre dolaplara yerleştirilir acil işlemler önceliklidir",
      "tanık salona çağrıldı ve kürsüye geçti başkan kendisine adını soyadını ve mesleğini sordu ardından tanıklığın önemini hatırlattı tanık gerçeği söyleyeceğine dair yemin etti olayın geçtiği günü anlatmaya başladı sorulan her soruya tek tek cevap verdi katip söylenenleri dikkatle yazıya geçirdi ifade bittiğinde tutanak yüksek sesle okundu",
      "şehrin yeni adliye binası geçen ay hizmete açıldı bina çok sayıda salona sahip girişte güvenlik görevlileri herkesi karşılıyor ve gerekli kontrolleri yapıyor birinci katta danışma ve başvuru birimleri bulunuyor ikinci katta ise icra daireleri yer alıyor vatandaşlar için geniş bir bekleme alanı hazırlanmış",
      "kamu hizmeti vatandaşın ihtiyacını karşılamak için yapılan düzenli ve sürekli bir faaliyettir bu hizmeti yürüten kişiler görevlerini tarafsız ve dürüst biçimde yerine getirmelidir her başvuru eşit ilgiyle karşılanmalı hiçbir kimseye ayrıcalık tanınmamalıdır görevliler kurumun kurallarına uyar ve gizliliği gerektiren bilgileri korur",
      "dosya içeriği kimseye açıklanmaz yalnızca yetkili kişilere bilgi verilir kurum içi yazışmalar resmi dille yapılır ve belirlenen süreler içinde cevaplanır hata yapıldığında bu hata gizlenmez derhal amire bildirilir ve düzeltilir böylece hem kurumun güvenilirliği korunur hem de vatandaşın hakkı zarar görmez",
      "duruşma günü yaklaşan dosyaların tebligatları zamanında çıkarılmalıdır katip bu aşamada hata yapmamaya özen gösterir çünkü küçük bir yazım hatası bile ileride büyük bir soruna dönüşebilir her işlem tutanağa doğru ve eksiksiz geçirilmelidir bu yüzden dikkatli ve sakin çalışmak gerekir hızlı yazmak kadar doğru yazmak da önemlidir"
    ],
    bilgi: {
      uyari: "Hazırlık amaçlıdır; resmî sınav değildir. Kurallar ilandan ilana değişebilir; güncel ilanı rayp.adalet.gov.tr adresinden kontrol edin.",
      kaynaklar: [
        { baslik: "Adalet Bakanlığı PGM, Zabıt Katibi uygulamalı sınav değerlendirme kriterleri (2025)", url: "https://pgm.adalet.gov.tr/Resimler/SayfaDokuman/5092025151355Değerlendirme Kriterleri.pdf", guvenilirlik: "resmî" },
        { baslik: "Adalet Bakanlığı personel alım sayfası (RAYP)", url: "https://rayp.adalet.gov.tr", guvenilirlik: "resmî" },
        { baslik: "isinolsa.com: Zabıt Katibi Uygulamalı Sınavına Nasıl Hazırlanılır?", url: "https://www.isinolsa.com/zabit-katibi-uygulamali-sinavina-nasil-hazirlanilir-90-kelime-kurali-ve-hata-kriterleri/", guvenilirlik: "resmî olmayan, eski olabilir" }
      ],
      kurallar: [
        "Süre 3 dakika. Onparmak Klavye Programı kullanılır. [resmî]",
        "Metinler tamamen küçük harf; noktalama, rakam ve paragraf yok. Noktalama/rakam eklemek hata sayılır. [resmî]",
        "Değerlendirme kelime bazlı: fazla/eksik vuruş, harf yer değiştirme, karakter hatası, kelime birleştirme = 1 hata. Doğru kelimeyi bölmek 1 hata; yanlış yazılmış kelimeyi bölmek her parça için 1 hata. [resmî]",
        "Art arda 2+ boşluk 1 hata sayılır ve net kelimeden düşülür. Süre bitiminde yarım kalan son kelime hata sayılmaz. [resmî]",
        "22 ve üzeri kelime atlanırsa veya yanlış kelime oranı %25'i aşarsa başarısız. [resmî, 2025]",
        "Klavye türü (F/Q) başvuruda bir kez bildirilir. [haber sitesi + RAYP'ta tercih beyanı belgesi var; ilandan doğrulayın]"
      ],
      belirsiz: [
        "Metin uzunluğu / toplam kelime sayısı resmî belgede YOK. Prova metinleri bu yüzden 34-46 kelimelik bölümlerden oluşturuldu; provalar 70-200 kelime arasıdır (TAHMİN).",
        "Asgari doğru kelime sayısı veya dakikadaki hız hedefi 2025 belgesinde YOK. Bir haber sitesi eski bir uygulamaya dayanarak 'en az 90 kelime' diyor; bu yalnızca resmî olmayan bir hedeftir (30 k/dk).",
        "Aynı haber sitesi %40 hata ve 14 kelime atlama sınırı veriyor; resmî 2025 belgesiyle (%25 ve 22) çeliştiği için kullanılmadı.",
        "'Net kelime' hesap formülü resmî belgede belirtilmemiş.",
        "Metinlerin sınavdan önce ilan edilip edilmediği güncel ilandan doğrulanmalı."
      ]
    }
  },

  /* Seviye tespiti metni: rakamsız, orta güçlükte (~250 karakter). */
  seviyeMetni: "Sabah erken kalkıp kahvaltı yaptım ve işe gitmek için yola çıktım. Hava güzeldi, sokaklar sakindi. Yolda eski bir arkadaşımla karşılaştık; biraz sohbet ettik. Akşam eve dönünce çay demledim, biraz kitap okudum ve erkenden uyudum.",

  /* ===================== KELİME HAVUZU =====================
     Site her derste yalnızca öğrenilmiş harflerle yazılabilen kelimeleri seçer. */
  kelimeler: (
    /* ana sıra (a s d f g h j k l ş i) */
    "ad as al ak aş ask kaş şal sal dal fal kal kas saf asla kasa sakal kalas salsa dalaş alaş şaşkaş laf lafa saka daha dağ ağ ağlaş halk halka hasat kafa kafes şaka şakala " +
    "ahşap ağıl aşk alkış fasıl sakil salkım kaşkol kadife gaga gala gaf gaz hak hal hala halı hasılat sağ sağlık şah şaha aşağı ışık kış kılış kıl kil dil fil gil sis sık sıkı " +
    "şiş şişe kasaşlı alış asi ali sakin sahil silah salaş hisli hakikat kilis kiş dalga halife sıklık ilkel şifa şaşkın " +
    /* üst sıra: e r t y u ı o p q w ğ ü */
    "er et ey ye yer yol yüz yıl yaz yıldız yağ yok yan yaş yara yaprak ter tek tel ton top tuz toprak ruh rey ret rüya rüzgar uyku uyuyor uzun usta umut ufuk oyun ortak orta oda " +
    "ekmek elma ekşi eski eşek eşya ışık ılık kır kuru kuru kurt kurtuluş tatlı tarla tahta tutku tarih tayfa tuğla yarış yatak yastık yağış yeşil ağaç doğru yoğurt yürek yüksek yerli " +
    "ortağı örtü porsuk pırasa portakal pirinç yaprak toprak turşu tutuk uğur uğrak süt sürü sürat güç güz gül gün güneş gece gelir gerek hasta hatta hesap hedef hisse " +
    "kader kağıt kahraman kale kapak karar kasa kazan kemer kesin kıyı kira kısa kural " +
    /* alt sıra ile tüm harfler */
    "ben bana bak bal baba bir bu bul bin boy beş bütün cam can cep çay çok çocuk çiçek " +
    "dost dün elma ekmek göz gül gün hava hep her hız hayat harf iki ilk iş içi ince inek ip irmak " +
    "kalem kitap kapı kelime kedi köpek kulak kol kuş kum kız kavun fil fırın fikir fark fasulye " +
    "lale lamba limon lokma mavi masa mutlu müzik mum muz nar nehir not oda okul orman otuz ödev öğle ördek " +
    "pembe para pazar pil pul rüzgar renk resim radyo sınıf soru söz tarla tavuk toprak çanta çatı çorba çeşme " +
    "ses sen sev sol son su süre saat sabah sakin salon sarı sepet şeker şehir şarkı şans taş tat tuz uç un " +
    "vapur var ver ve yarın yazar yemek yıldırım yönetim zaman zil zor zeki zeytin zafer zarf zil " +
    "bahçe balık bayrak bebek bulut cadde cevap cesur çalışmak çarşı çekirdek çıkış dalga defter deniz dikkat durak düşünce " +
    "ebeveyn elbise fabrika fotoğraf garip gazete gezmek gökyüzü gönül gurbet hafta hatıra hazine hediye hikaye ilkbahar imkan " +
    "iyilik kahve kapıcı kardeş kasaba kavga kaynak kimse kolay konuşma kumaş kütüphane lezzet mahalle makine mevsim misafir " +
    "mümkün nefes nezaman nöbet ocak olasılık okuma ödül önlük öğrenci öğretmen önemli örnek özgür öykü pazartesi pencere perşembe piyasa " +
    "polis problem rakam rapor resmi sahne salata sanat savaş sayfa sebze sevgi sınır sıcak sigorta sokak sorun spor " +
    "tablo takvim tatil telefon temiz tiyatro tören trafik uçak uyanmak üzüm ülke ürün vazo vergi yağmur yaşam yönetmen " +
    "zabıt katip mahkeme dosya tutanak dilekçe duruşma hakim savcı avukat tanık ifade kanun madde belge imza başvuru kurum evrak defter sınav klavye parmak doğru yanlış alıştırma " +
    "mükellef tebligat tebliğ davacı davalı sanık mağdur müşteki şikayet iddianame bilirkişi keşif istinaf temyiz karar gerekçe hüküm infaz ceza hukuk icra iflas " +
    "adalet bakanlık yargı yargıç mahkum beraat tahliye tutuklama dava dava duruşma celse celse oturum yemin beyan savunma delil şahit mevzuat yönetmelik tüzük genelge " +
    "başarı çalışma gelişim gerçekleştirmek değerlendirme karşılaştırma sorumluluk uygulama bilgilendirme kolaylaştırmak sürdürülebilir uluslararası " +
    "sabırlı çalışkan dikkatli düzenli özenli hızlı yavaş sessiz sakin neşeli üzgün yorgun mutlu cesur akıllı güçlü " +
    "ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık pazartesi salı çarşamba perşembe cuma cumartesi pazar " +
    "kırmızı turuncu sarı yeşil mavi mor pembe siyah beyaz gri kahverengi " +
    "ekmek peynir zeytin domates salatalık biber patlıcan havuç soğan sarımsak patates kabak ıspanak mercimek nohut fasulye pirinç bulgur makarna " +
    "kaşık çatal bıçak tabak bardak fincan tencere tava tepsi çaydanlık süzgeç kepçe buzdolabı fırın ocak"
  ).split(" ").filter((w, i, a) => w && a.indexOf(w) === i),

  /* ===================== CÜMLE HAVUZU ===================== */
  cumleler: [
    /* dersler.js'ten gelen cümleler (uyumluluk) */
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
    "Güzel bir kahve, iyi bir sohbet, sıcak bir ev.", "Sorular zor değildi, ama zaman çok kısaydı.",

    /* yeni: günlük */
    "Pencereyi açınca taze havanın kokusu odaya doldu.", "Küçük kız elindeki balonu sımsıkı tuttu.", "Yolda yürürken eski bir dostumla karşılaştım.",
    "Akşam olunca sokak lambaları birer birer yandı.", "Bu hafta sonu ailemle birlikte köye gideceğiz.", "Sütü ısıtırken ocağın başından ayrılma.",
    "Çay demlenirken gazeteye göz attım.", "Kapıyı açtığımda içeriden güzel bir koku geldi.", "Parkta yaşlı bir adam kuşlara yem veriyordu.",
    "Yağmur dinince bahçedeki toprak güzel koktu.", "Sınıfın en arkasında oturan çocuk elini kaldırdı.", "Bu kitabı bitirmem için iki gün daha lazım.",
    "Bilmediğin bir şeyi sormaktan çekinme.", "Kardeşim her sabah erkenden koşuya çıkar.", "Öğle yemeğinde mercimek çorbası ve pilav yedik.",
    "Deniz kenarında oturup dalgaların sesini dinledik.", "Gece boyunca yağan kar sabaha kadar yolları kapattı.", "Pazartesi günü ilk iş olarak raporu göndereceğim.",
    "Telefonun şarjı bitince sessizce kitap okumaya başladım.", "Komşumuz bize taze ekmek getirdi.", "Marketten süt, yumurta ve peynir almamız gerekiyor.",
    "Yeni bir dil öğrenmek insanı başka dünyalara götürür.", "Zaman en değerli hazinedir, onu boşa harcama.", "Çiçeklerin bakımı için her sabah su veriyorum.",
    "Bahçedeki erik ağacı bu yıl çok meyve verdi.", "Eski mahallemizde herkes birbirini tanırdı.", "Sınav haftasında düzenli uyumak çok yardımcı olur.",
    "Çocuklar okul çıkışında dondurma almak istedi.", "Hasta olduğum için toplantıya katılamadım.", "Odanın penceresinden uzaktaki dağlar görünüyordu.",
    "Mutfakta çorba kaynarken ev ısınmaya başladı.", "Ders çalışırken telefonu başka bir odaya bırakmak iyi bir yöntemdir.",
    "Ağaçların arasından geçen patikada uzun uzun yürüdük.", "Küçük bir hata bütün işi bozabilir, dikkatli ol.",
    "Gazetede okuduğum haber beni çok şaşırttı.", "Her sabah aynı otobüse biner, aynı durakta inerim.", "Kış gelince şehir sessizliğe bürünür.",
    "Bu yaz denize gitmeyi ve çok yüzmeyi düşünüyorum.", "Annem hafta sonları tatlı yapar, bütün aile toplanır.",
    "Yazı yazarken doğru oturmak ve bileği düz tutmak önemlidir.", "Başarı, her gün tekrarlanan küçük çabaların toplamıdır.",
    "Gökyüzünde parlayan yıldızlar sessizce bizi izliyordu.", "Çarşıda gezerken şekerci dükkanının önünde durduk.",
    "Çalışkan insan, karşısına çıkan zorlukları fırsata çevirir.", "Dün akşamki toplantıda önemli kararlar alındı.",
    "Öğretmen tahtaya yazdığı soruyu çözmemizi istedi.", "Bu yolun sonunda küçük bir köy ve eski bir cami var.",
    "Düşünceli bir insan konuşmadan önce iki kere düşünür.", "Hızlı yazmak istiyorsan önce doğru yazmayı öğren.",
    "Yeni telefonumun ekranı eskisinden çok daha parlak.", "Kütüphanede yalnızca sayfa çevirme sesleri duyuluyordu.",
    "Hafta sonu hava güzel olursa göl kenarında piknik yapacağız.", "Eşyalarını toplayıp erkenden istasyona gitti.",
    "Sevgi ve saygı, her ilişkinin temelidir.", "Balıkçılar sabahın ilk ışıklarıyla denize açıldı.",
    "Dağın zirvesine ulaştığımızda herkes derin bir nefes aldı.", "Gazeteci, olayı bütün ayrıntılarıyla yazdı.",
    "Kış akşamlarında sıcak çorba içmek çok keyiflidir.", "Çocukluğumdan kalan en güzel anı, dedemle balık tutmaktır.",

    /* yeni: Türkçe karakter ağırlıklı */
    "Çocuklar şarkı söyleyip çiçek topladı.", "Şiş kebap, çorba ve ayran sipariş ettik.", "Güneş doğarken kuşlar öğleye kadar şakıdı.",
    "Öğrenciler sınıfa girince öğretmen ders başlattı.", "Çiftçi, tarlasını sürüp buğday ekti.", "Yüzüne çarpan rüzgâr onu serinletti.",
    "Doğru düşünmek için önce dinlemeyi öğren.", "Işıkları söndürüp yatağa girdik, çünkü yorgunduk.", "Yağmurlu günlerde evde çay içip kitap okumak güzeldir.",
    "Küçük kuş, ağacın dalına konup öttü.", "Çarşıdan taze üzüm, şeftali ve çilek aldık.", "Dağ yolunda yürürken uzaktaki göl göründü.",
    "Gözlüğünü unutan dedem gazeteyi okuyamadı.", "Gönül ferman dinlemez, derler.", "Yüksek sesle konuşmak yerine açık konuşmayı seç.",
    "Öğlen saatlerinde çarşı çok kalabalık oluyor.", "Çiçekçi, gül ve çiğdem satıyordu.", "Şirin bir kasabada huzurlu bir yaşam sürüyorlar.",
    "Bilgisayarın başında uzun süre çalışınca gözüm yoruldu.", "Hoşgörü, insanı büyüten en güzel erdemlerden biridir.",
    "Güçlü olmak, hiç düşmemek değil, düştükten sonra kalkabilmektir.", "Sözün gücü, onu doğru zamanda söylemekten gelir.",
    "Çalışkan öğrenciler ödevlerini zamanında teslim etti.", "Pırıl pırıl bir sabah, çiçeklerin üzerinde çiy damlaları parlıyordu.",
    "Küçük bir çocuk, elindeki çiçeği öğretmenine uzattı.", "Köyün meydanındaki çınar ağacı yüz yıldır orada duruyor.",

    /* yeni: rakamlı */
    "Toplantı 14 Mart Cuma günü saat 10.30'da yapılacak.", "Kutuda 12 elma, 7 armut ve 30 kiraz var.", "Dosya numarası 2025/184, sayfa sayısı ise 12'dir.",
    "Kitaplığın üçüncü rafında 45 kitap duruyor.", "Sınavda 40 soru var ve süre 90 dakikadır.", "Tren 18.45'te kalkacak, 21.10'da varacak.",
    "Doğum tarihi 12 Haziran 1990 olarak kaydedilmiş.", "Bu ay 22 gün çalıştım ve 8 gün izin kullandım.", "Sayfa 56'daki tabloyu 3 kez gözden geçirdim.",
    "Telefon numarasının son rakamı 9, ilk rakamı 5'tir.", "Paketin ağırlığı 2 kilo 400 gramdır.", "Sınıfta 26 öğrenci, 2 öğretmen ve 1 rehber var.",
    "İlk ders 09.00'da, son ders 16.30'da bitiyor.", "Yılın 365 günü vardır, artık yılda ise 366.", "Bu ürünün fiyatı 149 liradan 120 liraya indirildi.",
    "Bina 8 katlı, her katta 4 daire bulunuyor.", "Müzenin ziyaret saatleri 10.00 ile 17.00 arasındadır.", "Maçın sonucu 3-2 oldu.",
    "Evden çıkıp 15 dakika yürüyünce okula vardım.", "Sınav 5 Ocak, 12 Ocak ve 19 Ocak günlerinde yapılacak.", "Başvuru ücreti 250 liradır.",
    "Kitabın 7. bölümünde 18 sayfa var.", "Yarışmaya 120 kişi katıldı, 10 kişi finale kaldı.", "Her gün 3 bardak su içmeye çalışıyorum.",

    /* yeni: noktalama, soru, ünlem, tırnak */
    "Nasılsın? İyiyim, teşekkür ederim!", "Kim geldi? Ne istiyor? Neden gitti?", "Harika! Bunu başardın!", "Saat kaç? Yol açık mı?",
    "\"Hazır mısın?\" diye sordu. \"Evet,\" dedim.", "Annem, \"Erken yat,\" dedi.", "Dedi ki: \"Gel, oturalım.\"",
    "Toplantı, Ali'nin odasında yapılacak.", "Ayşe'nin kitabı masanın üstünde duruyor.", "Mehmet'in evi Ankara'da, Veli'nin evi İzmir'de.",
    "Malzemeler: un, şeker, süt ve yumurta.", "Not: Sınav yarın sabah başlayacak.", "Liste şöyle: ekmek, süt, peynir, zeytin.",
    "Şunu unutma: sabır, her kapıyı açar.", "Uyarı: Yolda buzlanma olabilir!", "Sonunda geldi! Hepimiz çok sevindik.",
    "\"Geç kaldım,\" dedi, \"ama sonunda geldim.\"", "Ne güzel bir gün, değil mi?", "Neden mi? Çünkü çok yoruldum.",
    "Bunu yapabilir miyim? Elbette yapabilirsin!", "Öğretmen, \"Sessiz olun!\" diye bağırdı.", "Sorulara cevap verirken acele etmeyin; önce düşünün.",
    "Hava soğuktu; ancak yağmur yağmıyordu.", "Yazı, düşüncenin kâğıt üzerindeki aynasıdır.", "Gelecek hafta İstanbul'a, sonra Bursa'ya gideceğiz.",
    "\"Yarın görüşürüz,\" dedi ve kapıyı kapattı.", "Evet, haklısın; bir daha dikkat edeceğim.", "Lütfen sessiz olun, sınav devam ediyor!",

    /* yeni: resmî, adliye dili */
    "Başvuru sahibi, eksik evrakını on gün içinde tamamlamalıdır.", "Duruşma, belirlenen tarihte tanıkların dinlenmesi için ertelenmiştir.",
    "Tutanak, hazır bulunanlara okunmuş ve imzalanmıştır.", "Mahkeme, gerekçeli kararını yazılı olarak bildirecektir.",
    "Dilekçe, ilgili birime havale edilmiş ve kayda alınmıştır.", "Taraflara tebligat, adreslerine posta yoluyla yapılmıştır.",
    "Kâtip, duruşmada söylenenleri eksiksiz yazıya geçirir.", "Dosya, bilirkişi raporu gelene kadar beklemeye alınmıştır.",
    "Tanık, gerçeği söyleyeceğine dair yemin etmiştir.", "Karar, hazır bulunanların yüzüne karşı açıkça okunmuştur.",
    "Savunma için kendisine on beş günlük süre verilmiştir.", "Evrak kaydı yapılırken geliş tarihi mutlaka belirtilmelidir.",
    "Yazım hatası, belgenin güvenilirliğini zedeler; bu yüzden her satırı kontrol et.", "İtiraz süresi, kararın tebliğinden itibaren başlar.",
    "Hâkim, tarafların kimlik bilgilerini sorarak oturumu açtı.", "Bakanlık, yeni personel alımı için ilan yayımladı.",
    "Sınavda başarılı olan adaylar, sözlü sınava çağrılacaktır.", "Gizlilik gerektiren bilgiler kimseyle paylaşılmaz.",
    "Aday, metne sadık kalmalı; noktalama veya fazladan ibare eklememelidir.", "Kurum içi yazışmalar belirlenen süre içinde cevaplanmalıdır."
  ],

  /* ===================== PARAGRAF HAVUZU ===================== */
  paragraflar: [
    "Düzenli çalışmak, hızlı yazmanın en önemli anahtarıdır. Her gün yirmi dakika alıştırma yapan biri, birkaç hafta içinde klavyeye bakmadan yazmaya başlar. Önemli olan acele etmemek ve her harfi doğru parmakla basmaktır.",
    "Sabahın erken saatlerinde şehir henüz uyanmamıştı. Sokak lambaları yavaşça sönüyor, fırının önünde taze ekmek kokusu yayılıyordu. Birkaç kişi kapının önünde sırada bekliyor, sessizce günün planını düşünüyordu.",
    "Kitaplar, insanı başka dünyalara götüren en güzel yolculuk araçlarıdır. Bir sayfa çevirdiğinde yeni bir şehir, yeni bir insan ve yeni bir fikirle karşılaşırsın. Okumak, yazmak ve öğrenmek birbirini tamamlayan alışkanlıklardır.",
    "Sağlıklı beslenmek için sebze ve meyveyi her gün tüketmek gerekir. Bol su içmek, düzenli uyumak ve hareket etmek de en az yemek kadar önemlidir. Küçük alışkanlıklar zamanla büyük değişimlere dönüşür.",
    "Dağların arasında kalan küçük köyde yaşam çok yavaş akıyordu. İnsanlar sabah erkenden tarlaya çıkar, akşam olunca ateşin etrafında toplanırdı. Çocuklar, yaz boyunca derenin kenarında oynar, kışın karda kayardı.",
    "Teknoloji, hayatımızı kolaylaştırırken bize yeni sorumluluklar da yüklüyor. Bilgiye çok hızlı ulaşabiliyoruz, ama doğru bilgiyi ayırt etmek hâlâ bizim görevimiz. Bu yüzden dikkatli okumak ve düşünmek her zamankinden daha değerli.",
    "Gece yarısına doğru yağmur şiddetini artırdı. Camlara vuran damlaların sesi, odadaki sessizliği doldurdu. Masanın üzerindeki lambanın ışığında kitabın son sayfalarını okudum ve derin bir nefes alıp gözlerimi kapattım.",

    "Yazı yazarken kullandığımız parmak hareketleri zamanla bilinçaltına yerleşir. Bu noktaya geldiğimizde artık tuşları aramaz, düşüncemizi doğrudan ekrana aktarırız. Bu beceri, hem zaman kazandırır hem de zihni başka şeylere ayırmamızı sağlar.",
    "Eski çağlarda insanlar gece gökyüzünü izleyerek yönlerini bulur, mevsimleri takip ederdi. Yıldızların hareketi, ekim ve hasat zamanlarını belirlemelerine yardımcı olurdu. Bu gözlemler zamanla astronomi bilimini doğurdu.",
    "Bir şehri tanımanın en iyi yolu, sabahın erken saatlerinde sokaklarında yürümektir. Esnaf kepenklerini açarken fırınlardan çıkan sıcak ekmek kokusu havaya yayılır. Martıların sesi, vapur düdükleriyle birbirine karışır.",
    "Sabırlı olmak, bazen hiçbir şey yapmamak değil, doğru zamanı beklerken hazırlıklı kalmaktır. Çiftçi, tohumu ektikten sonra her gün toprağı kazıp bakmaz; ama suyunu verir, yabani otları ayıklar ve güneşe güvenir.",
    "Okula yeni başlayan çocuk, ilk gün çantasını sımsıkı tutarak sınıfın kapısında durdu. Öğretmeni onu güler yüzle karşıladı ve yanındaki sıraya oturttu. Çok geçmeden yeni arkadaşlarıyla tanışıp oyun oynamaya başladı.",
    "Kâğıdın icadı, bilginin yayılmasında bir dönüm noktası olmuştur. Önceleri taş, kil, papirüs ve deri üzerine yazılan yazılar, daha hafif ve ucuz olan kâğıt sayesinde çok daha geniş kitlelere ulaşabilmiştir.",
    "Güneşin ısısıyla denizlerden ve göllerden buharlaşan su, yükseldikçe soğur ve bulutları oluşturur. Bulutlar yağmur ya da kar olarak yeryüzüne döner. Bu döngü, hiç durmadan tekrarlanır ve yeryüzündeki yaşamı besler.",
    "Kütüphanede sessizlik hâkimdi; yalnızca sayfaların çevrilme sesi ve uzaktan gelen saat tıkırtısı duyuluyordu. Masaların başında oturan öğrenciler, önlerindeki kitaplara gömülmüşlerdi. Pencereden içeri giren ışık, raflardaki kitapların sırtlarını aydınlatıyordu.",
    "Mahkeme salonuna giren herkes bir an için sustu. Başkan oturdu ve heyetin diğer üyeleri de yerlerini aldı. Kâtip önündeki bilgisayarı açtı ve dosya numarasını okudu. Taraflar, kimlik bilgilerini söyledikten sonra duruşma başladı.",
    "Kalem işlerinde düzen en önemli şeydir. Gelen her evrak önce kaydedilir, sonra ilgili dosyaya eklenir. Eksik belge varsa ilgilisine bildirilir. Dosyalar sıra numarasına göre dolaplara yerleştirilir ve acil işlemler her zaman öncelikli tutulur.",
    "Şehrin yeni adliye binası geçen ay hizmete açıldı. Girişte güvenlik görevlileri herkesi karşılıyor, birinci katta danışma ve başvuru birimleri bulunuyor. Vatandaşlar için geniş bir bekleme alanı hazırlandı, engelliler için ise ayrı asansörler var.",
    "Zabıt katibi, mahkemede yazılı işlemlerin düzgün yürütülmesinden sorumlu olan kişidir. Duruşma sırasında konuşulanları tutanağa geçirir, kararları yazar ve dosyaların takibini yapar. Bu görev dikkat, sabır ve hızlı yazma becerisi ister.",

    "Toplantı 14 Mart Cuma günü saat 10.30'da başlayacak. Gündemde üç madde var: geçen yılın bütçesi, yeni dönem planı ve 2026 hedefleri. Katılım listesi 12 kişiden oluşuyor; herkesin dosyasını bir gün önce hazırlaması rica olunur.",
    "Sınav 90 dakika sürecek ve toplam 40 sorudan oluşacak. Her doğru cevap 2,5 puan değerinde olacak. Sınav salonuna en geç 08.45'te girmeniz gerekiyor; geç kalan adaylar 15 dakikayı geçmemek şartıyla içeri alınacaktır.",
    "Dün kasabadaki pazara gittim ve 3 kilo domates, 2 kilo biber, 5 adet patlıcan aldım. Toplam tutar 275 lira oldu. Eve dönerken yolda eski bir arkadaşımla karşılaştım; 15 dakika kadar sohbet ettik.",

    "Yetişkinlikte yeni bir beceri öğrenmek, çocukluktakinden daha zor görünür; ama düzenli çalışma ile aynı başarıya ulaşılabilir. On parmak yazmayı öğrenmek de bunlardan biridir. İlk günlerde yavaş ve hatalı olsanız bile birkaç hafta içinde parmaklarınız tuşların yerini kendiliğinden bulmaya başlar.",
    "Başarılı insanların ortak özelliklerinden biri, vazgeçmek yerine yöntemlerini değiştirmeleridir. Aynı hataya takılıp kalmak yerine nedenini anlamaya çalışır ve bir sonraki denemede farklı bir yol seçerler. Yazı yazmayı öğrenirken de aynı yaklaşım işe yarar.",
    "Ormanın içinden geçen dar patikada yürürken, ağaçların arasından süzülen ışık yere altın renkli desenler çiziyordu. Uzaktan bir derenin şırıltısı geliyordu. Yürüdükçe havanın serinliği artıyor, çam kokusu burnumuza doluyordu.",
    "Tarih boyunca insanlar, bilgiyi bir kuşaktan diğerine aktarmak için hikâyeler anlatmış, resimler çizmiş ve sonunda yazıyı bulmuşlardır. Yazı, uygarlığın temel taşı olmuştur. Bugün bilgisayar başında çalışan milyonlarca insan için hızlı ve doğru yazı yazabilmek verimliliğin anahtarıdır.",
    "Liman kasabasının sabahı, balıkçıların neşeli bağırışlarıyla başlardı. Tezgâhlarda taze hamsi, levrek ve çipura sıralanır, martılar umutla çevrede dolaşırdı. Yaşlı bir adam her sabah aynı bankta oturur, kimseye bir şey söylemeden saatlerce denizi izlerdi.",
    "Yapay zekâ ve otomasyon, iş dünyasını hızla değiştiriyor. Birçok sıradan işlem artık makineler tarafından yapılıyor; ancak dikkat, yaratıcılık ve doğru karar verme becerisi hâlâ insanlara ait. Bu nedenle yeni beceriler öğrenmek her zamankinden daha önemli.",
    "Gün batarken sahilde yürüyüş yapmak, bütün yorgunluğu alıp götürür. Dalgaların sesi, uzaktan gelen martı çığlıkları ve ayaklarınızın altındaki ıslak kum, zihninizi sakinleştirir. O kısa an, günün en değerli anıdır.",
    "Zabıt katipliği sınavına hazırlanan bir aday, her gün düzenli olarak alıştırma yapmalıdır. Sınav metinleri küçük harfle ve noktalamasız yazıldığı için, bu alışkanlığı önceden edinmek gerekir. Hız kadar doğruluk da önemlidir; çünkü hatalı kelimeler başarıyı doğrudan etkiler.",
    "Bir kitabı sevmenin en güzel yanı, onu bitirdikten sonra da kafanızda yaşamaya devam etmesidir. Karakterler, mekânlar ve cümleler günler sonra bile hatırlanır. İyi bir kitap, okuyanı başka biri yapmaz; ama aynı insanı biraz daha derin bir insan yapar."
  ],

  /* ===================== PRATİK KATEGORİLERİ (ek veri) =====================
     Site şimdilik okumuyor; Pratik sayfasına kategori seçici eklenirse buradan
     metin seçilebilir. Alanlar: id, ad, aciklama, metinler[] (düz metin). */
  pratikKategorileri: [
    { id: "hikaye", ad: "Kısa hikâyeler", aciklama: "Akıcı anlatım, günlük dil.", metinler: [
      "Dedemin odasında eski bir duvar saati vardı. Her saat başı kısa bir melodi çalar, bütün evi sessiz bir huzurla doldururdu. Çocukken onu dinlemek için kapının önünde beklerdim.",
      "Pazar sabahı yağmur başladığında kimse evden çıkmak istemedi. Annem sıcak bir çorba yaptı, babam eski bir film buldu. Hep birlikte battaniyelerin altına girip akşama kadar film izledik.",
      "Akşam eve geldiğimde anahtarın çantamda olmadığını fark ettim. Cebimi, montumu, hatta ayakkabımın içini aradım. Sonunda sabah bıraktığım yerde, kapının yanındaki rafta durduğunu gördüm. Güldüm ve içeri girdim."
    ]},
    { id: "genel", ad: "Genel kültür", aciklama: "Bilgi içerikli kısa metinler.", metinler: [
      "Dünya, çekirdek, manto ve kabuk olmak üzere üç ana katmandan oluşur. Kabuk en ince, çekirdek ise en sıcak katmandır. Depremler, kabuğu oluşturan levhaların hareketiyle ortaya çıkar.",
      "Işık, boşlukta saniyede yaklaşık üç yüz bin kilometre hızla yol alır. Güneş'ten çıkan bir ışık huzmesi Dünya'ya yaklaşık sekiz dakikada ulaşır."
    ]},
    { id: "resmi", ad: "Resmî yazı ve dilekçe", aciklama: "İş ve kurum yazışması dili.", metinler: [
      "Sayın Müdürlüğe, kurumunuzda görev yapmakta olan ben, yıllık iznimin 15 Temmuz tarihinden başlayarak kullandırılmasını arz ederim. Gereğini bilgilerinize sunarım. Saygılarımla.",
      "Birim toplantısı, 12 Mart Çarşamba günü saat 14.00'te ikinci kat toplantı salonunda yapılacaktır. Gündem maddeleri ekte sunulmuştur. Tüm personelin katılımı rica olunur."
    ]},
    { id: "hukuk", ad: "Hukuk ve adliye dili", aciklama: "Zabıt katipliği için kurum dili.", metinler: [
      "Tanığa gerçeği söyleyeceğine dair yemin ettirildi. Tanık, olayı gördüğü biçimiyle anlattı ve sorulan sorulara tek tek cevap verdi. Beyanı tutanağa geçirildikten sonra okunarak kendisine imzalatıldı.",
      "Dosyadaki bütün deliller değerlendirildikten sonra mahkeme, oy birliğiyle karar verdi. Gerekçeli kararın yazılı olarak tebliğ edileceği duyuruldu."
    ]},
    { id: "kelimeler", ad: "Kelime listeleri", aciklama: "Hız için kelime akışı.", metinler: [
      "tencere tava kaşık çatal bıçak tabak bardak fincan çaydanlık kepçe süzgeç tepsi buzdolabı fırın ocak",
      "öğretmen doktor mühendis mimar avukat hakim savcı katip hemşire şoför aşçı berber terzi çiftçi balıkçı",
      "mükellefiyet mütevazı muvazaa tevazu teşekkül istihkak müteselsil mahkumiyet ihtiyati tedbir kamulaştırma"
    ]}
  ]
};
