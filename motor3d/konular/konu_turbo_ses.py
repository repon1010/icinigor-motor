# KONU SESİ: turbo neden yağ yakar (seslendirmeli)
from audio3d import *
T = dict(badge=1.2, slow=3.6, explode=4.6, turb=4.9, comp=6.8, shaft=8.52, oil=13.31, drain=14.4, seal=17.26, segman=19.24, press=20.6, leak=22.61,
         c1=24.32, c1b=25.25, c1c=27.4, c2=30.25, c2b=31.15, c2c=35.28, c3=36.62, c3b=37.56, c3c=40.43, c4=41.49, c4b=42.91, c4c=45.43, c4d=47.39,
         fix=48.46, f1=49.37, f2=51.31, f3=52.71, f4=54.76, f5=57.6, ask=61.49, back=61.7, fast=63.8, next=65.9, title=66.4, end=69.4)
t = init(T['end'], T)
w = np.where(t < T['slow'], 30., 1.5)
a = (t >= T['slow']) & (t < T['slow'] + .6); w[a] = 30 - 28.5 * sm((t[a] - T['slow']) / .6)
c = (t >= T['fast'] - .5) & (t < T['fast']); w[c] = 1.5 + 28.5 * sm((t[c] - T['fast'] + .5) / .5); w[t >= T['fast']] = 30
st = sm((t - T['c4b'] - .2) / 1.4) * (1 - sm((t - T['fix'] + .2) / .5)); w = w * (1 - st)
ph = 2 * np.pi * np.cumsum(900 + 160 * w) / SR                     # turbo ıslığı
bed((.5 * np.sin(ph) + .2 * np.sin(2.01 * ph)) * (.03 + .09 * w / 30))
n = rng.standard_normal(len(t)); bed(np.convolve(n, np.ones(40) / 40, 'same') * .22 * (w / 30))
thud(0, .55); whoosh(0, .4, .1); badge_typing(T['badge'])
tapestop(T['slow'], .8, .3); whoosh(T['slow'], 1.0, .14)
whoosh(T['explode'], 1.0, .2); click(T['explode'] + .5, 1600, .07, .25); click(T['explode'] + .6, 1900, .07, .25)
labs = [T['turb'], T['comp'], T['shaft'] + .3, T['shaft'] + 2.0, T['oil'] + .2, T['drain'], T['segman'], T['press'], T['c1b'], T['c2b'] + .4, T['c3b'], T['c3c'] - .5, T['c4b'] + .6, T['c4c']]
for l in labs: label_pop(l)
for k in np.arange(T['oil'], T['seal'], .35): click(k, 3400, .01, .03)        # yağ damlası
riser(T['leak'] - .3, .5, .07)
thud(T['c1b'] + .3, .35); click(T['c1b'] + .35, 600, .12, .25)                # ezilme
hum(T['c2b'], T['c3'], 70, .04)
whoosh(T['c3b'] + .3, 1.5, .1)
click(T['c4b'] + .1, 1100, .08, .35); tapestop(T['c4b'] + .2, 1.2, .2)       # kontak kapanır
for k in np.arange(T['c4c'], T['fix'], .25): zap(k, .04, .02)
for i, f in enumerate([T['f1'], T['f2'], T['f3'], T['f4'], T['f5']]): pop(f, .2)
pop(T['ask'], .25)
for i in range(3): pop(T['ask'] + .5 + i * .35, .18)
for j in range(3): click(T['back'] + j * .15 + .4, 1500 + 120 * j, .07, .28)
riser(T['fast'] - .6); thud(T['fast'] + .3, .45); pop(T['next'], .2)
pad_and_pulse(T['slow'] + .6, T['fast'], bpm=100)
finish('audio.wav', vo='vo.wav')
print('ok')
