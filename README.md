# Peter's town

A tiny toy city on the rug in a kid's bedroom, at night, when the toys come alive. You can walk around in it, in 3D.
Every house is made of toys and things from around the house. Every house opens, and its roof lifts off while you are inside.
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
| The bedroom, and the big toys in it | `src/bedroom.js` |
| The play rug: roads, lawns and the river | `src/ground.js` |
| Trees, lamps and cars | `src/street.js` |
| Buttons, pencils, reels and other small things that everything is built from | `src/things.js` |
| Signs, buttons and cards | `src/ui.js` and `src/style.css` |
| Light, paint, blur and what each kind of toy stuff looks like | `src/look.js` |

A push to `main` builds the site and puts `dist/` on GitHub Pages.
