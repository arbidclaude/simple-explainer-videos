"""Record every spoken line of a script with Kokoro (free, Apache 2.0) and save beat timings.

    python tools/tts_kokoro.py videos/<name>/script.md engine/public engine/src/beats.json [voice] [subfolder]

With a subfolder (e.g. psu) the lines go to engine/public/<subfolder>/vo/, so videos don't overwrite each other.

Needs: pip install kokoro-onnx soundfile, and the model files from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
(kokoro-v1.0.onnx, voices-v1.0.bin) in $KOKORO_DIR (default ./models).
"""
import os, re, json, sys, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
script, outdir, beats_json = sys.argv[1:4]
VOICE = sys.argv[4] if len(sys.argv) > 4 else "am_michael"
SUB = sys.argv[5].strip("/") + "/" if len(sys.argv) > 5 else ""
outdir = f"{outdir}/{SUB}".rstrip("/")
MD = os.environ.get("KOKORO_DIR", "models")
os.makedirs(f"{outdir}/vo", exist_ok=True)
lines = open(script).read().split("\n")
beats, chapter, pending = [], None, None
for ln in lines:
    s = ln.strip()
    m = re.match(r"^## (.+?)\s*(—.*)?$", s)
    if m:
        name = m.group(1)
        pin = re.search(r"pinned title: (.+)", s)
        chapter = pin.group(1).strip() if pin else name.strip()
        continue
    if not s or s.startswith("#") or s.startswith("---") or s.startswith("~"): continue
    if s.startswith("["):
        if beats: beats[-1]["visual"] = s.strip("[]")
        continue
    beats.append({"chapter": chapter, "text": s, "visual": ""})
k = Kokoro(f"{MD}/kokoro-v1.0.onnx", f"{MD}/voices-v1.0.bin")
for i, b in enumerate(beats):
    t = b["text"].replace("*", "")
    t = t.replace("Valorant", "Valorant").replace("1440p", "fourteen-forty P").replace("1080p", "ten-eighty P")
    a, sr = k.create(t, voice=VOICE, speed=1.08, lang="en-us")
    # trim leading/trailing silence
    nz = np.where(np.abs(a) > 0.01)[0]
    a = a[max(nz[0]-int(0.03*sr),0): nz[-1]+int(0.08*sr)]
    f = f"vo/{i:03d}.wav"; sf.write(f"{outdir}/{f}", a, sr); f = SUB + f
    b["id"] = i; b["file"] = f; b["dur"] = round(len(a)/sr, 3)
    print(i, b["chapter"], b["dur"], t[:50])
json.dump(beats, open(beats_json, "w"), indent=1)
print("total", round(sum(b["dur"] for b in beats)/60, 2), "min", len(beats), "beats")
