"""10 Parmak • Günlük yazım: Windows'ta her yerde yazdıklarını ölçen tepsi programı.

Çalıştırma: python ana.py   (ya da derlenmiş exe; --arka-plan argümanı kabul edilir, pencere zaten yok)
Hiçbir veri internete gönderilmez. Ölçümler %APPDATA%\\KlavyeOgren\\veri.json dosyasında durur;
site aynı bilgisayarda açılınca 127.0.0.1:47210 üzerinden okur (kopru.py).
"""
import ctypes
import os
import sys

if getattr(sys, "frozen", False):
    sys.path.insert(0, os.path.dirname(sys.executable))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

MUTEX_ADI = "Local\\KlavyeOgrenGunlukYazim"


def tek_ornek():
    """Program zaten açıksa False döner."""
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel32.CreateMutexW.restype = ctypes.c_void_p
    tek_ornek.tutamak = kernel32.CreateMutexW(None, False, MUTEX_ADI)
    return ctypes.get_last_error() != 183  # ERROR_ALREADY_EXISTS


def main():
    if os.name != "nt":
        print("Bu program yalnız Windows'ta çalışır.")
        return 1
    if not tek_ornek():
        return 0
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(2)
    except Exception:
        pass

    from olcer import Olcer, Ayarlar
    import tepsi

    ayar = Ayarlar()
    # Kurulum programı "Windows açılınca başlat" seçimini kendisi yapar; kurulumsuz kullanımda ilk açılışta açılır
    kurulu = getattr(sys, "frozen", False) and "\\programs\\klavyeogren" in sys.executable.lower()
    if not ayar.ilk_kurulum_yapildi and not kurulu:
        try:
            import otomatik_baslat
            otomatik_baslat.ac()
        except Exception:
            pass
    if not ayar.ilk_kurulum_yapildi:
        ayar.ilk_kurulum_yapildi = True
        ayar.kaydet()

    olcer = Olcer(ayar)
    olcer.baslat()

    kopru = None
    try:
        import kopru as _k
        _k.baslat(olcer.veri, lambda a: olcer.kapali_ayarla(not a))
        kopru = _k
    except Exception:
        pass

    t = tepsi.Tepsi(olcer)
    try:
        t.calistir()
    finally:
        olcer.durdur()
        if kopru is not None:
            try:
                kopru.durdur()
            except Exception:
                pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
