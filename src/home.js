// Peter's house: a small Chinese courtyard home in the middle of a modern city.
// A gate, a yard, and a hall whose roof melts away when you step in. x is measured from the middle of the home, z is the city's own.
import { row, set } from './furniture.js'
import { cream, darkWood, floorLamp, glow, gold, lampAt, lantern, lattice, plant, post, red, rug, solid, table, teaSet, wall, wood } from './kit.js'
import { rooms } from './rooms.js'
import { sheet } from './shapes.js'
import { block, decks } from './world.js'

const PI = Math.PI
const X = -5.4, Y = 0.42, H = 0.56 // the middle, how high the yard lies, and the hall
const TALL = 2.2
// Shiny lacquer: a green roof, red walls and black wood, with golden lines.
const tile = '#3cc094', slate = '#1c8462', stone = '#3a2230', plaster = '#f6e8cc', pillar = '#d83a26', door = '#c22f1f', teal = '#2f9f8a'

// A golden frame painted on a wall at z = 0, w wide and h high.
function lined(p, x, y, w, h) {
  const line = { b: 0, rough: 0.25 }
  for (const s of [-1, 1]) p.box([0.035, h, 0.02], [x + (s * w) / 2, y, 0], gold, line), p.box([w + 0.035, 0.035, 0.02], [x, y + (s > 0 ? h : 0), 0], gold, line)
  for (const s of [-1, 1]) for (const e of [0, 1]) p.ball([0.07, 0.07, 0.025], [x + (s * (w - 0.3)) / 2, y + 0.15 + e * (h - 0.3), 0], gold, { seg: 8, rough: 0.25 })
}

// The stone steps up to the gate, the raised yard, and the hall one step above it.
decks.push((x, z) => {
  const u = Math.abs(x - X)
  if (u < 1.45 && z >= 0.72 && z < 1.62) return (Y * (1.62 - z)) / 0.9
  if (u > 4.35 || z < -8.05 || z > 0.72) return
  return z < -2.75 ? H : Y
})

// A tiled roof that swings up at its corners. w and d are half its width and depth, h is how high it rises from y.
function sweptRoof(p, w, d, h, { y = 0, flare = 0.42, gap = 0.34, thick = 0.075 } = {}) {
  const flat = w - d
  const top = (x, z) => {
    const t = Math.min(1, Math.max(Math.abs(z) / d, (Math.abs(x) - flat) / d, 0))
    return y + h * (0.32 * (1 - t) + 0.68 * (1 - t) ** 1.9) + flare * (Math.abs(x) / w) ** 6 * (Math.abs(z) / d) ** 4
  }
  p.box([w * 2 - 0.3, 0.12, d * 2 - 0.3], [0, y - 0.12, 0], '#8c3f2c', { b: 0.05 })
  for (const s of [-1, 1]) {
    const steps = Array.from({ length: 9 }, (_, k) => k / 8)
    p.add(sheet(steps.map((t) => Array.from({ length: 13 }, (_, i) => (i / 6 - 1) * (flat + t * d)).map((x) => [x, top(x, t * d), s * t * d]))), [0, 0, 0], slate, { rough: 0.5 })
    p.add(sheet(steps.map((t) => Array.from({ length: 9 }, (_, i) => (i / 4 - 1) * t * d).map((z) => [s * (flat + t * d), top(flat + t * d, z), z]))), [0, 0, 0], slate, { rough: 0.5 })
    // Rows of round tiles run down each slope, and each one ends in a round button.
    const line = (spot, from) => {
      if (from > 0.93) return
      p.rod(Array.from({ length: 6 }, (_, i) => spot(from + ((1.01 - from) * i) / 5)), thick, tile, { sides: 7, rough: 0.2 })
      p.ball(thick * 1.3, spot(1.02), slate, { seg: 8, rough: 0.2 })
    }
    for (let a = gap / 2; a < w; a += gap) for (const x of [-a, a]) line((t) => [x, top(x, t * d) + 0.02, s * t * d], Math.max(0, (a - flat) / d))
    for (let a = gap / 2; a < d; a += gap) for (const z of [-a, a]) line((t) => [s * (flat + t * d), top(flat + t * d, z) + 0.02, z], a / d)
    // The four corner ridges end in a small curl.
    for (const e of [-1, 1]) {
      const curl = [0, 0.25, 0.5, 0.75, 0.95, 1.05, 1.09].map((t) => [e * (flat + t * d), top(flat + Math.min(t, 1) * d, Math.min(t, 1) * d) + 0.08 + Math.max(0, t - 0.9) * 1.3, s * t * d])
      p.rod(curl, thick * 1.5, gold, { sides: 9, rough: 0.2 })
      p.ball(thick * 1.9, curl.at(-1), gold, { seg: 10, rough: 0.35 })
    }
  }
  p.box([flat * 2 + 0.36, 0.2 * (0.6 + thick * 6), 0.22], [0, y + h - 0.03, 0], gold, { b: 0.08, rough: 0.2 })
  for (const s of [-1, 1]) p.rod([[0.02, 0.1], [0.2, 0.2], [0.27, 0.4], [0.16, 0.5], [0.08, 0.42]].map(([a, b]) => [s * (flat + a * (0.4 + thick * 9)), y + h + b * (0.4 + thick * 9), 0]), thick * 1.4, gold, { sides: 9, rough: 0.2 })
}

// A little tile roof along the top of a wall, from one end to the other.
function coping(p, x0, z0, x1, z1, y) {
  const long = Math.hypot(x1 - x0, z1 - z0)
  p.at([(x0 + x1) / 2, y, (z0 + z1) / 2], Math.atan2(x1 - x0, z1 - z0), () => {
    p.prism([[-0.27, 0], [0.27, 0], [0, 0.21]], long, [0, 0, 0], slate, { b: 0.03 })
    const n = Math.round(long / 0.29)
    for (let i = 0; i < n; i++) p.rod([[-0.28, 0.035, 0], [0, 0.235, 0], [0.28, 0.035, 0]].map(([a, b]) => [a, b, -long / 2 + ((i + 0.5) * long) / n]), 0.062, tile, { sides: 7, rough: 0.2 })
    p.rod([[0, 0.27, -long / 2], [0, 0.27, long / 2]], 0.08, slate, { sides: 9, rough: 0.2 })
  })
}

const scroll = (p, x, y, z, w, h, picture) => {
  p.box([w + 0.14, h, 0.03], [x, y, z], '#b08a58', { b: 0.01 })
  p.box([w, h - 0.34, 0.02], [x, y + 0.17, z + 0.016], '#fdf5e2', { b: 0 })
  for (const at of [0, h]) {
    p.rod([[x - w / 2 - 0.1, y + at, z + 0.03], [x + w / 2 + 0.1, y + at, z + 0.03]], 0.04, darkWood, { sides: 9 })
    for (const s of [-1, 1]) p.ball(0.055, [x + s * (w / 2 + 0.16), y + at, z + 0.03], gold, { seg: 9, rough: 0.35 })
  }
  p.at([x, y + 0.17, z + 0.03], 0, () => picture(h - 0.34))
}
const hills = (p) => (h) => {
  const hill = (x, w, tall, tone) => p.prism([[x - w / 2, 0], [x + w / 2, 0], [x + w * 0.12, tall * 0.8], [x, tall], [x - w * 0.1, tall * 0.86]], 0.012, [0, 0.04, 0], tone, { b: 0 })
  p.cyl([0.11, 0.11, 0.012], [0.28, h - 0.24, 0], '#e0503a', { seg: 20, rot: [PI / 2, 0, 0], b: 0 })
  hill(-0.14, 0.62, h * 0.6, '#b4c6c4')
  hill(0.2, 0.56, h * 0.42, '#86a8a4')
  hill(-0.28, 0.4, h * 0.28, '#4f7f7c')
}
const bamboo = (p) => (h) => {
  for (const [x, lean] of [[-0.08, 0.05], [0.07, -0.04]]) p.rod([[x, 0.03, 0], [x + lean, h - 0.1, 0]], 0.016, '#4f8a62', { sides: 5 })
  for (let i = 0; i < 7; i++) p.ball([0.085, 0.022, 0.006], [i % 2 ? 0.09 : -0.1, 0.2 + (i * (h - 0.4)) / 7, 0], '#6aa872', { seg: 8, rot: [0, 0, i % 2 ? 0.6 : 2.5] })
}
const vase = (p, x, y, z, tone, s = 1) => p.lathe([[0, 0], [0.08, 0], [0.13, 0.08], [0.13, 0.17], [0.06, 0.28], [0.08, 0.34], [0.06, 0.34]].map(([r, h]) => [r * s, h * s]), [x, y, z], tone, { seg: 16, rough: 0.35 })

// A tree in a round bed, full of blossom.
function blossom(p, x, y, z) {
  const bark = '#7a4a3a'
  p.lathe([[0.62, 0], [0.7, 0.08], [0.7, 0.26], [0.62, 0.32], [0.54, 0.3], [0.5, 0.22], [0, 0.24]], [x, y, z], stone, { seg: 26, rough: 0.8 })
  p.lathe([[0.5, 0], [0, 0.07]], [x, y + 0.22, z], '#7fae58', { seg: 18, rough: 1 })
  p.rod([[x, y + 0.2, z], [x + 0.08, y + 0.7, z], [x - 0.12, y + 1.15, z + 0.05], [x + 0.1, y + 1.6, z]], 0.1, bark, { sides: 9 })
  p.rod([[x - 0.02, y + 0.95, z], [x + 0.42, y + 1.35, z + 0.2]], 0.06, bark, { sides: 7 })
  p.rod([[x - 0.08, y + 1.1, z], [x - 0.5, y + 1.45, z - 0.15]], 0.06, bark, { sides: 7 })
  for (const [a, b, c, s] of [[0.1, 1.9, 0, 0.5], [0.56, 1.58, 0.22, 0.36], [-0.56, 1.64, -0.16, 0.39], [-0.18, 1.62, 0.4, 0.32], [0.25, 1.72, -0.38, 0.35]]) p.ball([s, s * 0.92, s], [x + a, y + b, z + c], '#ee92aa', { seg: 18, tip: '#ffdfe6', low: 0.86, rough: 1 })
  // Fallen petals.
  for (let i = 0; i < 9; i++) p.ball([0.045, 0.012, 0.03], [x + Math.cos(i * 2.4) * (0.75 + (i % 4) * 0.12), y + 0.03, z + Math.sin(i * 2.4) * (0.75 + (i % 3) * 0.14)], '#f7b8c6', { seg: 6 })
  post(p, x, z, 0.66)
}

// What stays when the roof is gone: floors, the far walls, low sills on your side, and everything in the rooms.
function keep(p, k) {
  // Plinth, steps and yard.
  p.box([8.7, Y, 8.77], [0, 0, -3.665], stone, { b: 0.09, rough: 0.2 })
  p.box([8.74, 0.04, 8.81], [0, Y - 0.12, -3.665], gold, { b: 0.015, rough: 0.25 })
  p.of('wood', () => {
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) p.box([0.86, 0.03, 0.74], [-3.68 + i * 0.92, Y - 0.012, -2.35 + j * 0.8], (i + j) % 2 ? '#eec48a' : '#c98d52', { b: 0.014, rough: 0.5 })
  })
  for (let i = 0; i < 3; i++) p.box([2.9, 0.15, 0.34], [0, 0.27 - i * 0.14, 0.88 + i * 0.29], pillar, { b: 0.05, rough: 0.22 })
  for (const s of [-1, 1]) p.prism([[0.72, 0], [1.68, 0], [1.68, 0.1], [0.72, Y + 0.1]], 0.24, [s * 1.57, 0, 0], stone, { rot: [0, -PI / 2, 0], b: 0.05, rough: 0.2 }), p.ball(0.14, [s * 1.57, 0.2, 1.6], gold, { seg: 14, rough: 0.2 })

  // Yard walls. The two on your side are low, so you look over them.
  const yardWall = (x0, z0, x1, z1) => {
    const [w, d] = [Math.abs(x1 - x0) || 0.24, Math.abs(z1 - z0) || 0.24]
    p.box([w, 1.1, d], [(x0 + x1) / 2, Y, (z0 + z1) / 2], red, { b: 0.04, rough: 0.22 })
    p.box([w + 0.1, 0.2, d + 0.1], [(x0 + x1) / 2, Y, (z0 + z1) / 2], '#c2b49c', { b: 0.05, rough: 0.8 })
    coping(p, x0, z0, x1, z1, Y + 1.08)
    wall(p, (x0 + x1) / 2, (z0 + z1) / 2, w, d)
  }
  yardWall(-4.2, 0.45, -1.35, 0.45)
  yardWall(1.35, 0.45, 4.2, 0.45)
  yardWall(4.2, 0.56, 4.2, -2.8)
  yardWall(-4.2, 0.56, -4.2, -2.8)
  p.at([4.33, Y, -1.1], PI / 2, () => { for (const x of [-0.72, 0.72]) lined(p, x, 0.3, 1.2, 0.62) })
  // A round window with a pattern in the front wall, on each side of the gate.
  for (const x of [-2.75, 2.75]) p.at([x, Y + 0.64, 0.58], 0, () => {
    lined(p, 0, -0.38, 2.3, 0.72)
    p.cyl([0.3, 0.3, 0.03], [0, 0, -0.01], '#ffd58e', { seg: 28, rot: [PI / 2, 0, 0], b: 0, ...glow(0.7) })
    p.ring([0.31, 0.05], [0, 0, 0.02], cream, { seg: 28, sides: 8, rot: [PI / 2, 0, 0] })
    for (const a of [0, PI / 2, PI / 4, -PI / 4]) p.box([0.6, 0.035, 0.03], [Math.sin(a) * 0.0175, -Math.cos(a) * 0.0175, 0.025], darkWood, { b: 0, rot: [0, 0, a] })
    p.ball([0.09, 0.09, 0.03], [0, 0, 0.03], gold, { seg: 12, rough: 0.35 })
  })

  // Gate: two posts, open doors with gold studs and rings, a small roof and a name board.
  for (const s of [-1, 1]) {
    p.cyl([0.16, 0.15, 1.95], [s * 1.2, Y, 0.45], pillar, { seg: 16, rough: 0.4 })
    p.lathe([[0.2, 0], [0.26, 0.08], [0.24, 0.17], [0.16, 0.22]], [s * 1.2, Y, 0.45], '#d8ccb6', { seg: 18, rough: 0.8 })
    p.ring([0.16, 0.03], [s * 1.2, Y + 1.72, 0.45], gold, { seg: 18, sides: 7, rough: 0.35 })
    post(p, s * 1.2, 0.45, 0.17)
    p.at([s * 1.08, Y, 0.36], s * 1.36, () => {
      p.box([0.94, 1.6, 0.09], [-s * 0.47, 0.03, 0], door, { b: 0.035 })
      p.box([0.8, 1.44, 0.03], [-s * 0.47, 0.1, 0.045], '#b84232', { b: 0.013 })
      for (let i = 0; i < 9; i++) if (i !== 4) p.ball(0.045, [-s * (0.21 + (i % 3) * 0.26), 0.35 + Math.floor(i / 3) * 0.45, 0.07], gold, { seg: 9, rough: 0.35 })
      p.ball([0.07, 0.07, 0.035], [-s * 0.72, 0.82, 0.07], gold, { seg: 12, rough: 0.35 })
      p.ring([0.075, 0.018], [-s * 0.72, 0.74, 0.1], gold, { seg: 16, sides: 6, rot: [PI / 2, 0, 0], rough: 0.35 })
    })
    solid(p, s * 1.15, -0.1, 0.14, 0.9)
    lantern(p, s * 1.62, Y + 1.46, 0.95, { r: 0.28, cord: 0.36, power: 1.3, reach: 4.4 })
    plant(p, s * 2.1, 0, 1.02, { size: 1.45, pot: '#5f86a8' })
  }
  p.box([2.85, 0.2, 0.26], [0, Y + 1.92, 0.45], pillar, { b: 0.06, rough: 0.4 })
  p.box([2.95, 0.13, 0.32], [0, Y + 2.1, 0.45], teal, { b: 0.05 })
  for (let i = 0; i < 9; i++) p.ball(0.045, [-1.24 + i * 0.31, Y + 2.165, 0.62], gold, { seg: 8, rough: 0.35 })
  p.box([1.36, 0.46, 0.1], [0, Y + 1.6, 0.6], darkWood, { b: 0.045 })
  p.box([1.24, 0.34, 0.03], [0, Y + 1.66, 0.65], '#2f3a5a', { b: 0.013 })
  p.text('PETER', 0.21, [0, Y + 1.725, 0.68], '#ffd15a', { fat: 0.15, ...glow(0.5) })
  p.at([0, 0, 0.45], 0, () => sweptRoof(p, 2.05, 1.05, 0.72, { y: Y + 2.32, flare: 0.28, gap: 0.3, thick: 0.064 }))

  // The yard: blossom, a stone table, pots and two lanterns on posts.
  blossom(p, -2.85, Y, -0.95)
  p.lathe([[0.3, 0], [0.2, 0.08], [0.18, 0.34], [0.3, 0.42]], [2.6, Y, -1.05], '#c9bba4', { seg: 20, rough: 0.8 })
  p.cyl([0.58, 0.58, 0.1], [2.6, Y + 0.4, -1.05], '#ddd0ba', { seg: 28, b: 0.048, rough: 0.22 })
  teaSet(p, 2.6, Y + 0.5, -1.05)
  post(p, 2.6, -1.05, 0.5)
  for (const x of [1.72, 3.48]) p.lathe([[0.15, 0], [0.2, 0.1], [0.2, 0.28], [0.16, 0.38], [0, 0.39]], [x, Y, -1.05], '#6a9ab8', { seg: 18, rough: 0.35 }), p.ring([0.2, 0.016], [x, Y + 0.19, -1.05], cream, { seg: 20, sides: 5 })
  for (const s of [-1, 1]) {
    p.box([0.12, 1.25, 0.12], [s * 1.25, Y, -1.95], darkWood, { b: 0.04 })
    p.box([0.36, 0.36, 0.36], [s * 1.25, Y + 1.2, -1.95], '#ffd690', { b: 0.06, ...glow(1.7) })
    for (const a of [-1, 1]) for (const b of [-1, 1]) p.box([0.05, 0.38, 0.05], [s * 1.25 + a * 0.17, Y + 1.19, -1.95 + b * 0.17], darkWood, { b: 0.02 })
    p.lathe([[0.34, 0], [0.34, 0.05], [0.12, 0.2], [0, 0.22]], [s * 1.25, Y + 1.56, -1.95], slate, { seg: 4, turn: PI / 4, rough: 0.2 })
    p.ball(0.055, [s * 1.25, Y + 1.82, -1.95], gold, { seg: 9, rough: 0.35 })
    lampAt(p, s * 1.25, Y + 1.35, -1.95, { power: 1.1, reach: 3.6, size: 0.2 })
    post(p, s * 1.25, -1.95, 0.12)
  }
  for (const [x, z, s, c] of [[-3.75, 0.0, 1.05, '#c8603a'], [3.72, -0.05, 1.15, '#5f86a8'], [3.7, -2.25, 1, '#c8603a'], [-3.72, -2.3, 1.1, '#5f86a8']]) plant(p, x, Y, z, { size: s, pot: c })

  // The hall: floor boards, far walls with timber, and low sills on your side.
  p.box([8.4, 0.14, 5.2], [0, Y, -5.35], '#c6b698', { b: 0.05, rough: 0.8 })
  for (let i = 0; i < 13; i++) {
    const cut = ((i * 5) % 7) - 3
    for (const [a, b, t] of [[-4, cut, i % 2], [cut, 4, (i + 1) % 2]]) p.box([b - a - 0.02, 0.03, 0.285], [(a + b) / 2, H - 0.014, -7.6 + i * 0.302], t ? '#b87848' : '#ac6d40', { b: 0.01, rough: 0.4 })
  }
  p.box([8.4, TALL, 0.18], [0, H, -7.85], plaster, { b: 0.03, rough: 0.8 })
  p.box([0.18, TALL, 4.1], [-4.1, H, -5.85], plaster, { b: 0.03, rough: 0.8 })
  p.box([8.46, 0.14, 0.3], [0, H + TALL - 0.02, -7.85], darkWood, { b: 0.055 })
  p.box([0.3, 0.14, 4.24], [-4.1, H + TALL - 0.02, -5.85], darkWood, { b: 0.055 })
  p.box([8.2, 0.12, 0.08], [0, H + 1.78, -7.74], wood, { b: 0.035 })
  p.box([0.08, 0.12, 4], [-3.98, H + 1.78, -5.85], wood, { b: 0.035 })
  p.box([8.2, 0.12, 0.08], [0, H, -7.74], wood, { b: 0.035 })
  p.box([0.08, 0.12, 4], [-3.98, H, -5.85], wood, { b: 0.035 })
  for (const x of [-3.98, -1.35, 1.35, 3.98]) p.cyl([0.1, 0.1, TALL], [x, H, -7.72], pillar, { seg: 12, rough: 0.4 })
  for (const z of [-5.75, -3.85]) p.cyl([0.1, 0.1, TALL], [-3.98, H, z], pillar, { seg: 12, rough: 0.4 })
  for (const s of [-1, 1]) p.box([3.2, 0.3, 0.22], [s * 2.5, H, -3.75], red, { b: 0.08 })
  p.box([0.22, 0.3, 4.2], [4.1, H, -5.8], red, { b: 0.08 })
  wall(p, 0, -7.85, 8.4, 0.2)
  wall(p, -4.1, -5.8, 0.2, 4.2)
  wall(p, 4.1, -5.8, 0.2, 4.2)
  wall(p, -2.5, -3.75, 3.2, 0.2)
  wall(p, 2.5, -3.75, 3.2, 0.2)
  for (const x of [-3.9, -1.35, 1.35, 3.9]) p.lathe([[0.17, 0], [0.22, 0.06], [0.2, 0.14], [0.14, 0.17]], [x, H, -2.98], '#d8ccb6', { seg: 16, rough: 0.8 }), post(p, x, -2.98, 0.14)

  // Scrolls over a long side table.
  scroll(p, 0, H + 0.82, -7.7, 1.15, 1.02, hills(p))
  scroll(p, -0.98, H + 0.8, -7.7, 0.36, 1.06, bamboo(p))
  scroll(p, 0.98, H + 0.8, -7.7, 0.36, 1.06, bamboo(p))
  table(p, 0, H, -7.35, 2.3, 0.44, { tall: 0.62 })
  vase(p, -0.75, H + 0.62, -7.35, '#4f86b8', 1.05)
  p.rod([[-0.75, H + 0.9, -7.35], [-0.7, H + 1.2, -7.33], [-0.84, H + 1.42, -7.33]], 0.016, darkWood, { sides: 5 })
  for (let i = 0; i < 9; i++) p.ball(0.055, [-0.75 + Math.sin(i * 2.4) * (0.05 + i * 0.016), H + 1.05 + i * 0.042, -7.35 + Math.cos(i * 2.4) * 0.08], i % 3 ? '#f7aebc' : '#ffe0e6', { seg: 8, rough: 1 })
  // One of my watches, on a stand.
  p.box([0.26, 0.06, 0.2], [0.72, H + 0.62, -7.33], wood, { b: 0.025 })
  p.ring([0.13, 0.036], [0.72, H + 0.84, -7.33], '#8a4a34', { seg: 18, sides: 7, rot: [PI / 2, 0, 0] })
  p.cyl([0.11, 0.11, 0.045], [0.72, H + 0.88, -7.25], gold, { seg: 18, rot: [PI / 2, 0, 0], b: 0.018, rough: 0.35 })
  p.cyl([0.085, 0.085, 0.01], [0.72, H + 0.88, -7.203], '#fffaf0', { seg: 16, rot: [PI / 2, 0, 0], b: 0, ...glow(0.3) })
  floorLamp(p, -1.75, H, -7.35)
  floorLamp(p, 1.75, H, -7.35)
  // Soft light from above. Its lanterns hang from the roof, so they leave with it.
  for (const [x, z] of [[-2.7, -5.6], [0.4, -5.2], [3.0, -5.6]]) lampAt(p, x, H + 1.9, z, { power: 0.8, reach: 3.6, size: 0 })

  // Tea in the middle of the room.
  rug(p, 1.0, H + 0.02, -5.6, 3.4, 2.4, ['#a83a2e', '#f0d08a', '#3f6a9a', '#4a7cae'])
  table(p, 1.0, H + 0.04, -5.55, 1.5, 0.85, { tall: 0.46 })
  teaSet(p, 1.1, H + 0.5, -5.5)
  p.box([0.15, 0.18, 0.15], [0.52, H + 0.5, -5.7], '#ffd98f', { b: 0.04, ...glow(2.2) })
  p.box([0.2, 0.035, 0.2], [0.52, H + 0.67, -5.7], darkWood, { b: 0.015 })
  lampAt(p, 0.52, H + 0.7, -5.7, { power: 0.7, reach: 2.6, size: 0.12 })
  for (const [x, z] of [[-0.15, -5.55], [2.15, -5.55], [1.0, -6.45]]) set(p, 'stool', x, H + 0.04, z, { tone: '#eab243' })
  k.guest(p, -0.15, -5.55, PI / 2, { y: H + 0.04, sit: 0.38, outfit: 'bun', talk: 1, cloth: '#5fb0b0', say: 'Tea? Sit down. The roof is only off so people can look in.' })
  k.guest(p, 2.15, -5.55, -PI / 2, { y: H + 0.04, sit: 0.38, outfit: 'glasses', cloth: '#f0b43c', say: 'Peter likes making watches. There is one on that table. Tick.' })

  // My desk by the wall: brushes, paper, and a laptop that is still on.
  p.at([-3.5, 0, -5.05], PI / 2, () => {
    table(p, 0, H, 0, 1.6, 0.66, { tall: 0.54, tone: wood })
    set(p, 'laptop', -0.15, H + 0.54, 0, { firm: false })
    p.lathe([[0, 0], [0.06, 0], [0.07, 0.16], [0.055, 0.16], [0, 0.05]], [0.5, H + 0.54, -0.16], '#3a8a7c', { seg: 12 })
    for (const s of [-1, 0, 1]) p.rod([[0.5 + s * 0.02, H + 0.6, -0.16], [0.5 + s * 0.06, H + 0.84, -0.14 + s * 0.03]], 0.013, darkWood, { sides: 5 }), p.ball([0.02, 0.035, 0.02], [0.5 + s * 0.064, H + 0.87, -0.137 + s * 0.032], cream, { seg: 6 })
    p.box([0.4, 0.014, 0.28], [0.45, H + 0.54, 0.13], '#fdf5e2', { b: 0 })
    set(p, 'chair', -0.15, H, 0.64, { turn: PI, tone: '#5a4fe8' })
  })
  lampAt(p, -3.3, H + 0.75, -4.95, { tone: '#8fc4ff', power: 0.35, reach: 1.6, size: 0 })
  // A shelf with uneven boxes for vases, books and a trophy.
  p.at([-3.82, H, -6.75], PI / 2, () => {
    p.box([1.5, 1.6, 0.05], [0, 0, -0.14], '#c08a56', { b: 0 })
    for (const x of [-0.75, 0.75]) p.box([0.08, 1.66, 0.36], [x, 0, 0], darkWood, { b: 0.03 })
    for (const [x, y, w] of [[0, 0, 1.5], [0, 1.56, 1.6], [-0.3, 0.42, 0.9], [0.45, 0.62, 0.6], [-0.4, 0.86, 0.7], [0.32, 1.08, 0.86]]) p.box([w, 0.06, 0.34], [x, y, 0], darkWood, { b: 0.022 })
    for (const [x, y, h] of [[0.15, 0.05, 1.03], [-0.05, 0.9, 0.66]]) p.box([0.06, h, 0.34], [x, y, 0], darkWood, { b: 0.02 })
    row(p, -0.32, 0.48, 0, 0.72, 0.3)
    row(p, 0.42, 1.14, 0, 0.56, 0.32)
    for (const [x, y, c] of [[-0.42, 0.06, '#4f86b8'], [-0.42, 0.92, '#fff1dc'], [0.45, 0.06, '#5f9a72']]) vase(p, x, y, 0, c, 0.88)
    p.lathe([[0.07, 0], [0.07, 0.04], [0.02, 0.08], [0.02, 0.13], [0.09, 0.2], [0.1, 0.3], [0.08, 0.3]], [0.45, 0.68, 0], gold, { seg: 14, rough: 0.3 })
  })
  solid(p, -3.82, -6.75, 0.4, 1.6)

  // A daybed with cushions and a cat, a folding screen behind it, and what I play with.
  for (const a of [-1, 1]) for (const b of [-1, 1]) p.cyl([0.05, 0.065, 0.14], [3.4 + a * 0.4, H, -5.15 + b * 0.85], darkWood, { seg: 10 })
  p.box([1.04, 0.2, 2.04], [3.4, H + 0.12, -5.15], darkWood, { b: 0.06 })
  p.box([0.94, 0.17, 1.92], [3.4, H + 0.28, -5.15], '#e8a94a', { b: 0.08, rough: 0.9 })
  p.box([0.14, 0.42, 2.04], [3.86, H + 0.24, -5.15], darkWood, { b: 0.055 })
  for (const [z, c] of [[-5.86, '#a83a2e'], [-4.46, '#3f6a9a']]) p.box([0.42, 0.36, 0.17], [3.62, H + 0.42, z], c, { b: 0.08, turn: PI / 2, rot: [-0.3, 0, 0], rough: 0.9 })
  solid(p, 3.4, -5.15, 1.0, 2.0)
  p.at([3.3, H + 0.45, -5.15], 0.4, () => {
    const fur = '#eda24e'
    p.ball([0.22, 0.13, 0.17], [0, 0.11, 0], fur, { seg: 14 })
    p.ball([0.11, 0.1, 0.1], [0.17, 0.14, 0.1], fur, { seg: 12 })
    for (const s of [-1, 1]) p.lathe([[0.036, 0], [0, 0.07]], [0.17 + s * 0.052, 0.215, 0.1], fur, { seg: 7 }), p.box([0.03, 0.008, 0.01], [0.17 + s * 0.035, 0.145, 0.198], darkWood, { b: 0 })
    p.rod([[-0.18, 0.06, 0.02], [-0.16, 0.05, 0.16], [0.0, 0.05, 0.2]], 0.034, '#d0843a', { sides: 7 })
    for (const x of [-0.1, 0, 0.09]) p.ball([0.02, 0.012, 0.1], [x, 0.235, -0.01], '#d0843a', { seg: 7 })
  })
  for (let i = 0; i < 4; i++) p.at([2.55 + i * 0.4, H, -6.95 + (i % 2) * 0.16], i % 2 ? 0.45 : -0.45, () => lattice(p, 0, 0.1, 0, 0.36, 1.25, { frame: darkWood, k: 0.5, step: 0.17 }))
  solid(p, 3.15, -6.87, 1.7, 0.4)
  p.at([-2.55, H + 0.98, -7.68], 0, () => {
    p.ring([0.17, 0.024], [0, 0.42, 0.03], '#e2503f', { seg: 20, sides: 6, rot: [PI / 2, 0, 0.4] })
    p.cyl([0.16, 0.16, 0.008], [0, 0.42, 0.026], '#fff8e8', { seg: 18, rot: [PI / 2, 0, 0], b: 0 })
    p.rod([[0, 0.25, 0.03], [0, -0.22, 0.03]], 0.02, darkWood, { sides: 6 })
  })
  // Climbing shoes and chalk, ready for the next problem.
  for (const [x, turn] of [[-1.62, 0.3], [-1.38, 0.1]]) p.at([x, H + 0.02, -4.15], turn, () => (p.box([0.13, 0.13, 0.3], [0, 0, 0], '#f0b43c', { b: 0.055 }), p.box([0.135, 0.04, 0.31], [0, 0, 0], '#2b2a38', { b: 0.018 })))
  p.lathe([[0.1, 0], [0.15, 0.1], [0.13, 0.24], [0.1, 0.24]], [-1.05, H + 0.02, -4.12], '#5a4fe8', { seg: 14 })
  p.cyl([0.1, 0.1, 0.02], [-1.05, H + 0.24, -4.12], '#ffffff', { seg: 12, b: 0 })
  plant(p, -2.35, H, -4.22, { size: 1.15, pot: '#c8603a' })

  k.guest(p, 3.48, -1.05, -PI / 2, { y: Y, sit: 0.39, outfit: 'long', say: 'The blossom never falls. It is glued on very well.' })
}

// What melts away: the roof, the front with its doors, the wall on your side, and the lanterns under the eaves.
function lid(p) {
  for (const x of [-3.9, -1.35, 1.35, 3.9]) p.cyl([0.15, 0.14, TALL], [x, H + 0.1, -2.98], pillar, { seg: 16, rough: 0.4 }), p.ring([0.145, 0.03], [x, H + TALL - 0.28, -2.98], gold, { seg: 18, sides: 7, rough: 0.35 })
  // Front: lattice doors on both sides of the way in, each with a ring to pull.
  for (const x of [-3.4, -2.55, -1.7, 1.7, 2.55, 3.4]) {
    lattice(p, x, H + 0.72, -3.75, 0.66, 1.06, { k: 0.95 })
    p.box([0.78, 0.44, 0.14], [x, H + 0.26, -3.75], door, { b: 0.05 })
    p.box([0.52, 0.22, 0.05], [x, H + 0.37, -3.67], gold, { b: 0.02, rough: 0.35 })
    p.box([0.42, 0.13, 0.03], [x, H + 0.415, -3.645], door, { b: 0.012 })
    p.ring([0.05, 0.014], [x + (x > 0 ? -0.27 : 0.27), H + 0.98, -3.68], gold, { seg: 12, sides: 5, rot: [PI / 2, 0, 0], rough: 0.35 })
  }
  for (const x of [-3.98, -2.98, -2.12, -0.95, 0.95, 2.12, 2.98, 3.98]) p.box([0.16, TALL, 0.2], [x, H, -3.75], pillar, { b: 0.06, rough: 0.4 })
  p.box([8.3, 0.36, 0.2], [0, H + 1.86, -3.75], red, { b: 0.05 })
  // The side wall.
  p.box([0.2, TALL, 4.2], [4.1, H, -5.8], red, { b: 0.05, rough: 0.22 })
  p.at([4.205, H, -5.8], PI / 2, () => { for (const x of [-1.74, 1.74]) lined(p, x, 0.42, 0.5, 1.5) })
  p.box([0.3, 0.26, 4.3], [4.1, H, -5.8], '#c2b49c', { b: 0.08, rough: 0.8 })
  for (const z of [-6.85, -5.1]) p.at([4.22, H + 0.85, z], PI / 2, () => (lattice(p, 0, 0, 0, 0.95, 0.85, { frame: darkWood, k: 0.95 }), p.box([1.2, 0.08, 0.24], [0, -0.16, 0.04], darkWood, { b: 0.035 })))
  // Painted beams under the eaves.
  p.box([8.6, 0.24, 0.24], [0, H + TALL - 0.14, -2.98], pillar, { b: 0.07, rough: 0.4 })
  p.box([8.7, 0.15, 0.34], [0, H + TALL + 0.06, -2.98], teal, { b: 0.05 })
  p.box([0.34, 0.15, 5.1], [4.2, H + TALL + 0.06, -5.4], teal, { b: 0.05 })
  for (let i = 0; i < 20; i++) p.box([0.15, 0.13, 0.4], [-4.18 + i * 0.44, H + TALL + 0.17, -2.85], i % 2 ? gold : teal, { b: 0.045 })
  for (let i = 0; i < 12; i++) p.box([0.4, 0.13, 0.15], [4.28, H + TALL + 0.17, -7.85 + i * 0.44], i % 2 ? gold : teal, { b: 0.045 })
  p.at([0, 0, -5.45], 0, () => sweptRoof(p, 5.0, 3.15, 1.95, { y: H + TALL + 0.36 }))
  for (const x of [-2.62, 0, 2.62]) lantern(p, x, H + 1.55, -2.6, { r: 0.25, cord: 0.5, power: 1, reach: 3.8 })
  // Light that comes through the paper.
  for (const x of [-2.5, 2.5]) lampAt(p, x, H + 1.1, -3.3, { power: 0.7, reach: 2.4, size: 0 })
  lampAt(p, 4.55, H + 1.1, -5.9, { power: 0.8, reach: 2.6, size: 0 })
}

// `bare`: this home brings its own floor and walls. `always`: you can look over the yard wall, so it is never hidden.
// `clear`: how far its gate and walls open up in front of other rooms. They stay whole while you are at home.
export function raiseHome() {
  // Nobody walks through the sides of the steps.
  for (const s of [-1, 1]) block(X + s * 1.62, 1.17, 0.34, 0.95)
  const room = {
    id: 'house', x: X, z: 0, w: 8.7, d: 8.8, far: -1, door: 0, gap: 1.8, light: 1, style: {}, bare: true, always: true, gone: 0, low: H + 0.3, melt: { value: 99 }, clear: { value: 0 }, people: [], items: [],
    rect: [X - 4.35, X + 4.35, -8.05, 1.62], walls: [X - 4.2, X + 4.2, -7.95, -3.65], entry: { x: X - 1.2, z: -4.75 }, front: { x: X, z: 2.3 },
    holds: ({ x, z }) => Math.abs(x - X) < 4 && z > -7.8 && z < (room.gone ? -3.2 : -3.75),
    inside: keep, outside: lid,
  }
  rooms.push(room)
}
