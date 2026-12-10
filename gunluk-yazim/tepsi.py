"""Sistem tepsisi simgesi: içinde anlık hız (kelime/dk) yazar; sağ tık menüsü."""
import threading
import webbrowser

import pystray
from PIL import Image, ImageDraw, ImageFont

SITE = "https://yusufakatt.github.io/klavye-ogren/"
BOYUT = 64

try:
    import otomatik_baslat
except Exception:
    otomatik_baslat = None


def _yazi_tipi(boy):
    for ad in ("segoeuib.ttf", "arialbd.ttf", "seguisb.ttf", "arial.ttf"):
        try:
            return ImageFont.truetype(ad, boy)
        except Exception:
            continue
    return ImageFont.load_default()


def simge_ciz(metin, soluk=False):
    img = Image.new("RGBA", (BOYUT, BOYUT), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    zemin = (70, 80, 105, 255) if soluk else (37, 99, 235, 255)
    d.rounded_rectangle((0, 0, BOYUT - 1, BOYUT - 1), radius=14, fill=zemin)
    boy = 46 if len(metin) <= 2 else 34
    yt = _yazi_tipi(boy)
    x0, y0, x1, y1 = d.textbbox((0, 0), metin, font=yt)
    d.text(((BOYUT - (x1 - x0)) / 2 - x0, (BOYUT - (y1 - y0)) / 2 - y0), metin, font=yt, fill=(255, 255, 255, 255))
    return img


def _sure(sn):
    dk = round(sn / 60)
    return f"{dk // 60} sa {dk % 60} dk" if dk >= 60 else f"{dk} dk"


class Tepsi:
    def __init__(self, olcer):
        self.o = olcer
        self._dur = threading.Event()
        self._son = None
        self.icon = pystray.Icon("KlavyeOgrenGunluk", simge_ciz("–", True), "10 Parmak • Günlük yazım", self._menu())

    # ---------- menü ----------
    def _ozet(self, _=None):
        b = self.o.bugun()
        if not b or not b["sn"]:
            return "Bugün henüz yazmadın"
        return f"Bugün: {b['wpm']} k/dk • %{b['dogruluk']} • {_sure(b['sn'])}"

    def _haric_ogeler(self):
        def oge(uyg):
            return pystray.MenuItem(uyg, lambda i, it: self._haric(uyg), checked=lambda it: uyg in self.o.ayar.haric)
        with self.o._kilit:
            son = list(self.o.son_uygulamalar)
        liste = [u for u in son if u != "explorer.exe"]
        hepsi = liste + [u for u in self.o.ayar.haric if u not in liste]
        ogeler = [pystray.MenuItem("İşaretli uygulamalarda ölçülmez", None, enabled=False), pystray.Menu.SEPARATOR]
        ogeler += [oge(u) for u in hepsi]
        return ogeler

    def _menu(self):
        ogeler = [
            pystray.MenuItem(self._ozet, None, enabled=False),
            pystray.MenuItem("Siteyi aç", lambda i, it: webbrowser.open(SITE), default=True),
            pystray.Menu.SEPARATOR,
            pystray.MenuItem("Günlük hayat ölçümü açık", lambda i, it: self._kapat_ac(), checked=lambda it: not self.o.ayar.kapali),
            pystray.MenuItem("Ölçümü duraklat", lambda i, it: self._duraklat(), checked=lambda it: self.o.ayar.duraklat, enabled=lambda it: not self.o.ayar.kapali),
            pystray.MenuItem("Hariç tutulan uygulamalar", pystray.Menu(self._haric_ogeler)),
        ]
        if otomatik_baslat is not None:
            ogeler.append(pystray.MenuItem("Windows açılınca başlat", lambda i, it: self._oto(), checked=lambda it: self._oto_acik()))
        ogeler += [pystray.Menu.SEPARATOR, pystray.MenuItem("Çıkış", lambda i, it: self.kapat())]
        return pystray.Menu(*ogeler)

    def _duraklat(self):
        self.o.duraklat_ayarla(not self.o.ayar.duraklat)
        self._guncelle(zorla=True)

    def _kapat_ac(self):
        self.o.kapali_ayarla(not self.o.ayar.kapali)
        self._guncelle(zorla=True)
        self.icon.update_menu()

    def _haric(self, uyg):
        self.o.haric_degistir(uyg)
        self.icon.update_menu()

    @staticmethod
    def _oto_acik():
        try:
            return bool(otomatik_baslat.acik_mi())
        except Exception:
            return False

    def _oto(self):
        try:
            otomatik_baslat.kapat() if self._oto_acik() else otomatik_baslat.ac()
        except Exception:
            pass
        self.icon.update_menu()

    # ---------- simge ----------
    def _guncelle(self, zorla=False):
        a = self.o.anlik()
        if self.o.ayar.kapali:
            metin, soluk = "×", True
        elif self.o.ayar.duraklat:
            metin, soluk = "II", True
        else:
            metin, soluk = (str(a["wpm"]) if a["wpm"] else "–"), not a["yaziyor"]
        if zorla or (metin, soluk) != self._son:
            self._son = (metin, soluk)
            self.icon.icon = simge_ciz(metin, soluk)
        ipucu = ("Ölçüm kapalı" if self.o.ayar.kapali else "Ölçüm duraklatıldı" if self.o.ayar.duraklat else f"Şu an: {a['wpm']} k/dk") + "\n" + self._ozet()
        self.icon.title = ("10 Parmak • " + ipucu)[:127]

    def _dongu(self, icon):
        icon.visible = True
        while not self._dur.wait(2):
            try:
                self._guncelle()
                icon.update_menu()
            except Exception:
                pass

    def calistir(self):
        """Ana iş parçacığında çalışır, Çıkış'a basılana kadar döner."""
        self.icon.run(setup=self._dongu)

    def kapat(self):
        self._dur.set()
        self.icon.stop()
