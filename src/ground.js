// What the city stands on: a play rug with printed roads, felt lawns sewn on top, a felt river, and bridges made of ice lolly sticks.
import { Mesh } from 'three'
import { make } from './copies.js'
import { glow, lampAt, post } from './kit.js'
import { paint } from './look.js'
import { random } from './shapes.js'
import { button, cap, duck, marble, paperBoat, raft, reel, sew, stick, thread } from './things.js'
import { blocks, curb, edges, half, inMarket, lane, river, streets, walk } from './world.js'

const PI = Math.PI
export const floor = -0.5 // the boards of the bedroom, under the rug
const road = '#7b7f97', line = '#fbf6ea', path = '#e6d5b4', meadow = '#8cba62', lawn = '#5f9d4d', blue = '#3f7fd6'
const print = { of: 'mat', rough: 0.95, b: 0.05 }
const felt = { rough: 1, b: 0.03 }
const [quayWest, quayEast] = [river.x - river.half, river.x + river.half]

// A patch by its west, east, north and south side.
const patch = (p, [x0, x1, z0, z1], color, { y = 0, high = 0.07, round = 0.45, ...o } = {}) =>
  p.slab([x1 - x0, high, z1 - z0, round], [(x0 + x1) / 2, y, (z0 + z1) / 2], color, { ...felt, ...o })

function roads(p) {
  const y = -curb + 0.002
  const dash = (w, d, x, z) => inMarket(x, z) || p.slab([w, 0.012, d, Math.min(w, d) * 0.3], [x, y, z], line, { ...print, b: 0 })
  const clear = (v, list) => list.every((c) => Math.abs(v - c) > lane + 1.9)
  for (const z of streets.across) for (let x = -half.x + 0.7; x < 25; x += 1.7) if (clear(x, streets.down)) dash(0.85, 0.15, x, z)
  for (const x of streets.down) for (let z = -half.z + 0.7; z < 15; z += 1.7) if (clear(z, streets.across)) dash(0.15, 0.85, x, z)
  // Crosswalks on every arm of every crossing.
  for (const x of streets.down)
    for (const z of streets.across)
      for (const s of [-1, 1])
        for (let i = -2; i <= 2; i++) {
          if (x + s * 2 < 28) dash(1.1, 0.32, x + s * (lane + 0.85), z + i * 0.56)
          if (z + s * 2 < 19) dash(0.32, 1.1, x + i * 0.56, z + s * (lane + 0.85))
        }
}

function rug(p) {
  // The rug itself, with a bound edge, stitches all around and fringes at both ends.
  const [w, d] = [half.x + 1.5, half.z + 1.5]
  p.slab([w * 2, 0.34, d * 2, 1.5], [0, floor, 0], '#34509c', { ...print, b: 0.12 })
  sew(p, [-w, w, -d, d], floor + 0.335, { step: 0.62, gap: 0.42, round: 1.5, tone: '#ffd166' })
  const r = random(9)
  for (const s of [-1, 1])
    for (let z = -d + 1; z < d - 1; z += 0.27) {
      const [a, b] = [(r() - 0.5) * 0.24, 0.75 + r() * 0.4]
      p.rod([[s * (w - 0.15), floor + 0.16, z], [s * (w + b * 0.5), floor + 0.08, z + a * 0.5], [s * (w + b), floor + 0.05, z + a]], 0.05, thread, { sides: 4, rough: 1 })
    }

  // The road runs under everything. City blocks are printed on thicker pile: a pale path along the streets, and green inside.
  for (const [x0, x1] of [[-half.x, quayWest], [quayEast, half.x]]) patch(p, [x0, x1, -half.z, half.z], road, { ...print, y: floor + 0.1, high: 0.4 - curb, round: 0.6 })
  for (const [x0, x1, z0, z1] of [...blocks, ...edges]) {
    patch(p, [x0, x1, z0, z1], path, { ...print, y: -0.2, high: 0.2, round: Math.min(1.1, (x1 - x0) / 3, (z1 - z0) / 3) })
    // Toward the river and the edge of the rug the green goes almost to the end.
    const inner = [x0 < -29 ? x0 + 0.3 : x0 + walk, x1 === quayWest ? x1 - 0.3 : x1 - walk, z0 < -20 ? z0 + 0.3 : z0 + walk, z1 - walk]
    if (x0 === quayEast) inner[0] = x0 + 0.3
    if (x1 - x0 > 4 && z1 - z0 > 4 && !inMarket((x0 + x1) / 2, (z0 + z1) / 2)) patch(p, inner, meadow, { ...print, b: 0, y: -0.1, high: 0.112, round: 0.7 })
  }
  roads(p)

  const lawns = [
    // The campus quad, on both sides of the steps.
    [-29.4, -25.8, -2.2, 0.9], [-21.4, -17.9, -2.2, 0.9], [-29.4, -28.1, -7.8, -2.5], [-19.1, -17.9, -7.8, -2.5],
    // The river park: four lawns around a round square.
    [2.9, 6.1, 6.0, 9.1], [2.9, 6.1, 11.7, 14.9], [7.4, 10.95, 6.0, 9.1], [7.4, 10.95, 11.7, 14.9],
    // Gardens beside and behind the houses.
    [2.8, 4.9, -20.5, -12.9], [5.3, 11, -20.5, -18.2], [17.1, 25.1, -20.5, -18.2], [2.8, 11, -7.8, -4.4], [17.1, 25.1, -7.8, -4.4],
    [-29.4, -17.9, -20.5, -18.2], [-29.4, -22.5, 5.95, 9.2], [17.1, 20.7, 5.95, 9.0],
    // Low green strips along the front edge.
    ...[[-29.4, -20], [-18.6, -10], [-5, 3.4], [5, 11], [17, 23], [24.6, 29.4]].map((x) => [...x, 19.9, 20.7]),
  ]
  for (const [i, spot] of lawns.entries()) patch(p, spot, i % 3 === 1 ? '#6fae4c' : lawn), sew(p, spot, 0.062, { round: 0.4 })
  // The building site is a flat piece of a cardboard box.
  patch(p, [-13.8, -1.2, -20.5, -12.65], '#c09058', { of: 'card', rough: 0.9, round: 0.2 })
  // The round square in the park.
  for (const [r, tone] of [[1.75, '#f2b84a'], [1.5, '#fbf0d8'], [1.25, '#ee7f5a']]) p.cyl([r, r, 0.05 + (1.75 - r) * 0.04], [6.75, 0, 10.4], tone, { ...print, seg: 40, b: 0.02 })
}

// Craft sticks laid across the river, with a handrail of more sticks on both sides.
function bridges(p) {
  const r = random(21)
  for (const z of streets.across) {
    const far = Math.min(lane + walk, half.z - z), wide = lane + walk + far
    for (let i = 0; i < 12; i++) stick(p, [quayWest - 0.02 + (i + 0.5) * 0.42, -curb - 0.06, z + (far - lane - walk) / 2 + (r() - 0.5) * 0.16], wide + 0.1, { turn: PI / 2 + (r() - 0.5) * 0.03, tone: ['#e2b67c', '#d9a865', '#ecc48e'][i % 3] })
    for (const s of [-1, 1]) {
      if (z + s * (lane + walk) > half.z) continue
      for (const [i, tone] of ['#e2604c', '#f2b83c'].entries()) stick(p, [river.x + (r() - 0.5) * 0.1, -curb, z + s * (lane + 0.36 + i * 0.52)], 5.5, { wide: 0.5, thick: curb, tone, of: 'painted' })
      const rail = z + s * (lane + walk - 0.1)
      for (const x of [-2.5, -1.25, 0, 1.25, 2.5]) stick(p, [river.x + x, 0.32, rail], 0.95, { wide: 0.26, rot: [0, PI / 2, PI / 2] })
      stick(p, [river.x, 0.52, rail + s * 0.06], 5.7, { wide: 0.3, rot: [PI / 2, 0, 0], tone: '#5f9ad0', of: 'painted' })
      // A round bead that glows, on the posts at both ends.
      for (const x of [-2.5, 2.5]) p.ball(0.17, [river.x + x, 0.9, rail], '#ffe2a0', { seg: 14, ...glow(1.7) }), lampAt(p, river.x + x, 0.9, rail, { power: 0.9, reach: 3.2, size: 0.16 })
    }
  }
}

// The fountain in the park: a big bottle cap full of blue marbles, a reel of thread, and water made of pipe cleaners.
function fountain(p, x, z) {
  p.at([x, 0.06, z], 0, () => {
    cap(p, 1.04, 0.42, '#f2f0ea')
    const r = random(4)
    for (let i = 0; i < 46; i++) {
      const a = i * 2.39996, out = 0.36 + 0.5 * Math.sqrt(i / 46)
      marble(p, [Math.cos(a) * out, 0.2 + r() * 0.09, Math.sin(a) * out], ['#3f8fe0', '#7cc8f4', '#2f6fc8', '#a8e4ff'][i % 4], 0.13)
    }
    p.at([0, 0.07, 0], 0, () => reel(p, '#f0645a', { r: 0.34, h: 0.78 }))
    button(p, [0, 0.86, 0], '#ffd166', { r: 0.44 })
    marble(p, [0, 1.1, 0], '#7cc8f4', 0.17)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4, at = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]
      p.rod([at(0.06, 1.16), at(0.2, 1.42), at(0.42, 1.28), at(0.6, 0.8), at(0.66, 0.36)], 0.045, '#9fd8f8', { sides: 6, ...glow(0.12) })
    }
  })
  lampAt(p, x, 0.8, z, { tone: '#8fdcff', power: 0.7, reach: 3.4, size: 0.2 })
  post(p, x, z, 1.05)
}

// A strip of blue felt with waves of white yarn.
function water(p) {
  patch(p, [quayWest - 0.1, quayEast + 0.1, -half.z - 0.4, half.z + 0.4], blue, { y: floor + 0.3, high: 0.08, round: 0.3 })
  sew(p, [quayWest + 0.02, quayEast - 0.02, -half.z - 0.4, half.z + 0.4], floor + 0.372, { tone: '#cfe6ff' })
  const r = random(3), y = floor + 0.39
  for (let i = 0; i < 34; i++) {
    const [x, z, n] = [river.x + (r() - 0.5) * 3.2, (i / 33 - 0.5) * 41, 4 + Math.floor(r() * 4)]
    // The sticks of a bridge lie on the felt.
    if (streets.across.some((c) => Math.abs(z - c) < lane + walk + 0.2)) continue
    p.rod(Array.from({ length: n * 2 + 1 }, (_, k) => [x + (k - n) * 0.13, y, z + (k % 2 ? 0.09 : -0.09)]), 0.032, i % 3 ? '#dcedff' : '#8fc0f4', { sides: 4, rough: 1 })
  }
}

// Toys that swim on it: x, z, turn, and what it is.
const fleet = [
  [14.2, -3.4, 0.35, duck],
  [13.2, -16.6, -0.6, (p) => paperBoat(p, '#fbf4e4', '#3f86d0')],
  [14.7, 9.2, 0.6, (p) => raft(p, '#ffd97a')],
  [12.9, 12.6, 2.1, (p) => paperBoat(p, '#fbf4e4', '#e2604c')],
]

// Returns what moves the boats: they rock, and drift up and down the river together.
export function ground(scene) {
  const add = (fn) => {
    const mesh = new Mesh(make(fn), paint())
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  add((p) => (rug(p), bridges(p), fountain(p, 6.75, 10.4), water(p)))
  const boats = fleet.map(([, , , fn]) => add(fn))
  return (time) => boats.forEach((mesh, i) => {
    const [x, z, turn] = fleet[i], beat = time * 1.6 + i * 2
    mesh.position.set(x + Math.sin(time * 0.4 + i) * 0.35, floor + 0.38 + Math.sin(beat) * 0.05, z + Math.sin(time * 0.25) * 1.2)
    mesh.rotation.set(Math.sin(beat * 0.8) * 0.06, turn + Math.sin(time * 0.5 + i) * 0.3, Math.cos(beat) * 0.1)
  })
}
