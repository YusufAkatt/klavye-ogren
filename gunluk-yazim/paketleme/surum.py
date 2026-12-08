"""Exe'ye gömülecek Windows sürüm bilgisini üretir.
Kullanım: python surum.py 1.2.3  -> surum_bilgisi.txt"""
import os
import sys

s = (sys.argv[1] if len(sys.argv) > 1 else "0.0.0").lstrip("v")
p = [int(x) if x.isdigit() else 0 for x in (s.split(".") + ["0"] * 4)[:4]]
t = ", ".join(map(str, p))
metin = f"""VSVersionInfo(
  ffi=FixedFileInfo(filevers=({t}), prodvers=({t}), mask=0x3f, flags=0x0, OS=0x40004, fileType=0x1, subtype=0x0, date=(0, 0)),
  kids=[
    StringFileInfo([StringTable('041F04B0', [
      StringStruct('CompanyName', 'Klavye Öğren'),
      StringStruct('FileDescription', 'Klavye Öğren - Günlük hayat yazım ölçer'),
      StringStruct('FileVersion', '{s}'),
      StringStruct('InternalName', 'KlavyeGunluk'),
      StringStruct('OriginalFilename', 'KlavyeGunluk.exe'),
      StringStruct('ProductName', 'Klavye Öğren Günlük'),
      StringStruct('ProductVersion', '{s}')])]),
    VarFileInfo([VarStruct('Translation', [0x041F, 1200])])
  ]
)
"""
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "surum_bilgisi.txt"), "w", encoding="utf-8") as f:
    f.write(metin)
print("sürüm", s)
