// Small things that rooms and streets share: lanterns, lattice, tables, stools, rugs, plants, stalls.
// Every function draws around x, y, z inside the Parts it gets. Things you cannot walk through also become solid.
import { Vector3 } from 'three'
import { lamp } from './lamps.js'
import { random } from './shapes.js'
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

export const wood = '#6b3d24', darkWood = '#43271b', cream = '#f3e8d2', gold = '#d9a53a', red = '#a93b2a', leaf = '#54753a'
export const glow = (k = 1) => ({ rough: 1.03 + k })

// A round lantern on a cord. `shy` ones light nothing around them.
export function lantern(p, x, y, z, { r = 0.24, tone = '#e2341f', light = '#ff8a3c', cord = 0.2, k = 0.75, power = 0.9, reach = 3.6, shy = false } = {}) {
  p.lathe([[r * 0.45, -r * 0.86], [r * 0.86, -r * 0.55], [r, 0], [r * 0.86, r * 0.55], [r * 0.45, r * 0.86]], [x, y, z], tone, { seg: 10, ...glow(k) })
  p.cyl([r * 0.4, r * 0.4, 0.01], [x, y + r * 0.84, z], '#ffd890', { seg: 8, b: 0, ...glow(1.4) })
  for (const s of [-1, 1]) p.cyl([r * 0.48, r * 0.48, r * 0.24], [x, y + s * r * 0.9 - r * 0.12, z], gold, { seg: 8, b: 0.01 })
  if (r > 0.17) p.lathe([[r * 0.2, -r * 2], [r * 0.12, -r * 1.05]], [x, y, z], '#c8432f', { seg: 5 })
  if (cord) p.rod([[x, y + r, z], [x, y + r + cord, z]], 0.014, darkWood, { sides: 3 })
  const at = spotOf(p, x, y, z)
  lamp(at.x, at.y, at.z, { tone: light, power: shy ? 0 : power, reach, size: r * 0.7 })
}

// A paper lamp that stands on the floor.
export function floorLamp(p, x, y, z, { tall = 1.05, tone = '#ffdf9e', power = 1.1, reach = 3.6 } = {}) {
  p.box([0.36, 0.05, 0.36], [x, y, z], darkWood, { b: 0.015 })
  p.box([0.05, tall - 0.45, 0.05], [x, y, z], darkWood, { b: 0 })
  p.box([0.26, 0.42, 0.26], [x, y + tall - 0.46, z], tone, { b: 0.02, ...glow(1.6) })
  for (const s of [-1, 1]) for (const t of [-1, 1]) p.box([0.035, 0.5, 0.035], [x + s * 0.14, y + tall - 0.5, z + t * 0.14], darkWood, { b: 0 })
  for (const h of [-0.5, 0]) p.box([0.33, 0.035, 0.33], [x, y + tall + h, z], darkWood, { b: 0 })
  const at = spotOf(p, x, y + tall, z)
  lamp(at.x, at.y, at.z, { tone: '#ffb765', power, reach, size: 0.2 })
  post(p, x, z, 0.16)
}

// Paper behind wooden bars, as wide as w and as high as h, facing +z.
export function lattice(p, x, y, z, w, h, { frame = red, bar = darkWood, paper = '#ffdc97', k = 0.75, step = 0.2 } = {}) {
  p.box([w, h, 0.05], [x, y, z - 0.02], paper, { b: 0, ...glow(k) })
  const n = Math.max(2, Math.round(w / step)), m = Math.max(2, Math.round(h / step))
  for (let i = 1; i < n; i++) p.box([0.028, h, 0.04], [x - w / 2 + (i * w) / n, y, z + 0.02], bar, { b: 0 })
  for (let i = 1; i < m; i++) if (i % 3) p.box([w, 0.028, 0.04], [x, y + (i * h) / m, z + 0.02], bar, { b: 0 })
  for (const s of [-1, 1]) p.box([0.07, h + 0.14, 0.12], [x + (s * (w + 0.07)) / 2, y - 0.07, z], frame, { b: 0.015 })
  for (const at of [-0.07, h]) p.box([w + 0.14, 0.07, 0.12], [x, y + at, z], frame, { b: 0.015 })
}

export function stool(p, x, y, z, tone = '#3f7f8a') {
  p.lathe([[0, 0.36], [0.17, 0.36], [0.22, 0.24], [0.22, 0.12], [0.17, 0], [0, 0]], [x, y, z], tone, { seg: 10 })
  for (const h of [0.06, 0.3]) p.ring([0.2, 0.02], [x, y + h, z], '#b98b58', { seg: 10, sides: 3 })
  post(p, x, z, 0.2)
}

export function table(p, x, y, z, w, d, { tall = 0.5, tone = darkWood, firm = true } = {}) {
  p.box([w, 0.07, d], [x, y + tall - 0.07, z], tone, { b: 0.025 })
  p.box([w - 0.14, 0.07, d - 0.14], [x, y + tall - 0.14, z], tone, { b: 0 })
  for (const s of [-1, 1]) for (const t of [-1, 1]) p.box([0.07, tall - 0.08, 0.07], [x + s * (w / 2 - 0.09), y, z + t * (d / 2 - 0.09)], tone, { b: 0 })
  if (firm) solid(p, x, z, w, d)
}

export function rug(p, x, y, z, w, d, tones) {
  tones.forEach((tone, i) => p.box([w - i * 0.26, 0.02, d - i * 0.26], [x, y + i * 0.007, z], tone, { b: 0, rough: 1 }))
}

export function teaSet(p, x, y, z) {
  p.box([0.62, 0.03, 0.36], [x, y, z], wood, { b: 0.01 })
  p.lathe([[0, 0], [0.08, 0], [0.12, 0.07], [0.09, 0.14], [0, 0.16]], [x - 0.08, y + 0.03, z], '#b4552f', { seg: 8 })
  p.rod([[x - 0.18, y + 0.1, z], [x - 0.27, y + 0.17, z]], 0.02, '#b4552f', { sides: 4 })
  for (const [a, b] of [[0.14, -0.09], [0.22, 0.06], [0.08, 0.12]]) p.lathe([[0, 0], [0.035, 0], [0.05, 0.06], [0.03, 0.05], [0, 0.02]], [x + a, y + 0.03, z + b], cream, { seg: 6 })
}

export function plant(p, x, y, z, { size = 1, pot = '#3f6f8a', tone = leaf, tip = '#94ad52', firm = true } = {}) {
  p.lathe([[0, 0], [0.14 * size, 0], [0.19 * size, 0.24 * size], [0.15 * size, 0.24 * size]], [x, y, z], pot, { seg: 9 })
  for (const [a, b, c, s] of [[0, 0.42, 0, 0.2], [0.12, 0.34, 0.05, 0.14], [-0.1, 0.36, -0.06, 0.15]]) p.ball([s * size, s * size * 1.1, s * size], [x + a * size, y + b * size, z + c * size], tone, { seg: 7, tip, rough: 1 })
  if (firm) post(p, x, z, 0.18 * size)
}

// Books standing in a row.
const r = random(31)
export function books(p, x, y, z, w, tones = ['#b5432f', '#2f5f8a', '#d9a53a', '#4f7a4a', '#efe2c4', '#6b4a7a']) {
  for (let at = 0; at < w - 0.05; ) {
    const thick = 0.05 + r() * 0.05, tall = 0.2 + r() * 0.1
    p.box([thick, tall, 0.17], [x - w / 2 + at + thick / 2, y, z], tones[Math.floor(r() * tones.length)], { b: 0 })
    at += thick + 0.006
  }
}

// What a stall sells: small things in rows over a table top, w wide and d deep.
const goods = {
  fruit(p, w, d) {
    for (const [i, c] of ['#e0632c', '#d8402e', '#e8b437', '#7f9f3f'].entries()) {
      const x = -w / 2 + ((i + 0.5) * w) / 4
      p.box([w / 4 - 0.05, 0.1, d - 0.1], [x, 0, 0], '#a9713f', { b: 0 })
      for (let k = 0; k < 8; k++) p.ball(0.07, [x + ((k % 2) - 0.5) * 0.15, 0.13 + (k > 5 ? 0.06 : 0), (Math.floor(k / 2) - 1.5) * 0.14], c, { seg: 5 })
    }
  },
  buns(p, w, d) {
    for (const x of [-0.3, 0.12, 0.52]) {
      for (let k = 0; k < (x < 0 ? 3 : 2); k++) p.cyl([0.2, 0.2, 0.11], [x * w, k * 0.12, 0], '#c79a5a', { seg: 10, b: 0.015 })
      const top = (x < 0 ? 3 : 2) * 0.12
      for (let k = 0; k < 4; k++) p.ball([0.07, 0.055, 0.07], [x * w + Math.cos(k * 1.6) * 0.09, top + 0.03, Math.sin(k * 1.6) * 0.09], '#fbf3e4', { seg: 6 })
    }
  },
  flowers(p, w, d) {
    for (let i = 0; i < 5; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / 5
      p.cyl([0.11, 0.14, 0.22], [x, 0, 0], ['#5f8fa3', '#d9d2c2', '#b56a3f'][i % 3], { seg: 8, b: 0.01 })
      for (let k = 0; k < 6; k++) p.ball(0.07, [x + Math.cos(k) * 0.1, 0.3 + (k % 3) * 0.05, Math.sin(k) * 0.1], k % 4 ? ['#e2574a', '#f2c33f', '#ee86a6', '#f6ecd8', '#b06ac0'][i] : leaf, { seg: 5, rough: 1 })
    }
  },
  books(p, w) {
    for (const z of [-0.14, 0.14]) for (const s of [-1, 1]) p.at([s * w * 0.23, 0, z], 0, () => books(p, 0, 0, 0, w * 0.42))
  },
  pots(p, w) {
    for (let i = 0; i < 7; i++) {
      const s = 0.7 + ((i * 7) % 5) * 0.12
      p.lathe([[0, 0], [0.07 * s, 0], [0.13 * s, 0.12 * s], [0.06 * s, 0.25 * s], [0.08 * s, 0.3 * s]], [-w / 2 + 0.14 + i * ((w - 0.28) / 6), 0, i % 2 ? 0.12 : -0.12], ['#3f6f8a', '#e9dcc2', '#b4552f', '#5f8a6a'][i % 4], { seg: 8 })
    }
  },
  lights(p, w) {
    for (let i = 0; i < 5; i++) lantern(p, -w / 2 + ((i + 0.5) * w) / 5, 0.16, i % 2 ? 0.1 : -0.1, { r: 0.13, tone: ['#f0952a', '#e2341f', '#f6d9a0'][i % 3], light: '#ffb35c', cord: 0, shy: true })
  },
}

// A market stall: table with a cloth, four posts and a striped awning that slopes towards the buyers (+z).
export function stall(p, x, z, turn, { w = 1.9, tones = ['#c8432f', cream], sells = 'fruit', bulb = true } = {}) {
  p.at([x, 0, z], turn, () => {
    p.box([w, 0.5, 0.7], [0, 0, 0], tones[0], { b: 0.02, low: 0.7 })
    p.box([w + 0.08, 0.05, 0.8], [0, 0.5, 0], wood, { b: 0.015 })
    p.at([0, 0.55, 0], 0, () => goods[sells](p, w - 0.1, 0.62))
    for (const s of [-1, 1]) {
      p.box([0.05, 1.62, 0.05], [s * (w / 2 + 0.02), 0, 0.42], wood, { b: 0 })
      p.box([0.05, 1.95, 0.05], [s * (w / 2 + 0.02), 0, -0.6], wood, { b: 0 })
    }
    const n = 7, board = (w + 0.3) / n
    for (let i = 0; i < n; i++) {
      const at = -(w + 0.3) / 2 + (i + 0.5) * board, tone = tones[i % 2]
      p.box([board, 0.035, 1.42], [at, 1.77, -0.05], tone, { b: 0, rot: [0.27, 0, 0] })
      p.box([board, 0.13, 0.025], [at, 1.46, 0.63], tone, { b: 0 })
    }
    if (bulb) {
      p.ball(0.06, [0, 1.42, 0.3], '#ffe0a0', { seg: 6, ...glow(4) })
      const at = spotOf(p, 0, 1.4, 0.45)
      lamp(at.x, at.y, at.z, { tone: '#ffb25a', power: 1.1, reach: 2.7, size: 0.11 })
    }
    solid(p, 0, 0, w + 0.1, 0.9)
  })
}

// A wire between two poles with lights on it.
export function wire(p, a, b, { n = 9, sag = 0.45, kind = 'bulb', tones = ['#ffd58a'] } = {}) {
  const at = (t) => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t - (k === 1 ? sag * 4 * t * (1 - t) : 0))
  p.rod(Array.from({ length: 9 }, (_, i) => at(i / 8)), 0.012, '#2b2a2c', { sides: 3 })
  for (let i = 0; i < n; i++) {
    const [x, y, z] = at((i + 0.5) / n)
    if (kind === 'bulb') {
      p.ball(0.055, [x, y - 0.07, z], tones[i % tones.length], { seg: 5, ...glow(3.5) })
      const s = spotOf(p, x, y, z)
      lamp(s.x, s.y - 0.07, s.z, { tone: '#ffbe6b', power: 0.13, reach: 2.6, size: 0.075 })
    } else lantern(p, x, y - 0.24, z, { r: 0.2, tone: tones[i % tones.length], light: '#ff9a48', cord: 0.05, power: 0.28, reach: 2.6 })
  }
}

export function pole(p, x, z, tall = 2.9) {
  p.cyl([0.16, 0.13, 0.22], [x, 0, z], '#8d8372', { seg: 8 })
  p.cyl([0.05, 0.04, tall], [x, 0, z], darkWood, { seg: 6 })
  p.ball(0.07, [x, tall + 0.03, z], gold, { seg: 6 })
  post(p, x, z, 0.13)
}

// A round table under a parasol, with n stools around it.
export function parasol(p, x, z, tone, { y = 0, n = 3, turn = 0, shade = true } = {}) {
  p.cyl([0.2, 0.2, 0.04], [x, y, z], '#4a4a4f', { seg: 10, b: 0.01 })
  p.cyl([0.03, 0.03, shade ? 1.9 : 0.5], [x, y, z], '#4a4a4f', { seg: 5 })
  p.cyl([0.42, 0.42, 0.05], [x, y + 0.48, z], cream, { seg: 14, b: 0.015 })
  for (const [a, b] of [[0.18, 0.1], [-0.16, -0.08]]) p.cyl([0.045, 0.055, 0.09], [x + a, y + 0.53, z + b], '#c8432f', { seg: 6, b: 0.01 })
  if (shade) for (let i = 0; i < 8; i++) p.at([x, y, z], (i * PI) / 4, () => p.prism([[-0.42, 0], [0.42, 0], [0, 1.02]], 0.03, [0, 1.86, 0.98], i % 2 ? cream : tone, { rot: [-PI / 2 + 0.34, 0, 0], b: 0 }))
  post(p, x, z, 0.36)
  const seats = []
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * PI * 2, [u, w] = [x + Math.sin(a) * 0.78, z + Math.cos(a) * 0.78]
    p.cyl([0.17, 0.17, 0.05], [u, y + 0.33, w], tone, { seg: 9, b: 0.01 })
    p.cyl([0.03, 0.03, 0.33], [u, y, w], '#4a4a4f', { seg: 5 })
    const s = spotOf(p, u, y, w)
    seats.push([s.x, s.z, a + PI])
  }
  return seats
}
