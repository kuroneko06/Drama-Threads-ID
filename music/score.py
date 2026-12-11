"""Original score for The Bean's Descent: a 1930s symphonic-jazz foxtrot, 120 bpm, F major (D minor for the mill).
Reads timeline.json (exported from timeline.js). Writes music/score.wav (48 kHz stereo).
Run from the library root: .venv/bin/python films/kopi-deco/music/score.py"""
import sys, os, json
sys.path.insert(0, '.')
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, '..', 'timeline.json')))
B = TL['BEAT']; HIT = TL['HIT']; DUR = TL['DUR']
S.seed(11)
E = []
def n(t, inst, p, d, v=.6, pan=0., gain=1., **kw):
    E.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, gain=gain, **kw))
def chord(t, inst, ps, d, v=.5, pan=0., gain=1., **kw):
    for i, p in enumerate(ps): n(t, inst, p, d, v, pan + (i - (len(ps) - 1) / 2) * .15, gain, **kw)
def gliss(t, inst, ps, span, v=.5, pan=0., gain=1., ring=1.5):
    for i, p in enumerate(ps): n(t + span * i / len(ps), inst, p, ring, v, pan, gain)

# the theme: two bars (beats)
THEME = [('C5', 1), ('A4', .5), ('Bb4', .5), ('C5', 1), ('F5', 1), ('E5', 1.5), ('D5', .5), ('C5', 2)]
def theme(t0, inst, v=.65, pan=0., gain=1., octave=0, stac=None):
    t = t0
    for p, b in THEME:
        m = S.midi(p) + 12 * octave
        n(t, inst, m, b * B * .95, v, pan, gain)
        t += b * B

F_ = ['F3', 'A3', 'C4']; Bb = ['F3', 'Bb3', 'D4']; C7 = ['E3', 'Bb3', 'C4']; Dm = ['D3', 'F3', 'A3']
up = ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5', 'C6', 'F6']

# ---- 0–4.5 dawn: harp gliss up, sustained strings, glockenspiel plants the theme's first notes
gliss(0.0, 'harp', up, .7, .55, -.2)
chord(.3, 'violins', ['F4', 'A4', 'C5'], 4.3, .38, .25, attack=.9)
chord(.3, 'violas', ['F3', 'C4'], 4.3, .35, -.2, attack=.9)
n(.3, 'cellos', 'F2', 4.3, .35, 0, attack=.9)
for t, p in [(1.0, 'C6'), (1.5, 'A5'), (1.75, 'Bb5'), (2.0, 'C6')]: n(t, 'glockenspiel', p, 1.2, .45, .3)
for t, p in [(3.0, 'C6'), (3.5, 'A5'), (3.75, 'Bb5'), (4.0, 'C6')]: n(t, 'glockenspiel', p, 1.2, .4, .3)
gliss(2.0, 'harp', ['F4', 'A4', 'C5', 'F5'], 1.6, .35, -.3)

# ---- 4.5 split: bell + glock, then the clarinet falls with the bean
n(HIT['split'], 'tubular_bells', 'C5', 2.5, .5, 0)
n(HIT['split'], 'glockenspiel', 'F6', 1.5, .5, .2)
gliss(HIT['split'], 'harp', list(reversed(up))[:7], .45, .45, .2)
for i, p in enumerate(['C6', 'A5', 'F5', 'D5', 'C5', 'A4', 'F4', 'D4']): n(5.0 + i * .25, 'clarinet', p, .26, .55, -.1)
n(5.5, 'contrabass_pizz', 'C2', .5, .55); n(6.5, 'contrabass_pizz', 'C2', .5, .55)

# ---- 7–12 the roaster: foxtrot band
bars = [(7.0, 'F', ['F2', 'A2', 'C3', 'D3'], F_), (9.0, 'Bb', ['Bb1', 'D2', 'F2', 'G2'], Bb), (11.0, 'C7', ['C2', 'E2'], C7)]
for t0, _, walk, ch in bars:
    for i, p in enumerate(walk): n(t0 + i * B, 'contrabass_pizz', p, B, .7, -.05)
    for i in range(len(walk)):
        t = t0 + i * B
        if i % 2: chord(t, 'piano', ch, B * .55, .42, .2)            # stride: chords on 2 and 4
        else: n(t, 'piano', S.midi(walk[i]) + 12, B * .6, .5, .1)    # bass on 1 and 3
        n(t, 'hihat', 'closed', None, .3, .35); n(t + B / 2, 'hihat', 'closed', None, .2, .35)
        if i % 2: n(t, 'snare', 'off', None, .28, -.2)
n(7.0, 'sus_cymbal', 'hit', None, .35, .3)
# muted trumpet answers the narrator
for t, p, d in [(9.75, 'C5', .25), (10.0, 'D5', .25), (10.25, 'F5', .7), (11.25, 'E5', .25), (11.5, 'G5', .4)]: n(t, 'trumpet_mute', p, d, .55, .3)
n(8.5, 'clarinet', 'A4', 1.0, .35, -.3); n(9.5, 'clarinet', 'Bb4', 1.2, .35, -.3)
# 12.0: the band stops dead (silence: only the clock ticks in the foley)

# ---- 13.5–20 the mill: D minor ostinato that accelerates, xylophone runs, timpani roll, the lock
osti = ['D3', 'D3', 'F3', 'D3', 'A3', 'D3', 'F3', 'E3']
t = 13.5; i = 0
while t < HIT['lock'] - 1e-6:
    step = B / 2 if t < 16.5 else B / 4
    n(t, 'cellos_spic', osti[i % 8], step * .9, .55 + .25 * (t - 13.5) / 5, -.15)
    if i % 4 == 0: n(t, 'contrabass_pizz', 'D2', .5, .7, 0)
    t += step; i += 1
for t0 in (14.5, 16.5):
    for k in range(4): n(t0 + k * B, 'violins_spic', ['A4', 'D5', 'F5', 'A5'][k], .2, .5, .3)
n(HIT['shatter'], 'timpani', 'D3', 1.5, .8, 0); n(HIT['shatter'], 'crash', None, None, .55, .1); n(HIT['shatter'], 'glockenspiel', 'D7', 1.2, .5, .3)
for t0 in (15.5, 17.5):
    for k, p in enumerate(['D5', 'E5', 'F5', 'G5', 'A5', 'Bb5', 'C6', 'D6']): n(t0 + k * B / 4, 'xylophone', p, .3, .55, .25)
for k in range(16): n(17.5 + k / 16, 'timpani', 'A2', .2, .3 + .4 * k / 16, 0)
# 18.5 the star locks: tutti in F
L = HIT['lock']
chord(L, 'trombone', ['F2', 'C3'], 1.4, .75, -.3); chord(L, 'horn', ['A3', 'C4'], 1.4, .7, .2); n(L, 'trumpet', 'F5', 1.2, .75, .1)
n(L, 'timpani', 'F2', 1.6, .9); n(L, 'crash', None, None, .7, 0); n(L, 'tubular_bells', 'F4', 3, .6, 0)
gliss(L + .1, 'harp', up, .9, .45, -.25)
chord(L + .2, 'violins', ['F4', 'A4', 'C5', 'F5'], 1.3, .45, .2, attack=.3)

# ---- 20–24.2 the brew: the clarinet sings the whole theme over strings; out at 24.2 (near-silence before the city)
chord(20.0, 'violas', ['F3', 'A3', 'C4'], 2.0, .32, -.2, attack=.4); chord(22.0, 'violas', ['E3', 'Bb3', 'C4'], 2.1, .32, -.2, attack=.3)
n(20.0, 'cellos', 'F2', 2.0, .38, 0, attack=.3); n(22.0, 'cellos', 'C2', 2.1, .38, 0, attack=.3)
for k in range(4): n(20.0 + k * 1.0, 'contrabass_pizz', ['F2', 'C2', 'C2', 'G1'][k], .5, .55)
theme(20.2, 'clarinet', .62, -.05)
gliss(23.4, 'harp', ['C5', 'E5', 'G5', 'Bb5', 'C6'], .5, .3, .3)

# ---- 24.5–30 the city: full band states the theme, a bell for every bulb, the final chord
theme(24.5, 'trumpet', .62, .1); theme(24.5, 'violins', .5, -.2, octave=1)
for t0, walk, ch in [(24.5, ['F2', 'A2', 'C3', 'A2'], F_), (26.5, ['C2', 'E2', 'G2', 'Bb2'], C7)]:
    for i, p in enumerate(walk):
        tt = t0 + i * B
        n(tt, 'contrabass_pizz', p, B, .72)
        if i % 2: chord(tt, 'piano', ch, B * .55, .45, .2)
        else: n(tt, 'piano', S.midi(p) + 12, B * .6, .5, .1)
        n(tt, 'hihat', 'closed', None, .32, .35); n(tt + B / 2, 'hihat', 'closed', None, .22, .35)
        if i % 2: n(tt, 'snare', 'off', None, .32, -.2)
chord(28.5, 'trombone', ['C3', 'E3'], .5, .55, -.3); n(28.5, 'snare', 'roll', .5, .4)
for tb, p in zip(HIT['bulbs'], ['F4', 'A4', 'C5', 'F4']): n(tb, 'tubular_bells', p, 2.5, .55, .15)
Fz = HIT['final']
chord(Fz, 'trombone', ['F2', 'C3', 'A3'], 1.0, .7, -.3); chord(Fz, 'horn', ['A3', 'C4', 'F4'], 1.0, .65, .2); n(Fz, 'trumpet', 'F5', .9, .72, .1)
chord(Fz, 'violins', ['F4', 'A4', 'C5', 'F5', 'G5'], 1.0, .5, .2, attack=.05); n(Fz, 'cellos', 'F2', 1.0, .55)
n(Fz, 'timpani', 'F2', 1.0, .8); n(Fz, 'crash', None, None, .6, 0); n(Fz, 'piano', 'F2', 1.0, .6)
gliss(Fz, 'harp', up, .6, .45, -.2, ring=1.2)

mix = S.render(E, dur=DUR + .5)
mix = S.room(mix, size=.5, mix=.2)
# fade the tail into the picture's fade to black (29.4–30)
fade = np.ones(len(mix)); a, b = int(29.4 * SR), int(30.0 * SR); fade[a:b] = np.linspace(1, 0, b - a) ** 1.5; fade[b:] = 0
mix = (mix * fade[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
json.dump(sorted({e['inst'] for e in E}), open(os.path.join(HERE, 'instruments.json'), 'w'))
print('score.wav', round(len(mix) / SR, 2), 's,', len(E), 'notes')
