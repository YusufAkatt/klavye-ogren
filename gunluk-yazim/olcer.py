"""Windows klavye dinleyicisi: her yerde yazılanları ölçer (metni saklamaz).

- WH_KEYBOARD_LL kancası ayrı bir iş parçacığında, kendi mesaj döngüsüyle çalışır.
  Kanca içinde yalnız olay kuyruğa atılır (hızlı dönmek şart).
- İşleyici olayları ~0,3 sn gecikmeyle işler: bu sürede şifre alanı tespit edilirse
  o tuşlar hiç sayılmaz.
- Hariç tutulan uygulamalarda ve ölçüm duraklatıldığında hiçbir şey sayılmaz.
"""
import ctypes
import ctypes.wintypes as w
import json
import os
import queue
import threading
import time

from hesap import Hesap
import sifre

SURUM = "0.1.0"
VERI_KLASORU = os.path.join(os.environ.get("APPDATA") or os.path.expanduser("~"), "KlavyeOgren")
VERI_DOSYASI = os.path.join(VERI_KLASORU, "veri.json")
AYAR_DOSYASI = os.path.join(VERI_KLASORU, "ayarlar.json")
KAYIT_ARALIGI = 30
ISLEME_GECIKMESI = 0.3

VARSAYILAN_HARIC = [
    "keepass.exe", "keepassxc.exe", "1password.exe", "bitwarden.exe", "lastpass.exe", "dashlane.exe",
    "credentialuibroker.exe", "consent.exe", "logonui.exe", "lockapp.exe",
]

user32 = ctypes.WinDLL("user32", use_last_error=True)
kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)

WH_KEYBOARD_LL = 13
WM_KEYDOWN, WM_KEYUP, WM_SYSKEYDOWN, WM_SYSKEYUP = 0x100, 0x101, 0x104, 0x105
LLKHF_INJECTED = 0x10
EVENT_OBJECT_FOCUS = 0x8005
EVENT_SYSTEM_FOREGROUND = 0x0003
WINEVENT_OUTOFCONTEXT = 0
WM_QUIT = 0x12

VK_BACK, VK_TAB, VK_RETURN, VK_SHIFT, VK_CONTROL, VK_MENU, VK_CAPITAL = 0x08, 0x09, 0x0D, 0x10, 0x11, 0x12, 0x14
VK_LWIN, VK_RWIN = 0x5B, 0x5C
DEGISTIRICI = {VK_SHIFT, VK_CONTROL, VK_MENU, VK_CAPITAL, VK_LWIN, VK_RWIN, 0xA0, 0xA1, 0xA2, 0xA3, 0xA4, 0xA5, 0x90, 0x91}
# İmleci başka yere götüren ya da metin dışı tuşlar: kelime takibi kesilir
KESEN = {0x1B, 0x21, 0x22, 0x23, 0x24, 0x25, 0x26, 0x27, 0x28, 0x2D, 0x2E} | set(range(0x70, 0x88))


class KBDLLHOOKSTRUCT(ctypes.Structure):
    _fields_ = [("vkCode", w.DWORD), ("scanCode", w.DWORD), ("flags", w.DWORD),
                ("time", w.DWORD), ("dwExtraInfo", ctypes.c_size_t)]


HOOKPROC = ctypes.WINFUNCTYPE(ctypes.c_ssize_t, ctypes.c_int, w.WPARAM, w.LPARAM)
WINEVENTPROC = ctypes.WINFUNCTYPE(None, w.HANDLE, w.DWORD, w.HWND, w.LONG, w.LONG, w.DWORD, w.DWORD)

user32.SetWindowsHookExW.argtypes = [ctypes.c_int, HOOKPROC, w.HINSTANCE, w.DWORD]
user32.SetWindowsHookExW.restype = w.HHOOK
user32.CallNextHookEx.argtypes = [w.HHOOK, ctypes.c_int, w.WPARAM, w.LPARAM]
user32.CallNextHookEx.restype = ctypes.c_ssize_t
user32.UnhookWindowsHookEx.argtypes = [w.HHOOK]
user32.SetWinEventHook.argtypes = [w.DWORD, w.DWORD, w.HMODULE, WINEVENTPROC, w.DWORD, w.DWORD, w.DWORD]
user32.SetWinEventHook.restype = w.HANDLE
user32.UnhookWinEvent.argtypes = [w.HANDLE]
user32.GetMessageW.argtypes = [ctypes.POINTER(w.MSG), w.HWND, w.UINT, w.UINT]
user32.PostThreadMessageW.argtypes = [w.DWORD, w.UINT, w.WPARAM, w.LPARAM]
user32.GetAsyncKeyState.restype = ctypes.c_short
user32.GetKeyState.restype = ctypes.c_short
user32.GetForegroundWindow.restype = w.HWND
user32.GetWindowThreadProcessId.argtypes = [w.HWND, ctypes.POINTER(w.DWORD)]
user32.GetWindowThreadProcessId.restype = w.DWORD
user32.GetKeyboardLayout.argtypes = [w.DWORD]
user32.GetKeyboardLayout.restype = w.HKL
user32.ToUnicodeEx.argtypes = [w.UINT, w.UINT, ctypes.POINTER(ctypes.c_ubyte), w.LPWSTR, ctypes.c_int, w.UINT, w.HKL]
kernel32.GetModuleHandleW.restype = w.HMODULE
kernel32.GetCurrentThreadId.restype = w.DWORD
kernel32.OpenProcess.restype = w.HANDLE
kernel32.QueryFullProcessImageNameW.argtypes = [w.HANDLE, w.DWORD, w.LPWSTR, ctypes.POINTER(w.DWORD)]
kernel32.CloseHandle.argtypes = [w.HANDLE]


def basili(vk):
    return bool(user32.GetAsyncKeyState(vk) & 0x8000)


def surec_adi(hwnd):
    pid = w.DWORD(0)
    user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
    if not pid.value:
        return ""
    h = kernel32.OpenProcess(0x1000, False, pid.value)  # PROCESS_QUERY_LIMITED_INFORMATION
    if not h:
        return ""
    try:
        buf = ctypes.create_unicode_buffer(1024)
        n = w.DWORD(1024)
        if kernel32.QueryFullProcessImageNameW(h, 0, buf, ctypes.byref(n)):
            return os.path.basename(buf.value).lower()
        return ""
    finally:
        kernel32.CloseHandle(h)


def json_oku(yol, varsayilan):
    try:
        with open(yol, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return varsayilan


def json_yaz(yol, veri):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    gecici = yol + ".tmp"
    with open(gecici, "w", encoding="utf-8") as f:
        json.dump(veri, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(gecici, yol)


class Ayarlar:
    def __init__(self):
        a = json_oku(AYAR_DOSYASI, {})
        self.haric = [x.lower() for x in a.get("haric", VARSAYILAN_HARIC)]
        self.duraklat = bool(a.get("duraklat", False))
        self.kapali = bool(a.get("kapali", True))   # varsayılan KAPALI: site Ayarlar'dan açınca (köprü POST /ayar) başlar; kalıcı
        self.ilk_kurulum_yapildi = bool(a.get("ilkKurulum", False))

    def kaydet(self):
        json_yaz(AYAR_DOSYASI, {"haric": self.haric, "duraklat": self.duraklat, "kapali": self.kapali, "ilkKurulum": self.ilk_kurulum_yapildi})


class Olcer:
    def __init__(self, ayarlar=None):
        self.ayar = ayarlar or Ayarlar()
        self.hesap = Hesap(json_oku(VERI_DOSYASI, None))
        self.kuyruk = queue.Queue()
        self.sifre = sifre.SifreIzleyici()
        self.son_uygulamalar = []   # tepsi menüsü için: en yeni önce
        self._basili = set()
        self._caps = bool(user32.GetKeyState(VK_CAPITAL) & 1)
        self._hwnd = None
        self._uyg = ""
        self._hook = None
        self._winevent = []
        self._kanca_tid = None
        self._dur = threading.Event()
        self._kilit = threading.Lock()

    # ---------- dışarıya açık ----------
    def baslat(self):
        self.sifre.baslat()
        threading.Thread(target=self._kanca_dongusu, name="kanca", daemon=True).start()
        threading.Thread(target=self._isleyici, name="isleyici", daemon=True).start()
        threading.Thread(target=self._kaydedici, name="kaydedici", daemon=True).start()

    def durdur(self):
        self._dur.set()
        if self._kanca_tid:
            user32.PostThreadMessageW(self._kanca_tid, WM_QUIT, 0, 0)
        self.sifre.durdur()
        self.kaydet()

    def kaydet(self):
        try:
            json_yaz(VERI_DOSYASI, self.hesap.veri(not (self.ayar.duraklat or self.ayar.kapali), SURUM))
            self.hesap.degisti = False
        except Exception:
            pass

    def veri(self):
        """kopru.py için: VERI.md biçiminde kopya ("_" ile başlayan iç alanlar çıkarılır)."""
        v = self.hesap.veri(not (self.ayar.duraklat or self.ayar.kapali), SURUM)
        if self.ayar.kapali:
            v["kapali"] = True
        for g in v["gunler"].values():
            for t in g["tus"].values():
                t.pop("_msn", None)
        return v

    def anlik(self):
        return self.hesap.anlik()

    def bugun(self):
        return self.hesap.bugun()

    def duraklat_ayarla(self, d):
        self.ayar.duraklat = bool(d)
        self.ayar.kaydet()
        self.hesap.kes()

    def kapali_ayarla(self, k):
        self.ayar.kapali = bool(k)
        self.ayar.kaydet()
        self.hesap.kes()

    def haric_degistir(self, uyg):
        uyg = uyg.lower()
        if uyg in self.ayar.haric:
            self.ayar.haric.remove(uyg)
        else:
            self.ayar.haric.append(uyg)
        self.ayar.kaydet()

    # ---------- kanca iş parçacığı ----------
    def _kanca_dongusu(self):
        self._kanca_tid = kernel32.GetCurrentThreadId()

        def kanca(n, wparam, lparam):
            if n == 0:
                try:
                    k = KBDLLHOOKSTRUCT.from_address(lparam)
                    self.kuyruk.put((time.time(), wparam, k.vkCode, k.scanCode, k.flags,
                                     basili(VK_SHIFT), basili(VK_CONTROL), basili(VK_MENU),
                                     basili(VK_LWIN) or basili(VK_RWIN), user32.GetForegroundWindow()))
                except Exception:
                    pass
            return user32.CallNextHookEx(None, n, wparam, lparam)

        def odak(hook, olay, hwnd, nesne, cocuk, tid, zaman):
            self.sifre.uyandir()

        self._kanca_ref = HOOKPROC(kanca)          # çöp toplayıcı silmesin
        self._odak_ref = WINEVENTPROC(odak)
        self._hook = user32.SetWindowsHookExW(WH_KEYBOARD_LL, self._kanca_ref, kernel32.GetModuleHandleW(None), 0)
        for olay in (EVENT_SYSTEM_FOREGROUND, EVENT_OBJECT_FOCUS):
            self._winevent.append(user32.SetWinEventHook(olay, olay, None, self._odak_ref, 0, 0, WINEVENT_OUTOFCONTEXT))
        msg = w.MSG()
        while user32.GetMessageW(ctypes.byref(msg), None, 0, 0) > 0:
            user32.TranslateMessage(ctypes.byref(msg))
            user32.DispatchMessageW(ctypes.byref(msg))
        if self._hook:
            user32.UnhookWindowsHookEx(self._hook)
        for h in self._winevent:
            if h:
                user32.UnhookWinEvent(h)

    # ---------- işleyici ----------
    def _isleyici(self):
        while not self._dur.is_set():
            try:
                olay = self.kuyruk.get(timeout=0.5)
            except queue.Empty:
                continue
            bekle = olay[0] + ISLEME_GECIKMESI - time.time()
            if bekle > 0:
                time.sleep(bekle)
            try:
                self._isle(*olay)
            except Exception:
                pass

    def _uygulama(self, hwnd):
        if hwnd != self._hwnd:
            self._hwnd = hwnd
            self._uyg = surec_adi(hwnd) if hwnd else ""
            self.hesap.kes(bas=True)
            if self._uyg:
                with self._kilit:
                    if self._uyg in self.son_uygulamalar:
                        self.son_uygulamalar.remove(self._uyg)
                    self.son_uygulamalar.insert(0, self._uyg)
                    del self.son_uygulamalar[12:]
        return self._uyg

    def _isle(self, t, wparam, vk, scan, flags, shift, ctrl, alt, win, hwnd):
        if wparam in (WM_KEYUP, WM_SYSKEYUP):
            self._basili.discard(vk)
            return
        if wparam not in (WM_KEYDOWN, WM_SYSKEYDOWN):
            return
        tekrar = vk in self._basili
        self._basili.add(vk)
        if vk == VK_CAPITAL and not tekrar:
            self._caps = not self._caps
        if flags & LLKHF_INJECTED:
            return
        uyg = self._uygulama(hwnd)
        if self.ayar.kapali or self.ayar.duraklat or uyg in self.ayar.haric:
            self.hesap.kes()
            return
        if self.sifre.sifre_mi(t - ISLEME_GECIKMESI):
            self.hesap.sifre_kirlet()
            self.hesap.kes()
            return
        if vk in DEGISTIRICI:
            return
        altgr = ctrl and alt
        if (ctrl or win) and not altgr:
            if vk == VK_BACK and ctrl:
                self.hesap.geri_sil(t, kelime=True, uygulama=uyg)
            else:
                self.hesap.kes()           # kısayol (Ctrl+V, Ctrl+Z...): kelime takibi kesilir
            return
        if alt and not ctrl:
            self.hesap.kes()
            return
        if vk == VK_BACK:
            self.hesap.geri_sil(t, uygulama=uyg)
            return
        if tekrar:
            return                         # basılı tutulan harf sayılmaz
        if vk in KESEN:
            self.hesap.kes()
            return
        if vk in (VK_RETURN, VK_TAB):
            self.hesap.karakter(t, " ", "\n" if vk == VK_RETURN else "\t", uyg)
            return
        hkl = user32.GetKeyboardLayout(user32.GetWindowThreadProcessId(hwnd, None)) or user32.GetKeyboardLayout(0)
        ch = self._cevir(vk, scan, hkl, shift, self._caps, altgr)
        if not ch or not ch.isprintable():
            return
        taban = self._cevir(vk, scan, hkl, False, False, False) or ch
        self.hesap.karakter(t, ch, taban if taban.isprintable() else ch, uyg)

    @staticmethod
    def _cevir(vk, scan, hkl, shift, caps, altgr):
        durum = (ctypes.c_ubyte * 256)()
        if shift:
            durum[VK_SHIFT] = 0x80
        if caps:
            durum[VK_CAPITAL] = 0x01
        if altgr:
            durum[VK_CONTROL] = 0x80
            durum[VK_MENU] = 0x80
        buf = ctypes.create_unicode_buffer(8)
        # 4: klavye durumunu değiştirme (ölü tuşları bozmaz, Windows 10 1607+)
        n = user32.ToUnicodeEx(vk, scan, durum, buf, 8, 4, hkl)
        if n <= 0:
            return ""
        return buf.value[:n]

    def _kaydedici(self):
        while not self._dur.wait(KAYIT_ARALIGI):
            if self.hesap.degisti:
                self.kaydet()
