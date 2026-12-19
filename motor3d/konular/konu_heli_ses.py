# KONU SESİ: helikopter rotoru (seslendirmesiz)
from audio3d import *
T = dict(badge=.4, slow=2.4, explode=3.0, engine=4.4, gbox=7.0, swash=9.6, coll=10.6, cyc=12.4, tail=14.4, back=16.6, fast=18.0, end=21.0)
t = init(T['end'], T)
w = np.where(t < T['slow'], 19., .8)
a = (t >= T['slow']) & (t < T['slow'] + .6); w[a] = 19 - 18.2 * sm((t[a] - T['slow']) / .6)
c = (t >= T['fast'] - .5) & (t < T['fast']); w[c] = .8 + 18.2 * sm((t[c] - T['fast'] + .5) / .5); w[t >= T['fast']] = 19
# rotor "vop vop": 4 kanat geçişi başına alçak darbe
ph = np.cumsum(w * 4 / (2 * np.pi)) / SR
k = np.where(np.diff(np.floor(ph), prepend=0) > 0)[0]
for i in k:
    x, e = env(.12, .004, .03); add(i / SR, .5 * (.4 + .6 * w[i] / 19) * e * np.sin(2 * np.pi * 70 * x) + .05 * e * rng.standard_normal(len(x)))
motor_whine(w * 15 / 19 * 22, base=300, k=30, g=.35)                  # türbin ıslığı
n = rng.standard_normal(len(t)); bed(np.convolve(n, np.ones(60) / 60, 'same') * .25 * (w / 19))   # rüzgâr
thud(0, .55); badge_typing(T['badge'])
tapestop(T['slow'], .8, .3); whoosh(T['slow'], 1.0, .14)
whoosh(T['explode'], 1.0, .2)
for i in range(4): click(T['explode'] + .3 + i * .08, 1600 + 150 * i, .06, .22)
labs = [T['engine'] + .3, T['engine'] + .9, T['engine'] + 1.4, T['engine'] + 1.9, T['gbox'] + .3, T['gbox'] + .9, T['gbox'] + 1.5,
        T['swash'] + .2, T['swash'] + .6, T['swash'] + .9, T['coll'] + .2, T['tail'] + .4, T['tail'] + 1.0, T['tail'] + 1.5]
for l in labs: label_pop(l)
hum(T['engine'] + 1.3, T['gbox'], 180, .03)
for g in np.arange(T['gbox'] + .5, T['swash'] - .2, .1): click(g, 2600, .015, .05)
for tt in (T['coll'] + .3, T['coll'] + 1.4, T['cyc'] + .2, T['cyc'] + 1.4): whoosh(tt, .5, .08); click(tt + .3, 900, .08, .2)
riser(T['tail'] + .8, .5, .08); thud(T['tail'] + 1.4, .3)
for j in range(4): click(T['back'] + j * .09 + .45, 1500 + 90 * j, .07, .28)
whoosh(T['back'], 1.2, .16); thud(T['back'] + 1.0, .45)
riser(T['fast'] - .6); thud(T['fast'] + .3, .45)
pad_and_pulse(T['slow'] + .6, T['fast'], bpm=96)
finish('audio.wav')
print('ok')
