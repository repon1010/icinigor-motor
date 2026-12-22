# KONU SESİ: common rail enjektör neden bozulur (seslendirmeli)
from audio3d import *
T = dict(badge=.4, slow=3.63, explode=5.0, rail=6.64, top=9.48, regroup=11.4, cut=12.0, open=12.63, lift=14.36, spray=17.79, close=20.5,
  c1=20.85, grit=22.62, c1b=26.25, c1c=27.99, c1d=31.48, c2=33.94, water=35.37, stick=39.41, leak=40.28,
  c3=41.29, coke=43.01, bad=46.98, smoke=48.21, fix=49.67, f1=50.63, f2=52.76, f3=54.30, f4=56.30, f5=58.28,
  back=61.0, ask=63.02, fast=63.4, next=67.01, title=68.0, end=71.3)
t = init(T['end'], T)
for k in np.arange(0, T['end'], 1 / 6):
    if k < T['slow'] or k > T['fast']: thud(k, .25); click(k, 2800, .02, .1)
n = rng.standard_normal(len(t)); bed(np.convolve(n, np.ones(25) / 25, 'same') * .08 * ((t < T['slow']) | (t > T['fast'])))
thud(0, .55); riser(0, .5, .1); badge_typing(T['badge'])
tapestop(T['slow'], .8, .3); whoosh(T['slow'], 1.0, .14)
whoosh(T['explode'], 1.0, .2)
for i in range(10): click(T['explode'] + .3 + i * .06, 1500 + 110 * i, .05, .2)
labs = [T['rail'] + d for d in (.2, 1.1, 1.7)] + [T['top'] + d for d in (.4, .8, 1.0, 1.4)] + [T['lift'] - .1, T['grit'] + .3, T['grit'] + .9, T['c1c'] + .5,
        T['water'] + .2, T['water'] + 1.8, T['leak'] + .2, T['coke'] + .6, T['coke'] + 2.0, T['smoke'] + .3]
for l in labs: label_pop(l)
whoosh(T['regroup'], .8, .14)
for j in range(10): click(T['regroup'] + .3 + j * .06, 1500 + 90 * j, .06, .22)
whoosh(T['cut'], .9, .12)
hum(T['open'], T['close'], 140, .022)
zap(T['open'] + .5, .3, .12); click(T['open'] + .52, 2400, .03, .28)
click(T['lift'] + .5, 1800, .04, .25)
whoosh(T['spray'] - .3, 1.4, .15)
for s in (T['c1'], T['c2'], T['c3']): thud(s, .35); pop(s + .05, .2); whoosh(s - .2, .6, .1)
for k in np.arange(T['grit'] + .6, T['c1c'], .5): click(k, 3600, .015, .08)      # aşınma tıkırtısı
hum(T['c1c'], T['c2'] - .3, 90, .02)
for k in np.arange(T['stick'], T['c3'] - .2, .33): click(k, 1300, .03, .16)
for k in np.arange(T['bad'], T['fix'] - .3, 1.25): zap(k, .2, .05); pop(k + .6, .08)
for k in (T['f1'], T['f2'], T['f3'], T['f4'], T['f5'] + 1.2): pop(k, .18)
for j in range(4): click(T['back'] + .4 + j * .12, 1500 + 200 * j, .07, .24)
pop(T['ask'], .2); pop(T['next'], .16)
riser(T['fast'] - .6); thud(T['fast'] + .3, .45)
pad_and_pulse(T['slow'] + .6, T['fast'], bpm=100)
finish('audio.wav', vo='vo.wav')
print('ok')
