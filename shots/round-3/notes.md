# Round 3

The city now follows `docs/style/STYLE-v2.md`, and reads more like a model. Speed and size are from the built site.

| Check | Result | Limit |
|---|---|---|
| Speed, 1440x900 at 2x, walking through the city | 60 fps | 55+ |
| Speed, opening shot (same code on the dev server) | 60 fps | 55+ |
| Speed, phone size, 390x844 at 3x | 60 fps | 55+ |
| Speed without the 60 cap | 106 walking, 114 opening, 191 phone size | |
| Gzipped download | 163 kB | 1 MB |
| Draw calls, shadows and blur included | 71 walking, 80 opening | style guide: 80 |
| Triangles, shadows included | 378k walking, 428k opening | style guide: 400k |
| Test: walk to all 11 places | passes in 43 s | must pass |
| Cars, 30 simulated minutes with people in the road | never touch, never over the middle line or the curb | must hold |
| Crossing streets with a held key, 2,769 simulated walks | never stuck | |

Measured on an Apple M6 with headless Chromium on its real graphics chip. **No real phone and no slow laptop was tested.**

**What changed**

| Asked for | Done |
|---|---|
| Follow STYLE-v2 | Opens on the whole board for 2 seconds, then glides down to the house. Lower view (38 degrees), dark slate table, deeper darks, new blur. |
| White car | Two cars turned side by side and met on the middle line. Now each car stays on its own side, also in turns. Cars that would meet in a turn wait for each other. |
| Delete `src/nature.js` | Gone |
| Stronger miniature | Thinner sharp slice, faster blur in front and behind, soft contact shade, slimmer wooden edge |
| Phone path | Half the dots, fewer blur samples, smaller shadows |

**Also fixed on the way**

- The blur had a faint weave on bright things. It is smooth now.
- Cars look ahead for you and wait, or drive on if they are too close to stop.
- Walk straight into a wall near its end, and you step around the corner instead of getting stuck.

**Where it differs from the style guide**

| | Guide | Here | Why |
|---|---|---|---|
| Sharp slice, each side | 2 units | 1.4 | you asked for thin |
| Full blur after the slice, behind and in front | 20 and 10 units | 13 and 7 | you asked for strong |
| Wooden edge | 1.8 units | 1.2 | visible, not huge |
| Brass name plate | optional | left out | its letters would always be blurred |

**Pictures:** `laptop.png` and `phone.png` are the start spot. `opening.png` and `opening-phone.png` are the first two seconds. `closeup.png` is the watch shop, `towers.png` the river, `campus.png` the university. All are plain game views.
