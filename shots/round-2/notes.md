# Round 2

The village is now a small model city on a wooden board, on a table. Measured on the built site.

| Check | Result | Limit |
|---|---|---|
| Speed, 1440x900 at 2x, walking through the city | 60 fps in 3 of 4 runs, 46 fps in one run right after the screenshots | 55+ |
| Speed without the 60 cap | 107 to 113 fps | |
| Gzipped download | 161 kB | 1 MB |
| Draw calls, shadows and blur included | 67 at most | guide: 100 |
| Triangles, shadows included | 403k at most | guide: 300k in view |
| Test: walk to all 11 places | passes in 40 s | must pass |

Measured on an Apple M6 with headless Chromium on its real graphics chip. No real phone was tested.

**What changed**

| Asked for | Done |
|---|---|
| Real depth blur | Each dot blurs by its depth. Sharp at the player, soft in front and behind. Phones use fewer samples. |
| Visible board | Thick wooden edge, soil layer, blurred table with paint pots and a pencil |
| Higher, farther camera | 50 degrees down, long lens |
| Warm low sun | Long soft shadows, contact shade, slight glow, dark corners |
| Matte paint | No plastic shine. Only windows and water are a bit glossy. |
| City | Roads, sidewalks, crosswalks, lamps, traffic lights, street trees, river with 3 bridges, 11 filler buildings |
| Cars | 14 drive around the blocks and brake for you, 7 are parked |

**Fixed on the way:** clicks now test the real building shape, not a box around it. Clicks never lead to closed-off yard corners.

**Pictures:** `laptop.png` and `phone.png` are the start spot. `closeup.png` is the watch shop, `towers.png` the river, `campus.png` the university. All are plain game views.

**Not done:** `STYLE-v2.md` had not landed, so this round does not follow it yet. `src/nature.js` (the old meadow) is no longer used.
