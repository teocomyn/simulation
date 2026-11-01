"""
Bande-son synthétisée du teaser, calée sur timeline.json.

Drone grave continu, impacts sur chaque coupe, souffle sur les transitions,
basses sur les phrases clés, neige sur les plans de bruit vidéo.
Aucune ressource externe : tout est généré ici.

    python3 scripts/sound.py public/sound.wav
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent
timeline = json.loads((ROOT / "timeline.json").read_text())
FPS = timeline["fps"]

starts = {}
t = 0
for s in timeline["scenes"]:
    starts[s["id"]] = (t / FPS, s["frames"] / FPS)
    t += s["frames"]
DURATION = t / FPS
N = int(DURATION * SR) + SR // 2
rng = np.random.default_rng(7)
time = np.arange(N) / SR
out = np.zeros((N, 2))


def onepole_lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def add(sig, at, gain=1.0, pan=0.0):
    i0 = int(at * SR)
    i1 = min(N, i0 + len(sig))
    if i1 <= i0:
        return
    left = gain * (1 - max(0, pan))
    right = gain * (1 + min(0, pan))
    out[i0:i1, 0] += sig[: i1 - i0] * left
    out[i0:i1, 1] += sig[: i1 - i0] * right


def env(n, attack, decay):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t / decay)


def hit(length=0.12, decay=0.03, cutoff=6000):
    n = int(length * SR)
    noise = rng.standard_normal(n)
    bright = noise - onepole_lowpass(noise, cutoff * 0.2)
    click = np.sin(2 * np.pi * 1800 * np.arange(n) / SR) * env(n, 0.0005, 0.008)
    return (bright * 0.6 + click) * env(n, 0.001, decay)


def boom(length=1.4, f0=90, f1=38):
    n = int(length * SR)
    t = np.arange(n) / SR
    freq = f1 + (f0 - f1) * np.exp(-t * 7)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * env(n, 0.004, 0.45)


def whoosh(length=0.5):
    n = int(length * SR)
    noise = rng.standard_normal(n)
    t = np.arange(n) / SR
    rise = (t / length) ** 2
    filtered = onepole_lowpass(noise, 4000) * rise
    return filtered * np.clip((length - t) / 0.03, 0, 1)


def static_burst(length):
    n = int(length * SR)
    noise = rng.standard_normal(n)
    band = noise - onepole_lowpass(noise, 1200)
    grit = np.sign(np.sin(2 * np.pi * 60 * np.arange(n) / SR)) * 0.15
    return (band * 0.7 + grit) * np.clip(np.arange(n) / (0.005 * SR), 0, 1) * np.clip((n - np.arange(n)) / (0.01 * SR), 0, 1)


# Drone : quintes graves, modulation lente, souffle filtré.
drone = (
    np.sin(2 * np.pi * 41.2 * time) * 0.5
    + np.sin(2 * np.pi * 61.7 * time + 0.4) * 0.3
    + np.sin(2 * np.pi * 82.4 * time + 1.1) * 0.18
    + np.sin(2 * np.pi * 123.5 * time + 2.0) * 0.06
)
drone *= 0.65 + 0.35 * np.sin(2 * np.pi * 0.23 * time)
air = onepole_lowpass(rng.standard_normal(N), 900) * 0.9
build = np.interp(time, [0, 2, starts["question"][0], starts["endCard"][0], DURATION - 1.2, DURATION], [0.0, 0.55, 0.85, 1.0, 0.6, 0.0])
bed = (drone * 0.22 + air * 0.08) * build
duck_start, duck_len = starts["wrongQuestion"]
bed *= np.where((time > duck_start) & (time < duck_start + duck_len), 0.25, 1.0)
out[:, 0] += bed
out[:, 1] += bed * 0.97

# Neige sur les plans de bruit vidéo.
for sid in ["static1", "redWipe"]:
    at, length = starts[sid]
    add(static_burst(length), at, 0.32)

# Impacts sur chaque coupe des montages rapides.
for sid, every in [("montageA", 7), ("montageB", 8)]:
    at, length = starts[sid]
    k = 0
    while k * every / FPS < length - 1e-6:
        add(hit(decay=0.025 + 0.01 * (k % 2)), at + k * every / FPS, 0.55, pan=0.4 if k % 2 else -0.4)
        k += 1

# Coupes entre scènes : petit impact, souffle avant les cartes de texte.
for sid in starts:
    at, _ = starts[sid]
    if at > 0:
        add(hit(decay=0.04), at, 0.35)
for sid in ["wrongQuestion", "bostrom", "lock", "question", "endCard"]:
    at, _ = starts[sid]
    add(whoosh(0.45), max(0, at - 0.45), 0.4)

# Basses sur les phrases clés.
for sid, offset, gain in [
    ("wrongQuestion", 2 / FPS, 0.9),
    ("equation", 24 / FPS, 0.7),
    ("consciousness", 6 / FPS, 1.0),
    ("question", 30 / FPS, 0.9),
    ("endCard", 0, 0.8),
]:
    at, _ = starts[sid]
    add(boom(), at + offset, gain)

# Battement d'horloge pendant l'iris-horloge.
at, _ = starts["eyeQuestion"]
for k in range(8):
    add(hit(length=0.05, decay=0.01, cutoff=9000), at + (46 + k) / FPS, 0.3)

# Mixage final : saturation douce et normalisation à -1 dBFS.
out = np.tanh(out * 1.4)
peak = np.max(np.abs(out))
out = out / peak * 10 ** (-1 / 20)
fade = int(0.4 * SR)
out[-fade:] *= np.linspace(1, 0, fade)[:, None]

pcm = (out * 32767).astype(np.int16)
dest = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "public" / "sound.wav")
dest.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(dest), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{dest} écrit : {DURATION:.2f} s, pic -1 dBFS")
