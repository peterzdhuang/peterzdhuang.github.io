// Peter's house: a small courtyard home. A gate, a yard, and a hall whose roof melts away when you step in.
// x is measured from the middle of the home, z is the city's own.
import { glow, lantern, lattice, books, cream, darkWood, floorLamp, gold, leaf, plant, post, red, rug, solid, spotOf, stool, table, teaSet, wood } from './kit.js'
import { lamp, screens } from './lamps.js'
import { sheet } from './shapes.js'
import { block, decks } from './world.js'

const PI = Math.PI
export const home = { x: -5.4, yard: 0.42, hall: 0.56, inside: [-9.4, -1.4, -7.8, -3.75] }
const { x: X, yard: Y, hall: H } = home
const tile = '#53697d', slate = '#34434f', stone = '#c9bda6', plaster = '#efe5d0', pillar = '#98301f', teal = '#2f6f66'

// The stone steps up to the gate, the raised yard, and the hall one step above it.
decks.push((x, z) => {
  const u = Math.abs(x - X)
  if (u < 1.45 && z >= 0.72 && z < 1.62) return (Y * (1.62 - z)) / 0.9
  if (u > 4.35 || z < -8.05 || z > 0.72) return
  return z < -2.75 ? H : Y
})

// A tiled roof that swings up at its corners. w and d are half its width and depth, h is how high it rises from y.
function sweptRoof(p, w, d, h, { y = 0, flare = 0.42, gap = 0.3, thick = 0.058 } = {}) {
  const top = (x, z) => {
    const t = Math.min(1, Math.max(Math.abs(z) / d, (Math.abs(x) - (w - d)) / d, 0))
    return y + h * (0.32 * (1 - t) + 0.68 * (1 - t) ** 1.9) + flare * (Math.abs(x) / w) ** 6 * (Math.abs(z) / d) ** 4
  }
  const flat = w - d
  p.box([w * 2 - 0.24, 0.1, d * 2 - 0.24], [0, y - 0.1, 0], '#7a3526', { b: 0 })
  for (const s of [-1, 1]) {
    const steps = Array.from({ length: 9 }, (_, k) => k / 8)
    p.add(sheet(steps.map((t) => Array.from({ length: 13 }, (_, i) => (i / 6 - 1) * (flat + t * d)).map((x) => [x, top(x, t * d), s * t * d]))), [0, 0, 0], slate, { rough: 0.55 })
    p.add(sheet(steps.map((t) => Array.from({ length: 9 }, (_, i) => (i / 4 - 1) * t * d).map((z) => [s * (flat + t * d), top(flat + t * d, z), z]))), [0, 0, 0], slate, { rough: 0.55 })
    // Rows of round tiles run down each slope.
    const row = (spot, from) => {
      if (from > 0.93) return
      p.rod(Array.from({ length: 6 }, (_, i) => spot(from + ((1.015 - from) * i) / 5)), thick, tile, { sides: 5, rough: 0.5 })
    }
    for (let a = gap / 2; a < w; a += gap) for (const x of [-a, a]) row((t) => [x, top(x, t * d) + 0.02, s * t * d], Math.max(0, (a - flat) / d))
    for (let a = gap / 2; a < d; a += gap) for (const z of [-a, a]) row((t) => [s * (flat + t * d), top(flat + t * d, z) + 0.02, z], a / d)
    // The four corner ridges end in a small curl.
    for (const e of [-1, 1]) p.rod([0, 0.25, 0.5, 0.75, 0.95, 1.05].map((t) => [e * (flat + t * d), top(flat + Math.min(t, 1) * d, Math.min(t, 1) * d) + 0.08 + Math.max(0, t - 0.9) * 1.1, s * t * d]), thick * 1.6, slate, { sides: 6 })
  }
  p.box([flat * 2 + 0.3, 0.2 * (0.6 + thick * 7), 0.16], [0, y + h - 0.03, 0], slate, { b: 0.03 })
  for (const s of [-1, 1]) p.rod([[0.02, 0.1], [0.2, 0.2], [0.27, 0.4], [0.16, 0.5], [0.08, 0.42]].map(([a, b]) => [s * (flat + a * (0.4 + thick * 10)), y + h + b * (0.4 + thick * 10), 0]), thick * 1.5, slate, { sides: 6 })
}

// A little tile roof along the top of a wall, from one end to the other.
function coping(p, x0, z0, x1, z1, y) {
  const long = Math.hypot(x1 - x0, z1 - z0)
  p.at([(x0 + x1) / 2, y, (z0 + z1) / 2], Math.atan2(x1 - x0, z1 - z0), () => {
    p.prism([[-0.25, 0], [0.25, 0], [0, 0.2]], long, [0, 0, 0], slate, { b: 0 })
    const n = Math.round(long / 0.27)
    for (let i = 0; i < n; i++) p.rod([[-0.27, 0.03, 0], [0, 0.225, 0], [0.27, 0.03, 0]].map(([a, b]) => [a, b, -long / 2 + ((i + 0.5) * long) / n]), 0.05, tile, { sides: 4 })
    p.rod([[0, 0.25, -long / 2], [0, 0.25, long / 2]], 0.06, slate, { sides: 5 })
  })
}

// A wall you cannot walk or shine through.
function wall(p, x, z, w, d) {
  solid(p, x, z, w, d)
  const at = spotOf(p, x, 0, z)
  screens.push({ x: at.x, z: at.z, w: w / 2, d: d / 2 })
}

const scroll = (p, x, y, z, w, h, picture) => {
  p.box([w + 0.12, h, 0.02], [x, y, z], '#8c7a5c', { b: 0 })
  p.box([w, h - 0.34, 0.02], [x, y + 0.14, z + 0.012], '#f8f0dc', { b: 0 })
  for (const at of [0, h]) p.rod([[x - w / 2 - 0.12, y + at, z + 0.02], [x + w / 2 + 0.12, y + at, z + 0.02]], 0.035, darkWood, { sides: 6 })
  p.at([x, y + 0.14, z + 0.025], 0, () => picture(h - 0.34))
}
const hills = (p) => (h) => {
  const hill = (x, w, tall, tone) => p.prism([[x - w / 2, 0], [x + w / 2, 0], [x + w * 0.12, tall * 0.8], [x, tall], [x - w * 0.1, tall * 0.86]], 0.01, [0, 0.05, 0], tone, { b: 0 })
  p.cyl([0.1, 0.1, 0.01], [0.26, h - 0.24, 0], '#c8432f', { seg: 12, rot: [PI / 2, 0, 0], b: 0 })
  hill(-0.14, 0.62, h * 0.6, '#a9b8b4')
  hill(0.2, 0.56, h * 0.42, '#7f958f')
  hill(-0.28, 0.4, h * 0.28, '#526a66')
}
const bamboo = (p) => (h) => {
  for (const [x, lean] of [[-0.08, 0.05], [0.07, -0.04]]) p.rod([[x, 0.03, 0], [x + lean, h - 0.1, 0]], 0.014, '#4f6a55', { sides: 4 })
  for (let i = 0; i < 7; i++) p.box([0.15, 0.035, 0.008], [(i % 2 ? 0.08 : -0.09), 0.2 + (i * (h - 0.4)) / 7, 0], '#5f7d63', { b: 0, rot: [0, 0, i % 2 ? 0.6 : 2.5] })
}

// A tree in a round bed, full of blossom.
function blossom(p, x, y, z) {
  p.lathe([[0.62, 0], [0.66, 0.26], [0.54, 0.3], [0.5, 0.2], [0, 0.2]], [x, y, z], stone, { seg: 14 })
  p.rod([[x, y + 0.2, z], [x + 0.08, y + 0.7, z], [x - 0.12, y + 1.15, z + 0.05], [x + 0.1, y + 1.6, z]], 0.075, '#4c3226', { sides: 6 })
  p.rod([[x - 0.02, y + 0.95, z], [x + 0.42, y + 1.35, z + 0.2]], 0.045, '#4c3226', { sides: 5 })
  p.rod([[x - 0.08, y + 1.1, z], [x - 0.5, y + 1.45, z - 0.15]], 0.045, '#4c3226', { sides: 5 })
  for (const [a, b, c, s] of [[0.1, 1.85, 0, 0.42], [0.5, 1.55, 0.22, 0.32], [-0.52, 1.62, -0.16, 0.34], [-0.15, 1.6, 0.35, 0.28], [0.25, 1.7, -0.35, 0.3]])
    p.ball([s, s * 0.78, s], [x + a, y + b, z + c], '#e08a9a', { seg: 9, tip: '#ffd9dc', low: 0.8, rough: 1, grow: (u, v, w) => 0.93 + 0.12 * Math.sin(u * 7 + a * 9) * Math.sin(v * 6 + w * 5) })
  post(p, x, z, 0.62)
}

// What stays when the roof is gone: floors, the far walls, low sills on your side, and everything in the rooms.
function keep(p) {
  // Plinth, steps and yard.
  p.box([8.7, Y, 8.77], [0, 0, -3.665], stone, { b: 0.04, low: 0.75 })
  p.box([8.5, 0.02, 3.3], [0, Y, -1.1], '#cfc3ac', { b: 0, rough: 0.9 })
  for (let i = 0; i < 3; i++) p.box([2.9, 0.14, 0.32], [0, 0.28 - i * 0.14, 0.88 + i * 0.29], '#d8cdb8', { b: 0.02 })
  for (const s of [-1, 1]) p.prism([[0.72, 0], [1.68, 0], [1.68, 0.06], [0.72, Y + 0.06]], 0.2, [s * 1.55, 0, 0], '#bfb29a', { rot: [0, -PI / 2, 0], b: 0.02 })

  // Yard walls. The two on your side are low, so you look over them.
  const yardWall = (x0, z0, x1, z1) => {
    const [w, d] = [Math.abs(x1 - x0) || 0.22, Math.abs(z1 - z0) || 0.22]
    p.box([w, 1.1, d], [(x0 + x1) / 2, Y, (z0 + z1) / 2], red, { b: 0.02 })
    p.box([w + 0.06, 0.18, d + 0.06], [(x0 + x1) / 2, Y, (z0 + z1) / 2], '#a89a82', { b: 0.02 })
    coping(p, x0, z0, x1, z1, Y + 1.1)
    wall(p, (x0 + x1) / 2, (z0 + z1) / 2, w, d)
  }
  yardWall(-4.2, 0.45, -1.35, 0.45)
  yardWall(1.35, 0.45, 4.2, 0.45)
  yardWall(4.2, 0.56, 4.2, -2.8)
  yardWall(-4.2, 0.56, -4.2, -2.8)

  // Gate: two posts, open doors with gold studs, a small roof and a name board.
  for (const s of [-1, 1]) {
    p.cyl([0.13, 0.12, 1.95], [s * 1.2, Y, 0.45], pillar, { seg: 10 })
    p.cyl([0.2, 0.17, 0.14], [s * 1.2, Y, 0.45], '#b9ac94', { seg: 10 })
    post(p, s * 1.2, 0.45, 0.17)
    p.at([s * 1.08, Y, 0.36], s * 1.36, () => {
      p.box([0.94, 1.6, 0.07], [-s * 0.47, 0.03, 0], '#8c2c1e', { b: 0.015 })
      for (let i = 0; i < 9; i++) p.ball(0.035, [-s * (0.2 + (i % 3) * 0.26), 0.35 + Math.floor(i / 3) * 0.45, 0.045], gold, { seg: 5 })
    })
    solid(p, s * 1.15, -0.1, 0.14, 0.9)
    lantern(p, s * 1.62, Y + 1.5, 0.92, { r: 0.25, cord: 0.34, power: 1.3, reach: 4.4 })
    plant(p, s * 2.05, 0, 1.0, { size: 1.5, pot: '#5f7f8a' })
  }
  p.box([2.8, 0.17, 0.2], [0, Y + 1.93, 0.45], pillar, { b: 0.02 })
  p.box([2.8, 0.1, 0.26], [0, Y + 2.08, 0.45], teal, { b: 0.01 })
  for (let i = 0; i < 9; i++) p.ball(0.035, [-1.2 + i * 0.3, Y + 2.13, 0.59], gold, { seg: 5 })
  p.box([1.25, 0.4, 0.07], [0, Y + 1.62, 0.6], darkWood, { b: 0.02 })
  p.text('PETER', 0.2, [0, Y + 1.72, 0.65], '#f2c14a', { fat: 0.15 })
  p.at([0, 0, 0.45], 0, () => sweptRoof(p, 2.0, 1.0, 0.72, { y: Y + 2.26, flare: 0.26, gap: 0.26, thick: 0.05 }))

  // The yard: blossom, a stone table, pots and two lanterns on posts.
  blossom(p, -2.85, Y, -0.95)
  p.cyl([0.2, 0.26, 0.42], [2.6, Y, -1.05], '#b7aa92', { seg: 10 })
  p.cyl([0.55, 0.55, 0.08], [2.6, Y + 0.42, -1.05], '#cabda5', { seg: 16, b: 0.02 })
  teaSet(p, 2.6, Y + 0.5, -1.05)
  post(p, 2.6, -1.05, 0.5)
  for (const [x, z] of [[1.75, -1.05], [3.45, -1.05]]) stool(p, x, Y, z, '#b7aa92')
  for (const s of [-1, 1]) {
    p.box([0.09, 1.25, 0.09], [s * 1.25, Y, -1.95], darkWood, { b: 0.01 })
    p.box([0.34, 0.34, 0.34], [s * 1.25, Y + 1.2, -1.95], '#ffd690', { b: 0.03, ...glow(1.7) })
    p.prism([[-0.3, 0], [0.3, 0], [0, 0.2]], 0.56, [s * 1.25, Y + 1.54, -1.95], slate, { b: 0.01 })
    const at = spotOf(p, s * 1.25, Y + 1.35, -1.95)
    lamp(at.x, at.y, at.z, { power: 1.1, reach: 3.6, size: 0.2 })
    post(p, s * 1.25, -1.95, 0.12)
  }
  for (const [x, z, s] of [[-3.8, 0.05, 1.1], [3.75, 0.0, 1.2], [3.7, -2.3, 1], [-3.75, -2.35, 1.1]]) plant(p, x, Y, z, { size: s })

  // The hall: floor, far walls with timber, and low sills on your side.
  p.box([8.4, 0.14, 5.2], [0, Y, -5.35], '#b8aa90', { b: 0.02 })
  p.box([8.0, 0.02, 3.95], [0, H, -5.78], '#97603b', { b: 0 })
  for (let i = 0; i < 13; i++) p.box([8.0, 0.006, 0.02], [0, H + 0.018, -7.6 + i * 0.305], '#6f4428', { b: 0 })
  const tall = 2.2
  p.box([8.4, tall, 0.18], [0, H, -7.85], plaster, { b: 0 })
  p.box([0.18, tall, 4.1], [-4.1, H, -5.85], plaster, { b: 0 })
  p.box([8.42, 0.12, 0.24], [0, H + tall, -7.85], darkWood, { b: 0.02 })
  p.box([0.24, 0.12, 4.2], [-4.1, H + tall, -5.85], darkWood, { b: 0.02 })
  p.box([8.2, 0.12, 0.06], [0, H + 1.72, -7.74], wood, { b: 0 })
  p.box([0.06, 0.12, 4], [-3.98, H + 1.72, -5.85], wood, { b: 0 })
  for (const x of [-3.98, -1.35, 1.35, 3.98]) p.box([0.13, tall, 0.13], [x, H, -7.72], pillar, { b: 0.015 })
  for (const z of [-5.75, -3.85]) p.box([0.13, tall, 0.13], [-3.98, H, z], pillar, { b: 0.015 })
  for (const s of [-1, 1]) p.box([3.2, 0.3, 0.16], [s * 2.5, H, -3.75], red, { b: 0.02 })
  p.box([0.16, 0.3, 4.2], [4.1, H, -5.8], red, { b: 0.02 })
  wall(p, 0, -7.85, 8.4, 0.2)
  wall(p, -4.1, -5.8, 0.2, 4.2)
  wall(p, 4.1, -5.8, 0.2, 4.2)
  wall(p, -2.5, -3.75, 3.2, 0.2)
  wall(p, 2.5, -3.75, 3.2, 0.2)
  for (const x of [-3.9, -1.35, 1.35, 3.9]) p.cyl([0.17, 0.15, 0.12], [x, H, -2.98], '#b9ac94', { seg: 9 }), post(p, x, -2.98, 0.14)

  // Scrolls over a long side table.
  scroll(p, 0, H + 0.85, -7.7, 1.15, 1.05, hills(p))
  scroll(p, -0.98, H + 0.8, -7.7, 0.4, 1.1, bamboo(p))
  scroll(p, 0.98, H + 0.8, -7.7, 0.4, 1.1, bamboo(p))
  table(p, 0, H, -7.35, 2.3, 0.42, { tall: 0.62 })
  p.lathe([[0, 0], [0.09, 0], [0.15, 0.15], [0.07, 0.3], [0.09, 0.36]], [-0.75, H + 0.62, -7.35], '#3f6f9a', { seg: 9 })
  for (let i = 0; i < 9; i++) p.ball(0.045, [-0.75 + Math.sin(i * 2.4) * (0.06 + i * 0.022), H + 1.05 + i * 0.045, -7.35 + Math.cos(i * 2.4) * 0.09], '#f3a7b2', { seg: 5, rough: 1 })
  // One of my watches, on a stand.
  p.box([0.2, 0.05, 0.16], [0.72, H + 0.62, -7.33], wood, { b: 0.01 })
  p.ring([0.13, 0.03], [0.72, H + 0.83, -7.33], '#6b3a22', { seg: 14, sides: 5, rot: [PI / 2, 0, 0] })
  p.cyl([0.1, 0.1, 0.04], [0.72, H + 0.87, -7.24], '#fbf3e0', { seg: 12, rot: [PI / 2, 0, 0], b: 0.01 })
  floorLamp(p, -1.75, H, -7.35)
  floorLamp(p, 1.75, H, -7.35)
  // Soft light from above. Its lanterns hang from the roof, so they leave with it.
  for (const [x, z] of [[-2.7, -5.6], [0.4, -5.2], [3.0, -5.6]]) {
    const at = spotOf(p, x, H + 1.9, z)
    lamp(at.x, at.y, at.z, { power: 0.8, reach: 3.6, size: 0 })
  }

  // Tea in the middle of the room.
  rug(p, 1.0, H + 0.02, -5.55, 3.4, 2.3, ['#8c2f24', '#e0c08a', '#2f4f73', '#36597f'])
  for (const [x, z] of [[1, -5.55], [-0.1, -5.55], [2.1, -5.55]]) p.cyl([0.28, 0.28, 0.008], [x, H + 0.05, z], '#d9b26a', { seg: 8, b: 0 })
  table(p, 1.0, H + 0.04, -5.55, 1.5, 0.85, { tall: 0.46 })
  teaSet(p, 1.1, H + 0.5, -5.5)
  p.box([0.13, 0.16, 0.13], [0.52, H + 0.5, -5.7], '#ffd98f', { b: 0.01, ...glow(2.2) })
  const at = spotOf(p, 0.52, H + 0.7, -5.7)
  lamp(at.x, at.y, at.z, { power: 0.7, reach: 2.6, size: 0.12 })
  for (const [x, z] of [[-0.15, -5.55], [2.15, -5.55], [1.0, -6.45]]) stool(p, x, H + 0.03, z)

  // My desk by the wall: brushes, paper, and a laptop that is still on.
  p.at([-3.5, 0, -5.05], PI / 2, () => {
    table(p, 0, H, 0, 1.6, 0.66, { tall: 0.54, tone: wood })
    p.box([0.5, 0.025, 0.34], [-0.1, H + 0.54, 0.04], '#b9bfc6', { b: 0 })
    p.box([0.5, 0.33, 0.025], [-0.1, H + 0.56, -0.15], '#8a9098', { b: 0, rot: [-0.25, 0, 0] })
    p.box([0.45, 0.28, 0.01], [-0.1, H + 0.585, -0.133], '#8fd0ff', { b: 0, rot: [-0.25, 0, 0], ...glow(1.5) })
    p.cyl([0.06, 0.07, 0.16], [0.42, H + 0.54, -0.12], '#3f7f6a', { seg: 8, b: 0.01 })
    for (const k of [-1, 0, 1]) p.rod([[0.42 + k * 0.02, H + 0.62, -0.12], [0.42 + k * 0.06, H + 0.84, -0.1 + k * 0.03]], 0.011, darkWood, { sides: 4 })
    p.box([0.42, 0.012, 0.3], [0.42, H + 0.54, 0.14], '#f8f0dc', { b: 0 })
    p.box([0.42, 0.06, 0.42], [-0.1, H + 0.36, 0.66], wood, { b: 0.015 })
    for (const s of [-1, 1]) for (const t of [-1, 1]) p.box([0.045, 0.36, 0.045], [-0.1 + s * 0.17, H, 0.66 + t * 0.17], wood, { b: 0 })
    p.box([0.42, 0.42, 0.045], [-0.1, H + 0.42, 0.85], wood, { b: 0.01 })
  })
  const screen = spotOf(p, -3.3, H + 0.75, -4.95)
  lamp(screen.x, screen.y, screen.z, { tone: '#8fc4ff', power: 0.35, reach: 1.6, size: 0 })
  // Shelf with uneven boxes for vases, books and a trophy.
  p.at([-3.82, H, -6.75], PI / 2, () => {
    p.box([1.5, 1.6, 0.05], [0, 0, -0.14], '#8a5a38', { b: 0 })
    for (const x of [-0.75, 0.75]) p.box([0.06, 1.6, 0.34], [x, 0, 0], darkWood, { b: 0 })
    for (const [x, y, w] of [[0, 0, 1.5], [0, 1.56, 1.5], [-0.3, 0.42, 0.9], [0.45, 0.62, 0.6], [-0.4, 0.86, 0.7], [0.32, 1.08, 0.86]]) p.box([w, 0.05, 0.34], [x, y, 0], darkWood, { b: 0 })
    for (const [x, y, h] of [[0.15, 0.05, 1.03], [-0.05, 0.9, 0.66]]) p.box([0.05, h, 0.34], [x, y, 0], darkWood, { b: 0 })
    books(p, -0.32, 0.47, 0, 0.72)
    books(p, 0.42, 1.13, 0, 0.56)
    for (const [x, y, c] of [[-0.42, 0.05, '#3f6f9a'], [0.45, 0.67, '#b4552f'], [-0.42, 0.91, '#e9dcc2'], [0.45, 0.05, '#5f8a6a']]) p.lathe([[0, 0], [0.07, 0], [0.12, 0.12], [0.05, 0.24], [0.07, 0.28]], [x, y, 0], c, { seg: 8 })
  })
  solid(p, -3.82, -6.75, 0.4, 1.6)

  // Daybed with cushions, a folding screen behind it, and what I play with.
  p.box([1.0, 0.3, 2.0], [3.4, H, -5.15], darkWood, { b: 0.03 })
  p.box([0.9, 0.12, 1.9], [3.4, H + 0.3, -5.15], '#c98f3a', { b: 0.04 })
  for (const [z, c] of [[-5.85, '#8c2f24'], [-4.5, '#2f4f73']]) p.box([0.5, 0.18, 0.34], [3.5, H + 0.4, z], c, { b: 0.07 })
  solid(p, 3.4, -5.15, 1.0, 2.0)
  for (let i = 0; i < 4; i++) p.at([2.55 + i * 0.4, H, -6.95 + (i % 2) * 0.16], i % 2 ? 0.45 : -0.45, () => lattice(p, 0, 0.1, 0, 0.36, 1.25, { frame: darkWood, k: 0.5, step: 0.17 }))
  solid(p, 3.15, -6.87, 1.7, 0.4)
  p.at([-2.55, H + 0.98, -7.68], 0.5, () => {
    p.ring([0.17, 0.018], [0, 0.42, 0.02], '#c8432f', { seg: 14, sides: 4, rot: [PI / 2, 0, 0] })
    p.box([0.31, 0.31, 0.008], [0, 0.265, 0.02], '#f3ecdc', { b: 0 })
    p.rod([[0, 0.25, 0.02], [0, -0.22, 0.02]], 0.016, darkWood, { sides: 5 })
  })
  for (const [x, turn] of [[1.2, 0.3], [1.42, 0.1]]) p.at([x, H + 0.02, -4.1], turn, () => (p.box([0.12, 0.1, 0.28], [0, 0, 0], '#e8b437', { b: 0.03 }), p.box([0.125, 0.03, 0.29], [0, 0, 0], '#2b2a2c', { b: 0.01 })))
  p.lathe([[0.1, 0], [0.13, 0.1], [0.11, 0.24]], [1.72, H + 0.02, -4.12], '#4a3fe0', { seg: 8 })
  plant(p, -2.2, H, -4.2, { size: 1.15, pot: '#b4552f' })
  // A cat, asleep on the rug.
  p.ball([0.2, 0.11, 0.15], [-0.45, H + 0.14, -4.75], '#d98a3e', { seg: 9 })
  p.ball(0.085, [-0.28, H + 0.17, -4.65], '#d98a3e', { seg: 8 })
  for (const s of [-1, 1]) p.lathe([[0.03, 0], [0, 0.06]], [-0.28 + s * 0.045, H + 0.235, -4.65], '#d98a3e', { seg: 4 })
  p.rod([[-0.62, H + 0.1, -4.72], [-0.66, H + 0.08, -4.56], [-0.5, H + 0.07, -4.52]], 0.03, '#b96f2c', { sides: 5 })
}

// What melts away: the roof, the front with its doors, the wall on your side, and the lanterns under the eaves.
function lid(p) {
  const tall = 2.2
  for (const x of [-3.9, -1.35, 1.35, 3.9]) p.cyl([0.12, 0.11, tall], [x, H + 0.1, -2.98], pillar, { seg: 9 })
  // Front: lattice doors on both sides of the way in.
  for (const x of [-3.4, -2.55, -1.7, 1.7, 2.55, 3.4]) {
    lattice(p, x, H + 0.72, -3.75, 0.68, 1.1)
    p.box([0.76, 0.42, 0.1], [x, H + 0.26, -3.75], '#8c2c1e', { b: 0.015 })
    p.box([0.5, 0.22, 0.12], [x, H + 0.36, -3.74], gold, { b: 0.01 })
  }
  for (const x of [-3.98, -2.98, -2.12, -0.95, 0.95, 2.12, 2.98, 3.98]) p.box([0.14, tall, 0.16], [x, H, -3.75], pillar, { b: 0.015 })
  p.box([8.3, 0.36, 0.16], [0, H + 1.86, -3.75], red, { b: 0.01 })
  // The side wall.
  p.box([0.18, tall, 4.2], [4.1, H, -5.8], red, { b: 0 })
  p.box([0.24, 0.24, 4.3], [4.1, H, -5.8], '#a89a82', { b: 0.02 })
  for (const z of [-6.85, -5.1]) p.at([4.2, H + 0.85, z], PI / 2, () => lattice(p, 0, 0, 0, 0.95, 0.85, { frame: darkWood }))
  // Painted beams under the eaves.
  p.box([8.6, 0.2, 0.2], [0, H + tall - 0.12, -2.98], pillar, { b: 0.015 })
  p.box([8.7, 0.12, 0.3], [0, H + tall + 0.06, -2.98], teal, { b: 0.01 })
  p.box([0.3, 0.12, 5.1], [4.2, H + tall + 0.06, -5.4], teal, { b: 0.01 })
  for (let i = 0; i < 20; i++) p.box([0.12, 0.1, 0.36], [-4.18 + i * 0.44, H + tall + 0.17, -2.85], i % 2 ? gold : teal, { b: 0 })
  for (let i = 0; i < 12; i++) p.box([0.36, 0.1, 0.12], [4.28, H + tall + 0.17, -7.85 + i * 0.44], i % 2 ? gold : teal, { b: 0 })
  p.at([0, 0, -5.45], 0, () => sweptRoof(p, 5.0, 3.15, 1.95, { y: H + tall + 0.3 }))
  for (const x of [-2.62, 0, 2.62]) lantern(p, x, H + 1.55, -2.6, { r: 0.22, cord: 0.5, power: 1, reach: 3.8 })
  // Light that comes through the paper.
  for (const x of [-2.5, 2.5]) {
    const at = spotOf(p, x, H + 1.1, -3.3)
    lamp(at.x, at.y, at.z, { power: 0.7, reach: 2.4, size: 0 })
  }
  const east = spotOf(p, 4.5, H + 1.1, -5.9)
  lamp(east.x, east.y, east.z, { power: 0.8, reach: 2.6, size: 0 })
}

export const parts = { keep: (p) => p.at([X, 0, 0], 0, () => keep(p)), lid: (p) => p.at([X, 0, 0], 0, () => lid(p)) }
// Nobody walks through the sides of the plinth.
export const plinth = () => {
  for (const s of [-1, 1]) block(X + s * 1.62, 1.17, 0.34, 0.95)
}
