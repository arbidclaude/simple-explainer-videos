# Third-party material in this repository

Each item keeps its original licence file next to it.

| Path | Source | Licence |
| --- | --- | --- |
| `engine/src/stick/runtime.js`, `engine/src/stick/library.json` | Sticklore stick-figure animation plugin, by SanskritiL | MIT (`engine/src/stick/LICENSE`) |
| `tools/analyze_reference.py` | [SyedBahjat/claude-stickman-shorts](https://github.com/SyedBahjat/claude-stickman-shorts) | MIT (`references/stickman-shorts/LICENSE`) |
| `references/stickman-shorts/*.md` | [SyedBahjat/claude-stickman-shorts](https://github.com/SyedBahjat/claude-stickman-shorts), `skills/stickman-shorts/references/` | MIT (`references/stickman-shorts/LICENSE`) |
| `references/stickman-video-director/*.md` | [kaomei/stickman-video-director](https://github.com/kaomei/stickman-video-director), `skills/directing-stickman-videos/references/` | MIT (`references/stickman-video-director/LICENSE`) |
| `engine/public/fonts/*.woff2` | Comic Neue, via [@fontsource/comic-neue](https://fontsource.org/fonts/comic-neue) | SIL Open Font License 1.1 (`engine/public/fonts/OFL.txt`) |

The reference documents were written for other tools and workflows. They are kept as reading material on
pacing, sound and whiteboard style, not as instructions this project follows.

Installed through npm rather than copied: Remotion, rough.js (MIT), Tabler Icons (MIT), Fontsource.
Downloaded at setup rather than stored: the Kokoro voice model (Apache 2.0).

The Sticklore runtime in `engine/src/stick/runtime.js` has one local change: an optional `specs` style flag that draws the Doodle Specs glasses on the figure.
