# KONU SESİ: detaylı şarjlı matkap + seslendirme
from audio3d import *
T = dict(badge=2.9, slow=4.5, explode=5.95, batt=6.95, rails=9.66, contacts=11.5, trig=13.46, board=15.03, dir=17.66,
         motor=20.35, coil=21.24, magnet=21.8, spin=22.78, gear=27.04, planet=29.49, torque=31.16,
         clutch=32.12, slip=34.62, chuck=35.9, jaws=36.6, back=38.7, fast=40.0, end=43.4)
t = init(T['end'], T)
w = np.where(t < T['slow'], 88., 4.)
a = (t >= T['slow']) & (t < T['slow'] + .6); w[a] = 88 - 84 * sm((t[a] - T['slow']) / .6)
c = (t >= T['fast'] - .5) & (t < T['fast']); w[c] = 4 + 84 * sm((t[c] - T['fast'] + .5) / .5); w[t >= T['fast']] = 88
motor_whine(w / 4, g=.45)
grind((1 - sm((t - (T['explode'] - .3)) / .3)) + sm((t - T['fast']) / .4), g=.07)
thud(0, .6); whoosh(0, .4, .12); badge_typing(T['badge'])
tapestop(T['slow'], .7, .3); whoosh(T['slow'], 1.0, .12)
for i in range(11): click(T['explode'] + i * .07 + .3, 1800 + 110 * i, .06, .2)
whoosh(T['explode'], .9, .18)
labs = [T['batt'] + .3, T['batt'] + 1.4, T['rails'] + .1, T['contacts'] + .4, T['trig'] + .2, T['board'] + .1, T['dir'] + .1,
        T['coil'], T['magnet'] + .1, T['spin'] + .8, T['planet'], T['planet'] + .5, T['torque'], T['clutch'] + .2, T['clutch'] + 1.0, T['chuck'] + .1, T['jaws']]
for l in labs: label_pop(l)
whoosh(T['rails'] + .3, .6, .1); click(T['rails'] + 1.2, 1300, .09, .4); thud(T['rails'] + 1.2, .35)   # sokete oturma tıkı
zap(T['contacts'] + .1, .5, .14)
hum(T['contacts'] + .2, T['gear'], 100, .03)
for k in (0, .5, 1.4, 2.2): click(T['trig'] + .3 + k, 1200, .05, .25)                                     # tetik basışları
click(T['dir'] + .35, 1500, .06, .3); click(T['motor'] - .5, 1500, .06, .3)                              # yön düğmesi
whoosh(T['motor'], .6, .12); click(T['motor'] + .75, 900, .1, .22)
for k in np.arange(T['spin'], T['gear'], .23): zap(k, .05, .03)                                             # fırça kıvılcımları
whoosh(T['gear'], .6, .12); click(T['gear'] + .7, 1100, .1, .22)
for g in np.arange(T['gear'] + .8, T['clutch'] - .3, .12): click(g, 2600, .015, .06)
for g in np.arange(T['slip'] + .1, T['chuck'] - .2, .09): click(g, 1900, .03, .22)                          # kavrama tık tık
for i in range(8): click(T['jaws'] + i * .06, 2100, .03, .18)
for j in range(11): click(T['back'] + j * .09 + .45, 1500 + 90 * j, .07, .28)
thud(T['back'] + 1.4, .5); whoosh(T['back'], 1.2, .14)
riser(T['fast'] - .6); thud(T['fast'] + .3, .45)
pad_and_pulse(T['slow'] + .6, T['fast'])
finish('audio.wav', vo='vo.wav')
print('ok')
