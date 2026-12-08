"""Çekirdek (ana.py) henüz depoda yokken derleme hattını denemek için yer tutucu.
Yayına (Releases) asla bu sürüm gitmez; iş akışı etiketli derlemede ana.py arar."""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import otomatik_baslat  # noqa: E402


def main():
    if otomatik_baslat.komut_satiri():
        return
    import tkinter as tk
    from tkinter import messagebox
    kok = tk.Tk()
    kok.withdraw()
    messagebox.showinfo("Klavye Öğren - Günlük", "Derleme denemesi: program çekirdeği henüz eklenmedi.")


if __name__ == "__main__":
    main()
