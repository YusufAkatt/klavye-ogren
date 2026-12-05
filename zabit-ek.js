/* =====================================================================
   zabit-ek.js  -  EK ZABIT KATİPLİĞİ METİNLERİ VE PROVALARI
   icerik.js'teki zabit.metinler ve zabit.provalar listelerine EKLENİR.
   Kural: tamamen küçük harf, noktalama/rakam/paragraf yok, çift boşluk yok.
   Yeni metin eklemek için "yeni" listesinin sonuna bir satır ekle;
   yeni prova için "provalar" listesine {baslik, metinler: [yeni listedeki sıra numaraları]} ekle.
   Tüm metinler özgün yazılmıştır.
   ===================================================================== */
(function () {
  if (!window.ICERIK || !window.ICERIK.zabit) return;
  var Z = window.ICERIK.zabit, taban = Z.metinler.length;
  var yeni = [
    "duruşma saati geldiğinde salona taraf vekilleri ve tanıklar alındı başkan oturumu açarak dosyanın numarasını okudu katip tutanağa duruşmanın başladığı saati ve hazır bulunanları yazdı davacı vekili dilekçesini tekrar etti davalı vekili ise cevap dilekçesindeki savunmaları aynen sürdürdüğünü söyledi",
    "mahkeme tanığın kimlik bilgilerini sorduktan sonra gerçeği söyleyeceğine dair yemin ettirdi tanık olay günü işyerinde bulunduğunu ve davalının kapıdan çıktığını gördüğünü anlattı sorular cevaplandıktan sonra ifadesi kendisine okundu ve imzası alınarak salondan ayrılmasına izin verildi",
    "bilirkişi raporu dosyaya girdikten sonra taraflara tebliğ edilmiş ve itirazları için iki haftalık süre verilmiştir davacı tarafın raporun hesaplama yönteminde hata bulunduğunu belirten dilekçesi üzerine mahkeme ek rapor alınmasına karar vermiş ve bilirkişiye yeni bir süre tanımıştır",
    "keşif günü heyet taşınmazın bulunduğu mahalleye gitti taraflar ve vekilleri de yerinde hazır bulundu bilirkişi arazinin sınırlarını ölçerek krokiyi hazırladı komşu parsel sahipleri sınırların doğru gösterildiğini söyledi keşif tutanağı yerinde düzenlenerek herkese okundu ve imzalandı",
    "sanık savunmasında kendisine yöneltilen eylemi işlemediğini olay yerinde bulunmadığını ve iddiaların tamamen asılsız olduğunu belirtti müdafii de dosyadaki delillerin yetersiz olduğunu söyleyerek beraat talebinde bulundu mahkeme savcının mütalaası için duruşmaya kısa bir ara verdi",
    "cumhuriyet savcısı esas hakkındaki mütalaasını sunarak sanığın üzerine atılı suçun sabit olduğunu ve cezalandırılması gerektiğini bildirdi sanık ve müdafii son sözlerini söylediler mahkeme dosyayı inceleyerek hükmün açıklanması için ertesi güne kadar duruşmayı erteledi",
    "tebligat memuru adreste kimseyi bulamadığı için evrakı komşuya bırakmış ve durumu tebligat parçasına yazmıştır alıcı evrakı üç gün sonra aldığını belirterek süreyi kaçırdığını iddia etmiştir mahkeme tebligatın usulüne uygun yapılıp yapılmadığının incelenmesine karar vermiştir",
    "icra müdürlüğü borçluya ödeme emri göndermiş ve yedi gün içinde borcun ödenmesini ya da itiraz edilmesini bildirmiştir borçlu süresi içinde itiraz dilekçesini vermediği için takip kesinleşmiş ve alacaklının talebi üzerine borçlunun maaşına haciz konulmasına karar verilmiştir",
    "kira sözleşmesinin sona ermesine rağmen taşınmazı boşaltmayan kiracı hakkında ev sahibi tahliye davası açmıştır mahkeme taraflardan sözleşmenin aslını istemiş ve ödeme belgelerinin dosyaya sunulmasını söylemiştir duruşma kiracının cevabını vermesi için bir ay sonraya bırakılmıştır",
    "işçi çalıştığı sürece fazla mesai ücretinin ödenmediğini ileri sürerek dava açmıştır işveren ise bordroların imzalı olduğunu ve tüm ücretlerin eksiksiz verildiğini savunmuştur mahkeme işyerinde çalışan eski personelin tanık olarak dinlenmesine ve bordro kayıtlarının incelenmesine karar vermiştir",
    "miras bırakanın ölümünden sonra mirasçılar noterde toplanarak terekenin paylaşımı konusunda anlaşamamış bunun üzerine mahkemeden ortaklığın giderilmesi talep edilmiştir mahkeme taşınmazların değerinin tespiti için bilirkişi atanmasına ve tüm mirasçılara duruşma gününün bildirilmesine karar vermiştir",
    "trafik kazasında araç sürücüsü kırmızı ışıkta geçtiği iddiasıyla yargılanmıştır tanık ifadeleri ve kamera kayıtları dosyaya eklenmiş bilirkişi kusur oranını belirlemek üzere rapor hazırlamıştır sürücü olay anında hızının sınırın altında olduğunu söyleyerek kusurlu bulunmayı kabul etmemiştir",
    "boşanma davasında taraflar çocukların velayeti konusunda anlaşamadıkları için mahkeme sosyal inceleme raporu istemiştir uzman çocukların yaşadığı evi gezerek anne ve babayla ayrı ayrı görüşmüş ve raporunu mahkemeye sunmuştur mahkeme raporu tarafların görüşüne açmış ve duruşmayı ertelemiştir",
    "tapu kayıtlarına göre taşınmaz üç ayrı kişi adına hisseli olarak görünmekte olup hissedarlardan biri satış işlemine itiraz etmiştir mahkeme tapu müdürlüğünden kayıtların onaylı örneklerini istemiş ve satış sözleşmesinin geçerli olup olmadığının incelenmesi için dosyayı bilirkişiye vermiştir",
    "arabulucu taraflarla ayrı ayrı görüşerek uyuşmazlığın nedenlerini dinlemiş ve ortak bir çözüm bulmaları için öneriler sunmuştur görüşmeler sonunda taraflar ödeme planı konusunda anlaşmış ve tutanağı imzalamıştır anlaşma belgesi mahkemeye sunularak icra edilebilirlik şerhi için başvuru yapılmıştır",
    "savcılık soruşturma sırasında şüpheliyi ifadesini vermek üzere çağırmış ve kendisine susma hakkı ile avukat isteme hakkını hatırlatmıştır şüpheli avukatı gelene kadar konuşmak istemediğini söylemiş bunun üzerine ifade alma işlemi ertelenmiş ve yeni bir gün belirlenmiştir",
    "istinaf başvurusu kararın tebliğinden itibaren iki hafta içinde dilekçe ile yapılır dilekçede kararın hangi yönlerinin hukuka aykırı olduğu açıkça yazılmalıdır başvuru harcı yatırıldıktan sonra dosya bölge adliye mahkemesine gönderilir ve karşı tarafa başvurunun bir örneği bildirilir",
    "mahkeme kalemine gelen her evrak gelen evrak defterine tarih ve sayı verilerek kaydedilir sonra ilgili dosyaya takılır ve hakimin önüne konur eksik harç ya da yanlış adres gibi hatalar fark edilirse ilgili kişiye bildirim yapılır kayıtların düzenli tutulması dosyanın kaybolmasını önler",
    "yargıç tutanağı imzaladıktan sonra katip dosyayı arşive göndermek üzere hazırladı sayfaları numaralandırdı ve içindekiler listesini yazdı dosyanın kapağına dava numarasını mahkemenin adını ve karar tarihini ekledi arşiv memuru teslim aldığında bir makbuz düzenleyerek katibe verdi",
    "avukat müvekkilinin yokluğunda duruşmaya katılmak için vekaletname sunmuş mahkeme belgeyi inceleyerek geçerli olduğunu görmüş ve vekilin duruşmayı yürütmesine izin vermiştir müvekkil ise ertesi gün dilekçeyle gelerek yeni bir tanık göstermek istediğini bildirmiştir",
    "mahkeme davalıya verilen sürenin bitmesine rağmen cevap dilekçesinin sunulmadığını görerek dosyayı incelemeye aldı davacının delilleri yeterli bulunduğundan duruşma günü verilmesine gerek görülmeden karar verilmesi kararlaştırıldı karar taraflara tebliğ edilmek üzere kaleme gönderildi",
    "gizli kalması gereken belgeler dosyanın ayrı bir bölümünde saklanır ve sadece yetkili personel tarafından görülebilir katip bu belgeleri kimseye göstermemekle ve çoğaltmamakla yükümlüdür kurum dışından gelen taleplerde önce başkanın izni alınır ve talep yazılı olarak kayda geçirilir",
    "yemin tutanağında tanığın adı soyadı doğum yeri ve mesleği eksiksiz yazılmalıdır ayrıca tanığın taraflarla bir yakınlığı olup olmadığı da sorulur ve cevabı tutanağa geçirilir yakınlık varsa mahkeme tanığın dinlenip dinlenmeyeceğine karar verir ve gerekçesini kısaca belirtir",
    "belediye imar komisyonu kararında yapının ruhsata aykırı olduğunu tespit etmiş ve sahibine otuz gün içinde gerekli düzeltmeleri yapması için yazılı bildirim göndermiştir sahibi bildirime itiraz ederek idare mahkemesinde iptal davası açmış ve yürütmenin durdurulmasını da istemiştir",
    "vergi mükellefi ödeme emrine karşı dava açarak tarhiyatın hatalı yapıldığını söylemiş idare ise defter kayıtlarının eksik tutulduğunu savunmuştur mahkeme mali müşavir bilirkişiden rapor alınmasına karar vermiş ve rapor gelinceye kadar tahsilatın durdurulması talebini incelemeye almıştır",
    "kamu görevlisi hakkında disiplin soruşturması başlatılmış soruşturmacı olay günü görevli diğer personelin ifadelerini almış ve görevli hakkında savunma istenmiştir savunmada kendisine verilen talimatın yazılı olmadığı ve sözlü bildirildiği ileri sürülmüştür kurul bu savunmayı değerlendirerek karar verecektir",
    "çocuk mahkemesi duruşma salonunda herkesin sakin olmasını isteyerek oturumu kapalı yapmıştır çocuğun ailesi ve avukatı salona alınmış sosyal çalışma görevlisi hazırladığı raporu okumuştur hakim çocuğun yararını gözeterek koruyucu önlemlerin uygulanmasına karar vermiştir",
    "ticaret mahkemesi şirketin ortakları arasındaki anlaşmazlığı incelemek için defterleri ve yönetim kurulu kararlarını istemiştir ortaklardan biri payını devretmek istemediğini diğeri ise ortaklıktan çıkarılması gerektiğini söylemektedir mahkeme uzman bilirkişi heyetinin kurulmasına karar vermiştir",
    "adli tıp kurumundan gelen rapora göre yaralanma hayati tehlike oluşturmamış ancak iyileşme süresi uzun sürmüştür mağdur tedavi masraflarının karşılanması için tazminat talebinde bulunmuştur sanığın avukatı raporun eksik olduğunu belirterek yeni bir inceleme yapılmasını istemiştir",
    "mahkeme heyeti karar için çekildiğinde salondaki herkes ayağa kalktı başkan kararı yüksek sesle okuyarak gerekçesini kısaca açıkladı taraflara kanun yolu ve süre hakkında bilgi verildi katip karar özetini tutanağa geçirerek hazır bulunanlara imzalattı ve duruşma sona erdi",
    "geçici yönetim kurulu toplantı tutanağında alınan kararları sırasıyla yazmış her karar için oy sayısını ve imza sahiplerini belirtmiştir tutanak bir sonraki toplantıda okunmuş ve düzeltme istenmediği için kabul edilmiştir kabul edilen tutanak arşive kaldırılarak ilgili ortaklara birer nüshası verilmiştir",
    "talep sahibi dilekçesinde adresini telefon numarasını ve vekilinin bilgilerini yazmadığı için mahkeme eksikliklerin tamamlanması için kısa bir süre vermiştir verilen süre içinde eksiklikler giderilmezse dilekçenin işleme konulmayacağı kendisine ihtar edilmiştir katip ihtarı tebligata çıkarmıştır"
  ];
  var provalar = [
    { baslik: "Prova 10 (kısa)", metinler: [0, 1] },
    { baslik: "Prova 11 (kısa)", metinler: [2, 3] },
    { baslik: "Prova 12 (kısa)", metinler: [4, 5] },
    { baslik: "Prova 13 (kısa)", metinler: [6, 7] },
    { baslik: "Prova 14 (kısa)", metinler: [8, 9] },
    { baslik: "Prova 15 (kısa)", metinler: [10, 11] },
    { baslik: "Prova 16 (kısa)", metinler: [12, 13] },
    { baslik: "Prova 17 (orta)", metinler: [14, 15, 16] },
    { baslik: "Prova 18 (orta)", metinler: [17, 18, 19] },
    { baslik: "Prova 19 (orta)", metinler: [20, 21, 22] },
    { baslik: "Prova 20 (orta)", metinler: [23, 24, 25] },
    { baslik: "Prova 21 (orta)", metinler: [26, 27, 28] },
    { baslik: "Prova 22 (orta)", metinler: [29, 30, 31] },
    { baslik: "Prova 23 (uzun)", metinler: [0, 2, 4, 6, 8] },
    { baslik: "Prova 24 (uzun)", metinler: [1, 3, 5, 7, 9, 11] },
    { baslik: "Prova 25 (uzun)", metinler: [12, 14, 16, 18, 20] },
    { baslik: "Prova 26 (uzun)", metinler: [13, 15, 17, 19, 21, 23] },
    { baslik: "Prova 27 (uzun)", metinler: [22, 24, 26, 28, 30] },
    { baslik: "Prova 28 (uzun karışık)", metinler: [31, 5, 10, 15, 20, 25] },
    { baslik: "Prova 29 (çok uzun)", metinler: [0, 1, 2, 3, 4, 5, 6, 7] }
  ];
  yeni.forEach(function (m) { Z.metinler.push(m); });
  provalar.forEach(function (p) { Z.provalar.push({ baslik: p.baslik, metinler: p.metinler.map(function (i) { return taban + i; }) }); });
})();
