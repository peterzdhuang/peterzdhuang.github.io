# Round 4

Look C from the prototypes, the night city with glowing rooms, now for the whole city and made of toys. Speed and size are from the built site.

| Check | Result | Limit |
|---|---|---|
| Speed, 1440x900 at 2x, walking in the street | 59.9 fps | 55+ |
| Speed, 1440x900 at 2x, inside a house | 59.9 fps | 55+ |
| Speed, phone size, 390x844 at 3x | 59.8 fps | 55+ |
| Speed without the 60 cap | 245 street, 247 inside, about 490 phone size | |
| Gzipped download, whole site | 218 kB | 1 MB |
| Draw calls, shadows and blur included | 125 | |
| Triangles, shadows included | 1.7 million, 1.1 million on phones | |
| Test (`npm test`) | passes in 53 s | must pass |
| Every house: walk in, roof gone, walk out, roof back | 20 of 20 | all |

Measured on an Apple M6 with headless Chromium on its real graphics chip. **No real phone, no slow laptop, no Safari and no Firefox was tested.**

**What was asked for**

| Asked for | Done |
|---|---|
| Look C | Blue night, warm lamps. The room you are in is the brightest spot, and the street steps back. |
| Like miniatures or toys | Round edges, a pale shine along them, soft shade where things touch. Figures with big heads, puffy trees, cars with a key in the back. |
| Better, more polished models | Windows with frames and flower boxes, doors with handles that swing open, tiled roofs with trim, chairs with legs and cushions. Shops and cafes carry a big toy on the roof. |
| All 11 places open | Each has its own room about that job, project or hobby. The card opens inside, too. |
| Every other building opens | 9 ordinary houses: 3 flats, 2 offices, 2 shops, a cafe and a noodle shop. They share one set of furniture. |
| One Chinese house | Peter's house: a gate, a yard with a blossom tree, red walls, lattice doors, a dark tiled roof, lanterns, a tea table and scrolls. |
| Badminton court back | A hall next to the market, with a game going on inside. |
| Fewer people | 54 outdoors, mostly in groups of 2 or 3. Prototype A had 167. 35 more sit or work in the rooms. |
| People to talk to | 61 of them, all over the city. Each has a line of their own. |
| Camera | 45 degrees down and 45 degrees turned, farther back. The depth blur stays. |

**What the test checks now:** everything it checked before, plus the roof of the badminton hall and of an ordinary house (gone inside, back outside), the card opened from inside, and a talk with E.

**Also new, or fixed on the way**

- A click on a house walks in through its door.
- You keep to the sidewalks and cross roads straight. Before, a waiting car could stand on your way and hold you there for good.
- Along a wall you keep your speed.
- Things between you and the camera open up, but the names over the doors stay whole.

**Good to know**

- You can walk through people who stand or walk, so nobody ever blocks a door.
- Phones get fewer sides on round shapes. At that size you do not see it.

**Pictures**

| File | Shows |
|---|---|
| `opening.png` | the first two seconds, the whole model |
| `laptop.png` | the start spot |
| `inside.png` | the badminton hall from inside |
| `talk.png` | a talk in the street |
| `home.png`, `home-inside.png` | the Chinese house |
| `phone.png`, `phone-inside.png` | phone size |
| `rooms.png` | all 20 rooms |
