# Simple Explainer Videos

White-background "Every ___ Explained" explainer videos, made entirely in code: stick figures, hand-drawn
marker annotations, a pinned chapter title, a free AI voice, original music. Nothing is filmed or licensed per video.

## Layout

| Folder | What's in it |
| --- | --- |
| `engine/` | The Remotion project that renders the videos (React + SVG, 1920×1080, 30 fps) |
| `engine/src/kit.tsx` | Reusable drawing kit: Hz-style badges, monitors, GPU, stopwatch, price tag, settings panel, marker circles, crosses, ticks, the "Should you buy?" card, sticker titles |
| `engine/src/Stick.tsx` + `engine/src/stick/` | Stick-figure rig from Sticklore (MIT), drawn frame by frame inside Remotion |
| `engine/src/scenes.tsx` | The visuals for each spoken line of the current video |
| `engine/src/Video.tsx` | Timeline: lines, pauses, chapter transitions, audio |
| `videos/<name>/script.md` | The script for each video: spoken lines plus `[what's on screen]` notes |
| `tools/` | Voiceover (Kokoro), music/SFX synthesis, reference-video analyzer |
| `references/` | Style guide for the format, plus MIT-licensed production notes from other projects |

## Making a video

```bash
cd engine && npm install
```

```bash
python tools/tts_kokoro.py videos/refresh-rates/script.md engine/public engine/src/beats.json am_michael
```

```bash
python tools/make_music.py engine/public
```

```bash
cd engine && npx remotion studio
```

```bash
cd engine && npx remotion render RefreshRates ../out/refresh-rates-raw.mp4
```

Remotion's mix comes out around −24 LUFS, too quiet for YouTube. Normalize it to −14 LUFS without re-encoding the video:

```bash
ffmpeg -i out/refresh-rates-raw.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k out/refresh-rates.mp4
```

Before a full render, check every scene's layout with one still per beat:

```bash
cd engine && node stills.mjs <list-of-"beat frame"-lines.txt> <out-dir>
```

## Studying a new reference video

```bash
python tools/analyze_reference.py reference.mp4 reference/<name>
```

Writes contact sheets, a cut list with average shot length, loudness, palette and a spectrogram. Use it to
learn the format; never re-upload someone else's video, script or audio.

## Libraries

- [Remotion](https://www.remotion.dev): free for individuals and companies of up to 3 people; larger companies need a company licence.
- [rough.js](https://github.com/rough-stuff/rough) (MIT): hand-drawn shapes.
- [Tabler Icons](https://github.com/tabler/tabler-icons) (MIT): 6,000+ line icons for props.
- [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) (Apache 2.0): the voiceover.
- [Comic Neue](https://github.com/crozynski/comicneue) (SIL OFL): the lettering.

See `THIRD_PARTY.md` for everything copied into this repo and its licence.
