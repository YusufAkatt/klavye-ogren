/* ===================== Anlamlı paragraf havuzu =====================
   Pratik, hız testi, seviye testi, dersler ve günlük plan metinleri buradaki paragraflardan gelir.
   Hepsi bu site için özgün yazıldı (telif sorunu yok). Büyük harf ve noktalama burada serbest:
   yazarken otomatik küçük harfe çevrilir, noktalama çıkarılır. Noktalar yalnızca cümleleri ayırmak için kullanılır.

   Yeni paragraf eklemek: ilgili konunun metinler listesine bir satır ekle.
   Yeni konu eklemek: PARAGRAF_KONULARI'na { id, ad, metinler: [...] } ekle.
   KISITLI_CUMLELER: ilk derslerde (az harf açıkken) yazılabilen anlamlı kısa cümleler.
   Hangi derste kullanılacağı otomatik bulunur: cümlenin bütün harfleri açık olmalı.
   Bu dosya icerik.js'ten SONRA, uygulama.js'ten ÖNCE yüklenir. */
window.PARAGRAF_KONULARI = [
  { id: "doga", ad: "Doğa ve mevsimler", metinler: [
    "İlkbahar geldiğinde bahçedeki erik ağacı ilk çiçeklerini açar. Arılar sabahın erken saatlerinde çiçekten çiçeğe uçar, rüzgâr beyaz yaprakları yola savurur. Birkaç hafta sonra dallarda küçük yeşil erikler belirir ve çocuklar onların olgunlaşmasını sabırsızlıkla bekler.",
    "Yaz akşamlarında köyün üstünde gökyüzü yavaş yavaş kızıla döner. Tarladan dönen insanlar kapı önlerinde oturup günün yorgunluğunu atar. Uzaktan bir köpek havlar, cırcır böcekleri ötmeye başlar ve hava nihayet serinler.",
    "Sonbaharda ormanın rengi her gün biraz daha değişir. Yeşil yapraklar önce sararır, sonra kahverengiye döner ve rüzgârla birlikte yere düşer. Yürürken ayağının altında hışırdayan yapraklar, mevsimin geçtiğini sana sessizce hatırlatır.",
    "Kışın ilk karı gece boyunca sessizce yağdı. Sabah perdeyi açtığımızda bütün mahalle bembeyaz bir örtüyle kaplanmıştı. Çocuklar sevinçle sokağa koştu, yaşlılar ise sobanın başında sıcak çaylarını yudumlayarak pencereden onları izledi.",
    "Deniz kenarında dalgaların sesi insanı sakinleştirir. Kıyıya vuran her dalga kumları biraz geri çeker, sonra yenisi gelir. Martılar balıkçı teknelerinin peşinden uçarken güneş suyun üstünde binlerce küçük ışık parçası gibi parlar.",
    "Dağların zirvesinde hava aşağıdaki vadiden çok daha soğuktur. Yükseldikçe ağaçlar seyrekleşir, yerini çimenlere ve kayalara bırakır. Zirveye ulaşan yürüyüşçüler, uzakta kıvrılarak akan nehri ve küçük köyleri bir harita gibi görür.",
    "Yağmurdan sonra toprağın kokusu bütün bahçeye yayıldı. Yapraklardaki damlalar güneşte parlıyor, salyangozlar yavaşça taşların arasından çıkıyordu. Gökyüzünün bir köşesinde soluk bir gökkuşağı belirdi ve birkaç dakika sonra kayboldu.",
    "Göl kenarındaki sazlıklar pek çok kuşa yuva olur. Sabahları ördekler suyun üstünde sıra sıra yüzer, balıkçıllar tek ayak üstünde hareketsiz bekler. Sessizce oturan biri, kısa sürede doğanın kendi düzenini fark etmeye başlar.",
    "Ağaçlar yalnızca gölge vermez, havayı da temizler. Yaprakları karbondioksiti alır ve oksijen üretir. Kökleri toprağı tutar, yağmur suyunun akıp gitmesini engeller. Bu yüzden şehirlerde ağaç dikmek, gelecek kuşaklara bırakılan en güzel hediyelerden biridir.",
    "Bahar yağmurları dereleri doldurduğunda vadide su sesi hiç eksik olmaz. Çobanlar sürülerini yeşeren yamaçlara çıkarır, kuzular otların arasında oynaşır. Akşam olunca köye dönen yol, çan sesleriyle dolar."
  ] },
  { id: "sehir", ad: "Şehir ve günlük yaşam", metinler: [
    "Sabahın erken saatlerinde şehir yavaş yavaş uyanır. Fırınlardan taze ekmek kokusu yükselir, otobüs durakları işe gidenlerle dolar. Bir saat sonra caddeler kalabalıklaşır ve günün telaşı başlar.",
    "Mahallemizin pazarı her cumartesi kurulur. Tezgâhlarda domatesler, biberler ve mevsim meyveleri renk renk dizilir. Satıcılar yüksek sesle ürünlerini över, alıcılar fiyatları karşılaştırır ve sonunda herkes torbalarını doldurup evine döner.",
    "Apartmanın giriş katında küçük bir bakkal vardı. Bakkal amca mahalledeki herkesi adıyla tanır, çocuklara her zaman bir şeker uzatırdı. Veresiye defterine yazılan borçlar ay sonunda ödenir, kimse sözünden dönmezdi.",
    "Akşam trafiği yine uzun sürdü. Arabalar köprü üstünde ağır ağır ilerlerken bazı sürücüler radyoyu açtı, bazıları telefonla konuştu. Toplu taşımayı kullananlar ise kitaplarını okuyarak yolun keyfini çıkardı.",
    "Belediye parkı her mevsim farklı bir güzelliğe sahiptir. Yazın çocuklar salıncaklarda sallanır, gençler çimenlerde top oynar. Kışın ise yürüyüş yolunda sabah sporu yapanlar ve kuşlara yem veren yaşlılar görülür.",
    "Yeni taşındığımız evin balkonundan bütün sokak görünüyordu. Karşı apartmanda oturan aile her akşam balkonda yemek yer, komşular birbirine selam verirdi. Kısa sürede biz de bu sıcak düzenin bir parçası olduk.",
    "Kütüphane, şehrin en sessiz yerlerinden biridir. İçeri giren herkes sesini alçaltır, raflar arasında dolaşarak aradığı kitabı bulur. Uzun masalarda öğrenciler ders çalışır, emekliler gazete okur ve saatler fark edilmeden geçer.",
    "Hafta sonu evde büyük bir temizlik yaptık. Önce pencereleri sildik, sonra halıları balkonda silkeledik. Dolapları düzenlerken yıllardır aradığımız eski bir fotoğraf albümünü bulduk ve bütün öğleden sonrayı anılarla geçirdik.",
    "Şehrin eski çarşısında dar sokaklar birbirine açılır. Bakırcılar çekiçlerini ritimle vurur, baharatçılardan keskin kokular yükselir. Turistler fotoğraf çekerken esnaf onlara güler yüzle çay ikram eder.",
    "Otobüste yanıma oturan yaşlı kadın, gençliğinde bu şehrin nasıl olduğunu anlattı. O zamanlar bu caddede yalnızca birkaç ev ve geniş bahçeler varmış. Şimdi her yer yüksek binalarla dolu olsa da eski çınar ağacı hâlâ yerinde duruyor."
  ] },
  { id: "bilim", ad: "Bilim ve teknoloji", metinler: [
    "Güneş sistemimizin merkezinde Güneş bulunur ve sekiz gezegen onun çevresinde döner. Dünya, Güneş'e en yakın üçüncü gezegendir. Bir tam turu yaklaşık üç yüz altmış beş gün sürer ve biz bu süreye bir yıl deriz.",
    "Su doğada sürekli bir döngü içindedir. Denizlerden ve göllerden buharlaşan su yükselir, soğuyunca bulutları oluşturur. Bulutlardaki damlacıklar büyüyünce yağmur ya da kar olarak yere düşer ve yeniden denizlere ulaşır.",
    "Bilgisayarlar bütün bilgiyi sıfır ve birlerden oluşan sayılarla saklar. Yazdığın her harf, çektiğin her fotoğraf ve dinlediğin her şarkı aslında bu iki rakamın uzun dizileridir. İşlemci bu dizileri saniyede milyarlarca kez okuyup işler.",
    "Ay, Dünya'nın tek doğal uydusudur. Kendi ışığı yoktur, Güneş'ten aldığı ışığı yansıtır. Ay'ın Dünya çevresindeki dönüşü yaklaşık bir ay sürer ve bu sürede gökyüzünde farklı biçimlerde görünür.",
    "İnsan beyni yaklaşık seksen altı milyar sinir hücresinden oluşur. Bu hücreler birbirine bağlanarak öğrendiğimiz her şeyi saklar. Yeni bir beceri çalıştıkça hücreler arasındaki bağlar güçlenir, bu yüzden düzenli tekrar öğrenmenin anahtarıdır.",
    "Elektrik, günlük hayatımızın neredeyse her alanında kullanılır. Evlerimizi aydınlatır, yemeğimizi pişirir, telefonlarımızı şarj eder. Rüzgâr, güneş ve su gibi yenilenebilir kaynaklardan elektrik üretmek, doğayı korumanın önemli yollarından biridir.",
    "Bitkiler besinlerini fotosentez yoluyla üretir. Yapraklarındaki yeşil madde güneş ışığını yakalar, topraktan gelen su ve havadaki karbondioksitle birleşerek şeker oluşturur. Bu sırada açığa çıkan oksijen, soluduğumuz havanın kaynağıdır.",
    "İnternet, dünyanın dört bir yanındaki bilgisayarları birbirine bağlayan dev bir ağdır. Gönderdiğin bir mesaj küçük parçalara ayrılır, farklı yollardan geçerek karşı tarafa ulaşır ve orada yeniden birleştirilir. Bütün bu işlem çoğu zaman bir saniyeden kısa sürer.",
    "Ses, havadaki titreşimlerle yayılır. Bir gitar telini çektiğinde tel titrer, çevresindeki havayı iter ve bu dalgalar kulağına ulaşır. Kulak zarı aynı biçimde titreşir, beyin de bu titreşimi müzik olarak algılar.",
    "Mıknatısların iki kutbu vardır ve aynı kutuplar birbirini iter, zıt kutuplar birbirini çeker. Dünya da büyük bir mıknatıs gibi davranır. Pusulanın iğnesi bu yüzden her zaman kuzeyi gösterir ve yolcular yönlerini bu sayede bulur."
  ] },
  { id: "tarih", ad: "Tarih ve kültür", metinler: [
    "Yazının icadı insanlık tarihinin en önemli dönüm noktalarından biridir. İlk yazılar kil tabletlere sivri çubuklarla kazınırdı. Bu sayede insanlar bilgilerini, yasalarını ve hikâyelerini sonraki kuşaklara aktarabildi.",
    "İpek Yolu, yüzyıllar boyunca Doğu ile Batı'yı birbirine bağladı. Kervanlar bu yol boyunca ipek, baharat ve değerli taşlar taşıdı. Ancak yolda yalnızca mallar değil, fikirler, diller ve buluşlar da bir yerden bir yere ulaştı.",
    "Anadolu, binlerce yıldır pek çok uygarlığa ev sahipliği yapmıştır. Toprağının altında eski kentlerin kalıntıları, tapınaklar ve mozaikler saklıdır. Arkeologlar her kazıda geçmişin yeni bir sayfasını gün ışığına çıkarır.",
    "Kervansaraylar, uzun yolculuklarda tüccarların güvenle konakladığı yapılardı. Kalın taş duvarları ve tek büyük kapısı vardı. Yolcular burada dinlenir, hayvanlarını besler ve ertesi sabah yeniden yola koyulurdu.",
    "Matbaanın yaygınlaşmasıyla kitaplar elle yazılmak yerine basılmaya başlandı. Daha önce aylar süren bir kitabın kopyası artık birkaç günde hazırlanabiliyordu. Kitaplar ucuzladı, okuma yazma bilen insanların sayısı hızla arttı.",
    "Geleneksel Türk el sanatları arasında halı dokumacılığı önemli bir yer tutar. Her bölgenin kendine özgü desenleri ve renkleri vardır. Bir halıyı dokumak bazen aylar sürer ve ilmekler tek tek, sabırla atılır.",
    "Nasreddin Hoca fıkraları yüzyıllardır dilden dile anlatılır. Bu kısa hikâyeler hem güldürür hem düşündürür. Hoca çoğu zaman saf görünür ama verdiği cevaplar dinleyene önemli bir ders bırakır.",
    "Ebru, kâğıt üzerine renkli desenler aktarma sanatıdır. Usta, koyulaştırılmış suyun yüzeyine boyaları fırça ile serper ve ince bir çubukla şekiller verir. Sonra kâğıdı dikkatle suyun üstüne bırakır, kaldırdığında desen kâğıda geçmiştir.",
    "Eski zamanlarda haberleri şehirden şehre ulaştırmak günler sürerdi. Ulaklar atlarla yol alır, menzil denilen duraklarda yorgun atlarını değiştirirdi. Telgrafın icadıyla birlikte aynı haber artık birkaç dakikada uzak bir şehre ulaşabildi.",
    "Halk ozanları sazlarıyla köy köy dolaşıp şiirler söylerdi. Şiirlerinde sevgiyi, ayrılığı, doğayı ve insanların dertlerini anlatırlardı. Bu türküler kulaktan kulağa yayıldı ve bugün hâlâ severek dinleniyor."
  ] },
  { id: "saglik", ad: "Sağlık ve spor", metinler: [
    "Düzenli uyku, sağlıklı bir yaşamın temelidir. Yetişkinlerin her gece yedi ile dokuz saat arasında uyuması önerilir. Uyurken beyin gün içinde öğrendiklerini düzenler, beden de kendini onarır.",
    "Her gün yarım saat yürümek kalbi güçlendirir ve ruh hâlini iyileştirir. Yürüyüş için pahalı bir spor salonuna gerek yoktur. Rahat bir ayakkabı, biraz kararlılık ve güzel bir yol yeterlidir.",
    "Su içmek vücudumuzun düzgün çalışması için gereklidir. Susadığımızı hissettiğimizde vücut aslında biraz susuz kalmıştır. Gün boyunca yanında bir şişe su taşımak bu alışkanlığı kazanmanın kolay bir yoludur.",
    "Bilgisayar başında uzun süre çalışanlar duruşlarına dikkat etmelidir. Ekran göz hizasında olmalı, sırt sandalyeye dayanmalı ve ayaklar yere basmalıdır. Her yarım saatte bir kalkıp biraz gerinmek boyun ve bel ağrılarını önler.",
    "Gözlerimiz de dinlenmeye ihtiyaç duyar. Ekrana uzun süre baktığımızda göz kırpma sayımız azalır ve gözler kurur. Ara sıra uzaktaki bir noktaya bakmak ve birkaç kez yavaşça göz kırpmak gözleri rahatlatır.",
    "Yüzmek, bütün kasları birlikte çalıştıran bir spordur. Su vücudu taşıdığı için eklemlere fazla yük binmez. Bu yüzden her yaştan insan yüzmeyi güvenle yapabilir.",
    "Kahvaltı, günün en önemli öğünlerinden biri olarak bilinir. Peynir, yumurta, zeytin, domates ve tam buğday ekmeğinden oluşan bir kahvaltı uzun süre tok tutar. Güne dengeli başlayan biri, öğlene kadar daha dikkatli ve enerjik olur.",
    "Takım sporları birlikte hareket etmeyi öğretir. Bir futbol maçında en iyi oyuncu bile tek başına kazanamaz. Pas vermek, arkadaşına güvenmek ve kaybettiğinde yeniden denemek sahadan hayata taşınan değerlerdir.",
    "Stresle başa çıkmanın en basit yollarından biri derin nefes almaktır. Burnundan yavaşça dörde kadar sayarak nefes al, biraz bekle, sonra ağzından yavaşça ver. Bunu birkaç kez tekrarlamak kalp atışını yavaşlatır ve zihni sakinleştirir."
  ] },
  { id: "hikaye", ad: "Kısa hikâyeler", metinler: [
    "Küçük Elif her sabah okula giderken yol kenarındaki yaşlı kediyi selamlardı. Bir gün kedi yerinde yoktu. Elif bütün gün onu düşündü. Akşam eve dönerken kediyi, yanında üç minik yavruyla aynı köşede buldu ve sevinçten koşarak annesine haber verdi.",
    "Dedem gençliğinde balıkçıymış. Her sabah güneş doğmadan küçük teknesiyle denize açılır, öğleye doğru ağlarıyla dönermiş. Bir gün fırtınaya yakalanmış ama sakinliğini koruyup kıyıya ulaşmış. Bize hep aynı şeyi söylerdi: denizde paniğe kapılan kaybeder.",
    "Kasabanın tek saatçisi Hasan Usta, dükkânını kırk yıl boyunca her gün aynı saatte açtı. Bir sabah kapı kapalı kalınca bütün kasaba telaşlandı. Meğer usta, torununun doğumu için şehre gitmiş. Ertesi gün dükkânın kapısına küçük bir not asıldı: bugün herkese çay benden.",
    "Mert, bisiklet sürmeyi bir türlü öğrenemiyordu. Her denemede düşüyor, dizlerini yaralıyordu. Babası ona sadece ileriye bakmasını söyledi. Mert bir sonraki denemede gözlerini yoldan ayırmadı ve şaşkınlıkla fark etti ki artık kimse onu tutmuyordu.",
    "Yağmurlu bir öğleden sonra kütüphanede eski bir kitap buldum. Sayfaların arasında yıllar önce yazılmış bir mektup vardı. Mektupta biri, yıllar sonra bu kitabı okuyacak kişiye mutlu olmasını diliyordu. Mektubu yerine koydum ve altına kendi dileğimi ekledim.",
    "Köyün en yaşlı ağacının altında her akşam çocuklar toplanırdı. Ayşe Nine onlara masallar anlatır, masalın en heyecanlı yerinde susar ve devamını ertesi güne bırakırdı. Çocuklar bütün gün akşamın gelmesini beklerdi.",
    "Genç aşçı, ilk gününde ustasının tarifini harfiyen uygulamak istedi. Ama tuzu fazla kaçırdı. Usta kızmak yerine tencereye birkaç patates attı ve bekledi. Patates fazla tuzu çekti, yemek kurtuldu. O gün genç aşçı, her hatanın bir çaresi olduğunu öğrendi.",
    "Zeynep piyano çalmayı çok seviyordu ama sahneye çıkmaktan korkuyordu. Öğretmeni ona salonda tek bir kişiye çalıyormuş gibi düşünmesini söyledi. Zeynep konser günü gözlerini annesine dikti ve parçayı hiç hata yapmadan bitirdi. Alkışları duyunca korkusunun yerini sevinç aldı.",
    "Bir karınca, yaz boyunca yuvasına tane taşıdı. Yanından geçen bir çekirge ona neden bu kadar çalıştığını sordu. Karınca kışın geleceğini söyledi. Çekirge güldü ve şarkı söylemeye devam etti. Kış geldiğinde karıncanın yuvası sıcak ve doluydu.",
    "Ali, sınavdan düşük not alınca çok üzüldü. Akşam yemeğinde annesi ona hangi soruları yanlış yaptığını sordu. Birlikte hataları tek tek incelediler. Bir sonraki sınavda Ali aynı konulardan tam puan aldı ve hatalarının ona en iyi öğretmen olduğunu anladı."
  ] },
  { id: "mutfak", ad: "Mutfak ve yemek", metinler: [
    "Mercimek çorbası yapmak için önce bir soğanı ince ince doğrayıp tereyağında kavur. Ardından bir havuç ve bir patates ekle. Yıkadığın kırmızı mercimeği koyup üstünü geçecek kadar su ekle ve yumuşayana kadar pişir. Sonunda blenderdan geçirip limonla servis et.",
    "Annemin mutfağında her cuma ekmek pişerdi. Hamur sabahtan yoğrulur, temiz bir örtünün altında mayalanmaya bırakılırdı. Öğleden sonra fırından çıkan sıcak ekmeklerin kokusu bütün apartmana yayılır, komşular kapıyı çalardı.",
    "Türk kahvesi yavaş pişirildiğinde köpüğü güzel olur. Cezveye soğuk su, kahve ve istenirse şeker konur. Kısık ateşte karıştırmadan pişirilir ve köpük kabardığında fincanlara paylaştırılır. Yanında bir bardak su ile ikram edilir.",
    "Sabah kahvaltısında taze demlenmiş çay olmazsa olmazdır. Demlik kaynayan çaydanlığın üstüne konur ve çay en az on dakika demlenir. İnce belli bardaklarda tavşan kanı renginde servis edilen çay, sohbetin de başlangıcıdır.",
    "Yazın sofraların vazgeçilmezi zeytinyağlı yemeklerdir. Taze fasulye, enginar ve dolma zeytinyağıyla pişirilip soğuk olarak yenir. Bu yemekler hafiftir ve sıcak günlerde insanı yormaz.",
    "Mutfakta çalışırken temizlik çok önemlidir. Sebzeler iyice yıkanmalı, çiğ et için ayrı bir kesme tahtası kullanılmalıdır. Yemek yapmadan önce ellerini sabunla yıkamak, ailenin sağlığını korumanın en basit yoludur.",
    "Bayram sabahları büyükannemin evi baklava kokardı. Gece boyunca açtığı ince yufkaları kat kat dizer, aralarına ceviz serperdi. Tepsi fırından çıkınca üstüne şerbet dökülür ve biz çocuklar soğumasını sabırsızlıkla beklerdik.",
    "Pilav pişirmenin sırrı pirinci önceden ıslatmaktır. Islatılan pirinç süzülür, tereyağında biraz kavrulur ve üstüne sıcak su eklenir. Kısık ateşte suyunu çekene kadar pişen pilav, demlenmeye bırakılınca tane tane olur."
  ] },
  { id: "yolculuk", ad: "Yolculuk ve gezi", metinler: [
    "Tren yolculuklarını her zaman sevmişimdir. Pencereden akan manzara, tekerleklerin düzenli sesi ve vagonda tanıştığın insanlar yolculuğu güzelleştirir. Hızlı trenle şehirler arası saatler kısaldı ama eski trenlerin tadı başkaydı.",
    "Kapadokya'da sabahın erken saatlerinde gökyüzü sıcak hava balonlarıyla dolar. Peri bacalarının üstünden süzülen balonlar güneşin ilk ışıklarıyla renklenir. Aşağıdan bakanlar bu manzarayı unutamaz.",
    "Bir yolculuğa çıkmadan önce iyi bir plan yapmak gerekir. Gidilecek yerin havası öğrenilmeli, kimlik ve biletler bir arada tutulmalıdır. Çantaya fazla eşya koymamak, yolda rahat hareket etmeyi sağlar.",
    "Karadeniz yaylalarında bulutlar bazen ayaklarının altında kalır. Yeşilin her tonu yamaçlara yayılmış, ahşap evler sisin içinde kaybolur gibidir. Yayla şenliklerinde horon tepilir, tulum sesi dağlarda yankılanır.",
    "Vapurla şehrin bir yakasından ötekine geçmek, kalabalık bir günün ortasında küçük bir tatil gibidir. Martılara simit atan çocuklar, çay içen yolcular ve uzaklaşan kıyı insanın içini ferahlatır.",
    "İlk kez yurt dışına çıkan Murat, havalimanında biraz telaşlandı. Pasaport kontrolünden geçti, bagajını teslim etti ve kapı numarasını panoda aradı. Uçak havalandığında aşağıda küçülen şehre baktı ve yolculuğun heyecanını derinden hissetti.",
    "Ege kıyısındaki küçük kasabada zaman yavaş akar. Taş evlerin önünde begonviller açar, sabahları balıkçılar ağlarını onarır. Akşamüstü herkes sahile iner ve güneşin denize batışını izler.",
    "Bisikletle şehir turu yapmak hem sağlıklı hem eğlencelidir. Arabayla fark edemeyeceğin küçük sokakları, gizli kalmış kahveleri ve eski yapıları keşfedersin. Yorulduğunda bir ağaç gölgesinde mola vermek de cabası."
  ] },
  { id: "hayvan", ad: "Hayvanlar", metinler: [
    "Arılar, çiçekten çiçeğe konarak bitkilerin tozlaşmasını sağlar. Yediğimiz meyve ve sebzelerin büyük bir bölümü bu küçük canlılar sayesinde yetişir. Bir arı kovanında binlerce işçi arı, tek bir kraliçe için düzen içinde çalışır.",
    "Yunuslar oldukça zeki deniz memelileridir. Birbirleriyle ıslıklara benzeyen seslerle haberleşir, gruplar halinde avlanırlar. Bazen teknelerin yanında yüzüp oyun oynarlar ve denizcilerin en sevdiği yol arkadaşlarıdır.",
    "Kediler günün büyük bölümünü uyuyarak geçirir. Uyanık olduklarında ise çok dikkatlidirler. Kulaklarını farklı yönlere çevirerek en küçük sesi bile duyar, karanlıkta insanlardan çok daha iyi görürler.",
    "Göçmen kuşlar her yıl binlerce kilometre yol alır. Sonbaharda sıcak ülkelere uçar, ilkbaharda yeniden yuvalarına dönerler. Leylekler bu yolculukta yönlerini bulmak için güneşi, yıldızları ve yer şekillerini kullanır.",
    "Köpekler insanların en eski dostlarındandır. Koku alma duyuları o kadar güçlüdür ki kaybolan insanları bulmakta, çığ altındakileri kurtarmakta görev alırlar. Sahiplerine olan sadakatleri ise dillere destandır.",
    "Kaplumbağalar çok uzun yaşayan hayvanlardır. Sırtlarındaki sert kabuk onları düşmanlarından korur. Deniz kaplumbağaları yumurtalarını kumsallara bırakır ve yavrular yumurtadan çıkınca ay ışığını izleyerek denize ulaşmaya çalışır.",
    "Karıncalar kendi ağırlıklarının birkaç katı yükü taşıyabilir. Yuvaları yer altında uzanan tüneller ve odalardan oluşur. Yiyecek bulan karınca geride bir koku izi bırakır ve diğerleri bu izi takip ederek aynı yere ulaşır.",
    "Atlar ayakta uyuyabilen hayvanlardır. Bacaklarındaki özel yapı sayesinde dizlerini kilitler ve devrilmeden dinlenirler. Yüzyıllar boyunca insanlara yolculukta, tarlada ve savaşta eşlik etmişlerdir."
  ] },
  { id: "okul", ad: "Okul ve öğrenme", metinler: [
    "On parmak klavye kullanmayı öğrenen biri, bir süre sonra tuşlara bakmadan yazmaya başlar. Başlangıçta yavaş ilerlemek normaldir. Önemli olan her harfi doğru parmakla basmak ve her gün biraz pratik yapmaktır. Hız, doğruluğun ardından kendiliğinden gelir.",
    "Ders çalışırken telefonu başka bir odaya bırakmak dikkati artırır. Kısa aralarla çalışmak da faydalıdır: yirmi beş dakika çalış, beş dakika dinlen. Bu yöntem hem yorgunluğu azaltır hem de öğrenilenlerin akılda kalmasını kolaylaştırır.",
    "İyi bir öğretmen öğrencisine yalnızca bilgi vermez, merak etmeyi de öğretir. Soru sormaktan çekinmeyen öğrenciler konuları daha derinden kavrar. Bir sınıfta sorulan her soru, aslında herkesin öğrenmesine yardım eder.",
    "Okumak, kelime dağarcığını geliştirmenin en kolay yoludur. Her gün birkaç sayfa okuyan biri, farkında olmadan yüzlerce yeni kelime öğrenir. Okudukça yazmak da kolaylaşır, çünkü cümlelerin nasıl kurulduğunu sezmeye başlarsın.",
    "Yeni bir dil öğrenmek sabır ister. İlk haftalarda basit kelimeleri ezberlemek zor gelebilir. Ancak her gün kısa bir süre çalışan, dinleyen ve konuşmaya çalışan biri, birkaç ay sonra basit sohbetleri anlamaya başlar.",
    "Not tutmak, derste söylenenleri hatırlamanın en iyi yoludur. Her şeyi yazmaya çalışmak yerine önemli noktaları kısa cümlelerle not almak gerekir. Akşam bu notları bir kez okumak, öğrenilenlerin kalıcı olmasını sağlar.",
    "Hata yapmaktan korkmamak öğrenmenin bir parçasıdır. Klavyede yanlış tuşa bastığında durup doğrusunu bulmak, beynine doğru hareketi bir kez daha öğretir. Her hata, bir sonraki denemede daha iyi olman için küçük bir işarettir.",
    "Okul bahçesinde zil çaldığında herkes sınıflarına koştu. Öğretmen tahtaya günün konusunu yazdı ve öğrencilerden defterlerini açmalarını istedi. Ders boyunca herkes dikkatle dinledi, çünkü ertesi hafta önemli bir sınav vardı.",
    "Bakmadan yazmak bir alışkanlıktır ve alışkanlıklar tekrarla oluşur. Parmakların tuşların yerini öğrendikçe gözlerin ekranda kalır. Bir süre sonra düşündüğün kelimeyi parmakların kendiliğinden yazar ve yazmak konuşmak kadar doğal hâle gelir."
  ] },
  { id: "meslek", ad: "İş ve meslekler", metinler: [
    "Bir çiftçinin günü güneş doğmadan başlar. Önce hayvanlarını besler, sonra tarlaya çıkar. Ekim zamanında toprağı sürer, tohumları eker ve yağmur için gökyüzüne bakar. Hasat günü geldiğinde bütün yılın emeği karşılığını bulur.",
    "Hemşireler hastanelerde gece gündüz demeden çalışır. Hastaların ilaçlarını zamanında verir, ateşlerini ölçer ve onlara moral olurlar. Bir hastanın iyileşmesinde doktor kadar hemşirenin de payı büyüktür.",
    "Marangoz atölyesinde talaş kokusu hiç eksik olmaz. Usta önce ağacı ölçer, sonra keser ve parçaları zımparalar. Birleştirdiği parçalardan ortaya çıkan masa, yıllarca bir ailenin sofrası olur.",
    "Postacı her sabah çantasını mektuplar ve paketlerle doldurur. Mahalledeki her evin adresini ezbere bilir. Yağmurda, karda ve sıcakta yürüyerek mektupları sahiplerine ulaştırır.",
    "Bir yazılımcı gününün çoğunu bilgisayar başında geçirir. Kod yazar, hataları bulur ve programın düzgün çalışıp çalışmadığını dener. Hızlı ve doğru yazmak, bu meslekte çok değerli bir beceridir.",
    "İtfaiyeciler bir yangın ihbarı geldiğinde birkaç dakika içinde yola çıkar. Ağır ekipmanlarını giyer, hortumlarını hazırlarlar. Yangın söndürüldükten sonra da bölgenin güvenli olduğundan emin olmadan ayrılmazlar.",
    "Sekreterler ve büro çalışanları gün boyunca yazışma yapar, telefonlara cevap verir ve dosyaları düzenler. Hızlı ve hatasız yazmak, bu işlerde zaman kazandırır. On parmak yazabilen biri aynı işi çok daha kısa sürede bitirir.",
    "Aşçılar mutfakta hızlı ama düzenli çalışmak zorundadır. Her malzeme önceden hazırlanır, her tabak özenle süslenir. Yoğun bir akşamda yüzlerce yemek, aynı lezzette ve zamanında masalara ulaşmalıdır."
  ] },
  { id: "hukuk", ad: "Hukuk ve adliye dili", metinler: [
    "Duruşma saatinde taraflar salona alındı. Hâkim, dosyanın son durumunu okuduktan sonra tanıkların dinlenmesine karar verdi. Zabıt kâtibi, söylenen her cümleyi dikkatle tutanağa geçirdi.",
    "Tanık, olay günü saat on dokuz sularında evine dönerken kavga seslerini duyduğunu söyledi. Sokağa çıktığında iki kişinin tartıştığını gördüğünü, kimseye vurulduğunu görmediğini beyan etti. Beyanı okundu, doğru olduğunu belirterek imzaladı.",
    "Mahkeme, dosyanın eksik kaldığını tespit ederek bilirkişi raporu alınmasına karar verdi. Bilirkişiden, olay yerindeki hasarın bedelini hesaplaması istendi. Duruşma, raporun gelmesi için ileri bir tarihe ertelendi.",
    "Davacı vekili, müvekkilinin uğradığı zararın tazmin edilmesini talep etti. Davalı vekili ise iddiaların gerçeği yansıtmadığını, delillerin yetersiz olduğunu savundu. Hâkim, tarafların delillerini sunmaları için süre verdi.",
    "Zabıt kâtibi, duruşma boyunca söylenenleri eksiksiz ve hızlı bir şekilde yazmakla görevlidir. Tutanak, yargılamanın resmî kaydıdır. Bu nedenle kâtibin dikkatli, düzenli ve hızlı yazabilmesi çok önemlidir.",
    "Sanık, kendisine yöneltilen suçlamayı kabul etmediğini söyledi. Olay saatinde iş yerinde olduğunu, bunu çalışma arkadaşlarının doğrulayabileceğini belirtti. Mahkeme, bu kişilerin tanık olarak dinlenmesine karar verdi.",
    "Dilekçe, bir kuruma yazılı olarak başvurmanın en yaygın yoludur. Dilekçede başvuranın adı, adresi ve talebi açıkça yazılmalıdır. Sonuna tarih atılır ve imza ile bitirilir. Ekler varsa altta tek tek sıralanır.",
    "Tebligat, bir belgenin ilgili kişiye resmî yolla ulaştırılmasıdır. Tebligat yapılmadan bazı süreler başlamaz. Bu yüzden adresin doğru ve güncel olması, yargılamanın sağlıklı ilerlemesi için büyük önem taşır."
  ] },
  { id: "mektup", ad: "Mektup ve anı", metinler: [
    "Sevgili kardeşim, mektubunu aldım ve çok sevindim. Burada her şey yolunda, havalar ısınmaya başladı. Bahçedeki ağaçlar çiçek açtı, annem her sabah onları sulamayı ihmal etmiyor. Seni çok özledik, tatilde mutlaka gel.",
    "Çocukluğumun yazları hep köyde geçerdi. Sabah erkenden dedemle tarlaya gider, öğlen ağacın gölgesinde ekmek ve peynir yerdik. Akşamları ise dere kenarında arkadaşlarla oyun oynar, karanlık basana kadar eve dönmezdik.",
    "Değerli öğretmenim, yıllar geçse de bana öğrettiklerinizi unutmadım. Okumayı sevdirdiğiniz için size her zaman minnettar kalacağım. Şimdi ben de bir öğretmenim ve öğrencilerime sizin bana gösterdiğiniz sabrı göstermeye çalışıyorum.",
    "İlk iş günümü hiç unutmam. Sabah erkenden kalkıp en güzel gömleğimi giydim. Ofise vardığımda herkes güler yüzle karşıladı. Gün sonunda yorgundum ama yeni bir hayata başlamanın heyecanı içimi dolduruyordu.",
    "Sevgili dostum, uzun zamandır haberleşemedik. Yeni şehrime alıştım, işim de yolunda gidiyor. Hafta sonları sahilde yürüyüş yapıyor, akşamları kitap okuyorum. Bir gün buraya gelirsen sana en güzel kahveciyi göstereceğim.",
    "Babaannemin evinde eski bir sandık vardı. İçinde el işlemeli örtüler, sararmış fotoğraflar ve özenle katlanmış mektuplar saklanırdı. Her bayram o sandığı açar, bize her eşyanın hikâyesini tek tek anlatırdı."
  ] }
];

/* İlk derslerde (az harf açıkken) yazılabilen anlamlı kısa cümleler. Harf sınırına göre otomatik seçilir. */
window.KISITLI_CUMLELER = [
  /* a s d f j k l ş i g h e r */
  "ali ile selda derse geldi", "kediler sahile geldi", "keşke herkes derse gelse", "elif sahile geldi", "hale ile şahika şehre geldiler",
  "selda ile ali şehre gelir", "herkes sahile gelir", "kardeşler el ele şehre geldi", "şehirdeki kediler sahile geldi",
  "işler hafiflerse ali ile elif sahile gelir", "keşke ali sahile erkek kardeşi ile gelse", "her derse erkekler geldi", "ali raflardaki eski dergileri sildi",
  "ali eski şehre gelirdi", "keşke derslere elif de gelse", "kardeşler sahile gelse ali de gelir",
  /* + u ı */
  "kuşlar sahile geldi", "kış gelirse kuşlar gider", "ali ışıkları kısar", "kardeşler kuşlara darı aldı", "kırlarda kuşlar şakıdı",
  "sırası gelirse herkes kalkar", "ali kışları sahile gelir", "kediler ılık halılarda kaldı", "kuşlar kış gelirse sahile gider",
  "ılık suda kalırsa kirli kaşıklar arınır",
  /* + t y */
  "ali tatlı yedi", "ayşe ile yusuf derse geldi", "hayat kısa tatlı yaşa", "taşlar yerde kaldı", "yaşlı kedi her yıl sahile gelir",
  "her yıl tatilde sahile gidilir", "yaşlı dede ayakta durdu", "tahta kayık sahile yaklaştı", "tatil yaklaştı herkes sahile gitti",
  "ayşe ile ali tatlı yediler",
  "tatlıyı yiyip derse gittiler", "her yıl tatile ailecek gideriz",
  "yeşil tarlalar yaşlı kişiye eski yılları hatırlattı", "kuşlar sıcak yerlere gitti", "yaşlı kişi sırtı sert diye ayakta durdu",
  /* + o p */
  "ali okula gitti", "ayşe kitap okur", "yollar karla kaplı", "kapıyı kapat", "ali okulda top atar", "doktor hastayı iyileştirdi",
  "polis yolu kapattı", "eski kitaplar raflarda duruyor", "kar yolları kapattı", "toprak ıslaktı fideleri diktik",
  "kitap okurken saat ilerledi", "poşetleri ayrı kutulara at", "ayşe postaya gitti", "sokak kedileri kapıda yatıyor",
  "yaşlı dede parkta oturur", "ayşe sokakta top oyna diye ısrar etti", "okul kapısı saat sekizde kapalı", "doktor her hastayı dikkatle dinler",
  "ali tatilde okulu özlüyor", "ayşe sabah erken kalkıp spor yapar",
  /* + ğ ü */
  "yağış dağları kapladı", "dağda kar yağdı", "kuşlar dağa doğru gitti", "ayşe yoğurt aldı", "sarı yapraklar yere düştü", "ali hep güler",
  "dağda yürüyüş yaptık", "sütlü tatlı soğuktu", "kış soğuktu herkes üşüdü", "ağır yükü sırtladı", "her yağışta dere taşar",
  "tüylü kedi kapıda uyudu", "ayşe güldü", "doğru yolu bulduk", "dağ köyleri yağışlı", "ali dört kitap okudu",
  "her sabah süt içer", "yaşlı adam dağ yolunu iyi bilir", "yağmur yağarken dağa gittik",
  /* + b n */
  "bugün güneşli bir gün", "ben okula giderken yağmur başladı", "bu sabah erken kalktık", "bu kitabı okudun", "her gün biraz yürü",
  "bahar geldi kuşlar döndü", "annesi ona bir kitap aldı", "bu yıl kış erken geldi", "ben de seninle geleyim", "bir bardak su istedi",
  "yarın sabah erken yola çıkarız", "annesiyle birlikte pazara gitti", "bu yol ormanın içinden geçer", "bir gün bu şehre yine gelirim",
  "kardeşi ona yardıma koştu", "bütün gün kitap okudu", "biraz dinlen sonra yine dene", "bu akşam herkes erken uyudu",
  "tren istasyondan saat dokuzda kalktı", "ayşe bahçede yeni fidanlar dikti", "her sabah bir saat yürüyüş yapar", "eski bir dost bugün bize uğradı",
  /* + m ö */
  "akşam yemeğinde annem çorba yaptı", "bu sabah erkenden yola çıktık", "kardeşim her gün kitap okur", "öğretmen bugün yeni bir konu anlattı",
  "annem bahçede domates yetiştiriyor", "bu yıl tatilde köye gideceğiz", "dedem bize eski günleri anlattı", "her akşam yarım saat yürürüm",
  "öğle yemeğinden sonra biraz dinlendik", "pazartesi günü okul başlıyor", "babam bugün işten erken döndü", "bütün gün yağmur yağdı",
  "öğrenmek için her gün biraz çalışmak gerekir", "kardeşim bisiklet sürmeyi öğrendi", "akşam olunca sokak lambaları yandı",
  "sabah kahvaltısında peynir ile ekmek yedik", "bu kitabı bir haftada bitirdim", "annem bana sıcak bir süt getirdi",
  /* + c v */
  "çocuklar bahçede top oynuyor", "ev ödevini bitirince dışarı çıkabilirsin", "kahvaltıda taze ekmek ve peynir vardı",
  "cuma günü ailecek pikniğe gittik", "kitap okumak insanın ufkunu genişletir", "havalar ısınınca kuşlar geri döner",
  "sevgi ve saygı her ilişkinin temelidir", "akşam eve dönünce ödevlerimi yaptım", "bu cadde her sabah çok kalabalık olur",
  "ceviz ağacının gölgesinde dinlendik", "vapur iskeleye yanaştı ve yolcular indi", "evin önündeki ağaçlar çiçek açtı",
  /* + ç */
  "çay demlenince herkes sofraya oturdu", "çocuklar okuldan sonra parkta oynadı", "çarşıdan taze meyve ve sebze aldık",
  "üç gün boyunca yağmur hiç durmadı", "çantamı evde unuttuğumu okulda fark ettim", "çiçekler bahar gelince açar"
];

/* Ham (noktalamalı) paragrafları sakla: cümlelere bölmek için gerekli. uygulama.js normalleştirmeden önce çalışır. */
(function () {
  const IC = window.ICERIK; if (!IC) return;
  const ham = [];
  (IC.paragraflar || []).forEach(p => ham.push({ konu: "genel", metin: p }));
  (IC.pratikKategorileri || []).forEach(c => { if (c.id !== "kelimeler") (c.metinler || []).forEach(p => ham.push({ konu: c.id, metin: p })); });
  IC.paragraflar = IC.paragraflar || [];
  /* Paragraflar genel havuza eklenir (paragraf metinleri). Pratik kategorilerine bağlamak Pratik tarafının işi:
     window.PARAGRAF_KONULARI oradan okunabilir. */
  window.PARAGRAF_KONULARI.forEach(k => k.metinler.forEach(p => { ham.push({ konu: k.id, metin: p }); IC.paragraflar.push(p); }));
  window.PARAGRAF_HAM = ham;
})();
