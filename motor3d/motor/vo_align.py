# Seslendirme hizalama: cümle/ibare başlarını bulur (hece = Türkçe ünlü sayısı, konuşma bölütleri, dinamik programlama)
# Kullanım: python3 vo_align.py vo.txt vo.wav
import re, sys, wave, numpy as np
txt, wav = sys.argv[1], sys.argv[2]
s = re.sub(r'\[[^\]]*\]\s*', '', open(txt).read()).strip()
parts = re.split(r'(?<=[.?:;,])\s+', s)
syl = [max(1, len(re.findall(r'[aeıioöuüâîûAEIİOÖUÜ]', p))) for p in parts]
w = wave.open(wav); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
hop = int(w.getframerate() * .01); db = 20 * np.log10(np.sqrt(np.array([np.mean(a[i:i + hop] ** 2) for i in range(0, len(a) - hop, hop)]) + 1e-12))
sil = db < np.percentile(db, 95) - 32
gaps, st = [], None
for i, v in enumerate(sil):
    if v and st is None: st = i
    if not v and st is not None:
        if i - st >= 12: gaps.append((st, i))
        st = None
segs, prev = [], 0
for g0, g1 in gaps:
    if g0 > prev: segs.append((prev, g0))
    prev = g1
segs.append((prev, len(sil))); segs = [(x * .01, y * .01) for x, y in segs if y - x > 5]
S, C = len(segs), len(parts); dur = [b - a for a, b in segs]; rate = sum(syl) / sum(dur)
INF = 1e9; dp = np.full((C + 1, S + 1), INF); bk = {}; dp[0][0] = 0
for c in range(C):
    for s0 in range(S + 1):
        if dp[c][s0] >= INF: continue
        for c2 in range(c + 1, min(C, c + 3) + 1):
            sy = sum(syl[c:c2])
            for s1 in range(s0 + 1, min(S, s0 + 6) + 1):
                d = sum(dur[s0:s1]); ex = sy / rate
                cost = ((d - ex) / max(ex, .5)) ** 2 + .3 * (c2 - c - 1)
                if dp[c][s0] + cost < dp[c2][s1]: dp[c2][s1] = dp[c][s0] + cost; bk[(c2, s1)] = (c, s0)
c, s0, out = C, S, []
while c > 0:
    pc, ps = bk[(c, s0)]; out.append((pc, c, segs[ps][0])); c, s0 = pc, ps
for pc, c, t in reversed(out): print('%6.2f  %s' % (t, ' | '.join(p[:34] for p in parts[pc:c])))
print('son konuşma: %.2f sn' % segs[-1][1])
