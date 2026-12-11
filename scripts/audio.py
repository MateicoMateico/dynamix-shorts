# Original music bed + SFX synthesized from scratch with numpy/scipy (no samples, no third-party audio).
import numpy as np, wave, sys, os
from scipy.signal import lfilter, butter, sosfilt
SR = 48000
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(7)

def write(name, x):
    x = np.asarray(x, np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    peak = np.abs(x).max()
    if peak > 0.98: x = x / peak * 0.98
    d = (x * 32767).astype('<i2')
    with wave.open(os.path.join(out, name), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())

def t_(dur): return np.arange(int(dur * SR)) / SR
def lp(x, f, order=2): return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, order=2): return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)
def midi(n): return 440 * 2 ** ((n - 69) / 12)
def saw(f, t, det=0.0):
    ph = (f * (1 + det)) * t
    return 2 * (ph - np.floor(ph + 0.5))

# ---------------- music bed: 128 BPM, BARS bars + tail ----------------
# Usage: python3 scripts/audio.py public/audio [bars]   (default 34 bars, about 64 s)
# The bed is longer than any short; each composition fades it out at its own end.
BPM = 128; beat = 60 / BPM; bar = 4 * beat
BARS = int(sys.argv[2]) if len(sys.argv) > 2 else 34
DUR = BARS * bar + 1.2
N = int(DUR * SR)
L = np.zeros(N); R = np.zeros(N)
side = np.ones(N)
END = BARS * bar

def add(buf, x, start, gain=1.0):
    s = int(start * SR)
    if s >= N: return
    e = min(N, s + len(x)); buf[s:e] += x[:e - s] * gain

def breakdown(b):
    # one bar without drums every 16 bars keeps long beds from feeling flat
    return (b // 4) % 16 == 15

nb = BARS * 4
# kick
kt = t_(0.38)
freq = 45 + 85 * np.exp(-kt * 28)
kick = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-kt * 9)
kick += 0.25 * np.sin(2 * np.pi * 2 * np.cumsum(freq) / SR) * np.exp(-kt * 40)
for b in range(nb):
    if breakdown(b): continue
    tb = b * beat
    add(L, kick, tb, 0.9); add(R, kick, tb, 0.9)
    s = int(tb * SR); e = min(N, s + int(0.3 * SR))
    env = 1 - 0.75 * np.exp(-np.arange(e - s) / SR * 9)
    side[s:e] = np.minimum(side[s:e], env)

# hats (offbeats) and light 16th ticks
ht = t_(0.06)
hat = hp(rng.standard_normal(len(ht)), 7000) * np.exp(-ht * 70)
tick = hp(rng.standard_normal(len(ht)), 9000) * np.exp(-ht * 140)
for b in range(nb):
    if breakdown(b): continue
    tb = b * beat
    pan = 0.15 * np.sin(b)
    add(L, hat, tb + beat / 2, 0.22 * (1 - pan)); add(R, hat, tb + beat / 2, 0.22 * (1 + pan))
    if b >= 8:
        for q in (0.25, 0.75):
            add(L, tick, tb + q * beat, 0.07); add(R, tick, tb + q * beat, 0.09)

# clap on 2 and 4 from bar 2
ct = t_(0.25)
clap = bp(rng.standard_normal(len(ct)), 900, 2600) * (np.exp(-ct * 22) + 0.4 * np.exp(-((ct - 0.012) ** 2) / 1e-5))
for b in range(4, nb):
    if breakdown(b): continue
    if b % 4 in (1, 3):
        add(L, clap, b * beat, 0.32); add(R, clap, b * beat + 0.004, 0.32)

# harmony: Am F C G, repeated
chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
roots = [45, 41, 48, 43]
for i in range(BARS):
    ch, rt = chords[i % 4], roots[i % 4]
    t0 = i * bar
    pt = t_(bar + 0.3)
    pad = np.zeros(len(pt))
    for n in ch + [ch[0] + 12]:
        for det in (-0.004, 0.004):
            pad += saw(midi(n), pt, det)
    env = np.minimum(1, pt / 0.25) * np.minimum(1, np.maximum(0, (bar + 0.3 - pt) / 0.3))
    pad = lp(pad, 1400) * env * 0.035
    add(L, pad, t0, 1.0); add(R, lp(pad, 1200), t0, 1.0)
    for k in range(8):
        bt = t_(beat / 2)
        n = rt + (12 if k % 2 else 0)
        b_ = lp(saw(midi(n - 12), bt) + 0.6 * np.sin(2 * np.pi * midi(n - 12) * bt), 420) * np.exp(-bt * 5)
        b_ *= np.minimum(1, bt / 0.004)
        add(L, b_, t0 + k * beat / 2, 0.30); add(R, b_, t0 + k * beat / 2, 0.30)
    if i >= 1:
        seq = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]
        for k in range(16):
            at = t_(0.22)
            n = seq[k % 4]
            pl = (np.sign(np.sin(2 * np.pi * midi(n) * at)) * 0.3 + np.sin(2 * np.pi * midi(n) * at)) * np.exp(-at * 18)
            pl = lp(pl, 3200) * 0.055
            pan = 0.5 + 0.35 * np.sin(k * 0.9)
            st = t0 + k * beat / 4
            add(L, pl, st, 2 * (1 - pan)); add(R, pl, st, 2 * pan)
            add(L, pl, st + 3 * beat / 4, 0.5 * pan); add(R, pl, st + 3 * beat / 4, 0.5 * (1 - pan))

L *= side; R *= side
tt = np.arange(N) / SR
fade = np.minimum(1, tt / 0.05) * np.clip((DUR - tt) / 1.2, 0, 1)
mix = np.stack([L, R], 1) * fade[:, None]
mix = np.tanh(mix * 1.6) / np.tanh(1.6)
write('music-bed.wav', mix * 0.7)

# ---------------- SFX ----------------
# whoosh: swept band-passed noise with stereo movement
wt = t_(0.75)
noise = rng.standard_normal(len(wt))
segs = []
blk = 512
center = 350 * (9 ** np.sin(np.pi * np.clip(wt / 0.75, 0, 1)))
y = np.zeros(len(wt))
for s in range(0, len(wt), blk):
    c = center[s]
    seg = bp(noise[max(0, s - 2048):s + blk], c * 0.6, min(c * 1.6, 20000))
    y[s:s + blk] = seg[-len(y[s:s + blk]):]
env = np.sin(np.pi * np.clip(wt / 0.75, 0, 1)) ** 2
y *= env
pan = np.clip(wt / 0.75, 0, 1)
write('whoosh.wav', np.stack([y * (1.2 - pan), y * (0.2 + pan)], 1) * 0.9)

# keyboard clicks (~1.8 s of typing)
kt_ = t_(1.8); kb = np.zeros((len(kt_), 2))
pos = 0.02
while pos < 1.7:
    ct2 = t_(0.03)
    click = hp(rng.standard_normal(len(ct2)), 2500) * np.exp(-ct2 * 260)
    click += 0.6 * np.sin(2 * np.pi * rng.uniform(180, 260) * ct2) * np.exp(-ct2 * 180)
    g = rng.uniform(0.35, 0.8)
    pn = rng.uniform(0.3, 0.7)
    s = int(pos * SR); e = min(len(kt_), s + len(click))
    kb[s:e, 0] += click[:e - s] * g * (1 - pn) * 2; kb[s:e, 1] += click[:e - s] * g * pn * 2
    pos += rng.uniform(0.055, 0.13) if rng.random() > 0.12 else rng.uniform(0.18, 0.26)
write('keys.wav', kb * 0.5)

# pop (UI blip)
pt2 = t_(0.12)
f = 700 + 900 * (1 - np.exp(-pt2 * 60))
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-pt2 * 38) * np.minimum(1, pt2 / 0.002)
write('pop.wav', pop * 0.6)

# success chime
dt = t_(1.1); ding = np.zeros(len(dt))
for n, st, g in ((88, 0.0, 0.5), (95, 0.09, 0.45)):
    tt2 = np.clip(dt - st, 0, None)
    tone = (np.sin(2 * np.pi * midi(n) * tt2) + 0.3 * np.sin(2 * np.pi * midi(n) * 2.01 * tt2)) * np.exp(-tt2 * 5)
    ding += np.where(dt >= st, tone * g, 0)
write('ding.wav', ding * 0.55)

# impact for the logo: sub boom + noise hit + shimmer
it = t_(1.6)
f = 34 + 70 * np.exp(-it * 12)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-it * 3.2)
hit = lp(rng.standard_normal(len(it)), 1800) * np.exp(-it * 18) * 0.6
shim = hp(rng.standard_normal(len(it)), 6000) * np.exp(-it * 4) * 0.08
imp = boom + hit + shim
write('impact.wav', np.stack([imp, imp * 0.97 + shim * 0.5], 1) * 0.8)
print('ok')
