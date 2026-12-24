// Small things for rooms and streets: lanterns, lattice, rugs, plants, stalls, strings of lights.
// Every function draws around x, y, z inside the Parts it gets. Things you cannot walk through also become solid.
import { Vector3 } from 'three'
import { bouquet, row, toy } from './furniture.js'
import { lamp, screens } from './lamps.js'
import { button, letterBlock, pencil, reel, stick, straw, umbrella } from './things.js'
import { block, disc } from './world.js'

const PI = Math.PI
const v = new Vector3()
// Where a spot inside `p` lies in the city.
export const spotOf = (p, x, y, z) => v.set(x, y, z).applyMatrix4(p.m).clone()
// Turned by quarter turns only, so a solid box stays a box.
export const solid = (p, x, z, w, d) => {
  const at = spotOf(p, x, 0, z), e = p.m.elements
  const flat = Math.abs(e[0]) > 0.7
  block(at.x, at.z, flat ? w : d, flat ? d : w)
}
export const post = (p, x, z, r) => {
  const at = spotOf(p, x, 0, z)
  disc(at.x, at.z, r)
}
// A wall you cannot walk or shine through.
export function wall(p, x, z, w, d) {
  solid(p, x, z, w, d)
  const at = spotOf(p, x, 0, z), flat = Math.abs(p.m.elements[0]) > 0.7
  screens.push({ x: at.x, z: at.z, w: (flat ? w : d) / 2, d: (flat ? d : w) / 2 })
}
// A lamp at a spot inside `p`.
export const lampAt = (p, x, y, z, o) => {
  const at = spotOf(p, x, y, z)
  lamp(at.x, at.y, at.z, o)
}

export const wood = '#a8663a', darkWood = '#5b3826', cream = '#f8edd6', gold = '#eab243', red = '#c4452f', leaf = '#5f9a52', fresh = '#a5cc6a', ink = '#2a2b38', steel = '#c9ced8'
export const glow = (k = 1) => ({ rough: 1.03 + k })

// A round paper lantern on a cord. `shy` ones light nothing around them.
export function lantern(p, x, y, z, { r = 0.24, tone = '#e2341f', light = '#ff8a3c', cord = 0.2, k = 0.75, power = 0.9, reach = 3.6, shy = false } = {}) {
  p.lathe([[r * 0.45, -r * 0.86], [r * 0.82, -r * 0.6], [r * 0.98, -r * 0.2], [r * 0.98, r * 0.2], [r * 0.82, r * 0.6], [r * 0.45, r * 0.86]], [x, y, z], tone, { seg: 14, ...glow(k) })
  p.cyl([r * 0.4, r * 0.4, 0.01], [x, y + r * 0.84, z], '#ffd890', { seg: 10, b: 0, ...glow(1.4) })
  for (const s of [-1, 1]) p.cyl([r * 0.48, r * 0.48, r * 0.26], [x, y + s * r * 0.9 - r * 0.13, z], gold, { seg: 12, b: 0.02, rough: 0.35 })
  if (r > 0.17) p.lathe([[r * 0.24, -r * 2], [r * 0.12, -r * 1.05]], [x, y, z], '#c8432f', { seg: 7 })
  if (cord) p.rod([[x, y + r, z], [x, y + r + cord, z]], 0.016, darkWood, { sides: 4 })
  lampAt(p, x, y, z, { tone: light, power: shy ? 0 : power, reach, size: r * 0.7 })
}

// A paper lamp that stands on the floor.
export function floorLamp(p, x, y, z, { tall = 1.05, tone = '#ffdf9e', power = 1.1, reach = 3.6 } = {}) {
  p.box([0.38, 0.07, 0.38], [x, y, z], darkWood, { b: 0.03 })
  p.box([0.07, tall - 0.45, 0.07], [x, y, z], darkWood, { b: 0.025 })
  p.box([0.27, 0.42, 0.27], [x, y + tall - 0.46, z], tone, { b: 0.03, ...glow(1.5) })
  for (const s of [-1, 1]) for (const t of [-1, 1]) p.box([0.05, 0.5, 0.05], [x + s * 0.14, y + tall - 0.5, z + t * 0.14], darkWood, { b: 0.018 })
  for (const h of [-0.5, 0]) p.box([0.37, 0.055, 0.37], [x, y + tall + h, z], darkWood, { b: 0.025 })
  lampAt(p, x, y + tall, z, { tone: '#ffb765', power, reach, size: 0.2 })
  post(p, x, z, 0.16)
}

// Paper behind wooden bars, as wide as w and as high as h, facing +z.
export function lattice(p, x, y, z, w, h, { frame = red, bar = darkWood, paper = '#ffdc97', k = 0.75, step = 0.2 } = {}) {
  p.box([w, h, 0.05], [x, y, z - 0.02], paper, { b: 0, ...glow(k) })
  const n = Math.max(2, Math.round(w / step)), m = Math.max(2, Math.round(h / step))
  for (let i = 1; i < n; i++) p.box([0.034, h, 0.04], [x - w / 2 + (i * w) / n, y, z + 0.02], bar, { b: 0 })
  for (let i = 1; i < m; i++) if (i % 3) p.box([w, 0.034, 0.04], [x, y + (i * h) / m, z + 0.02], bar, { b: 0 })
  for (const s of [-1, 1]) p.box([0.09, h + 0.16, 0.13], [x + (s * (w + 0.07)) / 2, y - 0.08, z], frame, { b: 0.035 })
  for (const at of [-0.08, h]) p.box([w + 0.16, 0.09, 0.13], [x, y + at, z], frame, { b: 0.035 })
}

export function table(p, x, y, z, w, d, { tall = 0.5, tone = darkWood, firm = true } = {}) {
  p.box([w, 0.085, d], [x, y + tall - 0.085, z], tone, { b: 0.04, rough: 0.4 })
  p.box([w - 0.12, 0.08, d - 0.12], [x, y + tall - 0.15, z], tone, { b: 0.02 })
  for (const s of [-1, 1]) for (const t of [-1, 1]) p.box([0.09, tall - 0.08, 0.09], [x + s * (w / 2 - 0.09), y, z + t * (d / 2 - 0.09)], tone, { b: 0.03 })
  if (firm) solid(p, x, z, w, d)
}

// A soft rug with a border, and round ones too.
export function rug(p, x, y, z, w, d, tones) {
  tones.forEach((tone, i) => p.slab([w - i * 0.24, 0.02, d - i * 0.24, Math.max(0.06, 0.2 - i * 0.05)], [x, y + i * 0.007, z], tone, { b: 0.008, rough: 1 }))
}
export function roundRug(p, x, y, z, r, tones) {
  tones.forEach((tone, i) => p.cyl([r - i * 0.16, r - i * 0.16, 0.02], [x, y + i * 0.007, z], tone, { seg: 30, b: 0.008, rough: 1 }))
}

export function teaSet(p, x, y, z) {
  p.box([0.64, 0.04, 0.38], [x, y, z], wood, { b: 0.018 })
  p.lathe([[0, 0], [0.07, 0], [0.11, 0.04], [0.12, 0.09], [0.08, 0.15], [0, 0.165]], [x - 0.08, y + 0.04, z], '#c8603a', { seg: 14, rough: 0.35 })
  p.ball(0.022, [x - 0.08, y + 0.215, z], '#c8603a', { seg: 7 })
  p.rod([[x - 0.18, y + 0.11, z], [x - 0.27, y + 0.18, z]], 0.02, '#c8603a', { sides: 6 })
  p.ring([0.05, 0.013], [x + 0.05, y + 0.13, z], '#c8603a', { seg: 12, sides: 5, rot: [PI / 2, 0, 0] })
  for (const [a, b] of [[0.17, -0.09], [0.24, 0.06], [0.1, 0.12]]) p.lathe([[0, 0], [0.03, 0], [0.05, 0.055], [0.04, 0.055], [0, 0.02]], [x + a, y + 0.04, z + b], cream, { seg: 10 })
}

// A pom-pom on a stick, in a pot.
export function plant(p, x, y, z, { size = 1, pot = '#4f86a8', firm = true, tone = leaf, tip = fresh } = {}) {
  p.lathe([[0, 0], [0.14 * size, 0], [0.18 * size, 0.2 * size], [0.21 * size, 0.24 * size], [0.21 * size, 0.28 * size], [0.16 * size, 0.28 * size], [0, 0.24 * size]], [x, y, z], pot, { seg: 14, rough: 0.3 })
  p.cyl([0.03 * size, 0.03 * size, 0.3 * size], [x, y + 0.2 * size, z], '#e2b67c', { seg: 7, b: 0, of: 'wood' })
  p.pompom(0.25 * size, [x, y + 0.62 * size, z], tone, { n: 110, long: 0.22, tip, low: 0.7 })
  if (firm) post(p, x, z, 0.19 * size)
}

// What a stall sells: small things in rows over a table top, w wide and d deep.
const goods = {
  fruit(p, w, d) {
    for (const [i, c] of ['#ee7a35', '#d8402e', '#f0c040', '#8fb84a'].entries()) {
      const x = -w / 2 + ((i + 0.5) * w) / 4
      p.box([w / 4 - 0.04, 0.12, d - 0.08], [x, 0, 0], '#d9a865', { b: 0.03, of: 'wood', rough: 0.7 })
      for (let k = 0; k < 9; k++) p.ball(0.085, [x + ((k % 3) - 1) * 0.13, 0.14 + (k === 4 ? 0.06 : 0), (Math.floor(k / 3) - 1) * 0.16], c, { seg: 10, rough: 0.22 })
    }
  },
  buns(p, w) {
    for (const [x, n] of [[-0.32, 3], [0.06, 1], [0.38, 2]]) {
      for (let k = 0; k < n; k++) p.cyl([0.2, 0.2, 0.13], [x * w, k * 0.135, 0], '#d9a860', { seg: 18, b: 0.03 }), p.cyl([0.206, 0.206, 0.03], [x * w, k * 0.135 + 0.05, 0], '#b07a40', { seg: 18, b: 0.01 })
      if (n < 3) for (let k = 0; k < 5; k++) p.ball([0.068, 0.056, 0.068], [x * w + (k ? Math.cos(k * 1.57) * 0.1 : 0), n * 0.135 + (k ? 0.03 : 0.06), k ? Math.sin(k * 1.57) * 0.1 : 0], '#fffaf0', { seg: 9 })
      else p.lathe([[0.2, 0], [0.18, 0.05], [0.05, 0.1], [0.04, 0.14], [0, 0.15]], [x * w, n * 0.135, 0], '#d9a860', { seg: 18 })
    }
  },
  flowers(p, w) {
    for (let i = 0; i < 5; i++) bouquet(p, -w / 2 + ((i + 0.5) * w) / 5, 0, (i % 2) * 0.14 - 0.07, i, 1.25)
  },
  toys(p, w) {
    for (let i = 0; i < 6; i++) toy(p, i, -w / 2 + ((i + 0.5) * w) / 6, 0, i % 2 ? 0.13 : -0.1)
  },
  lights(p, w) {
    for (let i = 0; i < 5; i++) lantern(p, -w / 2 + ((i + 0.5) * w) / 5, 0.16, i % 2 ? 0.1 : -0.1, { r: 0.14, tone: ['#f0952a', '#e2341f', '#f6d9a0'][i % 3], light: '#ffb35c', cord: 0, shy: true })
  },
}

// Strips of felt that slope down from the wall. Each one ends in a round flap.
export function awning(p, x, y, z, w, tones, { deep = 0.55, drop = 0.26 } = {}) {
  const n = Math.max(5, Math.round(w / 0.24) | 1), board = w / n, tilt = Math.atan2(drop, deep), long = Math.hypot(deep, drop)
  const flap = [[board / 2, 0.06], [-board / 2, 0.06], ...Array.from({ length: 7 }, (_, i) => [-Math.cos((i * PI) / 6) * (board / 2), -Math.sin((i * PI) / 6) * 0.1])]
  for (let i = 0; i < n; i++) {
    const at = x - w / 2 + (i + 0.5) * board, tone = tones[i % 2]
    p.box([board, 0.05, long], [at, y + drop / 2, z + deep / 2], tone, { b: 0.012, rot: [tilt, 0, 0], rough: 1 })
    p.prism(flap, 0.045, [at, y - 0.02, z + deep], tone, { b: 0.012, rough: 1 })
  }
}

// A market stall: letter blocks that say what it sells, craft sticks on top, and a felt awning on four drinking straws. It faces +z.
const words = { flowers: 'ROSES', lights: 'LAMPS', buns: 'BUNS', fruit: 'FRUIT', toys: 'TOYS' }
const candy = ['#e2503f', '#2f7fd0', '#3f9a5f', '#e8962c', '#8a5fc0']
export function stall(p, x, z, turn, { w = 1.9, tones = [red, cream], sells = 'fruit' } = {}) {
  p.at([x, 0, z], turn, () => {
    const word = words[sells], size = w / word.length, top = size + 0.07
    for (const [i, ch] of [...word].entries()) p.at([(i + 0.5) * size - w / 2, 0.02, 0.38 - size / 2], 0, () => letterBlock(p, size - 0.015, ch, candy[i % 5], word.at(i - 1)))
    p.box([w - 0.06, size - 0.03, 0.74 - size], [0, 0.02, -size / 2], '#e2b67c', { b: 0.02, of: 'blocks', rough: 0.7 })
    for (const s of [-1, 1]) stick(p, [0, size, s * 0.215], w + 0.2, { wide: 0.42 })
    p.at([0, top, 0], 0, () => goods[sells](p, w - 0.12, 0.64))
    for (const s of [-1, 1]) for (const [deep, tall] of [[0.45, 1.56], [-0.55, 1.96]]) p.at([s * (w / 2 + 0.07), 0, deep], 0, () => straw(p, tall, tones[0], 0.055))
    awning(p, 0, 1.56, -0.62, w + 0.34, tones, { deep: 1.3, drop: 0.36 })
    bulb(p, 0, 1.6, 0.3, '#ffe0a0', 1.3)
    lampAt(p, 0, 1.4, 0.45, { tone: '#ffb25a', power: 1.1, reach: 2.9, size: 0.11 })
    solid(p, 0, 0, w + 0.1, 0.9)
  })
}

// A fairy light: a drop of glass in a green socket. It hangs from y.
const vine = '#2f6a4c'
export function bulb(p, x, y, z, tone, size = 1) {
  p.cyl([0.045 * size, 0.034 * size, 0.09 * size], [x, y - 0.08 * size, z], vine, { seg: 8, b: 0.01, rough: 0.35 })
  p.lathe([[0, -0.21 * size], [0.04 * size, -0.185 * size], [0.066 * size, -0.12 * size], [0.05 * size, -0.05 * size]], [x, y - 0.03 * size, z], tone, { seg: 9, ...glow(2.6) })
}
export const fairy = ['#ffd98a', '#ff9f86', '#9fd4ff', '#ffe9b8', '#a8eeaa', '#f4b0ea']

// A string of fairy lights between two spots.
export function wire(p, a, b, { n = 9, sag = 0.45, tones = fairy } = {}) {
  const at = (t) => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t - (k === 1 ? sag * 4 * t * (1 - t) : 0))
  p.rod(Array.from({ length: 11 }, (_, i) => at(i / 10)), 0.02, vine, { sides: 5 })
  for (let i = 0; i < n; i++) {
    const [x, y, z] = at((i + 0.5) / n), tone = tones[i % tones.length]
    bulb(p, x, y + 0.02, z, tone)
    lampAt(p, x, y - 0.13, z, { tone, power: 0.13, reach: 2.6, size: 0.085 })
  }
}

// A pencil that stands in a reel of thread. The wire is tied around it.
export function pole(p, x, z, tall = 2.9, tone = '#e2503f') {
  p.at([x, 0, z], 0, () => {
    reel(p, tone, { r: 0.24, h: 0.4 })
    p.at([0, 0.1, 0], 0, () => pencil(p, tone, { long: tall + 0.1, r: 0.1 }))
    for (const y of [0, 0.05]) p.ring([0.115, 0.022], [0, tall + y, 0], vine, { seg: 12, sides: 5 })
  })
  post(p, x, z, 0.13)
}

// A reel of thread as a table, under a paper umbrella from a drink, with n small reels around it. Returns where people can sit: [x, z, turn].
export function parasol(p, x, z, tone, { y = 0, n = 3, turn = 0, shade = true } = {}) {
  p.at([x, y, z], 0, () => {
    reel(p, tone, { r: 0.46, h: 0.54 })
    if (shade) umbrella(p, tone)
    for (const [a, b, c] of [[0.24, 0.1, '#e2503f'], [-0.2, -0.12, '#3f8fd0']]) p.lathe([[0, 0], [0.05, 0], [0.07, 0.1], [0.055, 0.1], [0, 0.04]], [a, 0.54, b], c, { seg: 10, rough: 0.25 })
    button(p, [-0.02, 0.54, 0.26], '#fff6e6', { r: 0.13 })
    p.ball([0.06, 0.04, 0.06], [-0.02, 0.6, 0.26], '#e0a050', { seg: 9 })
  })
  post(p, x, z, 0.36)
  const seats = []
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * PI * 2, [u, w] = [x + Math.sin(a) * 0.8, z + Math.cos(a) * 0.8]
    p.at([u, y, w], 0, () => reel(p, tone, { r: 0.19, h: 0.37 }))
    const s = spotOf(p, u, y, w)
    seats.push([s.x, s.z, a + PI])
  }
  return seats
}
export { row }
