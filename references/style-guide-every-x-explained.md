# Style guide: "Every X Explained" white-background explainer

Reference: "Every AMD Ryzen CPU Explained in 8 Minutes" (8:25, 1280x720, 30 fps, narrated)

## Canvas
- Plain white / very faint warm off-white background (#FFFFFE). No gradients, no frames.
- 16:9 landscape in the reference. For Shorts/Reels/TikTok: 1080x1920 with the same rules.

## Structure
- The video is split into chapters, one per item (RYZEN 3 → 5 → 7 → 9 → AI → PRO → Z → THREADRIPPER).
- The **chapter title stays pinned at the top centre** the whole chapter: all caps, black,
  Comic-Sans-like hand font, ~60 px at 720p.
- Chapter change: a quick sideways slide that shows the next few chapter titles as big
  outlined "sticker" words (Ryzen AI / Ryzen Pro / Ryzen Z / Threadripper), then the new title lands.
- Ends on a stick figure pointing up: "watch this.." (end-screen hook).

## Visual language
- About 84 cuts in 505 s, so **a new visual every ~5–6 s**, each one illustrating the line being spoken.
- 1 to 3 elements per frame, centred, lots of white space.
- Element types:
  - The product "badge" (the item's logo card), reused all through its chapter
  - Black line-art **stick figures** at desks/computers (expressive faces: happy, annoyed, sweating)
  - Meme reaction faces (wojak/rage-comic style) for jokes
  - Product cut-outs (laptops, PC cases, GPUs, chips, wallets, money stacks)
  - Benchmark tables / bar charts as screenshots
  - Simple icons (battery, lightning bolt, fire, shield, folder, key)
- **Annotations look hand-drawn**: dark red or blue marker circles, scribble arrows, X crosses
  over things that don't apply, yellow highlight boxes around a letter or number.
- **Labels** sit under objects in the same hand font, black, ~30 px ("Entry-level", "Cheap",
  "Slim laptop"). Key specs in colour: red/blue alternating ("6 Cores 12 Threads").
- Comparison layout: A  <  B  or  A = B with a big hand-drawn symbol between them.
- Naming breakdown: coloured blocks (cyan / yellow / red / purple / blue) under each part of a
  model name, with small labels (Brand, Tier, Gen, Model, Suffix).

## Motion
- Mostly hard cuts; elements pop in (quick scale 0.9→1 / fade, ~150 ms).
- Pen-stroke annotations draw on over ~300 ms.
- Small gags: loading spinners, a laptop catching fire, a battery draining.

## Audio
- Steady, casual narration from start to finish (only 3 pauses > 0.3 s). Light background music.
- Mean −21 dB, peaks near 0 dB.

## Our build rules
- Everything is drawn in code (stick figures, icons, chips, badges, charts) so we own it.
- Use simplified, non-branded product drawings rather than copying official logos/photos.
