"""Site ile program arasındaki yerel köprü.

Program çalışırken yalnızca bu bilgisayarın içinde (127.0.0.1:47210) küçük bir HTTP
sunucusu açar. Site (https://yusufakatt.github.io/klavye-ogren) açıldığında buradan
günlük yazım özetini okur. Hiçbir veri internete gönderilmez: sunucu dış ağdan
erişilemez, yalnız sitenin kendi adresine CORS izni verir.

Kullanım (programın ana dosyasında):
    import kopru
    kopru.baslat(lambda: ozet_dict)      # arka planda çalışır, hemen döner
    ...
    kopru.durdur()                         # program kapanırken (isteğe bağlı)

veri_getir() her istekte çağrılır; JSON'a çevrilebilen bir dict döndürmelidir.
Biçim gunluk-yazim/VERI.md'de ("gunler" güne göre anahtarlı).
"""

import json
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 47210
ADRES = "127.0.0.1"
IZINLI_KAYNAKLAR = {"https://yusufakatt.github.io"}
IZINLI_HOST = {f"127.0.0.1:{PORT}", f"localhost:{PORT}"}
SURUM = 1

_sunucu = None
_is = None


def _isleyici_yap(veri_getir, olcum_ayarla=None):
    class Isleyici(BaseHTTPRequestHandler):
        server_version = "OnParmakKopru/1"
        sys_version = ""

        def log_message(self, *a):  # konsolu kirletme
            pass

        def _host_dogru(self):
            # DNS yeniden bağlama saldırısına karşı: yalnız yerel ad kabul edilir.
            return (self.headers.get("Host") or "").lower() in IZINLI_HOST

        def _cors(self):
            kaynak = self.headers.get("Origin")
            if kaynak in IZINLI_KAYNAKLAR:
                self.send_header("Access-Control-Allow-Origin", kaynak)
                self.send_header("Vary", "Origin")
                self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
                self.send_header("Access-Control-Allow-Headers", "Content-Type")
                self.send_header("Access-Control-Max-Age", "600")
                # Chrome Private Network Access (eski) ve Local Network Access ön kontrolü
                if self.headers.get("Access-Control-Request-Private-Network") or \
                   self.headers.get("Access-Control-Request-Local-Network"):
                    self.send_header("Access-Control-Allow-Private-Network", "true")
                    self.send_header("Access-Control-Allow-Local-Network", "true")
            return kaynak is None or kaynak in IZINLI_KAYNAKLAR

        def _yanit(self, kod, govde=None):
            veri = b"" if govde is None else json.dumps(govde, ensure_ascii=False).encode("utf-8")
            self.send_response(kod)
            izin = self._cors()
            if not izin:
                veri = b""
            self.send_header("Cache-Control", "no-store")
            if veri:
                self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(veri)))
            self.end_headers()
            if veri and self.command != "HEAD":
                self.wfile.write(veri)

        def do_OPTIONS(self):
            if not self._host_dogru():
                return self._yanit(403)
            self._yanit(204)

        def do_POST(self):
            # Site Ayarlar'daki "Günlük hayat ölçümü" kutusunu programa iletir: {"olcum": true|false}
            if not self._host_dogru():
                return self._yanit(403, {"hata": "host"})
            kaynak = self.headers.get("Origin")
            if kaynak not in IZINLI_KAYNAKLAR:  # Origin zorunlu (CSRF'e karşı)
                return self._yanit(403, {"hata": "kaynak"})
            if self.path.split("?", 1)[0] != "/ayar" or olcum_ayarla is None:
                return self._yanit(404, {"hata": "yok"})
            try:
                n = int(self.headers.get("Content-Length") or 0)
                if n > 1024:
                    return self._yanit(413, {"hata": "buyuk"})
                d = json.loads(self.rfile.read(n) or b"{}")
                if not isinstance(d, dict) or not isinstance(d.get("olcum"), bool):
                    return self._yanit(400, {"hata": "biçim"})
                olcum_ayarla(d["olcum"])
            except Exception as e:
                return self._yanit(400, {"hata": "istek", "ayrinti": str(e)[:100]})
            self._yanit(200, {"olcum": d["olcum"]})

        def do_GET(self):
            if not self._host_dogru():
                return self._yanit(403, {"hata": "host"})
            kaynak = self.headers.get("Origin")
            if kaynak is not None and kaynak not in IZINLI_KAYNAKLAR:
                return self._yanit(403, {"hata": "kaynak"})
            yol = self.path.split("?", 1)[0]
            if yol == "/durum":
                return self._yanit(200, {"program": "onparmak-gunluk", "surum": SURUM, "zaman": int(time.time() * 1000)})
            if yol == "/veri":
                try:
                    v = veri_getir() or {}
                except Exception as e:  # programın hatası siteyi düşürmesin
                    return self._yanit(500, {"hata": "veri", "ayrinti": str(e)[:200]})
                govde = dict(v)
                govde.setdefault("surum", SURUM)
                govde.setdefault("guncel", int(time.time() * 1000))
                return self._yanit(200, govde)
            self._yanit(404, {"hata": "yok"})

    return Isleyici


def baslat(veri_getir, olcum_ayarla=None):
    """Sunucuyu arka planda başlatır. Port doluysa (program iki kez açıldıysa) False döner."""
    global _sunucu, _is
    if _sunucu:
        return True
    try:
        _sunucu = ThreadingHTTPServer((ADRES, PORT), _isleyici_yap(veri_getir, olcum_ayarla))
    except OSError:
        _sunucu = None
        return False
    _sunucu.daemon_threads = True
    _is = threading.Thread(target=_sunucu.serve_forever, name="kopru", daemon=True)
    _is.start()
    return True


def durdur():
    global _sunucu, _is
    if _sunucu:
        _sunucu.shutdown()
        _sunucu.server_close()
    _sunucu = _is = None


if __name__ == "__main__":
    # Deneme: örnek veriyle çalıştır.  python kopru.py
    ornek = lambda: {"gunler": {time.strftime("%Y-%m-%d"): {"vurus": 1234, "karakter": 1190, "geriSilme": 44, "sn": 600, "wpm": 40,
                                  "dogruluk": 96, "tus": {"a": {"n": 120, "hata": 3, "ms": 180}}, "saat": {"14": 600}}},
                     "hataliKelimeler": [{"k": "merhaba", "n": 2, "son": int(time.time() * 1000)}]}
    print("Köprü", "açıldı" if baslat(ornek) else "açılamadı (port dolu)", f"http://{ADRES}:{PORT}/veri")
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        durdur()
