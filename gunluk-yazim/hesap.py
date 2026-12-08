"""Hesaplama çekirdeği: Windows'tan bağımsız, saf Python (Linux'ta da test edilebilir).

Olaylar sırayla verilir:
    h.karakter(t, ch, taban, uygulama)  yazılan karakter (ch: gerçek, taban: Shift'siz tuş karakteri)
    h.geri_sil(t, kelime=False)         Backspace (kelime=True: Ctrl+Backspace)
    h.kes()                             imleç başka yere gitti (ok tuşları, pencere değişti...): kelime biter, kaydedilmez
    h.sifre_kirlet()                    şu anki kelime şifre alanına düştü: hiç kaydedilmez
Metin hiçbir yerde saklanmaz; yalnız düzeltilerek yazılmış, yalnız harften oluşan kelimeler saklanır.
"""
import time
import threading
from collections import deque

SURUM = 1
DURAK_SN = 3.0          # bundan uzun aralık aktif süreye sayılmaz
DURAK_YERINE = 0.3      # duraktan sonraki ilk vuruşa eklenen süre
GECIKME_SINIR = 1.5     # tuş gecikmesi ortalamasına girecek en uzun aralık
ANLIK_PENCERE = 60.0    # tepsideki hız: son 60 sn
ANLIK_ASGARI = 15       # anlık hız için gereken en az karakter
GUN_SAKLA = 90
KELIME_SAKLA = 300
HARFLER = set("abcçdefgğhıijklmnoöprsştuüvyzqwxâîû")
# Kelimeyi bitirebilen noktalama (ardından boşluk gelmeli) ve kelimeden önce gelebilen açılış işaretleri.
# Bunların dışındaki her işaret ya da rakam o "parçayı" (boşluklar arası) kirletir: hiçbir kısmı saklanmaz
# (ör. parola123, ahmet@mail, gizli_anahtar, ali-veli).
BITIS = set(".,;:!?)]}\"'»…")
ACILIS = set("([{\"'«")


def tr_kucuk(s):
    return s.replace("I", "ı").replace("İ", "i").lower()


def gun_anahtari(t):
    return time.strftime("%Y-%m-%d", time.localtime(t))


def kelime_saklanir_mi(k):
    return 2 <= len(k) <= 25 and all(c in HARFLER for c in k)


class Hesap:
    def __init__(self, veri=None):
        self.kilit = threading.RLock()
        self.gunler = {}
        self.kelimeler = {}     # kelime -> {"k","n","son"}
        if veri:
            self.yukle(veri)
        self._son_t = None
        self._kelime = []       # şu anki kelimenin harfleri (yalnız bellekte)
        self._duzeltildi = False
        self._kirli = False
        self._bekleyen = None   # noktalamayla biten kelime: boşluk gelince saklanır, başka işaret gelirse atılır
        self._bas = True        # sıradaki harf temiz bir parçanın başında mı (boşluk/açılış işaretinden sonra)
        self._son_taban = []    # silinirse hata sayılacak tuşlar (kelime içi yığın)
        self._anlik = deque()   # (t, dt) son karakterler
        self._son_anlik = 0
        self._dk = deque()      # en iyi hız için: (t, dt)
        self.degisti = False

    # ---------- kayıt ----------
    def yukle(self, v):
        with self.kilit:
            g = v.get("gunler") or {}
            for gun, d in g.items():
                d = dict(d)
                d.setdefault("saat", {}); d.setdefault("tus", {}); d.setdefault("uygulama", {})
                for k in ("vurus", "karakter", "geriSilme", "enIyiWpm"):
                    d.setdefault(k, 0)
                d["sn"] = float(d.get("sn", 0))
                # ms ortalaması toplam olarak tutulur
                for tk, tv in d["tus"].items():
                    tv.setdefault("n", 0); tv.setdefault("hata", 0)
                    tv["_mst"] = tv.get("ms", 0) * tv.get("_msn", tv.get("n", 0))
                    tv["_msn"] = tv.get("_msn", tv.get("n", 0))
                self.gunler[gun] = d
            for k in v.get("hataliKelimeler") or []:
                if k.get("k"):
                    self.kelimeler[k["k"]] = {"k": k["k"], "n": int(k.get("n", 1)), "son": int(k.get("son", 0))}

    def _gun(self, t):
        a = gun_anahtari(t)
        d = self.gunler.get(a)
        if d is None:
            d = {"vurus": 0, "karakter": 0, "geriSilme": 0, "sn": 0.0, "enIyiWpm": 0, "saat": {}, "tus": {}, "uygulama": {}}
            self.gunler[a] = d
            self._temizle()
        return d

    def _temizle(self):
        if len(self.gunler) > GUN_SAKLA:
            for a in sorted(self.gunler)[:-GUN_SAKLA]:
                del self.gunler[a]

    # ---------- olaylar ----------
    def _sure(self, t, d, uygulama):
        dt = None if self._son_t is None else t - self._son_t
        self._son_t = t
        ek = DURAK_YERINE if dt is None or dt > DURAK_SN or dt < 0 else dt
        d["sn"] += ek
        s = str(time.localtime(t).tm_hour)
        d["saat"][s] = d["saat"].get(s, 0) + ek
        if uygulama:
            d["uygulama"][uygulama] = d["uygulama"].get(uygulama, 0) + ek
        return dt, ek

    def karakter(self, t, ch, taban=None, uygulama=None):
        with self.kilit:
            d = self._gun(t)
            dt, ek = self._sure(t, d, uygulama)
            d["vurus"] += 1
            d["karakter"] += 1
            tk = tr_kucuk(taban if taban else ch)
            tus = d["tus"].setdefault(tk, {"n": 0, "hata": 0, "_mst": 0, "_msn": 0})
            tus["n"] += 1
            if dt is not None and 0 <= dt <= GECIKME_SINIR:
                tus["_mst"] += dt * 1000
                tus["_msn"] += 1
            self._anlik.append((t, ek)); self._dk.append((t, ek))
            self._en_iyi(t, d)
            c = tr_kucuk(ch)
            if c.isalpha():
                if not self._kelime:
                    if self._bekleyen is not None or not self._bas:
                        self._bekleyen = None       # "kedi.5", "a.b": harf, işaretin hemen ardından geldi
                        self._kirli = True
                self._kelime.append(c)
                self._son_taban.append(tk)
                self._bas = False
            elif c.isspace():
                self._kelime_bitti(t)
                self._son_taban = [tk]
                self._bas = True
            elif c in BITIS and (self._kelime or self._bekleyen is not None):
                if self._kelime and self._bekleyen is None:
                    self._bekleyen = ("".join(self._kelime), self._duzeltildi, self._kirli)
                elif self._kelime:
                    self._bekleyen = None
                self._kelime = []; self._duzeltildi = False; self._kirli = False
                self._son_taban = [tk]
            elif c in ACILIS and self._bas and not self._kelime:
                self._son_taban = [tk]
            else:
                # rakam ya da başka simge: bu parçanın hiçbir kısmı saklanmaz
                self._kelime = []; self._bekleyen = None
                self._duzeltildi = False; self._kirli = False
                self._bas = False
                self._son_taban = [tk]
            self.degisti = True

    def geri_sil(self, t, kelime=False, uygulama=None):
        with self.kilit:
            d = self._gun(t)
            self._sure(t, d, uygulama)
            d["vurus"] += 1
            d["geriSilme"] += 1
            if self._son_taban:
                tk = self._son_taban.pop()
                tus = d["tus"].get(tk)
                if tus:
                    tus["hata"] += 1
            if kelime:
                self._kelime = []; self._son_taban = []; self._bekleyen = None
                self._duzeltildi = False; self._kirli = False
                self._bas = True
            elif self._kelime:
                self._kelime.pop()
                self._duzeltildi = True
            elif self._bekleyen is not None:
                # kelimenin ardındaki noktalama silindi: kelime yeniden yazılıyor
                k, self._duzeltildi, self._kirli = self._bekleyen
                self._kelime = list(k); self._bekleyen = None
            else:
                # boşluk ya da işaret silindi: imleç önceki parçanın içinde, yazılacaklar bir parça olur
                self._bas = False
            self.degisti = True

    def kes(self, bas=False):
        """Kelime takibi kesilir. bas=False: imleç bilinmeyen bir yere gitti (ok tuşu, kısayol), sıradaki
        boşluğa kadar yazılanlar saklanmaz. bas=True: yeni pencereye geçildi, sıradaki kelime temiz başlar."""
        with self.kilit:
            self._kelime = []; self._son_taban = []; self._bekleyen = None
            self._duzeltildi = False; self._kirli = False
            self._bas = bool(bas)

    def sifre_kirlet(self):
        with self.kilit:
            self._kirli = True

    def _kelime_bitti(self, t):
        if self._kelime:
            k, duz, kirli = "".join(self._kelime), self._duzeltildi, self._kirli
        elif self._bekleyen is not None:
            k, duz, kirli = self._bekleyen
        else:
            k, duz, kirli = "", False, True
        self._bekleyen = None
        if duz and not kirli and kelime_saklanir_mi(k):
            e = self.kelimeler.get(k)
            if e:
                e["n"] += 1; e["son"] = int(t * 1000)
            else:
                self.kelimeler[k] = {"k": k, "n": 1, "son": int(t * 1000)}
                if len(self.kelimeler) > KELIME_SAKLA:
                    en_eski = min(self.kelimeler.values(), key=lambda x: x["son"])
                    del self.kelimeler[en_eski["k"]]
        self._kelime = []
        self._duzeltildi = False
        self._kirli = False

    def _en_iyi(self, t, d):
        while self._dk and t - self._dk[0][0] > 60:
            self._dk.popleft()
        if len(self._dk) >= 100:
            sn = sum(x[1] for x in self._dk)
            if sn > 20:
                w = round(len(self._dk) / 5 / (sn / 60))
                if w > d["enIyiWpm"] and w < 250:
                    d["enIyiWpm"] = w

    # ---------- okuma ----------
    def anlik(self, simdi=None):
        simdi = simdi or time.time()
        with self.kilit:
            while self._anlik and simdi - self._anlik[0][0] > ANLIK_PENCERE:
                self._anlik.popleft()
            yaziyor = bool(self._son_t and simdi - self._son_t < 10)
            if len(self._anlik) >= ANLIK_ASGARI:
                sn = sum(x[1] for x in self._anlik)
                if sn > 0:
                    self._son_anlik = min(250, round(len(self._anlik) / 5 / (sn / 60)))
            return {"wpm": self._son_anlik, "yaziyor": yaziyor}

    @staticmethod
    def _gun_ozet(d):
        sn = d["sn"]
        kr = d["karakter"]
        o = {
            "vurus": d["vurus"], "karakter": kr, "geriSilme": d["geriSilme"],
            "sn": round(sn),
            "wpm": round(kr / 5 / (sn / 60)) if sn >= 5 else 0,
            "enIyiWpm": d["enIyiWpm"],
            "dogruluk": max(0, round(100 * (kr - d["geriSilme"]) / kr)) if kr else 100,
            "saat": {k: round(v) for k, v in d["saat"].items()},
            "tus": {}, "uygulama": {k: round(v) for k, v in d["uygulama"].items()},
        }
        for k, v in d["tus"].items():
            o["tus"][k] = {"n": v["n"], "hata": v["hata"], "ms": round(v["_mst"] / v["_msn"]) if v["_msn"] else 0, "_msn": v["_msn"]}
        return o

    def veri(self, olcum_acik=True, program="0.1.0"):
        """VERI.md biçiminde bağımsız bir kopya döndürür (JSON'a hazır)."""
        a = self.anlik()
        with self.kilit:
            return {
                "surum": SURUM, "program": program, "guncellendi": int(time.time() * 1000),
                "olcumAcik": bool(olcum_acik), "anlik": a,
                "gunler": {g: self._gun_ozet(d) for g, d in self.gunler.items()},
                "hataliKelimeler": sorted((dict(x) for x in self.kelimeler.values()), key=lambda x: -x["son"])[:KELIME_SAKLA],
            }

    def bugun(self):
        with self.kilit:
            d = self.gunler.get(gun_anahtari(time.time()))
            return self._gun_ozet(d) if d else None
