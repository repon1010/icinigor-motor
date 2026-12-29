# KONU SESİ: ABS fren nasıl çalışır (seslendirmeli)
from audio3d import *
T = dict(badge=.4, slow=3.59, pedal=5.10, flow=6.6, caliper=8.94, lock=10.35, steer=12.51, sensor=15.18, sens2=17.38, signal=19.12, ecu=21.81,
  decel=24.69, interv=28.20, unit=29.27, hold=32.16, release=35.11, acc=37.03, drop=38.54, pump=40.90, build=43.01, cycle=45.85, vib=48.56,
  fix=50.48, f1=51.32, f2=53.05, f3=54.31, lamp=56.66, f4=61.26, back=64.3, ask=65.33, fast=65.7, next=69.27, title=70.4, end=73.2)
t = init(T['end'], T)
# kanca: ABS takırtısı (hızlı), lastik sesi
for k in np.arange(0, T['slow'], 1 / 15): click(k, 900, .03, .22); thud(k, .12)
n = rng.standard_normal(len(t)); bed(np.convolve(n, np.ones(8) / 8, 'same') * .05 * (t < T['slow']))
thud(0, .55); riser(0, .5, .1); badge_typing(T['badge'])
tapestop(T['slow'], .8, .3); whoosh(T['slow'], 1.0, .14)
whoosh(T['pedal'], .8, .14); thud(T['pedal'] + .4, .3)
hum(T['flow'], T['caliper'] + 1, 160, .015)
thud(T['caliper'] + .5, .35)
# kilitlenme: lastik cayırtısı
sk = (t > T['lock'] + .2) & (t < T['sensor'])
bed(np.sin(2 * np.pi * (1100 + 120 * np.sin(2 * np.pi * 7 * t)) * t) * .02 * sk + np.convolve(n, np.ones(3) / 3, 'same') * .04 * sk)
for k in np.arange(T['sens2'], T['decel'], .12): click(k, 2400, .015, .08)          # sensör tıkırtısı
zap(T['ecu'] + .3, .3, .08); zap(T['interv'], .4, .1)
for k in (T['hold'], T['release'], T['build']): click(k, 1500, .05, .3); thud(k + .01, .25)        # valf "tık"
for k in np.arange(T['pump'], T['build'], .07): click(k, 600, .03, .12)                              # pompa
for k in np.arange(T['cycle'], T['fix'], 1 / 1.6): click(k, 1500, .04, .22); thud(k, .15); click(k + .5, 700, .03, .12)
labs = [T['pedal'] + .3, T['pedal'] + .7, T['pedal'] + 1.1, T['flow'] + .4, T['caliper'] + .6, T['caliper'] + 1.0, T['lock'] + .6, T['sensor'] + .7, T['sens2'] + .2, T['signal'] + .6, T['ecu'] + .5,
        T['unit'] + .8, T['unit'] + 1.4, T['acc'] + .2, T['pump'] + .5, T['lamp'] + .9]
for l in labs: label_pop(l)
for s in (T['pedal'], T['lock'], T['sensor'], T['unit']): thud(s, .28); pop(s + .05, .16)
for k in (T['f1'], T['f2'], T['f3'], T['f4']): pop(k, .18)
zap(T['lamp'], .3, .08)
whoosh(T['back'], .9, .14)
pop(T['ask'], .2); pop(T['next'], .16); riser(T['fast'] - .6); thud(T['fast'] + .3, .4); thud(T['title'] + .1, .35)
pad_and_pulse(T['slow'] + .6, T['fast'], bpm=100, g=.045)
finish('audio.wav', vo='vo.wav')
print('ok')
