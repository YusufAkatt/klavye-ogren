# Sıklık listesindeki kelimeleri çözümleyip yaygın ek dizilerini (kalıp) sayar
import sys, time, pickle, re
from collections import Counter
from zemberek import TurkishMorphology
m = TurkishMorphology.create_with_defaults()
N = int(sys.argv[1])
kel = open('/tmp/kw/all.txt', encoding='utf8').read().split('\n')[:N]
say = Counter(); t = time.time()
for i, w in enumerate(kel):
    try: r = m.analyze(w).analysis_results
    except Exception: continue
    seen = set()
    for a in r:
        it = a.item
        if it.secondary_pos and str(it.secondary_pos).split('.')[-1] in ('ProperNoun', 'Abbreviation'): continue
        seq = tuple(md.morpheme.id_ for md in a.morpheme_data_list[1:])
        key = (str(it.primary_pos).split('.')[-1], seq)
        if key not in seen: seen.add(key); say[key] += 1
    if i % 20000 == 0: print(i, round(time.time() - t), file=sys.stderr)
pickle.dump(say, open('/tmp/gen/kalip.pkl', 'wb'))
print(len(say))
for k, v in say.most_common(15): print(v, k)
