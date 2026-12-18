# Reference breakdowns

## 1. "Every GPU Feature Explained in 9 Minutes" (Byte Sized Explainer)

Measured with `tools/analyze_reference.py`:

- 1280x720, 30 fps, 9:40 long, 11 chapters (about 50 s each)
- 82 hard cuts, a new shot every 7 s on average (shortest 0.1 s, longest 28 s)
- Loudness -21 LUFS (quieter than ours; we keep -14)
- White background about 45% of the frame

How it is built:

- **Chapter title pinned at the top**, small black caps (RAY TRACING, DLSS, FSR ...).
  Each chapter opens on a big outlined "sticker" word (Anti-Aliasing, Texture Quality, NVENC).
- **Show the effect, then show the cost.** Almost every chapter is an Off vs On
  side-by-side with labels under each half, then a yellow FPS box on each side
  (60 FPS vs 48 FPS). The viewer sees what it does and what it costs.
- **Zoom callouts:** a thin yellow box around one detail, with a line to a
  bigger copy of that detail (reflections, artifacts, ghosting).
- **Simple diagrams for the idea itself:** a monitor outline, a GPU, two
  coloured rectangles for 1080p vs 4K, an FPS line that jumps around, a
  stick figure only now and then.
- **Real gameplay footage carries most of the screen time.** We can't use
  that (no downloads, rights), so we draw the comparisons ourselves.
- Ends on an "OTHER COOL VIDEOS" end screen.

How the script works (Whisper transcript in `transcripts/every-gpu-feature.txt`):

- **No intro at all.** The first word is the first chapter name: "Ray tracing."
- **Fast and dense:** about 2,000 words in 9:40, roughly 207 words a minute.
  Our videos run about 140.
- **Every chapter uses the same five steps:**
  1. Say the name ("DLSS.").
  2. One-sentence definition ("a feature that helps reduce the workload on your GPU").
  3. How it works, starting "So the way this works is..." or "Normally... but with X...".
  4. "Let's compare these two images" and point at the difference.
  5. The catch ("However... your FPS will drop") and who it suits.
- **Personal verdicts:** "most people, including myself, prefer high".
- **One-line outro:** "I also made some other cool videos too, so don't forget to watch them later, okay?"

What we borrow:

1. Off/On split screens with labels, drawn in our doodle style.
2. A yellow "cost" box with a number on each side of a comparison.
3. Zoom callout boxes for small details.
4. An end screen card pointing to other videos.
5. A much shorter intro (one or two lines), then straight into chapter one.
6. Tighter pacing: shorter pauses between lines and a slightly faster voice.
7. The same five-step chapter formula, ending with our "should you buy it?" line.

## 2. Guideline short: "Your Claude AI animation looks cheap" (vertical, 74 s)

On-screen text, in order: pick the safest option and you get a boring video;
start with movement; one steady speed looks fake; "the body stops, the parts
don't"; your eye goes to the brightest spot; cheap videos light everything the
same; pull back; then sound, "sound is half the experience"; decide all of it
before frame one. (It ends with a "comment DIRECT for the skill" call to
action, which we ignore.)

What this means for our engine:

1. **Movement:** no linear moves. Everything eases in and out, and lands with
   a small overshoot.
2. **Follow-through:** when something stops, its parts settle a beat later
   (a badge lands, then its label bounces; the stick figure stops, its arm
   swings once more).
3. **Light / focus:** on a white background "brightest spot" means contrast.
   When we point at one thing, fade everything else to about 35% and keep the
   yellow highlight on the focus.
4. **Camera:** a slow push-in on each scene (about 4%), and a quick
   pull-back to reveal a comparison.
5. **Sound:** a pop when an element appears, a scribble under marker circles,
   a ding on each verdict, plus the existing whoosh and music.
6. **Plan it first:** each scene in the script gets a line for movement,
   focus, camera and sound before it is built.
