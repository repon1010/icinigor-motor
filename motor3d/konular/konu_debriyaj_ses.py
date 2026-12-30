# KONU SESİ: Debriyaj neden kaçırır? (seslendirmeli)
from audio3d import *
T = dict(badge=.4, slow=3.56, explode=4.83, parts=5.75, diaph=8.80, regroup=10.0, clamp=10.79, power=13.15, pedal=16.17, release=19.19,
  why=21.83, c1=23.04, wear=24.58, rivet=26.69, c2=30.81, oil=32.13, c3=36.90, half=38.30, resin=42.16, spr=43.78, c4=45.19, stuck=46.60,
  fix=50.19, f1=51.07, f2=53.62, f3=54.76, f4=56.35, f5=60.87, back=63.0, ask=65.33, fast=65.8, next=68.28, title=69.6, end=72.3)
t = init(T['end'], T)
D = len(t)
# kanca: motor bağırıyor (devir yükseliyor), debriyaj kayma cızırtısı
rpm = np.where(t < T['slow'], 2200 + 2600 * sm(t / 3.2), np.where(t > T['fast'], 3000, 2400))
w = rpm / 60 * 2 * np.pi
hook = (t < T['slow']).astype(float); fastm = (t > T['fast']).astype(float)
motor_whine(w * (hook + fastm * .7), base=60, k=.25, g=.35)
grind(hook * .9 + 0 * t, g=.08)
thud(0, .55); riser(0, .5, .1); badge_typing(T['badge'])
tapestop(T['slow'], .8, .3); whoosh(T['slow'], 1.0, .14)
whoosh(T['explode'], .9, .16)
for k in (T['explode'] + .2, T['explode'] + .45, T['explode'] + .7): click(k, 800, .04, .18)
# baskı: tık tık geri birleşme, yay sıkıştırma
for k in (T['regroup'] + .2, T['regroup'] + .45, T['regroup'] + .65): click(k, 1300, .04, .22); thud(k, .18)
thud(T['clamp'] + .3, .3)
# pedal: hidrolik akış uğultusu + rulman tıkı
hum(T['pedal'] + .2, T['release'] + .5, 180, .012)
click(T['pedal'] + 1.2, 1800, .05, .2); thud(T['release'] + .2, .25)
hum(T['why'] - .6, T['why'], 150, .01)
# sebepler: kayma cızırtısı her sebepte
sl = ((t > T['rivet']) & (t < T['c2'])) | ((t > T['oil'] + .6) & (t < T['c3'])) | ((t > T['half']) & (t < T['c4'])) | ((t > T['stuck'] + .8) & (t < T['fix']))
grind(sl.astype(float) * .55, g=.06)
for k in np.arange(T['rivet'] + .3, T['c2'], .21): click(k, 3200, .012, .07)       # perçin tıkırtısı
for k in np.arange(T['oil'] + .2, T['c3'], .55): drip(k, .12)                       # yağ damlası
crackle(T['half'] + .5, T['c4'], rate=10, g=.07)                                    # ısınma çıtırtısı
wind(T['half'] + 1.0, T['c4'], g=.03)                                               # duman
zap(T['spr'] + .2, .3, .07)
click(T['stuck'] + .3, 900, .06, .25); thud(T['stuck'] + .35, .2)
for s in (T['c1'], T['c2'], T['c3'], T['c4']): thud(s, .28); pop(s + .05, .16)
labs = [T['parts'] - .2, T['parts'] + .3, T['parts'] + .9, T['parts'] + 1.5, T['diaph'] + .3, T['diaph'] + .8, T['pedal'] + 1.5,
        T['c1'] + 1.0, T['rivet'] + .4, T['oil'] - .2, T['oil'] + .4, T['spr'] + .3, T['stuck'] + .6]
for l in labs: label_pop(l)
for k in (T['f1'], T['f2'], T['f3'], T['f4'], T['f5']): pop(k, .18)
whoosh(T['back'], .9, .14)
pop(T['ask'], .2); pop(T['next'], .16); riser(T['fast'] - .6); thud(T['fast'] + .3, .4); thud(T['title'] + .1, .35)
pad_and_pulse(T['slow'] + .6, T['fast'], bpm=96, g=.045)
finish('audio.wav', vo='vo.wav')
print('ok')
