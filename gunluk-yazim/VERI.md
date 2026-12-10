# Günlük yazım ölçer – ortak sözleşme

Windows'ta her yerde yazılanları ölçen tepsi programı. Metin **kaydedilmez**; yalnız sayılar ve
"düzeltilerek yazılmış" kelimeler saklanır. Hiçbir veri internete gönderilmez.

## Dosyalar (gunluk-yazim/)
| Dosya | Sahibi | Görev |
|---|---|---|
| `ana.py` | çekirdek | Giriş noktası: `main()`. `--arka-plan` ile açılırsa pencere yok, doğrudan tepside başlar (zaten hiç pencere yok). Ölçeri, tepsiyi ve `kopru.baslat(...)`'ı başlatır. |
| `olcer.py` | çekirdek | Klavye kancası (WH_KEYBOARD_LL, ctypes), hesaplama, `veri.json` kaydı |
| `sifre.py` | çekirdek | Şifre alanı tespiti (Win32 ES_PASSWORD + UI Automation IsPassword) |
| `tepsi.py` | çekirdek | Sistem tepsisi simgesi (anlık hız sayısı) ve menü (pystray + Pillow) |
| `kopru.py` | köprü | `baslat(veri_getir)` → 127.0.0.1:47210, `GET /veri` |
| `otomatik_baslat.py` | derleme | `acik_mi()`, `ac()`, `kapat()` |
| `gereksinimler.txt` | çekirdek | pip bağımlılıkları |
| `paketleme/`, `.github/workflows/gunluk-yazim.yml` | derleme | PyInstaller + kurulum |

## Kayıt yeri
`%APPDATA%\KlavyeOgren\veri.json` (ölçüm) ve `%APPDATA%\KlavyeOgren\ayarlar.json` (program ayarları).

## veri_getir() / GET /veri biçimi
```json
{
  "surum": 1,
  "program": "0.1.0",
  "guncellendi": 1765211400000,          // epoch ms
  "olcumAcik": true,                     // duraklatıldıysa ya da kapalıysa false
  "kapali": true,                        // yalnız ölçüm kapalıyken var (varsayılan: kapalı; site Ayarlar'dan açınca başlar)
  "anlik": { "wpm": 42, "yaziyor": true }, // son ~60 sn'lik hız (tepsideki sayı)
  "gunler": {
    "2026-12-08": {                      // yerel tarih, YYYY-MM-DD
      "vurus": 5321,                     // sayılan tuş vuruşu (karakter + geri silme)
      "karakter": 4980,                  // yazılan karakter (boşluk dahil)
      "geriSilme": 341,                  // Backspace (Ctrl+Backspace = 1)
      "sn": 912,                         // aktif yazma süresi, saniye (3 sn'den uzun duraklar sayılmaz)
      "wpm": 66,                         // kelime/dk = (karakter/5) / (sn/60), sitedeki k/dk ile aynı
      "enIyiWpm": 81,                    // gün içindeki en iyi ~1 dakikalık hız
      "dogruluk": 93,                    // % = 100 * (karakter - geriSilme) / karakter, en az 0
      "saat": { "9": 120, "14": 300 },   // saat (0-23) → aktif saniye
      "tus": {                           // anahtar: tuşun Shift'siz karakteri, küçük harf (sitedeki save.tus ile aynı: "a", "ı", "i", ",", " ")
        "a": { "n": 412, "hata": 9, "ms": 180 }   // n: basış, hata: hemen ardından silinen, ms: ortalama basma gecikmesi (1,5 sn'den kısa aralıklar)
      },
      "uygulama": { "winword.exe": 400 } // süreç adı → aktif saniye (hariç tutulanlar yok)
    }
  },
  "hataliKelimeler": [                   // en yeni önce, en fazla 300
    { "k": "kelime", "n": 3, "son": 1765211400000 }  // k: düzeltilmiş (son) hali, küçük harf; n: kaç kez düzeltildi
  ]
}
```
Kurallar:
- Hatalı kelime = içinde Backspace kullanılarak yazılmış kelime. Yalnız harflerden oluşan (Türkçe harfler dahil),
  2–25 harflik kelimeler saklanır; rakam/simge içeren hiçbir şey saklanmaz (şifre güvenliği).
- Şifre alanındayken, hariç tutulan uygulamadayken ya da ölçüm duraklatılmışken hiçbir şey sayılmaz.
- Programın enjekte ettiği/otomatik tekrar eden tuşlar sayılmaz; Ctrl/Alt/Win kısayolları sayılmaz.
- Günler 90 günden eskiyse silinir. `veri.json` dosyasında tuşlarda iç alan `_msn` de bulunur; `/veri` yanıtında çıkarılır.
- Windows duman testi: `python gunluk-yazim/deneme_windows.py` (gerçek veriye dokunmaz).
- Site bu veriyi okurken `gunler` içindeki günleri üzerine yazarak (program her zaman tam günü verir) birleştirebilir.

## Komut: POST /ayar
Site, Ayarlar'daki "Günlük hayat ölçümü" kutusunu iletir: gövde `{"olcum": true|false}`. Origin zorunlu (yalnız https://yusufakatt.github.io), 1 KB sınır. Program ölçümü yalnız `true` komutuyla başlatır; varsayılan kapalıdır, ayarlar.json'da `kapali` olarak kalıcıdır. Tepsi menüsünde "Günlük hayat ölçümü açık" yerel anahtarı vardır.
