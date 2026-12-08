"""Windows'ta çalışan duman testi (CI ya da elle): python deneme_windows.py
Gerçek kancayı, Türkçe Q çevirisini, hatalı kelime kaydını, şifre izleyicisini (UIA),
tepsi simgesini ve köprüyü dener. Gerçek veriye dokunmaz (geçici APPDATA)."""
import ctypes, json, os, sys, tempfile, threading, time, urllib.request

os.environ["APPDATA"] = tempfile.mkdtemp()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import olcer, sifre, tepsi, kopru  # noqa: E402

HATA = []
def bak(kosul, ad):
    print(("TAMAM " if kosul else "HATA  ") + ad); 0 if kosul else HATA.append(ad)

u = ctypes.WinDLL("user32")
u.LoadKeyboardLayoutW.restype = ctypes.c_void_p
hkl = u.LoadKeyboardLayoutW("0000041F", 0)  # Türkçe Q
bak(bool(hkl), "Türkçe Q düzeni yüklendi")
C = olcer.Olcer._cevir
cv = {vk: C(vk, 0, hkl, False, False, False) for vk in (0x49, 0xDE, 0xBA, 0xBC, 0xBE, 0xBF, 0xDB, 0xDD, 0x41)}
print("Çeviri:", cv)
bak(cv[0x49] == "ı", "I tuşu -> ı")
bak(C(0x49, 0, hkl, True, False, False) == "I", "Shift+I -> I")
bak(C(0xDE, 0, hkl, True, False, False) == "İ", "Shift+i -> İ")
bak(C(0x31, 0, hkl, True, False, False) == "!", "Shift+1 -> !")

o = olcer.Olcer()
o.user32 = None
olcer.user32.GetKeyboardLayout = lambda tid: hkl   # test için Türkçe Q'ya sabitle
VK = {"k": 0x4B, "e": 0x45, "l": 0x4C, "m": 0x4D, "i": 0xDE, " ": 0x20, "<": 0x08, "a": 0x41, "ş": 0xBA}
t = time.time()
def yaz(s, hwnd=1234):
    global t
    for c in s:
        t += 0.2
        o._isle(t, 0x100, VK[c], 0, 0, False, False, False, False, hwnd)
        o._isle(t + 0.05, 0x101, VK[c], 0, 0, False, False, False, False, hwnd)
yaz("kelme<<ime aşk mala ")
v = o.veri()
bak([k["k"] for k in v["hataliKelimeler"]] == ["kelime"], "hatalı kelime: kelime -> " + str(v["hataliKelimeler"]))
g = list(v["gunler"].values())[0]
bak(g["karakter"] == 18 and g["geriSilme"] == 2, "karakter/geri silme sayımı %s/%s" % (g["karakter"], g["geriSilme"]))
bak("ş" in g["tus"] and "i" in g["tus"], "tuş anahtarları Türkçe")
# şifre: odak şifre alanındaymış gibi
o.sifre.son_sifre = time.time() + 100
yaz("abc"[:0] + "mala ")
bak(list(o.veri()["gunler"].values())[0]["karakter"] == 18, "şifre alanında sayılmadı")
o.sifre.son_sifre = 0
# hariç uygulama
o._hwnd = None
olcer.surec_adi = lambda h: "keepass.exe"
yaz("mala ", hwnd=999)
bak(list(o.veri()["gunler"].values())[0]["karakter"] == 18, "hariç uygulamada sayılmadı")

# gerçek kanca + şifre izleyicisi + kayıt
o2 = olcer.Olcer()
sayac = []
eski = o2._isle
o2._isle = lambda *a: (sayac.append(a), eski(*a))
o2.baslat()
time.sleep(1.5)
class KI(ctypes.Structure):
    _fields_ = [("wVk", ctypes.c_ushort), ("wScan", ctypes.c_ushort), ("dwFlags", ctypes.c_ulong), ("time", ctypes.c_ulong), ("extra", ctypes.c_size_t)]
class INPUT(ctypes.Structure):
    _fields_ = [("type", ctypes.c_ulong), ("ki", KI), ("pad", ctypes.c_byte * 8)]
for vk in (0x41, 0x42):
    for f in (0, 2):
        i = INPUT(1, KI(vk, 0, f, 0, 0))
        u.SendInput(1, ctypes.byref(i), ctypes.sizeof(INPUT))
time.sleep(1.5)
bak(len(sayac) >= 4, "klavye kancası olay aldı (%d)" % len(sayac))
bak(not o2.veri()["gunler"], "programla gönderilen tuşlar sayılmadı")
for _ in range(40):
    if o2.sifre._uia is not None or o2.sifre.uia_hata: break
    time.sleep(0.5)
bak(o2.sifre._uia is not None, "UI Automation (şifre tespiti) hazır %s" % (o2.sifre.uia_hata or ""))
o2.kaydet()
bak(os.path.exists(olcer.VERI_DOSYASI), "veri.json yazıldı: " + olcer.VERI_DOSYASI)

# köprü
bak(kopru.baslat(o.veri), "köprü başladı")
r = urllib.request.Request("http://127.0.0.1:47210/veri", headers={"Origin": "https://yusufakatt.github.io"})
try:
    j = json.loads(urllib.request.urlopen(r, timeout=5).read())
    bak("kelime" in json.dumps(j, ensure_ascii=False), "köprü veriyi verdi")
except Exception as e:
    bak(False, "köprü: %r" % e)

# tepsi: simge çiz, 3 sn çalıştır, kapat
tepsi.simge_ciz("42").save(os.path.join(os.environ["APPDATA"], "simge.png"))
tp = tepsi.Tepsi(o)
threading.Timer(4, tp.kapat).start()
t0 = time.time(); tp.calistir()
bak(time.time() - t0 < 15, "tepsi açıldı ve kapandı")
o2.durdur()
print("SONUÇ:", "BAŞARILI" if not HATA else "HATALI: " + ", ".join(HATA))
sys.exit(1 if HATA else 0)
