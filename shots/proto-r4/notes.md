# Round 4 prototypes

Three looks for one city block. The block, the rooms and the people are the same. Only the light, the colours and the size of the crowd change.

| | Look | Closest to |
|---|---|---|
| `?proto=a` | Dusk lanterns: violet evening, red paper lanterns, lit windows, full crowd | ref 1 |
| `?proto=b` | Daylight diorama: bright soft day, pale streets, clean rooms | ref 3 |
| `?proto=c` | Night cutaway: dark blue city, the room you are in is the brightest spot | ref 4 |

**In all three:** camera 45 degrees down and 45 degrees turned, farther back, with the depth blur kept. A Chinese courtyard home (Peter's house), a modern cafe with flats, and a market street without cars. Both buildings can be walked into: the roof and the walls on your side melt away and come back when you leave. Press E or tap to talk to people.

| 1440x900 at 2x, built site | A | B | C |
|---|---|---|---|
| Street, 60 Hz limit | 59.8 fps | 59.8 fps | 60 fps |
| Inside, 60 Hz limit | 59.8 fps | 59.8 fps | 59.7 fps |
| Street, no limit | 94 fps | 121 fps | 119 fps |
| Inside, no limit | 94 fps | 99 fps | 95 fps |

Measured on an Apple M6 with headless Chromium on its real graphics chip. **No real phone and no slow laptop was tested.**

| Check | Result |
|---|---|
| Whole site, gzipped | 192 kB of 1 MB |
| Played with keys and clicks: talk, walk in, roof hides, card opens, walk out, roof is back, cafe | 12 of 12 for each |
| Test of the normal site (all 11 places), not changed | passes |
| The normal site without `?proto` | looks as before |

**Rough on purpose:** only these two buildings can be entered, the badminton court is left out, and people walk simple loops.

**Pictures:** `a-street.png` is what you see first. `a-inside.png` is the home with a guest talking. Same names for `b` and `c`.
