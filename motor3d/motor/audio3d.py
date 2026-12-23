# İçini Gör 3D ses kütüphanesi: efektler + motor vınlaması + fon. Konu dosyası: from audio3d import *; init(D, T)
import numpy as np, wave
SR = 44100
rng = np.random.default_rng(3)
def sm(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
S = {}
def init(D, T):
    S['D'] = D; S['T'] = T; S['N'] = int(SR * D); S['t'] = np.arange(S['N']) / SR; S['out'] = np.zeros(S['N'])
    return S['t']
def add(t0, sig):
    out = S['out']; N = S['N']; i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N: out[i:j] += sig[:j - i]
def bed(sig): S['out'] += sig
def env(d, a=.002, r=None):
    n = int(d * SR); x = np.arange(n) / SR; e = np.minimum(1, x / a) * np.exp(-x / (r or d / 4)); return x, e
def click(t0, f=2400, d=.05, g=.25):
    x, e = env(d, .0005, .008); add(t0, g * e * (np.sin(2 * np.pi * f * x) + .5 * rng.standard_normal(len(x))))
def pop(t0, g=.22):
    x, e = env(.12, .002, .03); add(t0, g * e * np.sin(2 * np.pi * (900 - 2500 * x) * x))
def label_pop(t0):                     # etiket belirince: pop + yazı tıkırtısı
    pop(t0)
    for i in range(6): click(t0 + .05 + i * .035, 3000, .015, .04)
def thud(t0, g=.5):
    x, e = env(.3, .002, .06); add(t0, g * e * np.sin(2 * np.pi * (90 * x + 40 * (1 - np.exp(-x * 30)))))
def whoosh(t0, d=.7, g=.18):
    x, e = env(d, d * .5, d); e = np.sin(np.pi * x / d) ** 2
    n = rng.standard_normal(len(x)); n = np.convolve(n, np.ones(8) / 8, 'same'); add(t0, g * e * n)
def zap(t0, d=.35, g=.18):
    x, e = env(d, .003, d / 3); add(t0, g * e * np.sign(np.sin(2 * np.pi * (60 + 30 * np.sin(x * 90)) * x)) * (.5 + .5 * rng.random(len(x))))
def tapestop(t0, d=.6, g=.25):         # "zaman yavaşlıyor" sesi
    x, e = env(d, .01, d); add(t0, g * np.sin(2 * np.pi * np.cumsum(500 * (1 - x / d) ** 2) / SR) * (1 - x / d))
def riser(t0, d=.6, g=.12):
    x = np.arange(int(d * SR)) / SR; add(t0, g * np.sin(2 * np.pi * np.cumsum(200 + 1400 * (x / d) ** 2) / SR) * (x / d))
def badge_typing(t0, n=16):
    for i in range(n): click(t0 + i * .07, 3200, .02, .06)
def motor_whine(w, base=120, k=42, g=.5):   # w: açısal hız dizisi (t ile aynı boy)
    ph = 2 * np.pi * np.cumsum(base + k * w) / SR
    sig = .5 * np.sin(ph) + .25 * np.sin(2 * ph) + .06 * np.sign(np.sin(3 * ph))
    bed(sig * (.12 + .1 * (w / max(w.max(), 1e-6))) * g)
def grind(mask, g=.09):                # delme/sürtünme gürültüsü, mask 0-1
    N = S['N']; t = S['t']; n = rng.standard_normal(N); bn = n - np.convolve(n, np.ones(30) / 30, 'same')
    bed(bn * mask * (.6 + .4 * np.sin(2 * np.pi * 37 * t)) * (1 + .5 * (rng.random(N) > .97)) * g)
def hum(t0, t1, f=100, g=.04):
    t = S['t']; bed(((t > t0) & (t < t1)) * g * np.sin(2 * np.pi * f * t) * (.7 + .3 * np.sin(2 * np.pi * 3 * t)))
def wind(t0, t1, g=.05):               # soğuk rüzgâr uğultusu (yavaş dalgalanan alçak geçiren gürültü)
    t = S['t']; n = rng.standard_normal(S['N']); lp = np.convolve(n, np.ones(60) / 60, 'same')
    m = sm((t - t0) / .4) * (1 - sm((t - t1 + .4) / .4)); bed(lp * m * g * 6 * (.6 + .4 * np.sin(2 * np.pi * .35 * t) * np.sin(2 * np.pi * .13 * t + 1)))
def crackle(t0, t1, rate=18, g=.12):    # donma/buz çıtırtısı: rastgele kısa yüksek tıklar
    for k in np.sort(rng.uniform(t0, t1, int((t1 - t0) * rate))): click(k, 2500 + rng.random() * 4500, .012 + rng.random() * .02, g * (.4 + .6 * rng.random()))
def drip(t0, g=.15):                    # damla: aşağı kayan kısa sinüs
    x, e = env(.09, .001, .03); add(t0, g * e * np.sin(2 * np.pi * (1400 - 6000 * x) * x))
def pad_and_pulse(p0, p1, bpm=100, g=.05):
    t = S['t']
    bed(sum(np.sin(2 * np.pi * f0 * t + p) for f0, p in ((55, 0), (82.4, 1), (110, 2), (164.8, .5))) / 4 * g * (.8 + .2 * np.sin(2 * np.pi * .2 * t)))
    for b in np.arange(p0, p1, 60 / bpm):
        x, e = env(.18, .002, .05); add(b, .12 * e * np.sin(2 * np.pi * 52 * x))
def finish(path='audio.wav', vo=None, vo_db=-17, duck=.45):
    """Fon/efektleri normalle; vo (seslendirme wav yolu) verilirse onu -17 dBFS'e koyup altında fonu kıs."""
    out = S['out']; N = S['N']
    out[:441] *= np.linspace(0, 1, 441); fo = int(.6 * SR); out[-fo:] *= np.linspace(1, 0, fo)
    out = np.tanh(out * 1.3); out *= 10 ** (-16 / 20) / np.sqrt(np.mean(out ** 2))
    if vo:
        with wave.open(vo) as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.
        v = np.pad(v, (0, max(0, N - len(v))))[:N]
        act = np.convolve((np.abs(v) > .02).astype(float), np.ones(4410) / 4410, 'same')
        out = out * (1 - duck * np.clip(act * 3, 0, 1)) * 10 ** (-6 / 20)
        rv = np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)); out += v * 10 ** (vo_db / 20) / rv
    out = .7 * np.tanh(out / .7)
    with wave.open(path, 'w') as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((out * 32767).astype(np.int16).tobytes())
