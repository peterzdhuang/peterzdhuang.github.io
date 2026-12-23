# Peter's town

A tiny 3D model city you can walk around. Each place opens a card about my work, school or hobbies.
Built with [three.js](https://threejs.org) and [Vite](https://vite.dev). Every shape is made in code.

| Do this | With |
|---|---|
| Work on it | `npm install`, then `npm run dev` |
| See the finished site | `npm run build`, then `npm run preview` |
| Test it (walks to every place) | `npx playwright install chromium` once, then `npm test` |

| Change this | In |
|---|---|
| What the cards say | `src/places.js` |
| The plain resume | `public/resume.html` |
| Street map and walking | `src/world.js` |
| Buildings | `src/buildings.js` |
| Roads, lawns, river, board and table | `src/ground.js` |
| Trees, lamps and cars | `src/street.js` |
| Light, paint and blur | `src/look.js` |

A push to `main` builds the site and puts `dist/` on GitHub Pages.
