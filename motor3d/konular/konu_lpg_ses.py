# KONU SESİ: LPG motora zarar verir mi (seslendirmeli)
from audio3d import *
T = dict(badge=.4, slow=5.0, tank=6.0, liquid=7.06, reg=9.93, regEx=10.6, water=11.37, boil=13.9, zar=16.46, regBack=18.0, rail=18.49, inj=20.0,
  head=23.12, cut=23.5, sup=24.22, pet=25.21, petDrop=25.9, film=28.64, lpg=32.73, dry=34.62, hot=36.29, seat=37.84, sink=43.10, gap=44.56, leak=45.59, burn=47.2, lean=48.54,
  fix=51.66, f1=52.58, f2=56.61, f3=58.98, f4=62.18, sum=63.97, sum2=66.52, back=67.3, ask=69.01, fast=69.4, next=71.26, title=73.3, end=76.1)
t = init(T['end'], T)
fast = (t < T['slow']) | (t > T['fast'])
w = np.where(fast, 50 * 2 * np.pi, 0.0); motor_whine(w * fast, base=90, k=1.2, g=.18)
for k in np.arange(0, T['slow'], .05): thud(k, .08)
for k in np.arange(T['fast'], T['end'], .05): thud(k, .06)
thud(0, .55); riser(0, .5, .1); badge_typing(T['badge'])
tapestop(T['slow'], .8, .3); whoosh(T['slow'], 1.0, .14)
whoosh(T['tank'] - .2, 1.0, .18); whoosh(T['reg'] - .2, 1.0, .18)
for i in range(4): click(T['regEx'] + .2 + i * .1, 1400 + 200 * i, .05, .2)
for j in range(4): click(T['regBack'] + .3 + j * .08, 1600 + 150 * j, .06, .2)
hum(T['water'], T['regBack'] + .5, 120, .02)
for k in np.arange(T['boil'], T['zar'] + .5, .09): click(k + .03 * np.sin(k * 7), 3000 + 1500 * np.sin(k * 3), .01, .05)   # kaynama fokurtusu
labs = [T['liquid'] + .3, T['liquid'] + 1.0, T['regEx'] + .9, T['regEx'] + 1.1, T['water'] + .3, T['boil'] + .4, T['zar'] + .2, T['rail'] + .5, T['rail'] + 1.2,
        T['sup'] + .3, T['sup'] + .5, T['sup'] + .8, T['pet'] + .4, T['petDrop'] + .4, T['film'] + .8, T['lpg'] + .4, T['dry'] + .2, T['seat'] + .8, T['seat'] + 2.2,
        T['sink'] + .3, T['leak'] + .3, T['burn'] + .4, T['f2'] + .6]
for l in labs: label_pop(l)
for k in np.arange(T['inj'], T['head'], 60 / 2.4 / 2 / 60 * 2 * np.pi / 2.4 / 2): click(k, 2600, .02, .12)        # enjektör tıkırtısı
whoosh(T['head'] - .3, 1.0, .16); whoosh(T['cut'], .8, .12)
for s in (T['pet'], T['lpg'], T['seat']): thud(s, .3); pop(s + .05, .18)
for k in np.arange(T['seat'] + .3, T['gap'], 2 * np.pi / 3.1): click(k, 5200, .03, .3); click(k + .01, 1800, .04, .2)   # metal metale
hum(T['leak'], T['fix'], 220, .015)
zap(T['burn'], .5, .14); zap(T['lean'], .3, .08)
for k in (T['f1'], T['f2'], T['f3'], T['f4']): pop(k, .18)
for k in np.arange(T['f2'] + .8, T['back'], .5): drip(k, .06)
whoosh(T['back'], .9, .14)
for j in range(6): click(T['back'] + .4 + j * .1, 1500 + 160 * j, .07, .22)
pop(T['ask'], .2); pop(T['next'], .16); riser(T['fast'] - .6); thud(T['fast'] + .3, .45); thud(T['title'] + .1, .35)
pad_and_pulse(T['slow'] + .6, T['fast'], bpm=92, g=.045)
finish('audio.wav', vo='vo.wav')
print('ok')
