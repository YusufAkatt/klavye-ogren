"""Windows açılışında otomatik başlatma.

Kayıt defterinde HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run
altına "KlavyeOgrenGunluk" adlı bir değer yazar. Yönetici izni gerekmez.
Kurulum programı (paketleme/kurulum.iss) da aynı değeri kullanır.

Kullanım (çekirdek kod içinden):
    import otomatik_baslat
    otomatik_baslat.acik_mi()  -> True/False
    otomatik_baslat.ac()       # açılışta başlat
    otomatik_baslat.kapat()    # açılışta başlatma

Komut satırı:  KlavyeGunluk.exe --otomatik-ac | --otomatik-kapat
"""
import os
import sys

DEGER_ADI = "KlavyeOgrenGunluk"
ANAHTAR = r"Software\Microsoft\Windows\CurrentVersion\Run"
ARKA_PLAN_ARG = "--arka-plan"


def _komut():
    """Açılışta çalıştırılacak komut satırı."""
    if getattr(sys, "frozen", False):  # PyInstaller ile derlenmiş exe
        return f'"{sys.executable}" {ARKA_PLAN_ARG}'
    # Geliştirme: python ile çalışıyorsa konsolsuz pythonw kullan
    py = sys.executable
    pyw = os.path.join(os.path.dirname(py), "pythonw.exe")
    if os.path.exists(pyw):
        py = pyw
    ana = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ana.py")
    return f'"{py}" "{ana}" {ARKA_PLAN_ARG}'


def _winreg():
    if os.name != "nt":
        return None
    import winreg
    return winreg


def acik_mi():
    w = _winreg()
    if w is None:
        return False
    try:
        with w.OpenKey(w.HKEY_CURRENT_USER, ANAHTAR, 0, w.KEY_READ) as k:
            w.QueryValueEx(k, DEGER_ADI)
            return True
    except OSError:
        return False


def ac():
    w = _winreg()
    if w is None:
        return False
    with w.CreateKey(w.HKEY_CURRENT_USER, ANAHTAR) as k:
        w.SetValueEx(k, DEGER_ADI, 0, w.REG_SZ, _komut())
    return True


def kapat():
    w = _winreg()
    if w is None:
        return False
    try:
        with w.OpenKey(w.HKEY_CURRENT_USER, ANAHTAR, 0, w.KEY_SET_VALUE) as k:
            w.DeleteValue(k, DEGER_ADI)
    except FileNotFoundError:
        pass
    return True


def guncelle_yol():
    """Açıksa yolu tazeler (exe taşındıysa eski yol kalmasın)."""
    if acik_mi():
        ac()


def komut_satiri(argv=None):
    """--otomatik-ac / --otomatik-kapat verildiyse işler ve True döner."""
    argv = sys.argv[1:] if argv is None else argv
    if "--otomatik-ac" in argv:
        ac()
        return True
    if "--otomatik-kapat" in argv:
        kapat()
        return True
    return False
