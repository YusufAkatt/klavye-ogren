# Çalıştırma: python3 2-kokten-uret.py 60 200000  (önce 1-kalip-cikar.py 300000; /tmp/kw/all.txt = k*.js kelimeleri satır satır)
# Sözlükteki köklerden, gerçek metinlerde görülen ek kalıplarıyla kelime üretir
import sys, pickle, time, math
from multiprocessing import Pool
from zemberek import TurkishMorphology
from zemberek.core.turkish import PhoneticAttribute
from zemberek.morphology.analysis.search_path import SearchPath
from zemberek.morphology.analysis.surface_transitions import SurfaceTransition
from zemberek.morphology.analysis.attributes_helper import AttributesHelper
from zemberek.morphology.morphotactics import TurkishMorphotactics as TM
T = int(sys.argv[1]); MAXL = 16
say = pickle.load(open('/tmp/gen/kalip.pkl', 'rb'))
TAM, ON = {}, {}
from zemberek.morphology.morphotactics.turkish_morphotactics import get_morpheme_map
MM = get_morpheme_map()
IZIN = {'Inf1', 'Inf2', 'PastPart', 'FutPart', 'PresPart', 'With', 'Without', 'Ness', 'Rel', 'Noun', 'Adj', 'Verb', 'Adv', 'Able', 'Pass', 'Caus', 'While', 'When', 'AfterDoingSo', 'ByDoingSo', 'Inf3'}
def temiz(seq): return all((not MM[x].derivational_) or x in IZIN for x in seq if x in MM) and 'Zero' not in seq
for (pos, seq), n in say.items():
    if n < T or not temiz(seq): continue
    TAM.setdefault(pos, {})[seq] = n
    for i in range(len(seq) + 1): ON.setdefault(pos, set()).add(seq[:i])
m = TurkishMorphology.create_with_defaults()
st = m.morphotactics.stem_transitions
ATLA = {TM.nom, TM.pnon}
HARF = set("abcçdefgğhıijklmnoöprsştuüvyz")
KUFUR = set("sik amcık orospu piç yarrak göt kahpe pezevenk ibne taşak yavşak gavat puşt şerefsiz dalyarak kaltak sürtük siktir yarak amına götveren kancık".split())
def ilerle(path, s, seq, on, tam, out):
    if path.terminal and seq in tam and PhoneticAttribute.CannotTerminate not in path.phonetic_attributes:
        sk = BAZ + math.log(tam[seq])
        if out.get(s, -1e9) < sk: out[s] = sk
    for tr in path.current_state.outgoing:
        mo = tr.to.morpheme
        nseq = seq if mo in ATLA else seq + (mo.id_,)
        if nseq not in on: continue
        if not tr.can_pass(path): continue
        if not tr.has_surface_form():
            ilerle(path.get_copy_for_generation(SurfaceTransition("", tr), path.phonetic_attributes), s, nseq, on, tam, out); continue
        surface = SurfaceTransition.generate_surface(tr, path.phonetic_attributes)
        if len(s) + len(surface) > MAXL: continue
        attrs = AttributesHelper.get_morphemic_attributes(surface, path.phonetic_attributes)
        attrs.discard(PhoneticAttribute.CannotTerminate)
        lt = tr.get_last_template_token()
        if lt.type_ == SurfaceTransition.TemplateTokenType.LAST_VOICED: attrs.add(PhoneticAttribute.ExpectsConsonant)
        elif lt.type_ == SurfaceTransition.TemplateTokenType.LAST_NOT_VOICED: attrs.add(PhoneticAttribute.ExpectsVowel); attrs.add(PhoneticAttribute.CannotTerminate)
        ilerle(path.get_copy_for_generation(SurfaceTransition(surface, tr), attrs), s + surface, nseq, on, tam, out)
SIRA0 = {}
for i, w in enumerate(open('/tmp/kw/all.txt', encoding='utf8').read().split('\n')):
    SIRA0.setdefault(w, i)
KOK = int(sys.argv[2])
items = [it for it in m.lexicon.item_set
         if str(it.primary_pos).split('.')[-1] in TAM
         and not (it.secondary_pos and str(it.secondary_pos).split('.')[-1] in ('ProperNoun', 'Abbreviation'))
         and len(it.lemma) >= 2 and set(it.lemma) <= HARF and it.lemma not in KUFUR and SIRA0.get(it.lemma, 10**9) < KOK]
items.sort(key=lambda i: i.id_)
SIRA = {}
for i, w in enumerate(open('/tmp/kw/all.txt', encoding='utf8').read().split('\n')):
    if w not in SIRA: SIRA[w] = i
BAZ = 0
def is_(k):
    global BAZ
    out = {}
    for it in items[k::NP]:
        pos = str(it.primary_pos).split('.')[-1]
        BAZ = -math.log(SIRA.get(it.lemma, 3000000) + 50)
        try:
            for c in st.get_transitions_for_item(it):
                ilerle(SearchPath.initial_path(c, " "), c.surface, (), ON[pos], TAM[pos], out)
        except Exception: pass
    return out
NP = 4
def dogrula(liste):
    iyi = set()
    for w in liste:
        try:
            for a in m.analyze(w).analysis_results:
                sp = a.item.secondary_pos
                if not (sp and str(sp).split('.')[-1] in ('ProperNoun', 'Abbreviation')): iyi.add(w); break
        except Exception: pass
    return iyi
if __name__ == "__main__":
    print(len(items), {p: len(v) for p, v in TAM.items()}, file=sys.stderr)
    t = time.time()
    with Pool(NP) as p: parts = p.map(is_, range(NP))
    tum = {}
    for d in parts:
        d = {w: v for w, v in d.items() if w not in SIRA}
        parts2 = None
        for w, v in d.items():
            if set(w) <= HARF and tum.get(w, -1e9) < v: tum[w] = v
    adaylar = list(tum)
    with Pool(NP) as p: ok = p.map(dogrula, [adaylar[k::NP] for k in range(NP)])
    ok = set().union(*ok)
    tum = {w: v for w, v in tum.items() if w in ok}
    print('dogrulandi', len(tum), file=sys.stderr)
    open('/tmp/gen/uretilen-%s-%s.txt' % (T, KOK) + '', 'w', encoding='utf8').write('\n'.join(sorted(tum, key=lambda w: -tum[w])))
    print(len(tum), round(time.time() - t), file=sys.stderr)
