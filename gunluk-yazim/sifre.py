"""Şifre alanı tespiti. Odaktaki alan şifre alanıysa ölçer o tuşları hiç saymaz.

İki yol birlikte kullanılır:
1) Win32: odaktaki pencere bir Edit denetimi ve ES_PASSWORD biçimindeyse (klasik Windows programları).
2) UI Automation: odaktaki öğenin IsPassword özelliği (tarayıcılar, modern uygulamalar).
   Ayrıca alanın adında şifre/parola/password/PIN geçiyorsa da şifre sayılır.
Odak değişince (olcer.py'deki WinEvent) hemen, ayrıca her 0,4 sn'de bir denetlenir.
"""
import ctypes
import ctypes.wintypes as w
import re
import threading
import time

user32 = ctypes.WinDLL("user32", use_last_error=True)

ES_PASSWORD = 0x20
GWL_STYLE = -16
AD_DESENI = re.compile(r"şifre|sifre|parola|password|passwort|passcode|kennwort|\bpin\b", re.I)


class GUITHREADINFO(ctypes.Structure):
    _fields_ = [("cbSize", w.DWORD), ("flags", w.DWORD), ("hwndActive", w.HWND), ("hwndFocus", w.HWND),
                ("hwndCapture", w.HWND), ("hwndMenuOwner", w.HWND), ("hwndMoveSize", w.HWND),
                ("hwndCaret", w.HWND), ("rcCaret", w.RECT)]


user32.GetForegroundWindow.restype = w.HWND
user32.GetWindowThreadProcessId.argtypes = [w.HWND, ctypes.POINTER(w.DWORD)]
user32.GetWindowThreadProcessId.restype = w.DWORD
user32.GetGUIThreadInfo.argtypes = [w.DWORD, ctypes.POINTER(GUITHREADINFO)]
user32.GetWindowLongW.argtypes = [w.HWND, ctypes.c_int]
user32.GetWindowLongW.restype = ctypes.c_long
user32.GetClassNameW.argtypes = [w.HWND, w.LPWSTR, ctypes.c_int]


def win32_sifre_mi():
    hwnd = user32.GetForegroundWindow()
    if not hwnd:
        return False
    tid = user32.GetWindowThreadProcessId(hwnd, None)
    gi = GUITHREADINFO()
    gi.cbSize = ctypes.sizeof(GUITHREADINFO)
    if not user32.GetGUIThreadInfo(tid, ctypes.byref(gi)) or not gi.hwndFocus:
        return False
    sinif = ctypes.create_unicode_buffer(128)
    user32.GetClassNameW(gi.hwndFocus, sinif, 128)
    if "edit" not in sinif.value.lower():
        return False
    return bool(user32.GetWindowLongW(gi.hwndFocus, GWL_STYLE) & ES_PASSWORD)


class SifreIzleyici:
    ARALIK = 0.4

    def __init__(self):
        self.aktif = False
        self.son_sifre = 0.0       # en son şifre alanı görülen an
        self._uyan = threading.Event()
        self._dur = threading.Event()
        self._uia = None
        self.uia_hata = None

    def baslat(self):
        threading.Thread(target=self._dongu, name="sifre", daemon=True).start()

    def durdur(self):
        self._dur.set()
        self._uyan.set()

    def uyandir(self):
        self._uyan.set()

    def sifre_mi(self, t):
        """t anından bu yana şifre alanı görüldüyse True (tuş o arada şifre alanına gitmiş olabilir)."""
        return self.aktif or self.son_sifre >= t

    def _uia_kur(self):
        try:
            import comtypes
            import comtypes.client
            try:
                comtypes.CoInitializeEx(comtypes.COINIT_MULTITHREADED)
            except OSError:
                pass  # comtypes içe aktarılırken bu iş parçacığını zaten başlatmış olabilir
            comtypes.client.GetModule("UIAutomationCore.dll")
            from comtypes.gen.UIAutomationClient import CUIAutomation, IUIAutomation
            self._uia = comtypes.client.CreateObject(CUIAutomation, interface=IUIAutomation)
        except Exception as e:
            self._uia = None
            self.uia_hata = repr(e)

    def _uia_sifre_mi(self):
        if self._uia is None:
            return False
        try:
            el = self._uia.GetFocusedElement()
            if el is None:
                return False
            if el.CurrentIsPassword:
                return True
            ad = el.CurrentName or ""
            return bool(AD_DESENI.search(ad))
        except Exception:
            return False

    def _dongu(self):
        self._uia_kur()
        while not self._dur.is_set():
            self._uyan.wait(self.ARALIK)
            self._uyan.clear()
            try:
                s = win32_sifre_mi() or self._uia_sifre_mi()
            except Exception:
                s = False
            if s:
                self.son_sifre = time.time()
            self.aktif = s
