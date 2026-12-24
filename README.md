# Peter's town

A tiny 3D toy city at night that you can walk around. Every house opens, and its roof lifts off while you are inside.
Eleven places have a card about my work, school or hobbies. The people in the street talk, too.
Built with [three.js](https://threejs.org) and [Vite](https://vite.dev). Every shape is made in code.

| Do this | With |
|---|---|
| Work on it | `npm install`, then `npm run dev` |
| See the finished site | `npm run build`, then `npm run preview` |
| Test it (walks to every place, goes into houses, talks to somebody) | `npx playwright install chromium` once, then `npm test` |

| Change this | In |
|---|---|
| What the cards say | `src/places.js` |
| The plain resume | `public/resume.html` |
| Street map and walking | `src/world.js` |
| The 11 places, outside and inside | `src/landmarks.js`, and `src/home.js` for my house |
| The other houses | `src/kits.js` |
| Furniture | `src/furniture.js` |
| Who is out, and what they say | `src/locals.js` |
| The market | `src/market.js` |
| Roads, lawns, river, board and table | `src/ground.js` |
| Trees, lamps and cars | `src/street.js` |
| Light, paint and blur | `src/look.js` |

A push to `main` builds the site and puts `dist/` on GitHub Pages.
