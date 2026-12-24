// The 11 places, the ordinary buildings between them, and the one crane that moves.
// Each building is drawn around its own middle, with its front towards the camera (+z).
import { Group, Mesh, MeshBasicMaterial } from 'three'
import { glow, spotOf } from './kit.js'
import { lamp, screens } from './lamps.js'
import { mood, paint } from './look.js'
import { places } from './places.js'
import { ball, Parts, random, tile } from './shapes.js'
import { block, disc, floorAt, plan } from './world.js'

const PI = Math.PI
const glass = { rough: 0.05, b: 0.03 }
// Behind some windows somebody is home, when the light of the day is going.
const luck = random(19)
const warm = ['#ffc874', '#ffd896', '#ffb45e']
const behind = (tone, bright = 0.35 + luck() * 0.6) => (luck() < mood.home ? [warm[Math.floor(luck() * 3)], { ...glow(bright), b: 0.03 }] : [tone, glass])
const neon = (k) => (mood.home ? glow(k) : {})
const leafy = { tip: '#94ad52', rough: 1 }
const white = '#f7ecd8', stone = '#c4b79f', gold = '#e6ab2c', iron = '#34414a', leaves = '#54753a'
// Where the crane stands on the building site.
const crane = { x: 3.4, y: 6.1, z: -0.6 }

function pane(p, x, y, z, w, h, { frame = white, tone = '#35587c', bars = true } = {}) {
  p.box([w + 0.18, h + 0.18, 0.1], [x, y - 0.09, z], frame, { b: 0.035 })
  p.box([w, h, 0.1], [x, y, z + 0.025], ...behind(tone))
  if (!bars) return
  p.box([0.055, h, 0.05], [x, y, z + 0.075], frame, { b: 0.015 })
  p.box([w, 0.055, 0.05], [x, y + h / 2, z + 0.075], frame, { b: 0.015 })
}

function door(p, x, y, z, w, h, tone, light) {
  p.box([w + 0.24, h + 0.14, 0.12], [x, y, z], white, { b: 0.04 })
  p.box([w, h, 0.12], [x, y, z + 0.04], tone, { b: 0.04 })
  for (const k of [0.12, 0.56]) p.box([w * 0.66, h * 0.32, 0.06], [x, y + h * k, z + 0.09], light, { b: 0.025 })
  p.ball(0.055, [x + w * 0.36, y + h * 0.5, z + 0.13], gold, { seg: 8 })
}

function flowerBox(p, x, y, z, w) {
  p.box([w, 0.2, 0.24], [x, y, z], '#9b5c2e', { b: 0.04 })
  const n = Math.round(w / 0.17)
  for (let i = 0; i < n; i++) {
    const at = x - w / 2 + ((i + 0.5) * w) / n
    p.ball([0.1, 0.09, 0.1], [at, y + 0.22, z], leaves, { seg: 7, rough: 1 })
    p.ball(0.065, [at + 0.02, y + 0.31, z + 0.05], ['#e0484f', '#f2c33f', '#ee86a6'][i % 3], { seg: 7 })
  }
}

// The same windows on the left and the right wall. `at` lists [z, y] of each one.
const sides = (p, x, at, w, h) => {
  for (const s of [-1, 1]) for (const [z, y] of at) p.at([s * x, 0, z], (s * PI) / 2, () => pane(p, 0, y, 0, w, h))
}

// A low wall around a flat roof.
const parapet = (p, w, d, y, tone) => {
  for (const s of [-1, 1]) {
    p.box([0.14, 0.3, d], [s * (w / 2 - 0.07), y, 0], tone, { b: 0.03 })
    p.box([w, 0.3, 0.14], [0, y, s * (d / 2 - 0.07)], tone, { b: 0.03 })
  }
}

// My spare hoodie, a towel and one pair of socks, drying on the roof.
function washingLine(p) {
  const [a, b] = [[-1.25, 1.3, 0.5], [1.25, 1.3, -0.3]]
  for (const [x, y, z] of [a, b]) p.cyl([0.06, 0.05, y + 0.1], [x, 0, z], '#7a4a22', { seg: 8 }), p.ball(0.08, [x, y + 0.12, z], white, { seg: 8 })
  p.rod([a, [0, 1.2, 0.1], b], 0.022, white, { sides: 5 })
  const turn = Math.atan2(a[2] - b[2], b[0] - a[0])
  const hang = (t, fn) => p.at([a[0] + (b[0] - a[0]) * t, 1.24 - 0.2 * t * (1 - t), a[2] + (b[2] - a[2]) * t], turn, fn)
  const peg = (x) => p.box([0.045, 0.14, 0.07], [x, -0.05, 0], gold, { b: 0.015 })
  hang(0.3, () => {
    p.box([0.56, 0.62, 0.14], [0, -0.68, 0], '#4a3fe0', { b: 0.05 })
    p.box([0.6, 0.1, 0.17], [0, -0.7, 0], '#372db8', { b: 0.05 })
    for (const s of [-1, 1]) p.box([0.18, 0.56, 0.13], [s * 0.36, -0.66, 0], '#4a3fe0', { b: 0.05, rot: [0, 0, s * 0.3] }), peg(s * 0.2)
    p.box([0.3, 0.14, 0.05], [0, -0.52, 0.07], '#372db8', { b: 0.02 })
    p.ring([0.13, 0.06], [0, -0.06, 0.02], '#372db8', { seg: 14, sides: 7, rot: [0.5, 0, 0] })
  })
  hang(0.63, () => {
    for (let i = 0; i < 5; i++) p.box([0.5, 0.15, 0.05], [0, -0.75 + i * 0.145, 0], i % 2 ? white : '#e0952a', { b: 0.015 })
    for (const s of [-1, 1]) peg(s * 0.2)
  })
  hang(0.86, () => {
    for (const s of [-1, 1]) {
      p.box([0.13, 0.36, 0.08], [s * 0.11, -0.4, 0], '#c23a28', { b: 0.03 })
      p.box([0.22, 0.12, 0.08], [s * 0.11 + 0.045, -0.44, 0], white, { b: 0.035 })
      peg(s * 0.11)
    }
  })
}

const draw = {
  // A small townhouse: blue door, red stripes, and my washing on the roof.
  house(p) {
    const wall = '#e9d3a4', brick = '#b5543a'
    p.box([3.3, 0.24, 3.9], [0, 0, 0], stone, { b: 0.05 })
    p.box([3.1, 1.5, 3.7], [0, 0.2, 0], brick, { b: 0.06 })
    p.box([3.1, 1.35, 3.7], [0, 1.66, 0], wall, { b: 0.06 })
    p.box([3.24, 0.14, 3.84], [0, 1.6, 0], white, { b: 0.04 })
    p.box([3.36, 0.2, 3.96], [0, 2.96, 0], white, { b: 0.05 })
    p.box([2.9, 0.06, 3.5], [0, 3.13, 0], '#a08a72', { b: 0.02 })
    parapet(p, 3.24, 3.84, 3.12, brick)
    door(p, -0.85, 0.3, 1.86, 0.8, 1.2, '#2c66b8', '#4a83d0')
    for (let i = 0; i < 3; i++) p.box([1.2, 0.1, 0.24], [-0.85, 0.2 - i * 0.1, 2 + i * 0.2], '#d9cfba', { b: 0.025 })
    for (let i = 0; i < 5; i++) p.box([0.29, 0.08, 0.6], [-1.43 + i * 0.29, 1.62, 2.1], i % 2 ? white : '#c23a28', { rot: [0.36, 0, 0], b: 0.025 })
    pane(p, 0.72, 0.62, 1.86, 1.05, 0.78)
    flowerBox(p, 0.72, 0.36, 2, 1.25)
    for (const x of [-0.8, 0.72]) pane(p, x, 1.98, 1.86, 0.72, 0.74), flowerBox(p, x, 1.72, 2, 0.9)
    sides(p, 1.55, [[-1, 0.6], [0.6, 0.6], [-1, 1.98], [0.6, 1.98]], 0.6, 0.74)
    p.box([0.5, 0.9, 0.5], [1.1, 3.1, -1.3], brick, { b: 0.04 })
    p.box([0.62, 0.14, 0.62], [1.1, 3.98, -1.3], '#d9cfba', { b: 0.03 })
    p.at([0, 3.16, 0.4], 0, () => washingLine(p))
    // The mailbox: this is where you find how to write to me.
    p.at([1.3, 0, 2.42], -0.2, () => {
      p.box([0.1, 0.6, 0.1], [0, 0, 0], '#8a562c', { b: 0.02 })
      p.box([0.28, 0.16, 0.46], [0, 0.6, 0], '#c23a28', { b: 0.02 })
      p.cyl([0.14, 0.14, 0.46], [0, 0.75, -0.23], '#c23a28', { seg: 16, rot: [PI / 2, 0, 0] })
      p.box([0.03, 0.2, 0.08], [0.16, 0.74, 0.05], gold, { b: 0.01 })
    })
    disc(p.m.elements[12] + 1.3, p.m.elements[14] + 2.42, 0.16)
  },

  ualberta(p) {
    const brick = '#b0573d', trim = '#f3e4c4', green = '#2c6e45'
    p.box([7.9, 0.26, 4], [0, 0, 0], stone, { b: 0.07 })
    p.box([7.4, 1.75, 3], [0, 0.22, -0.3], brick, { b: 0.07 })
    // Courses of brick, laid in a few raised rows.
    for (let k = 0; k < 5; k++) p.box([7.46, 0.09, 3.06], [0, 0.5 + k * 0.28, -0.3], k % 2 ? '#bb6246' : '#a24e36', { b: 0.03 })
    for (const y of [0.24, 1.86]) p.box([7.6, 0.17, 3.2], [0, y, -0.3], trim, { b: 0.05 })
    p.prism([[-1.85, 0], [1.85, 0], [0, 0.98]], 7.9, [0, 2, -0.3], green, { rot: [0, PI / 2, 0], b: 0.09 })
    for (let i = 0; i < 15; i++) {
      const x = -3.64 + i * 0.52
      p.rod([[x, 2.16, 1.44], [x, 3.02, -0.24]], 0.055, '#35784c', { sides: 8 })
    }
    p.rod([[-3.95, 3.04, -0.3], [3.95, 3.04, -0.3]], 0.1, gold, { sides: 8 })
    // Middle hall with columns.
    p.box([3, 2.2, 1.5], [0, 0.22, 0.9], brick, { b: 0.07 })
    p.box([3.5, 0.16, 1.2], [0, 0.1, 2.1], '#e0d8c2', { b: 0.05 })
    p.box([3.9, 0.14, 1.5], [0, 0, 2.2], '#d3cab2', { b: 0.05 })
    for (const x of [-1.38, -0.62, 0.62, 1.38]) {
      p.cyl([0.17, 0.145, 1.5], [x, 0.3, 2.35], white, { seg: 14 })
      p.box([0.42, 0.13, 0.42], [x, 0.22, 2.35], trim, { b: 0.04 })
      p.box([0.42, 0.13, 0.42], [x, 1.74, 2.35], trim, { b: 0.04 })
    }
    p.box([3.6, 0.56, 1.5], [0, 1.86, 1.85], trim, { b: 0.06 })
    p.prism([[-1.9, 0], [1.9, 0], [0, 0.8]], 1.6, [0, 2.42, 1.85], trim, { b: 0.07 })
    p.prism([[-1.3, 0], [1.3, 0], [0, 0.54]], 0.1, [0, 2.5, 2.64], green, { b: 0.03 })
    p.cyl([0.17, 0.17, 0.08], [0, 2.7, 2.66], gold, { seg: 18, rot: [PI / 2, 0, 0] })
    for (const s of [-1, 1]) for (const z of [1.27, 1.85, 2.43]) p.add(tile(2.14, 0.16, 0.6), [s, 2.72, z], green, { rot: [0, 0, -s * 0.4] })
    p.rod([[0, 3.26, 1.02], [0, 3.26, 2.72]], 0.08, '#235a38', { sides: 10 })
    p.text('UALBERTA', 0.36, [0, 1.96, 2.64], '#1f6b41', { fat: 0.18 })
    door(p, 0, 0.26, 1.66, 0.88, 1.3, '#7d4a24', '#96602f')
    // Little golden dome.
    p.box([1.15, 0.4, 1.15], [0, 2.9, -0.3], trim, { b: 0.05 })
    for (let i = 0; i < 8; i++) p.cyl([0.06, 0.06, 0.46], [Math.cos((i * PI) / 4 + 0.4) * 0.42, 3.28, -0.3 + Math.sin((i * PI) / 4 + 0.4) * 0.42], white, { seg: 8 })
    p.cyl([0.3, 0.3, 0.46], [0, 3.28, -0.3], '#35587c', glass)
    p.cyl([0.58, 0.58, 0.13], [0, 3.72, -0.3], trim, { seg: 24 })
    p.ball([0.5, 0.54, 0.5], [0, 3.86, -0.3], gold, { seg: 24 })
    p.rod([[0, 4.34, -0.3], [0, 4.56, -0.3]], 0.035, gold)
    p.ball(0.08, [0, 4.6, -0.3], gold, { seg: 10 })
    for (const s of [-1, 1]) for (const x of [1.98, 2.7, 3.35]) pane(p, s * x, 0.68, 1.22, 0.42, 0.88, { frame: trim })
  },

  amazon(p) {
    const frame = '#e2cfa2', tone = '#2a5278', orange = '#e8862a'
    const floorBlock = (x, y, z, w, d, floors, high) => {
      p.box([w, floors * high, d], [x, y, z], tone, { rough: 0.05, b: 0.06 })
      for (let k = 0; k <= floors; k++) p.box([w + 0.2, 0.13, d + 0.2], [x, y + k * high - 0.06, z], frame, { b: 0.045 })
      const nx = Math.round(w / 0.62), nz = Math.round(d / 0.62)
      for (let i = 0; i <= nx; i++) for (const s of [-1, 1]) p.box([0.07, floors * high, 0.09], [x - w / 2 + (i * w) / nx, y, z + s * (d / 2 + 0.03)], frame, { b: 0.02 })
      for (let i = 1; i < nz; i++) for (const s of [-1, 1]) p.box([0.09, floors * high, 0.07], [x + s * (w / 2 + 0.03), y, z - d / 2 + (i * d) / nz], frame, { b: 0.02 })
      // Late work: some offices still have their lights on.
      if (!mood.home) return
      for (let k = 0; k < floors; k++) {
        for (let i = 0; i < nx; i++) if (luck() < mood.home) p.box([w / nx - 0.1, high - 0.2, 0.03], [x - w / 2 + ((i + 0.5) * w) / nx, y + k * high + 0.1, z + d / 2 + 0.005], warm[i % 3], { b: 0, ...glow(0.3 + luck() * 0.5) })
        for (let i = 0; i < nz; i++) if (luck() < mood.home) p.box([0.03, high - 0.2, d / nz - 0.1], [x + w / 2 + 0.005, y + k * high + 0.1, z - d / 2 + ((i + 0.5) * d) / nz], warm[i % 3], { b: 0, ...glow(0.3 + luck() * 0.5) })
      }
    }
    p.box([5.5, 0.2, 4.5], [0, 0, 0], stone, { b: 0.06 })
    floorBlock(0, 0.24, -0.1, 4.9, 3.9, 1, 1.26)
    floorBlock(-0.3, 1.6, -0.25, 4.1, 3.3, 6, 0.62)
    floorBlock(0.45, 5.42, -0.4, 3, 2.6, 4, 0.62)
    p.box([3.2, 0.3, 2.8], [0.45, 7.9, -0.4], orange, { b: 0.06 })
    p.box([0.9, 0.4, 0.8], [0.9, 8.2, -0.7], '#b9b4aa', { b: 0.05 })
    p.cyl([0.24, 0.24, 0.26], [-0.2, 8.2, -0.2], '#b9b4aa', { seg: 14 })
    for (const [x, y, z] of [[2.15, 1.62, 1.2], [2.2, 1.62, 0.4], [2.15, 1.62, -0.5], [-1.75, 5.44, 0.85], [-1.75, 5.44, 0.1], [-1.7, 5.44, -0.75]])
      p.ball([0.3, 0.27, 0.32], [x, y + 0.18, z], leaves, { seg: 10, ...leafy })
    p.box([3.7, 0.2, 1.15], [0, 1.46, 2.25], orange, { b: 0.07 })
    p.text('AMAZON', 0.62, [0, 1.72, 2.62], '#fffaf0', { fat: 0.18, ...neon(0.8) })
    for (const x of [-1.7, 1.7]) p.cyl([0.07, 0.07, 1.36], [x, 0.14, 2.65], frame, { seg: 12 })
    for (const x of [-0.42, 0.42]) {
      p.box([0.8, 1.16, 0.08], [x, 0.24, 1.94], orange, { b: 0.03 })
      p.box([0.62, 0.98, 0.08], [x, 0.33, 1.97], '#9cc9de', glass)
    }
    const parcel = (x, y, z, w, h, d, turn) =>
      p.at([x, y, z], turn, () => {
        p.box([w, h, d], [0, 0, 0], '#cf9657', { b: 0.03 })
        p.box([w * 0.16, h + 0.015, d + 0.015], [0, 0, 0], '#efdcb2', { b: 0.03 })
      })
    parcel(2.05, 0.18, 2.05, 0.72, 0.5, 0.6, 0.2)
    parcel(2.6, 0.18, 1.9, 0.5, 0.38, 0.5, -0.25)
    parcel(2.1, 0.68, 2, 0.5, 0.36, 0.44, -0.15)
  },

  confluent(p) {
    const navy = '#27468f', ribbon = '#4fb8d8', pale = '#e8eef4'
    p.cyl([2.25, 2.2, 0.26], [0, 0, 0], stone, { seg: 40, b: 0.07 })
    p.cyl([1.62, 1.3, 7], [0, 0.22, 0], navy, { seg: 40, rough: 0.05, tip: '#4a78cc' })
    for (let k = 1; k < 11; k++) p.cyl([1.665 - k * 0.029, 1.665 - k * 0.029, 0.11], [0, 0.72 + k * 0.6, 0], pale, { seg: 40, b: 0.03 })
    // Two streams climb around the tower.
    for (const start of [0.5, 0.5 + PI]) {
      const pts = Array.from({ length: 64 }, (_, i) => {
        const t = i / 63
        const a = start + t * PI * 3.2
        const r = 1.83 - t * 0.32
        return [Math.cos(a) * r, 0.7 + t * 6.3, Math.sin(a) * r]
      })
      p.rod(pts, 0.14, ribbon, { sides: 8, ...neon(0.7) })
    }
    if (mood.home) for (let k = 0; k < 11; k++) for (let i = 0; i < 9; i++) {
      const a = i * 0.36 - 0.9, high = 0.86 + k * 0.6
      if (luck() < mood.home * 0.8) p.box([0.42, 0.4, 0.05], [Math.sin(a) * (1.6 - high * 0.046), high, Math.cos(a) * (1.6 - high * 0.046)], warm[i % 3], { b: 0, turn: a, ...glow(0.3 + luck() * 0.5) })
    }
    p.cyl([1.44, 1.32, 0.26], [0, 7.2, 0], pale, { seg: 40, b: 0.08 })
    p.cyl([0.95, 0.85, 0.36], [0, 7.45, 0], navy, { seg: 32, rough: 0.05 })
    p.ring([0.9, 0.09], [0, 7.83, 0], ribbon, { seg: 36 })
    p.ball(0.2, [0, 7.96, 0], pale, { seg: 14 })
    p.box([4.3, 0.2, 1.1], [0, 1.44, 1.85], pale, { b: 0.07 })
    p.text('CONFLUENT', 0.52, [0, 1.7, 2.2], '#1f4bb0', { fat: 0.19 })
    for (const x of [-1.95, 1.95]) p.cyl([0.09, 0.09, 1.28], [x, 0.18, 2.2], pale, { seg: 12 })
    for (const x of [-0.4, 0.4]) {
      p.box([0.76, 1.14, 0.1], [x, 0.24, 1.62], pale, { b: 0.03 })
      p.box([0.58, 0.96, 0.1], [x, 0.33, 1.65], '#8fcfe2', glass)
    }
    for (const s of [-1, 1]) p.cyl([0.3, 0.36, 0.3], [s * 1.3, 0.24, 2.05], pale, { seg: 16 }), p.ball([0.34, 0.3, 0.34], [s * 1.3, 0.72, 2.05], leaves, { seg: 12, ...leafy })
  },

  pcl(p) {
    const concrete = '#cfc8b8', yellow = '#eab12c', orange = '#e8752f'
    // Half-built floors.
    p.at([-2.2, 0, -0.8], 0, () => {
      for (const y of [0.06, 1.06, 2.06]) p.box([3.6, 0.2, 3], [0, y, 0], concrete, { b: 0.04 })
      for (const y of [0.24, 1.24]) for (const x of [-1.55, 0, 1.55]) for (const z of [-1.25, 1.25]) p.box([0.26, 0.86, 0.26], [x, y, z], '#bdb6a6', { b: 0.03 })
      for (const x of [-1.55, 0, 1.55]) for (const z of [-1.25, 1.25]) for (const d of [-0.07, 0.07]) p.rod([[x + d, 2.2, z], [x + d, 2.7, z + d]], 0.026, '#b5562f', { sides: 6 })
      for (let i = 0; i < 4; i++) p.box([0.75, 0.46, 0.16], [-1.05 + i * 0.7, 1.24, -1.2], i % 2 ? '#c9583b' : '#d5694a', { b: 0.03 })
      p.at([1.95, 0, 0.5], 0, () => {
        for (const z of [-0.2, 0.2]) p.rod([[0.3, 0.1, z], [-0.12, 2.4, z]], 0.04, yellow, { sides: 7 })
        for (let i = 0; i < 7; i++) p.rod([[0.26 - i * 0.055, 0.35 + i * 0.3, -0.2], [0.26 - i * 0.055, 0.35 + i * 0.3, 0.2]], 0.03, yellow, { sides: 6 })
      })
    })
    // Digger.
    p.at([0.9, 0.05, 1.25], -0.3, () => {
      for (const z of [-0.42, 0.42]) {
        p.box([1.35, 0.34, 0.26], [0, 0, z], '#3a3a42', { b: 0.15 })
        for (const x of [-0.45, 0, 0.45]) p.cyl([0.11, 0.11, 0.05], [x, 0.17, z + (z > 0 ? 0.12 : -0.17)], '#8c8c94', { seg: 10, rot: [PI / 2, 0, 0] })
      }
      p.box([1.15, 0.42, 0.86], [-0.1, 0.36, 0], yellow, { b: 0.09 })
      p.box([0.52, 0.62, 0.6], [0.05, 0.74, -0.08], '#35587c', { rough: 0.05, b: 0.06 })
      p.box([0.62, 0.1, 0.7], [0.05, 1.34, -0.08], yellow, { b: 0.04 })
      p.rod([[0.42, 0.62, 0.2], [1.05, 1.5, 0.2], [1.75, 1.05, 0.2]], 0.09, yellow, { sides: 8 })
      p.rod([[1.75, 1.05, 0.2], [1.68, 0.42, 0.2]], 0.075, yellow, { sides: 8 })
      p.box([0.34, 0.34, 0.46], [1.6, 0.12, 0.2], '#55555f', { b: 0.07, rot: [0, 0, 0.3] })
    })
    // Pipes and cones.
    for (const [x, y] of [[0, 0], [0.34, 0], [0.68, 0], [0.17, 0.29], [0.51, 0.29]]) {
      p.cyl([0.16, 0.16, 1.7], [-4.95 + x, 0.2 + y, 0.6], '#a9b0b2', { seg: 14, rot: [PI / 2, 0, 0] })
      p.cyl([0.115, 0.115, 0.03], [-4.95 + x, 0.2 + y, 2.29], '#3c4650', { seg: 12, rot: [PI / 2, 0, 0] })
    }
    for (const [x, z] of [[4.6, 2], [3.2, 2.1], [-0.5, 0.95]]) {
      p.box([0.36, 0.05, 0.36], [x, 0.05, z], orange, { b: 0.02 })
      p.cyl([0.15, 0.03, 0.5], [x, 0.09, z], orange, { seg: 12 })
      p.cyl([0.108, 0.085, 0.1], [x, 0.28, z], white, { seg: 12, b: 0.01 })
    }
    // A fence of panels around the site, a striped barrier along the front, and the name.
    const panel = (i) => (i % 2 ? '#2f7f8c' : '#e8dcc2')
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p.box([0.07, 0.8, 1.05], [s * 5.35, 0.05, -2.3 + i * 1.12], panel(i), { b: 0.02 })
    for (let i = 0; i < 9; i++) p.box([1.12, 0.8, 0.07], [-4.74 + i * 1.185, 0.05, -2.85], panel(i), { b: 0.02 })
    for (let i = 0; i < 12; i++) if (i < 3 || i > 7) p.box([0.86, 0.26, 0.1], [-4.86 + i * 0.885, 0.42, 2.72], i % 2 ? white : orange, { b: 0.035 })
    for (const x of [-5.25, -2.7, 1.8, 5.25]) p.box([0.12, 0.8, 0.12], [x, 0, 2.66], '#55555f', { b: 0.03 }), p.ball(0.09, [x, 0.86, 2.66], '#f2b52f', { seg: 8 })
    p.box([3.4, 1.25, 0.14], [-0.45, 0.3, 2.76], white, { b: 0.05 })
    p.box([3.4, 0.2, 0.17], [-0.45, 0.3, 2.76], yellow, { b: 0.05 })
    p.text('PCL', 0.72, [-0.45, 0.65, 2.86], '#1f6b41', { fat: 0.2 })
    // The part of the crane that stands still.
    p.at([crane.x, 0, crane.z], 0, () => {
      p.box([1.4, 0.36, 1.4], [0, 0, 0], concrete, { b: 0.05 })
      lattice(p, 0.34, 0.34, 0.36, crane.y - 0.36, 8, yellow, yellow)
    })
  },

  piko(p) {
    const violet = '#7a58c8', deep = '#6646b4'
    p.box([4.7, 0.22, 3.8], [0, 0, 0], stone, { b: 0.06 })
    p.prism([[-2.1, 0], [2.1, 0], [2.1, 2.05], [-2.1, 3.15]], 3.1, [0, 0.18, 0], violet, { b: 0.09 })
    for (let i = 0; i < 9; i++) {
      const x = -1.9 + i * 0.475
      p.box([0.05, 1.98 + (1.9 - x) * 0.26, 0.05], [x, 0.24, 1.545], deep, { b: 0.015 })
    }
    // A slanted roof of wide boards that run down to the right.
    p.box([4.7, 0.1, 3.6], [0, 2.78, 0], '#2f2060', { rot: [0, 0, -0.256], b: 0.03 })
    for (let i = 0; i < 6; i++) p.add(tile(4.78, 0.2, 0.62), [0, 2.82, -1.55 + i * 0.62], i % 2 ? '#55389f' : '#4c3192', { rot: [0, 0, -0.256] })
    // Big window with the desk where the work got done.
    p.box([2.1, 1.35, 0.16], [0.75, 0.62, 1.56], white, { b: 0.05 })
    p.box([1.86, 1.12, 0.1], [0.75, 0.74, 1.62], '#f7dc98', { b: 0.02 })
    p.box([1.6, 0.09, 0.2], [0.75, 0.98, 1.68], '#b0713a', { b: 0.02 })
    p.box([0.62, 0.42, 0.05], [0.62, 1.16, 1.72], '#2a2d3b', { b: 0.02 })
    p.box([0.54, 0.34, 0.05], [0.62, 1.2, 1.735], '#58bfd6', { b: 0.015 })
    for (const [y, w, c] of [[1.43, 0.3, '#ffffff'], [1.35, 0.2, '#ffe36b'], [1.27, 0.34, '#ffffff']]) p.box([w, 0.035, 0.03], [0.62 - (0.4 - w) / 2, y, 1.765], c, { b: 0.008 })
    p.box([0.08, 0.12, 0.05], [0.62, 1.06, 1.71], '#2a2d3b', { b: 0.02 })
    p.rod([[1.3, 1.07, 1.72], [1.42, 1.34, 1.72], [1.25, 1.5, 1.74]], 0.018, '#d8503a', { sides: 5 })
    p.cyl([0.12, 0.05, 0.12], [1.22, 1.42, 1.74], '#d8503a', { seg: 10 })
    p.cyl([0.08, 0.1, 0.13], [0, 1.07, 1.73], '#e07a35', { seg: 9 })
    p.ball([0.13, 0.14, 0.09], [0, 1.3, 1.73], leaves, { seg: 8, rough: 1 })
    door(p, -1.25, 0.2, 1.56, 0.82, 1.55, '#eab12c', '#f2c656')
    p.box([1.2, 0.14, 0.55], [-1.25, 0, 1.9], '#d9cfba', { b: 0.04 })
    p.text('PIKO', 0.7, [0.72, 2.94, 1.55], '#f2b52f', { fat: 0.2, rot: [0, 0, -0.256] })
    // Dish, for working from far away.
    p.at([-1.05, 3.12, -0.35], 0.35, () => {
      p.cyl([0.1, 0.08, 0.55], [0, -0.1, 0], '#cfd0cc', { seg: 10 })
      p.cyl([0.1, 0.78, 0.26], [0, 0.55, 0.05], white, { seg: 26, rot: [0.85, 0, 0], b: 0.03 })
      p.cyl([0.62, 0.62, 0.02], [0, 0.72, 0.24], '#e4ddd0', { seg: 24, rot: [0.85, 0, 0], b: 0.005 })
      p.rod([[0, 0.7, 0.2], [0, 1.08, 0.66]], 0.025, '#8c97a3', { sides: 5 })
      p.ball(0.085, [0, 1.1, 0.68], '#d8503a', { seg: 9 })
    })
  },

  // A library made of giant books.
  kafka(p) {
    const book = (y, w, h, d, cover, edge, turn) =>
      p.at([0, y, 0], turn, () => {
        p.box([w - 0.3, h - 0.2, d - 0.3], [0, 0.1, -0.12], '#f6e8c6', { b: 0.03 })
        for (let y = 0.3; y < h - 0.25; y += 0.24) p.box([w - 0.26, 0.09, d - 0.26], [0, y, -0.12], '#e2d0a6', { b: 0.03 })
        for (const at of [0, h - 0.14]) p.box([w, 0.15, d], [0, at, 0], cover, { b: 0.055 })
        p.box([w, h, 0.3], [0, 0, d / 2 - 0.12], cover, { b: 0.12 })
        for (const x of [-w / 2 + 0.34, w / 2 - 0.34]) p.box([0.12, h + 0.02, 0.33], [x, -0.01, d / 2 - 0.12], edge, { b: 0.04 })
      })
    p.box([6, 0.18, 4], [0, 0, 0], stone, { b: 0.06 })
    book(0.16, 5.6, 1.75, 3.5, '#c43f70', gold, 0)
    book(1.91, 5.1, 1.02, 3.3, '#2f8b95', gold, 0.05)
    book(2.93, 4.5, 0.72, 3.1, '#eab12c', '#d8503a', -0.07)
    p.at([0, 1.91, 0], 0.05, () => p.text('KAFKA', 0.56, [0, 0.23, 1.72], '#fff4da', { fat: 0.18 }))
    // Open book as the roof.
    for (const s of [-1, 1]) {
      p.at([0, 3.66, 0], -0.07, () => {
        p.box([2.36, 0.1, 3], [s * 1.12, 0.2, 0], '#d8503a', { rot: [0, 0, s * 0.2], b: 0.04 })
        p.box([2.2, 0.2, 2.8], [s * 1.08, 0.28, 0], '#efe2c2', { rot: [0, 0, s * 0.2], b: 0.08 })
        for (let k = 0; k < 7; k++) p.box([k % 3 === 2 ? 1.05 : 1.6, 0.03, 0.09], [s * 1.1 - (k % 3 === 2 ? 0.27 : 0), 0.485 - (k % 3 === 2 ? s * 0.054 : 0), -1.02 + k * 0.33], '#b9a987', { rot: [0, 0, s * 0.2], b: 0.01 })
      })
    }
    p.box([0.34, 1.0, 0.05], [1.5, 2.1, 1.75], '#d8402e', { b: 0.015 })
    door(p, 0, 0.18, 1.72, 1, 1.42, '#8a5226', '#a66a35')
    for (const x of [-1.72, 1.72]) pane(p, x, 0.66, 1.79, 0.8, 0.66)
    for (const x of [-0.86, 0.86]) p.cyl([0.11, 0.05, 0.14], [x, 1.3, 1.88], gold, { seg: 12 }), p.ball(0.09, [x, 1.26, 1.88], '#ffe08a', { seg: 10 })
    p.box([1.7, 0.14, 0.55], [0, 0, 2.05], '#d9cfba', { b: 0.04 })
  },

  // A brick block with my radio mast on the roof.
  audiojev(p) {
    const red = '#c0372a', brick = '#a8573f'
    p.box([4.1, 0.22, 3.7], [0, 0, 0], stone, { b: 0.06 })
    p.box([3.8, 2.9, 3.4], [0, 0.2, 0], brick, { b: 0.06 })
    p.box([3.94, 0.12, 3.54], [0, 1.62, 0], white, { b: 0.04 })
    p.box([4.04, 0.18, 3.64], [0, 3.06, 0], white, { b: 0.05 })
    p.box([3.6, 0.06, 3.2], [0, 3.22, 0], '#8b7f74', { b: 0.02 })
    parapet(p, 4, 3.6, 3.2, brick)
    // One bar per option: how sure the model is.
    p.box([1.95, 1.06, 0.12], [-0.7, 1.86, 1.72], '#232733', { b: 0.05 })
    for (const [k, w, c] of [[0, 1.5, '#56b661'], [1, 0.72, '#e8b437'], [2, 0.4, '#e07a35'], [3, 0.2, '#d8506a']])
      p.box([w, 0.14, 0.08], [-1.5 + w / 2, 2.62 - k * 0.21, 1.79], c, { b: 0.03 })
    pane(p, 1.1, 1.98, 1.71, 0.7, 0.8)
    door(p, 1.1, 0.24, 1.71, 0.7, 1.1, '#2c66b8', '#4a83d0')
    for (const x of [-1.25, -0.2]) pane(p, x, 0.5, 1.71, 0.78, 0.82)
    p.box([2.2, 0.1, 0.5], [-0.72, 1.42, 1.9], red, { rot: [0.3, 0, 0], b: 0.03 })
    sides(p, 1.91, [[-0.9, 0.5], [0.5, 0.5], [-0.9, 1.98], [0.5, 1.98]], 0.62, 0.8)
    p.text('AUDIO JEV', 0.44, [0, 3.5, 1.62], white, { fat: 0.19, gap: 0.36 })
    p.at([0, 3.26, -0.5], 0, () => lattice(p, 0.7, 0.14, 0, 2.5, 5, red, white))
    p.rod([[0, 5.74, -0.5], [0, 6.2, -0.5]], 0.05, '#dcd6ca')
    p.ball(0.16, [0, 6.26, -0.5], red, { seg: 14 })
    // Radio waves on both sides of the mast.
    for (const side of [0.65, PI + 0.65])
      for (const [k, R] of [0.42, 0.7, 0.98].entries())
        p.ring([R, 0.05], [0, 6.26, -0.5], ['#e8b437', '#e07a35', '#d8503a'][k], { seg: 12, sides: 7, arc: 1.3, rot: [PI / 2, side, 0] })
  },

  // A sports hall with the roof left off, so you can look in at the court.
  badminton(p) {
    const wall = '#ead9b5', trim = '#c0482f', tall = 2.1
    const line = (x, z, w, d) => p.mark(w, d, [x, 0.105, z], white)
    p.box([11, 0.14, 6], [0, -0.05, 0], '#cf6a43', { b: 0.04 })
    p.box([8.9, 0.04, 4.6], [0, 0.055, 0], '#2c8795', { b: 0.015 })
    p.box([11, tall, 0.22], [0, 0, -2.9], wall, { b: 0.05 })
    p.box([11.1, 0.14, 0.34], [0, tall, -2.9], trim, { b: 0.04 })
    p.box([2.5, 0.32, 0.42], [0, 1.45, 2.9], trim, { b: 0.06 })
    for (const s of [-1, 1]) {
      p.box([0.22, tall, 5.9], [s * 5.4, 0, 0], wall, { b: 0.05 })
      p.box([0.34, 0.14, 6.1], [s * 5.4, tall, 0], trim, { b: 0.04 })
      for (let i = 0; i < 4; i++) p.at([s * 5.52, 0, -2 + i * 1.3], (s * PI) / 2, () => pane(p, 0, 0.9, 0, 0.86, 0.72))
      p.box([3.9, 0.62, 0.2], [s * 3.45, 0, 2.9], wall, { b: 0.05 })
      p.box([3.9, 0.12, 0.3], [s * 3.45, 0.6, 2.9], trim, { b: 0.04 })
      p.box([0.34, 1.5, 0.34], [s * 1.35, 0, 2.9], trim, { b: 0.05 })
    }
    // Roof beams.
    for (const x of [-3.6, 0, 3.6]) {
      p.rod(Array.from({ length: 9 }, (_, i) => [x, tall + 0.1 + Math.sin((i / 8) * PI) * 0.75, -2.9 + (i / 8) * 5.8]), 0.07, white, { sides: 6 })
      p.box([0.18, x ? tall + 0.1 : 0.5, 0.18], [x, x ? 0 : 1.7, 2.9], white, { b: 0.04 })
    }
    for (const s of [-1, 1]) {
      line(0, s * 2.15, 8.6, 0.07)
      line(0, s * 1.83, 8.6, 0.06)
      line(s * 4.27, 0, 0.07, 4.36)
      line(s * 3.75, 0, 0.06, 4.3)
      line(s * 1.27, 0, 0.06, 4.3)
      line(s * 2.78, 0, 3, 0.06)
      p.cyl([0.2, 0.2, 0.1], [0, 0.05, s * 2.42], iron, { seg: 14 })
      p.cyl([0.06, 0.06, 1.42], [0, 0.05, s * 2.42], white, { seg: 10 })
    }
    p.box([0.05, 0.1, 4.84], [0, 1.36, 0], white, { b: 0.02 })
    for (let i = 0; i < 6; i++) p.rod([[0, 0.7 + i * 0.12, -2.4], [0, 0.7 + i * 0.12, 2.4]], 0.012, '#4b3a34', { sides: 3 })
    for (let i = 0; i <= 34; i++) p.rod([[0, 0.68, -2.38 + i * 0.14], [0, 1.38, -2.38 + i * 0.14]], 0.01, '#4b3a34', { sides: 3 })
    // A shuttlecock as big as a tree.
    p.at([-4.6, 0.1, 1.9], 0, () => {
      p.ball([0.38, 0.36, 0.38], [0, 0.32, 0], white, { seg: 18 })
      p.cyl([0.39, 0.42, 0.15], [0, 0.42, 0], '#c23a28', { seg: 20 })
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * PI * 2
        p.at([Math.cos(a) * 0.33, 0.52, Math.sin(a) * 0.33], PI / 2 - a, () => {
          p.rod([[0, 0, 0], [0, 1.15, 0.46]], 0.025, '#e4dccb', { sides: 5 })
          p.box([0.25, 0.66, 0.045], [0, 0.57, 0.23], '#fbf6ea', { rot: [0.38, 0, 0], b: 0.02 })
        })
      }
    })
  },

  // A climbing gym: the wall is the front of the building.
  climbing(p) {
    const r = random(9)
    const walls = [['#f1e2c6', 0.02], ['#e07a35', 0.2], ['#6f7ea0', -0.06], ['#f1e2c6', 0.16]]
    const tones = ['#d8402e', '#2f7fb8', '#eab12c', '#4f9f55', '#d0568f', '#7a58c8']
    const high = 3
    p.box([7.2, 3.5, 2], [0, 0, -1.4], '#4c5a78', { b: 0.06 })
    p.box([7.36, 0.2, 2.2], [0, 3.46, -1.4], '#e07a35', { b: 0.05 })
    for (const [x, w] of [[-2, 1.2], [0.3, 0.9], [2.3, 1.3]]) p.box([w, 0.4, 0.8], [x, 3.64, -1.6], '#b9b4aa', { b: 0.05 })
    sides(p, 3.61, [[-2, 0.6], [-1.1, 0.6], [-2, 2], [-1.1, 2]], 0.6, 0.8)
    p.text('CLIMB', 0.66, [0, 3.72, -0.34], '#f2b52f', { fat: 0.2 })
    walls.forEach(([tone, lean], i) => {
      p.at([-2.58 + i * 1.72, 0, -0.45], 0, () => {
        p.box([1.76, high, 0.5], [0, 0, 0], tone, { rot: [lean, 0, 0], b: 0.07 })
        p.box([1.82, 0.16, 0.6], [0, high * Math.cos(lean), high * Math.sin(lean)], iron, { rot: [lean, 0, 0], b: 0.05 })
        const on = (u, v, lift) => [u, v * Math.cos(lean) - lift * Math.sin(lean), v * Math.sin(lean) + lift * Math.cos(lean)]
        for (let k = 0; k < 12; k++) {
          const s = 0.1 + r() * 0.11
          const at = on((r() - 0.5) * 1.4, 0.55 + (k / 12) * (high - 0.75), 0.27)
          p.add(ball(s * 1.25, s, s * 0.8, 9, (x, y, z) => 0.85 + 0.25 * Math.sin(x * 4 + k) * Math.cos(y * 3 + z)), at, tones[(k + i * 2) % 6])
        }
      })
    })
    for (const [x, y, s, c, t] of [[-1.7, 1.45, 0.52, '#eab12c', 0.3], [1.72, 1.9, 0.56, '#d0568f', 0.9], [0.05, 2.2, 0.42, '#4f9f55', 0.1]])
      p.at([x, y, -0.02], 0, () => p.cyl([s, s * 0.28, s * 0.55], [0, 0, 0], c, { seg: 3, rot: [PI / 2, t, 0], b: 0.05 }))
    for (const [x, c] of [[-1.76, '#2f5f9f'], [1.76, '#b8402f']]) {
      p.box([3.44, 0.36, 2.1], [x, 0, 1.3], c, { b: 0.12 })
      for (const s of [-0.56, 0.56]) p.box([0.045, 0.02, 1.8], [x + s, 0.35, 1.3], white, { b: 0.008 })
    }
  },

  // The shop wears a giant wristwatch.
  watches(p) {
    const wall = '#ecd9b2', steel = '#cfd3d4', strap = '#8a4a28', ink = '#24407a'
    p.box([4.6, 0.2, 3.7], [0, 0, 0], stone, { b: 0.06 })
    const lean = 0.56
    p.prism([[-1.5, 0], [1.5, 0], [1.5, 2.1], [-1.5, 3.98]], 3.9, [0, 0.16, 0], wall, { rot: [0, -PI / 2, 0], b: 0.08 })
    const up = Math.cos(lean), out = Math.sin(lean)
    // A spot on the sloping roof: x across, v up the slope, lift away from it.
    const on = (x, v, lift) => [x, 3.3 + v * out + lift * up, -v * up + lift * out]
    const flat = { rot: [lean, 0, 0] }
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 8; k++)
        p.add(tile(0.53, 0.17, 0.84), on(-1.89 + k * 0.54, -1.68 + i * 0.67, -0.02), ['#345c94', '#2f5488', '#3d669e'][(i * 2 + k) % 3], { rot: [lean + 0.1, 0, 0] })
    // Strap over the roof and down the front, then case, dial and hands.
    for (const v of [-1.62, 1.52]) p.box([1.36, 0.18, 0.86], on(0, v, 0.2), strap, { ...flat, b: 0.07 })
    p.box([1.3, 0.72, 0.18], [0, 1.72, 1.98], strap, { b: 0.07 })
    for (const x of [-0.55, 0.55])
      for (const v of [-1.93, -1.74, -1.55, 1.36, 1.55, 1.74]) p.box([0.05, 0.02, 0.12], on(x, v, 0.375), '#f0d6a6', { ...flat, b: 0.008 })
    for (const x of [-0.62, 0.62]) for (const v of [-1.18, 1.18]) p.box([0.24, 0.26, 0.5], on(x, v, 0.18), steel, { ...flat, b: 0.08 })
    p.cyl([1.34, 1.3, 0.42], on(0, 0, 0.12), steel, { ...flat, seg: 48, b: 0.08 })
    p.cyl([1.13, 1.13, 0.05], on(0, 0, 0.52), '#fbf3e0', { ...flat, seg: 48, b: 0.01 })
    p.ring([1.2, 0.085], on(0, 0, 0.56), '#e6e8e8', { ...flat, seg: 48, sides: 10 })
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2
      p.box([i % 3 ? 0.06 : 0.1, 0.035, i % 3 ? 0.17 : 0.27], on(Math.sin(a) * 0.92, Math.cos(a) * 0.92, 0.57), ink, { rot: [lean, -a, 0], b: 0.01 })
    }
    const hand = (deg, long, w, c, lift) => {
      const a = (deg * PI) / 180
      p.rod([-0.12, long].map((k) => on(Math.sin(a) * k, Math.cos(a) * k, lift)), w, c, { sides: 7 })
    }
    // Ten past ten, the way watches are always shown.
    hand(-55, 0.52, 0.055, ink, 0.62)
    hand(60, 0.8, 0.042, ink, 0.66)
    hand(205, 0.86, 0.02, '#d8402e', 0.7)
    p.cyl([0.09, 0.09, 0.1], on(0, 0, 0.62), '#d8402e', { ...flat, seg: 16, b: 0.03 })
    p.rod([on(1.32, 0, 0.32), on(1.62, 0, 0.32)], 0.17, steel, { sides: 14 })
    // Shop front.
    door(p, 0, 0.18, 1.5, 0.86, 1.28, '#2c66b8', '#4a83d0')
    for (let i = 0; i < 9; i++) p.box([0.46, 0.09, 0.72], [-1.84 + i * 0.46, 1.56, 1.84], i % 2 ? white : '#2c66b8', { rot: [0.42, 0, 0], b: 0.03 })
    for (const s of [-1, 1]) {
      pane(p, s * 1.22, 0.55, 1.5, 0.98, 0.84, { tone: '#c4dde2', bars: false })
      for (const [k, c] of [[-0.24, gold], [0.22, '#dfe2e2']]) {
        const x = s * 1.22 + k
        p.box([0.26, 0.16, 0.12], [x, 0.56, 1.62], '#7a4a22', { b: 0.03 })
        p.ring([0.135, 0.034], [x, 0.93, 1.64], c, { seg: 18, sides: 6, rot: [PI / 2, 0, 0] })
        p.cyl([0.11, 0.11, 0.03], [x, 0.93, 1.62], '#ffffff', { seg: 14, rot: [PI / 2, 0, 0], b: 0.005 })
      }
    }
  },
}

// Four legs that narrow from w0 to w1, with crossed bars, in stripes of two colours.
function lattice(p, w0, w1, y0, high, steps, a, b) {
  const at = (k, x, z) => {
    const t = k / steps
    const w = w0 + (w1 - w0) * t
    return [x * w, y0 + high * t, z * w]
  }
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  for (let k = 0; k < steps; k++) {
    const tone = k % 2 ? b : a
    for (let i = 0; i < 4; i++) {
      const [q, n] = [legs[i], legs[(i + 1) % 4]]
      p.rod([at(k, ...q), at(k + 1, ...q)], 0.065, tone, { sides: 6 })
      p.rod([at(k, ...q), at(k + 1, ...n)], 0.03, tone, { sides: 4 })
      p.rod([at(k, ...n), at(k + 1, ...q)], 0.03, tone, { sides: 4 })
      p.rod([at(k + 1, ...q), at(k + 1, ...n)], 0.035, tone, { sides: 4 })
    }
  }
}

function craneArm(p) {
  const yellow = '#eab12c'
  p.cyl([0.5, 0.5, 0.2], [0, 0, 0], '#55555f', { seg: 18 })
  p.box([0.95, 0.7, 0.85], [0, 0.2, 0], yellow, { b: 0.08 })
  p.box([0.62, 0.62, 0.56], [0.52, 0.02, 0.52], '#35587c', { rough: 0.05, b: 0.06 })
  p.box([0.7, 0.1, 0.64], [0.52, 0.64, 0.52], yellow, { b: 0.04 })
  // Boom: three rails with zigzag bars.
  const n = 11, step = 0.5
  for (const z of [-0.2, 0.2]) p.rod([[0.4, 0.75, z], [0.4 + n * step, 0.75, z]], 0.05, yellow, { sides: 6 })
  p.rod([[0.4, 1.18, 0], [0.2 + n * step, 1.18, 0]], 0.05, yellow, { sides: 6 })
  for (let i = 0; i < n; i++)
    for (const z of [-0.2, 0.2]) {
      const x = 0.4 + i * step
      p.rod([[x, 0.75, z], [x + step / 2, 1.18, 0], [x + step, 0.75, z]], 0.024, yellow, { sides: 4 })
      if (z > 0) p.rod([[x, 0.75, -0.2], [x, 0.75, 0.2]], 0.022, yellow, { sides: 4 })
    }
  // Counterweight side and the peak with its cables.
  p.box([1.7, 0.16, 0.5], [-1.2, 0.68, 0], yellow, { b: 0.05 })
  p.box([0.6, 0.7, 0.62], [-1.75, 0.2, 0], '#c9c6ba', { b: 0.06 })
  for (const z of [-0.24, 0.24]) p.rod([[z, 0.9, z], [0, 1.72, 0]], 0.055, yellow, { sides: 7 })
  for (const end of [[-1.9, 0.85, 0], [2.6, 1.2, 0], [5.1, 1.2, 0]]) p.rod([[0, 1.72, 0], end], 0.022, iron, { sides: 5 })
  // Trolley, cable, hook and a beam on its way over.
  p.box([0.44, 0.14, 0.5], [4.2, 0.62, 0], '#55555f', { b: 0.04 })
  for (const z of [-0.09, 0.09]) p.rod([[4.2, 0.65, z], [4.2, -1.4, z * 0.4]], 0.018, iron, { sides: 5 })
  p.box([0.22, 0.26, 0.16], [4.2, -1.63, 0], '#d8402e', { b: 0.05 })
  for (const x of [-0.5, 0.5]) p.rod([[4.2, -1.59, 0], [4.2 + x, -1.93, 0]], 0.018, iron, { sides: 5 })
  p.box([1.5, 0.2, 0.24], [4.2, -2.13, 0], '#c9583b', { b: 0.03 })
}

// An ordinary city building: a shop below, rows of windows above, and a few things on the roof.
const kinds = [
  ['#c9674a', white, '#2f7f8c'], ['#e2c489', white, '#c23a28'], ['#7f9c8c', '#f1e6cf', '#e8b437'], ['#d98a4e', white, '#3b5f95'],
  ['#8fa9b8', white, '#c23a28'], ['#b5543a', '#ecd9b0', '#5f8a4f'], ['#d9b7a0', '#fff6e4', '#3b5f95'], ['#5f7f95', '#f1e6cf', '#e07a35'],
]
function flats(p, w, d, floors, kind) {
  const [wall, trim, awning] = kinds[kind]
  const base = 1.3, high = 1.05, top = base + floors * high
  p.box([w + 0.14, 0.2, d + 0.14], [0, 0, 0], stone, { b: 0.04 })
  p.box([w - 0.06, base, d - 0.06], [0, 0.1, 0], trim, { b: 0.04 })
  p.box([w, floors * high + 0.08, d], [0, base, 0], wall, { b: 0.05 })
  p.box([w + 0.14, 0.12, d + 0.14], [0, base - 0.06, 0], trim, { b: 0.035 })
  // Shop window, door and awning.
  p.box([w - 1.3, 0.8, 0.08], [-0.45, 0.32, d / 2 - 0.02], ...(mood.home ? ['#ffd08a', { ...glow(0.9), b: 0.03 }] : ['#2f4a63', glass]))
  if (mood.home) {
    const at = spotOf(p, -0.45, 0.9, d / 2 + 0.7)
    lamp(at.x, at.y, at.z, { power: 0.9, reach: 3, size: 0 })
  }
  p.box([0.6, 1, 0.08], [w / 2 - 0.5, 0.2, d / 2 - 0.02], awning, { b: 0.03 })
  const n = Math.round((w - 0.3) / 0.3)
  for (let i = 0; i < n; i++) p.box([(w - 0.3) / n, 0.07, 0.5], [-w / 2 + 0.15 + ((i + 0.5) * (w - 0.3)) / n, base - 0.22, d / 2 + 0.2], i % 2 ? white : awning, { rot: [0.35, 0, 0], b: 0.02 })
  const windows = (wide, off) => {
    const n = Math.max(2, Math.round(wide / 0.95))
    for (let k = 0; k < floors; k++)
      for (let i = 0; i < n; i++) {
        const [x, y] = [-wide / 2 + ((i + 0.5) * wide) / n, base + k * high + 0.28]
        p.box([0.5, 0.66, 0.06], [x, y, off], ...behind('#35506a'))
        p.box([0.62, 0.09, 0.14], [x, y - 0.09, off], trim, { b: 0 })
        p.box([0.62, 0.08, 0.1], [x, y + 0.66, off], trim, { b: 0 })
      }
  }
  windows(w, d / 2 + 0.01)
  for (const s of [-1, 1]) p.at([0, 0, 0], (s * PI) / 2, () => windows(d, w / 2 + 0.01))
  p.box([w + 0.26, 0.18, d + 0.26], [0, top, 0], trim, { b: 0.05 })
  p.box([w - 0.16, 0.05, d - 0.16], [0, top + 0.16, 0], '#94867a', { b: 0.02 })
  parapet(p, w + 0.1, d + 0.1, top + 0.14, wall)
  const y = top + 0.18
  if (kind % 3 === 0) {
    // Water tank.
    for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]]) p.box([0.07, 0.5, 0.07], [w * 0.18 + x, y, z - d * 0.12], iron, { b: 0.015 })
    p.cyl([0.46, 0.46, 0.72], [w * 0.18, y + 0.48, -d * 0.12], '#a8713f', { seg: 16 })
    p.cyl([0.5, 0.04, 0.34], [w * 0.18, y + 1.18, -d * 0.12], '#7c4a2a', { seg: 16 })
  } else if (kind % 3 === 1) {
    // Roof garden.
    p.box([w * 0.62, 0.12, d * 0.5], [-w * 0.05, y, -d * 0.08], '#86a04a', { b: 0.03, rough: 1 })
    for (const [x, z] of [[-0.24, -0.2], [0.05, -0.05], [0.16, -0.22]]) p.ball([0.26, 0.24, 0.26], [w * x, y + 0.24, d * z], leaves, { seg: 9, ...leafy })
  } else {
    p.box([w * 0.34, 0.62, d * 0.34], [-w * 0.16, y, -d * 0.16], trim, { b: 0.04 })
    p.box([0.5, 0.34, 0.44], [w * 0.22, y, d * 0.12], '#b9b4aa', { b: 0.04 })
    p.cyl([0.14, 0.14, 0.05], [w * 0.22, y + 0.34, d * 0.12], iron, { seg: 12 })
  }
}
// [x, z, width, depth, floors above the shop, kind]. Neighbours share a row, so they are drawn in one go.
const others = [
  [[-11.2, 12.55, 3.7, 3.8, 2, 4], [-3.8, 12.55, 3.7, 3.8, 2, 0]],
  [[-27.8, 12.4, 3.2, 3.8, 2, 1]],
  [[9.3, -1.2, 3.2, 3.9, 2, 5]],
  [[23.2, -1.1, 3.1, 3.8, 1, 3]],
  [[-26.8, -15, 4.2, 4.2, 4, 6], [-20.6, -19.2, 4.6, 2.8, 5, 7]],
  [[4.4, -18.9, 3.4, 3, 5, 2], [10, -19.2, 2.6, 2.4, 4, 3]],
  [[18.6, -19.3, 3.6, 2.6, 4, 5], [23.6, -18.9, 3, 3.2, 5, 0]],
]

// skip: places that stand elsewhere or not at all.
export function build(scene, skip = []) {
  const material = paint({ veil: plan.market ? 1 : 0 })
  if (plan.market) others[0].push([-7.5, 12.55, 3.4, 3.8, 1, 2])
  const add = (fn, parent = scene) => {
    const p = new Parts()
    fn(p)
    const mesh = new Mesh(p.geometry(), material)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  const solid = (x, z, w, d) => (block(x, z, w, d), screens.push({ x, z, w: w / 2, d: d / 2 }))
  const shapes = places.map(({ id, at: [x, z], size: [w, , d] }) => {
    if (skip.includes(id)) return
    solid(x, z, w, d)
    return add((p) => p.at([x, 0, z], 0, () => draw[id](p)))
  })
  for (const row of others)
    add((p) => {
      for (const [x, z, w, d, floors, kind] of row) {
        p.at([x, 0, z], 0, () => flats(p, w, d, floors, kind))
        solid(x, z, w + 0.1, d + 0.1)
      }
    })

  const [x, z] = places.find((p) => p.id === 'pcl').at
  const arm = new Group()
  arm.position.set(x + crane.x, crane.y, z + crane.z)
  add(craneArm, arm)
  scene.add(arm)

  const ring = new Parts()
  ring.ring([0.34, 0.05], [0, 0.07, 0], '#ffffff', { seg: 28, sides: 6 })
  const flag = new Mesh(ring.geometry(), new MeshBasicMaterial({ color: '#fffbe8', transparent: true }))
  flag.visible = false
  scene.add(flag)

  let time = 0
  return {
    // Which place this ray hits first, if any.
    hit(ray) {
      const [first] = ray.intersectObjects(shapes.filter(Boolean))
      return first && places[shapes.indexOf(first.object)]
    },
    // Marks the spot you clicked.
    flag(spot) {
      flag.position.set(spot.x, floorAt(spot.x, spot.z), spot.z)
      flag.visible = true
      flag.material.opacity = 1
    },
    update(dt) {
      time += dt
      // Swings over the half-built floors and back.
      arm.rotation.y = PI - 0.45 + Math.sin(time * 0.2) * 0.75
      flag.material.opacity -= dt * 0.9
      flag.scale.setScalar(0.7 + flag.material.opacity * 0.5)
      if (flag.material.opacity <= 0) flag.visible = false
    },
  }
}
