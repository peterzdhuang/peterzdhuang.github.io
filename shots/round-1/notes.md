# Round 1

First full build, measured on the built site (`npm run build`, `npm run preview`).

| Check | Result | Limit |
|---|---|---|
| Speed, 1440x900 at 2x, walking through town | 60 fps, 95% of frames under 17.2 ms | 55+ |
| Gzipped download | 162 kB | 1 MB |
| Draw calls, shadows and blur included | 119 at most | guide: 100 |
| Triangles, shadows included | 540k at most | guide: 300k in view |
| Test: walk to all 11 places | passes in 40 s | must pass |

Measured on an Apple M6 with headless Chromium on its real graphics chip. No real phone was tested.

| On screen | Now | Target |
|---|---|---|
| Sunlit lawn | `#8FBE2E` | `#8DC32D` |
| Lawn in shadow | `#365010` | `#2F4A0E` |
| Lawn light/dark spread | 14 to 17% | main reference reads 12% with the same ruler |
| Median saturation / brightness | 0.72 / 148 | 0.65–0.80 / 140–170 |
| Pixels above 240 | 0.4% | under 1% |

**Pictures:** `laptop.png` and `phone.png` are the start spot, `closeup.png` is the door of the university. All are plain game views.

**What is in:** 11 places, walking with keys and clicks, signs, cards, plain resume page, tilt-shift lens, gloss, one sun with soft shadows, tall grass, tufted path edges, post fences, river with bridges, swinging crane, swaying trees.
