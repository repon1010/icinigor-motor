# KONU SESİ: hibrit araba nasıl çalışır (seslendirmeli)
from audio3d import *
T = dict(badge=.4, slow=3.17, explode=4.55, psd=5.6, sun=7.84, carrier=11.71, eng=14.54, ring=16.03, regroup=18.6, cut=19.3,
  ev=20.33, batt=22.12, mg2=24.60, start=28.40, split=31.25, wheel=33.58, gen=35.59, elec=38.64, secret=41.44, ecvt=42.50, ratio=45.75, eff=50.68,
  brake=52.57, accel=57.53, sum=60.73, sum2=61.64, back=63.4, ask=64.57, fast=65.0, next=67.69, title=68.9, end=71.9)
t = init(T['end'], T)
seg_ = lambda a, b: np.clip((t - a) / (b - a), 0, 1)
# elektrik motoru vınlaması (MG2): kanca ve son; yavaş çekimde kısık
ev_w = np.where((t < T['slow']) | (t > T['fast']), 260.0, 0.0) + np.where((t > T['ev']) & (t < T['fast']), 60 + 60 * seg_(T['ev'], T['start']), 0.0)
motor_whine(ev_w, base=180, k=2.2, g=.12)
# benzinli motor uğultusu (çalıştığı bölümler)
eng = ((t > T['start'] + .3) & (t < T['brake'] + 1.0)) | ((t > T['accel']) & (t < T['back']))
bed(np.sin(2 * np.pi * 38 * t + 3 * np.sin(2 * np.pi * 6 * t)) * .03 * eng)
thud(0, .5); riser(0, .5, .1); badge_typing(T['badge'])
tapestop(T['slow'], .8, .3); whoosh(T['slow'], 1.0, .14)
whoosh(T['explode'], 1.0, .2)
for i in range(8): click(T['explode'] + .3 + i * .07, 1400 + 120 * i, .05, .2)
labs = [T['sun'] + .2, T['sun'] + 1.2, T['carrier'] + .2, T['eng'] + .3, T['ring'] + .2, T['ring'] + 1.2, T['batt'] + .3, T['batt'] + .9, T['mg2'] + .5, T['start'] + .5, T['wheel'] + .4, T['gen'] + .4, T['brake'] + 2.8]
for l in labs: label_pop(l)
whoosh(T['regroup'], .8, .14)
for j in range(8): click(T['regroup'] + .3 + j * .06, 1500 + 90 * j, .06, .22)
whoosh(T['cut'], .9, .12)
for s in (T['ev'], T['start'], T['secret'], T['brake'], T['accel']): thud(s, .3); pop(s + .05, .18)
zap(T['batt'] + .2, .5, .1); zap(T['elec'] + .2, .4, .08); zap(T['brake'] + .3, .5, .1)
riser(T['start'] - .3, .9, .08); thud(T['start'] + 1.2, .35)        # motor uyanır
hum(T['ecvt'], T['eff'], 110, .015)
for k in (T['sum'] + .1, T['sum'] + .8, T['sum2'] + .6): pop(k, .18)
whoosh(T['back'], .9, .14)
pop(T['ask'], .2); pop(T['next'], .16); riser(T['fast'] - .6); thud(T['fast'] + .3, .4); thud(T['title'] + .1, .35)
pad_and_pulse(T['slow'] + .6, T['fast'], bpm=96, g=.045)
finish('audio.wav', vo='vo.wav')
print('ok')
