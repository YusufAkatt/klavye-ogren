# -*- mode: python ; coding: utf-8 -*-
# PyInstaller ayarı: tek dosya, konsolsuz KlavyeGunluk.exe
# Çalıştırma (gunluk-yazim/ klasöründen):  pyinstaller paketleme/klavye-gunluk.spec
# GIRIS ortam değişkeni giriş dosyasını değiştirir (varsayılan ana.py).
import os
from PyInstaller.utils.hooks import collect_submodules

KOK = os.path.abspath(os.path.join(SPECPATH, ".."))
GIRIS = os.environ.get("GIRIS", os.path.join(KOK, "ana.py"))
SIMGE = os.path.join(SPECPATH, "simge.ico")
SURUM = os.path.join(SPECPATH, "surum_bilgisi.txt")

gizli = ["otomatik_baslat", "comtypes.client", "pystray._win32", "PIL"]
# Klavye dinleme / tepsi kütüphaneleri Windows arka uçlarını dinamik yükler
for paket in ("pystray", "comtypes", "pynput", "win32timezone"):
    try:
        gizli += collect_submodules(paket)
    except Exception:
        pass

veri = []
for klasor in ("veri", "simgeler"):
    yol = os.path.join(KOK, klasor)
    if os.path.isdir(yol):
        veri.append((yol, klasor))
if os.path.exists(SIMGE):
    veri.append((SIMGE, "."))

a = Analysis(
    [GIRIS],
    pathex=[KOK],
    binaries=[],
    datas=veri,
    hiddenimports=gizli,
    hookspath=[],
    runtime_hooks=[],
    excludes=["matplotlib", "numpy", "pandas", "scipy", "PyQt5", "PySide6", "IPython"],
    noarchive=False,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name="KlavyeGunluk",
    debug=False,
    strip=False,
    upx=False,          # UPX antivirüs yanlış alarmını artırır, kapalı
    runtime_tmpdir=None,
    console=False,      # tepsi uygulaması, siyah pencere yok
    icon=SIMGE if os.path.exists(SIMGE) else None,
    version=SURUM if os.path.exists(SURUM) else None,
)
