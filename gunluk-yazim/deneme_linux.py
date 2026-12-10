"""Linux/macOS'ta sahte tuş olaylarıyla çekirdek testi (olcer._isle + hesap + kopru). python deneme_linux.py
Windows API'leri sahtelenir; gizlilik (rakam/simge içeren parça saklanmaz), sayım, şifre/hariç/duraklat, köprü denenir."""
import ctypes, json, os, sys, tempfile, time, types, urllib.request
os.environ["APPDATA"] = tempfile.mkdtemp()
KOK = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, KOK)

class Sahte:
    def __getattr__(self, ad):
        f = lambda *a, **k: 0
        f.argtypes = f.restype = None
        object.__setattr__(self, ad, f); return f
ctypes.WinDLL = lambda *a, **k: Sahte()
ctypes.WINFUNCTYPE = ctypes.CFUNCTYPE
import ctypes.wintypes  # noqa
import olcer, kopru

HATA = []
def bak(k, ad):
    print(("TAMAM " if k else "HATA  ") + ad); k or HATA.append(ad)

# Türkçe Q: vk -> (küçük, büyük). Gerçek vk kodlarına gerek yok; _cevir sahte.
HARITA = {}
for i, c in enumerate("abcçdefgğhıijklmnoöprsştuüvyz"): HARITA[0x200 + i] = (c, c.replace("i", "İ").replace("ı", "I").upper() if c in "iı" else c.upper())
for i, c in enumerate("0123456789"): HARITA[0x30 + i] = (c, "!'^+%&/()="[i])
SEMBOL = {".": (0x300, False), ",": (0x301, False), "@": (0x302, False), "-": (0x303, False), "?": (0x304, False), "(": (0x305, False), '"': (0x306, False), "_": (0x307, False)}
for c, (vk, _) in SEMBOL.items(): HARITA[vk] = (c, c)
TERS = {}
for vk, (k, b) in HARITA.items():
    TERS.setdefault(k, (vk, False)); TERS.setdefault(b, (vk, True))
olcer.Olcer._cevir = staticmethod(lambda vk, scan, hkl, shift, caps, altgr: HARITA.get(vk, ("", ""))[1 if shift ^ caps else 0])

def yeni(sil=True):
    if sil and os.path.exists(olcer.VERI_DOSYASI): os.remove(olcer.VERI_DOSYASI)
    o = olcer.Olcer(); o.ayar.kapali = False; olcer.surec_adi = lambda h: "notepad.exe"; return o
t = [time.time()]
def yaz(o, s, hwnd=1, aralik=0.2, enj=False, ctrl=False):
    for c in s:
        t[0] += aralik
        if c == "<": vk, sh = 0x08, False
        elif c == "\n": vk, sh = 0x0D, False
        elif c == " ": vk, sh = 0x20, False
        elif c == "~": vk, sh = 0x25, False   # sol ok
        else: vk, sh = TERS[c]
        if c == " ": HARITA[0x20] = (" ", " ")
        o._isle(t[0], 0x100, vk, 0, 0x10 if enj else 0, sh, ctrl, False, False, hwnd)
        o._isle(t[0] + 0.05, 0x101, vk, 0, 0, sh, ctrl, False, False, hwnd)
def kel(o): return [k["k"] for k in o.veri()["hataliKelimeler"]]
def gun(o): return list(o.veri()["gunler"].values())[0]

o = yeni(); yaz(o, "kelme<<ime aşk mala ")
bak(kel(o) == ["kelime"], "düzeltilen kelime saklanır: %s" % kel(o))
g = gun(o); bak(g["karakter"] == 18 and g["geriSilme"] == 2 and g["vurus"] == 20, "sayım k/g/v %s/%s/%s" % (g["karakter"], g["geriSilme"], g["vurus"]))
bak(g["tus"]["m"]["hata"] == 1 and g["tus"]["e"]["hata"] == 1, "silinen tuşa hata yazıldı (m,e)")
bak("_msn" not in json.dumps(o.veri()), "köprü verisinde iç alan (_msn) yok")

o = yeni(); yaz(o, "Kalme<<em ")
bak(kel(o) == ["kalem"], "büyük harfle başlayan kelime küçük saklanır: %s" % kel(o))
bak("K" not in gun(o)["tus"] and "k" in gun(o)["tus"], "Shift'li harf tuş anahtarı küçük")

# --- Gizlilik: rakam/simge içeren hiçbir parça saklanmamalı (VERI.md) ---
for metin, ad in [("parloa<<oa123 ", "harf+rakam (parola123)"), ("123parlo<<ola ", "rakam+harf (123parola)"),
                  ("ahmte<<et@mail ", "e-posta (ahmet@mail)"), ("gizli_anhatr<<tar ", "alt çizgi (gizli_anahtar)"),
                  ("kedii<.5 ", "harf+nokta+rakam (kedi.5)"), ("ali-veil<<li ", "tire (ali-veli)")]:
    o = yeni(); yaz(o, metin)
    bak(kel(o) == [], "gizlilik %s: saklanan %s" % (ad, kel(o)))
o = yeni(); yaz(o, "kelme<<ime, (dünay<<ya) \"evte<<et\" naslsın<<<<ılsın? ")
bak(sorted(kel(o)) == sorted(["kelime", "dünya", "evet", "nasılsın"]), "noktalamalı cümlede kelimeler: %s" % kel(o))

# Metin hiçbir yerde saklanmıyor
o = yeni(); cumle = "bugün hava çok güzel yarın denize gideceğiz "
yaz(o, cumle); o.kaydet()
dosya = open(olcer.VERI_DOSYASI, encoding="utf-8").read()
bak(not any(k in dosya for k in ["bugün", "hava", "güzel", "denize", "gideceğiz"]), "veri.json'da yazılan metin yok")
bak(not any(k in json.dumps(o.veri(), ensure_ascii=False) for k in ["bugün", "denize"]), "köprü verisinde metin yok")

# Şifre alanı
o = yeni(); yaz(o, "ab "); n0 = gun(o)["vurus"]
o.sifre.son_sifre = time.time() + 1e6; yaz(o, "gizli<<li123 "); o.sifre.son_sifre = 0
bak(gun(o)["vurus"] == n0 and kel(o) == [], "şifre alanında hiç sayılmadı")
# Hariç uygulama
o = yeni(); yaz(o, "ab "); n0 = gun(o)["vurus"]; olcer.surec_adi = lambda h: "keepass.exe"; o._hwnd = None
yaz(o, "parlo<<ola ", hwnd=77); bak(gun(o)["vurus"] == n0 and kel(o) == [], "hariç uygulamada sayılmadı")
# Duraklat
o = yeni(); yaz(o, "ab "); o.ayar.duraklat = True; yaz(o, "selam "); bak(gun(o)["vurus"] == 3 and o.veri()["olcumAcik"] is False, "duraklatınca sayılmadı")
o.ayar.duraklat = False
# Enjekte
o = yeni(); yaz(o, "ab "); yaz(o, "selam ", enj=True); bak(gun(o)["vurus"] == 3, "programın enjekte ettiği tuş sayılmadı")
# Ctrl kısayolu
o = yeni(); yaz(o, "ab "); yaz(o, "vc", ctrl=True); bak(gun(o)["vurus"] == 3, "Ctrl kısayolları sayılmadı")
# Basılı tutma
o = yeni(); vk = TERS["a"][0]
for i in range(5): o._isle(t[0] + i * 0.03, 0x100, vk, 0, 0, False, False, False, False, 1)
bak(gun(o)["vurus"] == 1, "basılı tutulan harf bir kez sayıldı")
# Ok tuşu kelimeyi keser
o = yeni(); yaz(o, "kel~me<<ime "); bak(kel(o) == [], "ok tuşuyla imleç kaydıysa kelime parçası saklanmadı: %s" % kel(o))
# Enter
o = yeni(); yaz(o, "kalme<<em\n"); bak(kel(o) == ["kalem"], "Enter kelimeyi bitirir")
bak(set(gun(o)["tus"]) <= set("abcçdefgğhıijklmnoöprsştuüvyz0123456789.,;:-?!'\"()@_ \n\t"), "tuş anahtarları: %s" % sorted(gun(o)["tus"]))
# Hız ve aktif süre
o = yeni(); yaz(o, "a" * 0, aralik=0.2)
s = "bu bir deneme cümlesidir ve hız ölçülür " * 6; yaz(o, s, aralik=0.2)
g = gun(o); bek = round(len(s) / 5 / (len(s) * 0.2 / 60))
bak(abs(g["wpm"] - bek) <= 2, "hız %s (beklenen ~%s)" % (g["wpm"], bek))
t[0] += 100; yaz(o, "ve ", aralik=0.2); bak(gun(o)["sn"] <= round(len(s) * 0.2 + 2), "uzun durak aktif süreye sayılmadı (%s sn)" % gun(o)["sn"])
bak(o.veri()["anlik"]["wpm"] >= 0, "anlık hız var")
# Kayıt/yeniden yükleme
o.kaydet(); o2 = yeni(False); bak(gun(o2)["karakter"] == gun(o)["karakter"] and gun(o2)["tus"]["e"]["ms"] == gun(o)["tus"]["e"]["ms"], "kayıttan yeniden yükleme aynı")
# Köprü uçtan uca
kopru.baslat(o2.veri)
istek = urllib.request.Request("http://127.0.0.1:47210/veri", headers={"Origin": "https://yusufakatt.github.io"})
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
v = json.loads(op.open(istek).read())
bak(v["gunler"] and "_msn" not in json.dumps(v) and v["olcumAcik"] is True, "köprü /veri programın verisini veriyor")
# Site komutu: varsayılan kapalı, POST /ayar ile açılır/kapanır, Origin zorunlu
o3 = yeni(False); o3.ayar.kapali = True; o3.ayar.kaydet = lambda: None
kopru.durdur(); kopru.baslat(o3.veri, lambda a: o3.kapali_ayarla(not a))
yaz(o3, "ab "); bak(gun(o3).get("vurus", 0) == gun(o2)["vurus"] if False else o3.veri()["kapali"] is True, "kapalıyken kapali=true")
def post(d, origin="https://yusufakatt.github.io"):
    h = {"Content-Type": "application/json"}
    if origin: h["Origin"] = origin
    try: return op.open(urllib.request.Request("http://127.0.0.1:47210/ayar", json.dumps(d).encode(), h)).status
    except urllib.error.HTTPError as e: return e.code
bak(post({"olcum": True}, None) == 403 and o3.ayar.kapali, "Origin'siz komut reddedildi")
bak(post({"olcum": True}, "https://kotu.example") == 403 and o3.ayar.kapali, "yabancı kaynak reddedildi")
bak(post({"olcum": "evet"}) == 400, "bozuk komut reddedildi")
bak(post({"olcum": True}) == 200 and not o3.ayar.kapali and "kapali" not in o3.veri(), "site açınca ölçüm açıldı")
bak(post({"olcum": False}) == 200 and o3.ayar.kapali, "site kapatınca ölçüm kapandı")
kopru.durdur()
print("\n%d hata" % len(HATA)); sys.exit(1 if HATA else 0)
