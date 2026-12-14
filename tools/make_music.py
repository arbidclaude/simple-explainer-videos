"""Compose the original lo-fi background loop and the chapter whoosh in code (no samples, no claims).

    python tools/make_music.py engine/public
"""
import numpy as np, soundfile as sf, sys
out = sys.argv[1]; sr = 44100; rng = np.random.default_rng(7)
bpm = 84; beat = 60 / bpm; bars = 8; L = int(sr * beat * 4 * bars)
mix = np.zeros(L)
def note(f, start, dur, amp):
    n = int(dur * sr); t = np.arange(n) / sr
    env = np.minimum(1, t / 0.01) * np.exp(-t * 1.6)
    trem = 1 + 0.15 * np.sin(2 * np.pi * 4.5 * t)
    w = (np.sin(2*np.pi*f*t) + 0.35*np.sin(2*np.pi*2*f*t) + 0.1*np.sin(2*np.pi*3*f*t)) * env * trem * amp
    s = int(start * sr); e = min(L, s + n); mix[s:e] += w[: e - s]
m = lambda k: 440 * 2 ** ((k - 69) / 12)
chords = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 53, 59]]  # Cmaj7 Am7 Fmaj7 G7-ish
for b in range(bars):
    ch = chords[b % 4]; t0 = b * 4 * beat
    for i, k in enumerate(ch):
        note(m(k), t0 + i * 0.03, 3.6 * beat, 0.09)
        note(m(k), t0 + 2.5 * beat + i * 0.02, 1.4 * beat, 0.05)
    note(m(ch[0] - 12), t0, 2 * beat, 0.16); note(m(ch[0] - 12), t0 + 2 * beat, 2 * beat, 0.12)
    for q in range(4):  # soft kick on 1 & 3, rim on 2 & 4, hats on eighths
        tq = t0 + q * beat; s = int(tq * sr)
        if q % 2 == 0:
            n = int(0.25 * sr); t = np.arange(n) / sr
            k = np.sin(2 * np.pi * (50 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 14) * 0.35
            mix[s:s + n] += k[: max(0, min(n, L - s))]
        else:
            n = int(0.08 * sr); r = rng.normal(0, 1, n) * np.exp(-np.arange(n) / sr * 50) * 0.08
            mix[s:s + n] += r[: max(0, min(n, L - s))]
        for h in (0, 0.5):
            s2 = int((tq + h * beat + 0.012 * (h > 0)) * sr); n = int(0.04 * sr)
            hh = np.diff(rng.normal(0, 1, n + 1)) * np.exp(-np.arange(n) / sr * 90) * 0.025
            mix[s2:s2 + n] += hh[: max(0, min(n, L - s2))]
mix += rng.normal(0, 0.004, L)  # a little vinyl hiss
# gentle low-pass for warmth
k = np.ones(6) / 6; mix = np.convolve(mix, k, mode="same")
mix /= np.max(np.abs(mix)) * 1.1
sf.write(f"{out}/music.wav", np.stack([mix, mix], 1), sr)
# whoosh: band-passed noise sweep
n = int(0.7 * sr); t = np.arange(n) / sr
noise = rng.normal(0, 1, n); env = np.sin(np.pi * t / 0.7) ** 2
cut = 0.02 + 0.25 * (t / 0.7); y = np.zeros(n); a = 0
for i in range(n): a += cut[i] * (noise[i] - a); y[i] = a
y = (y - np.convolve(y, np.ones(40) / 40, mode="same")) * env
y /= np.max(np.abs(y)) * 1.4
sf.write(f"{out}/whoosh.wav", np.stack([y, y], 1), sr)
print("music", L / sr, "s")
