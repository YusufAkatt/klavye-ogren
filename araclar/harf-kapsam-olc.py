# Kapsam ölçümü: seçilen harf kümelerinde kütüphaneden yazılabilen kelime sayısı. Çalıştırma (repo kökünde): python3 araclar/harf-kapsam-olc.py cikti.json
import re,glob,sys,json
TUHAF=re.compile(r'(.)\1\1|^(.)\2')
kel=[]
for i in range(len(glob.glob("kelimeler/k[0-9][0-9].js"))):
    s=open(f"kelimeler/k{i:02d}.js",encoding="utf8").read()
    kel+=re.search(r'KUTUPHANE_PARCA\(\d+,"(.*)"\)',s,re.S).group(1).split(" ")
kel=[(r,w) for r,w in enumerate(kel) if w and not TUHAF.search(w)]
print("toplam",len(kel),file=sys.stderr)
TR="çğıöşü"
def olc(sec,ad):
    S=set(sec)
    ws=[(r,w) for r,w in kel if set(w)<=S]
    sik=sum(1 for r,w in ws if r<30000)
    satir={"ad":ad,"harf":sec,"toplam":len(ws),"sik30k":sik}
    for c in TR+"i":
        if c in S:
            satir[c]=sum(1 for r,w in ws if c in w)
            satir[c+"_sik"]=sum(1 for r,w in ws if c in w and r<30000)
    return satir
DERS=["asdf","jklş","i","gh","er","uı","ty","op","ğü","bn","mö","cv","ç","z","qwx"]
sets=[];cur=""
for d in DERS:
    cur+=d; sets.append((cur,"ders +"+d))
ANA="asdfghjklşi"; UST="qwertyuıopğü"; ALT="zxcvbnmöç"
sets+= [(ANA,"Ana sıra"),(UST,"Üst sıra"),(ALT,"Alt sıra"),("qwertasdfgzxcvb","Sol el"),("yuıopğühjklşinmöç","Sağ el"),("çğıöşü","Türkçe harfler"),("asdfjkl","Başlangıç")]
for c in TR:
    sets.append(("asdfjkl"+c,"asdfjkl+"+c))
    sets.append((ANA+c,"Ana+"+c))
    sets.append((ANA+"eruı"+c,"Ana+eruı+"+c))
    sets.append((c+"aeıioöuü","ünlüler+"+c))
sets.append((TR+"aei","Türkçe+aei"))
sets.append((TR+ANA,"Türkçe+Ana"))
out=[olc(s,a) for s,a in sets]
json.dump(out,open(sys.argv[1],"w"),ensure_ascii=False,indent=0)
for o in out:
    ek=" ".join(f"{c}:{o[c]}/{o[c+'_sik']}" for c in TR+"i" if c in o)
    print(f"{o['ad']:<22} {o['toplam']:>8} sık:{o['sik30k']:>6}  {ek}")
