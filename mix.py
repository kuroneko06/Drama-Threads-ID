"""Mix for The Bean's Descent: score + procedural foley (from events.json) + narration, ducking, master → out/mix.wav.
Run from the library root: .venv/bin/python films/kopi-deco/mix.py"""
import sys, os, json
sys.path.insert(0, '.')
import numpy as np, soundfile as sf, soxr
from core.audio.sfx import SR, add, limit, compress, noise, brown, lp, hp, bp, t_, env_exp, norm, whoosh, creak, pop, thump, click, clack, ding, roar, rumble

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(f'{HERE}/timeline.json')); EV = json.load(open(f'{HERE}/events.json'))['ev']
DUR = TL['DUR']; N = int((DUR + .5) * SR)
rng = np.random.default_rng(5)
fx = np.zeros((N, 2), np.float32)

def fit(x, d): n = int(d * SR); return x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))
def fade(x, a=.3, b=.5):
    n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR))
    if ia: e[:ia] = np.linspace(0, 1, ia)
    if ib: e[-ib:] = np.minimum(e[-ib:], np.linspace(1, 0, ib))
    return x * e
def metal(fs, d=.8, tau=.25, v=1.):
    tt = t_(d); return norm(sum(a * np.sin(2 * np.pi * f * tt + rng.random() * 6) * env_exp(d, tau * k) for f, a, k in fs)) * v
def wind(d): tt = t_(d); return norm(lp(brown(d), 500) * (.6 + .4 * np.sin(2 * np.pi * .23 * tt))) * .9
def birds(d):
    out = np.zeros(int(d * SR))
    for i in range(9):
        s = rng.uniform(.4, d - .5); L = rng.uniform(.06, .14); tt = t_(L); f0 = rng.uniform(2600, 4200)
        ch = np.sin(2 * np.pi * np.cumsum(f0 * (1 + .35 * np.sin(2 * np.pi * 18 * tt))) / SR) * np.sin(np.pi * tt / L) ** 2
        for r in range(rng.integers(1, 3)):
            a = int((s + r * L * 1.3) * SR); out[a:a + len(ch)] += ch[:len(out) - a] * rng.uniform(.3, .7)
    return out
def crack(): d = .25; return norm(hp(noise(d), 700) * env_exp(d, .02) + fit(pop(.6), d) * .4)
def crackle(): d = .12; return norm(bp(noise(d), 1500, 6500) * env_exp(d, .008) + fit(click(.6, .5), d) * .4)
def hum(d): tt = t_(d); return fade(norm(np.sin(2 * np.pi * 60 * tt) * .5 + np.sin(2 * np.pi * 120 * tt) * .3 + lp(noise(d), 300) * .4), .4, .4)
def grind(d):
    tt = t_(d); n = bp(noise(d), 900, 3800); return fade(norm(n * (.6 + .4 * np.sin(2 * np.pi * 11 * tt) ** 2) * np.minimum(1, tt / 1.5)), .1, .6)
def sparkle():
    out = np.zeros(int(1.6 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186, 5274]): x = metal([(f, 1, 1)], 1.4, .5); a = int(i * .05 * SR); out[a:a + len(x)] += x[:len(out) - a]
    return norm(out)
def steam(d): tt = t_(d); return fade(norm(hp(noise(d), 2500) * (.7 + .3 * np.sin(2 * np.pi * 3 * tt))), .5, .8)
def pour(d): tt = t_(d); return fade(norm(bp(noise(d), 250, 1400) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 7 * tt + np.sin(2 * np.pi * 1.3 * tt))))), .15, .3)
def city(d): return fade(norm(lp(brown(d), 900) + bp(noise(d), 300, 1200) * .3), 1.0, .8)
def bulb():
    d = .5; tt = t_(d); return norm(fit(thump(.8, 90), d) * .6 + fit(clack(.7, .8), d) + np.sign(np.sin(2 * np.pi * 120 * tt)) * env_exp(d, .25) * .08)

for e in EV:
    t, k, d = e['t'], e['type'], e.get('dur', 1)
    if k == 'wind': add(fx, fade(wind(d), .3, 1.5), t, .10)
    elif k == 'birds': add(fx, birds(d), t, .05, .3)
    elif k == 'creak': add(fx, creak(1), t, .10, -.1)
    elif k == 'crack': add(fx, crack(), t, .35)
    elif k == 'whoosh': add(fx, whoosh(d, 1), t, .22)
    elif k == 'fire': add(fx, fade(roar(d, 1), .5, .6), t, .14)
    elif k == 'clang': add(fx, metal([(220, 1, 1), (563, .6, .7), (1130, .4, .5), (1790, .3, .3)], 1.4, .5), t, .22)
    elif k == 'drum': add(fx, fade(rumble(d, 1), .4, .4), t, .14)
    elif k == 'crackle': add(fx, crackle(), t, .22, (e['i'] % 3 - 1) * .4)
    elif k == 'tick': add(fx, click(1.8, 1), t, .30)
    elif k == 'chunk': add(fx, thump(1, 60), t, .45); add(fx, metal([(310, 1, 1), (780, .6, .6), (1500, .3, .4)], .6, .15), t, .25)
    elif k == 'hum': add(fx, hum(d), t, .07)
    elif k == 'clank': add(fx, metal([(410, 1, 1), (1020, .6, .6), (1870, .4, .4), (2950, .2, .3)], .5, .12), t, .09 if e.get('soft') else .22, rng.uniform(-.5, .5))
    elif k == 'grind': add(fx, grind(d), t, .10)
    elif k == 'sparkle': add(fx, sparkle(), t, .20)
    elif k == 'steam': add(fx, steam(d), t, .07)
    elif k == 'pour': add(fx, pour(d), t, .12)
    elif k == 'clink': add(fx, ding(1)[:int(1.2 * SR)], t, .14, .1)
    elif k == 'city': add(fx, city(d), t, .06)
    elif k == 'bulb': add(fx, bulb(), t, .28, (e['i'] - 1.5) * .25)

# narration: resample to 48k, compress, place; build the ducking envelope
vo = np.zeros((N, 2), np.float32); duck = np.ones(N)
for L in TL['VO']:
    x, sr = sf.read(f'{HERE}/voices/{L["id"]}.wav', dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR); x = hp(x, 90); x = compress(norm(x, .9), thr=.2, ratio=3.5)
    add(vo, x, L['t'], 1.0, 0)
    a, b = int((L['t'] - .15) * SR), int((L['t'] + len(x) / SR + .25) * SR); duck[a:b] = .355   # −9 dB under the voice
from scipy.ndimage import uniform_filter1d
duck = uniform_filter1d(duck, int(.15 * SR))

mus, sr = sf.read(f'{HERE}/music/score.wav', dtype='float32')
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
rms = lambda x: np.sqrt(np.mean(x[np.abs(x).max(1) > 1e-4] ** 2)) if np.any(np.abs(x) > 1e-4) else 1
vo *= (.25 / rms(vo)); mus *= (.25 / rms(mus)) * .32          # voice about 10 dB above the music
mix = mus * duck[:, None] + fx + vo
mix = np.stack([limit(mix[:, c], .89) for c in range(2)], 1)[:int(DUR * SR)].astype(np.float32)
os.makedirs(f'{HERE}/out', exist_ok=True)
sf.write(f'{HERE}/out/mix.wav', mix, SR)
print('out/mix.wav', round(len(mix) / SR, 2), 's, peak', round(float(np.abs(mix).max()), 3))
