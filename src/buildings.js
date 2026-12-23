// The 11 places, the bridges, and the one crane that moves.
// Each building is drawn around its own middle, with its front towards the camera (+z).
import { Group, Mesh, MeshBasicMaterial } from 'three'
import { plastic } from './look.js'
import { pavers } from './nature.js'
import { places } from './places.js'
import { ball, Parts, random } from './shapes.js'
import { bank, bare, block, bridges, disc, river } from './world.js'

const PI = Math.PI
const glass = { rough: 0.06, b: 0.03 }
const shiny = { rough: 0.2 }
const white = '#fff8ea', stone = '#c9c3a8', gold = '#ffbf2b'
// Where the crane stands on the building site.
const crane = { x: 3.2, y: 3.3, z: 0.35 }

function pane(p, x, y, z, w, h, { frame = white, tone = '#2b5c94', bars = true } = {}) {
  p.box([w + 0.18, h + 0.18, 0.1], [x, y - 0.09, z], frame, { b: 0.035 })
  p.box([w, h, 0.1], [x, y, z + 0.025], tone, glass)
  if (!bars) return
  p.box([0.055, h, 0.05], [x, y, z + 0.075], frame, { b: 0.015 })
  p.box([w, 0.055, 0.05], [x, y + h / 2, z + 0.075], frame, { b: 0.015 })
}

function door(p, x, y, z, w, h, tone, light) {
  p.box([w + 0.24, h + 0.14, 0.12], [x, y, z], white, { b: 0.04 })
  p.box([w, h, 0.12], [x, y, z + 0.04], tone, { b: 0.04, rough: 0.3 })
  for (const k of [0.12, 0.56]) p.box([w * 0.66, h * 0.32, 0.06], [x, y + h * k, z + 0.09], light, { b: 0.025, rough: 0.3 })
  p.ball(0.055, [x + w * 0.36, y + h * 0.5, z + 0.13], gold, { seg: 8, rough: 0.15 })
}

function flowerBox(p, x, y, z, w) {
  p.box([w, 0.2, 0.24], [x, y, z], '#9b5c2e', { b: 0.04 })
  const n = Math.round(w / 0.17)
  for (let i = 0; i < n; i++) {
    const at = x - w / 2 + ((i + 0.5) * w) / n
    p.ball([0.1, 0.09, 0.1], [at, y + 0.22, z], '#3aa337', { seg: 7 })
    p.ball(0.065, [at + 0.02, y + 0.31, z + 0.05], ['#ff4f5e', '#ffd23f', '#ff86b0'][i % 3], { seg: 7, rough: 0.3 })
  }
}

// Rows of overlapping shingles down one slope. The slope runs from the eave (x0, y0) up to the ridge (x1, y1).
function shingles(p, [x0, y0], [x1, y1], depth, rows, across, tones) {
  const lean = Math.atan2(y1 - y0, x1 - x0)
  const long = Math.hypot(x1 - x0, y1 - y0)
  const side = Math.sign(x1 - x0)
  for (let i = 0; i < rows; i++) {
    const t = (i + 0.5) / rows
    for (let k = 0; k < across; k++) {
      const z = -depth / 2 + ((k + 0.5) * depth) / across
      p.box([(long / rows) * 1.28, 0.15, depth / across - 0.03], [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z], tones[(i + k) % tones.length], {
        b: 0.05, rough: 0.28, rot: [0, 0, side > 0 ? lean - 0.09 : lean - PI + 0.09],
      })
    }
  }
}

const draw = {
  house(p) {
    p.box([4.7, 0.24, 3.5], [0, 0, 0], stone, { b: 0.07, rough: 0.6 })
    for (let k = 0; k < 6; k++) p.box([4.3, 0.35, 3.1], [0, 0.2 + k * 0.33, 0], k % 2 ? '#fff1d0' : '#ffe9bd', { b: 0.07 })
    p.prism([[-2.15, 0], [2.15, 0], [0, 1.55]], 3.06, [0, 2.18, 0], '#fff1d0', { b: 0.06 })
    const roof = ['#f2553f', '#e8452f', '#f7634b']
    for (const s of [-1, 1]) {
      shingles(p, [s * 2.62, 1.86], [0, 3.76], 3.9, 5, 6, roof)
      p.box([3.3, 0.2, 0.14], [s * 1.3, 2.74, 1.98], white, { rot: [0, 0, -s * 0.627], b: 0.05 })
    }
    p.rod([[0, 3.92, -1.95], [0, 3.92, 1.98]], 0.15, '#c93524', { sides: 10, rough: 0.25 })
    p.cyl([0.36, 0.36, 0.1], [0, 2.84, 1.5], '#2b5c94', { ...glass, seg: 22, rot: [PI / 2, 0, 0] })
    p.ring([0.38, 0.075], [0, 2.84, 1.6], white, { seg: 22, rot: [PI / 2, 0, 0] })
    p.box([0.06, 0.72, 0.06], [0, 2.48, 1.6], white, { b: 0.02 })
    p.box([0.72, 0.06, 0.06], [0, 2.81, 1.6], white, { b: 0.02 })
    door(p, 0, 0.24, 1.55, 0.92, 1.5, '#2f72dd', '#4f8ff0')
    p.box([1.6, 0.16, 0.62], [0, 0, 1.95], '#d8d2b8', { b: 0.05, rough: 0.6 })
    p.box([1.6, 0.12, 0.62], [0, 1.98, 1.84], '#f2553f', { rot: [0.34, 0, 0], b: 0.05, rough: 0.28 })
    for (const x of [-0.66, 0.66]) p.rod([[x, 1.62, 1.6], [x, 1.94, 2.02]], 0.04, white, { sides: 7 })
    for (const x of [-1.45, 1.45]) pane(p, x, 0.98, 1.55, 0.72, 0.78), flowerBox(p, x, 0.68, 1.72, 0.92)
    p.box([0.58, 1.5, 0.58], [1.25, 2.7, -0.75], '#b4573c', { b: 0.05, rough: 0.55 })
    p.box([0.74, 0.18, 0.74], [1.25, 4.15, -0.75], '#d8d2b8', { b: 0.05 })
    // The mailbox by the gate: this is where you find how to write to me.
    p.at([1.55, 0, 3.7], -0.25, () => {
      p.box([0.13, 0.86, 0.13], [0, 0, 0], '#8a562c', { b: 0.03 })
      p.box([0.36, 0.2, 0.62], [0, 0.84, 0], '#e8352b', { b: 0.03, rough: 0.22 })
      p.cyl([0.18, 0.18, 0.62], [0, 1.03, -0.31], '#e8352b', { seg: 14, rot: [PI / 2, 0, 0], rough: 0.22 })
      p.box([0.04, 0.26, 0.1], [0.21, 1.02, 0.05], gold, { b: 0.015 })
      p.box([0.2, 0.05, 0.03], [0, 1, 0.31], white, { b: 0.01 })
    })
    disc(6.55, 1.7, 0.2)
  },

  ualberta(p) {
    const brick = '#b84f36', trim = '#fff0cf', green = '#138a4c'
    p.box([7.9, 0.26, 4], [0, 0, 0], stone, { b: 0.07, rough: 0.8 })
    p.box([7.4, 1.75, 3], [0, 0.22, -0.3], brick, { b: 0.07, rough: 0.7 })
    // Courses of brick, laid in a few raised rows.
    for (let k = 0; k < 5; k++) p.box([7.46, 0.09, 3.06], [0, 0.5 + k * 0.28, -0.3], k % 2 ? '#c25a3e' : '#aa4630', { b: 0.03, rough: 0.7 })
    for (const y of [0.24, 1.86]) p.box([7.6, 0.17, 3.2], [0, y, -0.3], trim, { b: 0.05 })
    p.prism([[-1.85, 0], [1.85, 0], [0, 0.98]], 7.9, [0, 2, -0.3], green, { rot: [0, PI / 2, 0], b: 0.09, rough: 0.28 })
    for (let i = 0; i < 15; i++) {
      const x = -3.64 + i * 0.52
      p.rod([[x, 2.1, 1.52], [x, 3.02, -0.24]], 0.04, '#1fa862', { sides: 6, rough: 0.25 })
    }
    p.rod([[-3.95, 3.04, -0.3], [3.95, 3.04, -0.3]], 0.1, gold, { sides: 8, rough: 0.2 })
    // Middle hall with columns.
    p.box([3, 2.2, 1.5], [0, 0.22, 0.9], brick, { b: 0.07, rough: 0.7 })
    p.box([3.5, 0.16, 1.2], [0, 0.1, 2.1], '#e0dac2', { b: 0.05, rough: 0.8 })
    p.box([3.9, 0.14, 1.5], [0, 0, 2.2], '#d3ccb2', { b: 0.05, rough: 0.8 })
    for (const x of [-1.38, -0.62, 0.62, 1.38]) {
      p.cyl([0.17, 0.145, 1.5], [x, 0.3, 2.35], white, { seg: 14 })
      p.box([0.42, 0.13, 0.42], [x, 0.22, 2.35], trim, { b: 0.04 })
      p.box([0.42, 0.13, 0.42], [x, 1.74, 2.35], trim, { b: 0.04 })
    }
    p.box([3.6, 0.56, 1.5], [0, 1.86, 1.85], trim, { b: 0.06 })
    p.prism([[-1.9, 0], [1.9, 0], [0, 0.8]], 1.6, [0, 2.42, 1.85], trim, { b: 0.07 })
    p.prism([[-1.3, 0], [1.3, 0], [0, 0.54]], 0.1, [0, 2.5, 2.64], green, { b: 0.03 })
    p.cyl([0.17, 0.17, 0.08], [0, 2.7, 2.66], gold, { seg: 18, rot: [PI / 2, 0, 0], rough: 0.2 })
    for (const s of [-1, 1]) p.box([2.14, 0.13, 1.75], [s * 1, 2.74, 1.85], green, { rot: [0, 0, -s * 0.4], b: 0.05, rough: 0.28 })
    p.text('UALBERTA', 0.36, [0, 1.96, 2.64], '#0c6b3a', { fat: 0.18 })
    door(p, 0, 0.26, 1.66, 0.88, 1.3, '#7d4a24', '#96602f')
    // Little golden dome.
    p.box([1.15, 0.4, 1.15], [0, 2.9, -0.3], trim, { b: 0.05 })
    for (let i = 0; i < 8; i++) p.cyl([0.06, 0.06, 0.46], [Math.cos((i * PI) / 4 + 0.4) * 0.42, 3.28, -0.3 + Math.sin((i * PI) / 4 + 0.4) * 0.42], white, { seg: 8 })
    p.cyl([0.3, 0.3, 0.46], [0, 3.28, -0.3], '#2b5c94', glass)
    p.cyl([0.58, 0.58, 0.13], [0, 3.72, -0.3], trim, { seg: 24 })
    p.ball([0.5, 0.54, 0.5], [0, 3.86, -0.3], gold, { seg: 24, rough: 0.16 })
    p.rod([[0, 4.34, -0.3], [0, 4.56, -0.3]], 0.035, gold, shiny)
    p.ball(0.08, [0, 4.6, -0.3], gold, { seg: 10, rough: 0.16 })
    for (const s of [-1, 1]) for (const x of [1.98, 2.7, 3.35]) pane(p, s * x, 0.68, 1.22, 0.42, 0.88, { frame: trim })
    pavers(p, 2.5, 5.6, 4)
  },

  amazon(p) {
    const frame = '#f7f6f0', tone = '#1f4a78', orange = '#ff9620'
    const floorBlock = (x, y, z, w, d, floors, high) => {
      p.box([w, floors * high, d], [x, y, z], tone, { rough: 0.05, b: 0.06 })
      for (let k = 0; k <= floors; k++) p.box([w + 0.2, 0.13, d + 0.2], [x, y + k * high - 0.06, z], frame, { b: 0.045 })
      const nx = Math.round(w / 0.62), nz = Math.round(d / 0.62)
      for (let i = 0; i <= nx; i++) for (const s of [-1, 1]) p.box([0.07, floors * high, 0.09], [x - w / 2 + (i * w) / nx, y, z + s * (d / 2 + 0.03)], frame, { b: 0.02 })
      for (let i = 1; i < nz; i++) for (const s of [-1, 1]) p.box([0.09, floors * high, 0.07], [x + s * (w / 2 + 0.03), y, z - d / 2 + (i * d) / nz], frame, { b: 0.02 })
    }
    p.box([5.5, 0.2, 4.5], [0, 0, 0], stone, { b: 0.06, rough: 0.8 })
    floorBlock(0, 0.24, -0.1, 4.9, 3.9, 1, 1.26)
    floorBlock(-0.4, 1.6, -0.25, 4, 3.3, 2, 0.62)
    floorBlock(0.45, 2.94, -0.4, 3.1, 2.7, 2, 0.62)
    p.box([2.2, 0.12, 1.8], [0.45, 4.2, -0.4], '#dfe3e2', { b: 0.04 })
    p.box([0.8, 0.36, 0.7], [0.9, 4.3, -0.6], '#b9c2c4', { b: 0.05 })
    p.cyl([0.24, 0.24, 0.24], [-0.1, 4.3, -0.2], '#b9c2c4', { seg: 16 })
    for (const [x, y, z] of [[1.95, 1.62, 1.2], [2.12, 1.62, 0.4], [2.08, 1.62, -0.5], [-1.95, 2.96, 0.85], [-1.95, 2.96, 0.1], [-1.9, 2.96, -0.75]])
      p.ball([0.3, 0.27, 0.32], [x, y + 0.18, z], '#125a22', { seg: 14, tip: '#3f9c36' })
    p.box([3.7, 0.2, 1.15], [0, 1.46, 2.25], orange, { b: 0.07, rough: 0.25 })
    p.text('AMAZON', 0.62, [0, 1.72, 2.62], '#ffffff', { fat: 0.18 })
    for (const x of [-1.7, 1.7]) p.cyl([0.07, 0.07, 1.36], [x, 0.14, 2.65], frame, { seg: 12 })
    for (const x of [-0.42, 0.42]) {
      p.box([0.8, 1.16, 0.08], [x, 0.24, 1.94], orange, { b: 0.03, rough: 0.25 })
      p.box([0.62, 0.98, 0.08], [x, 0.33, 1.97], '#8fd3f0', glass)
    }
    const parcel = (x, y, z, w, h, d, turn) =>
      p.at([x, y, z], turn, () => {
        p.box([w, h, d], [0, 0, 0], '#d79a55', { b: 0.03, rough: 0.6 })
        p.box([w * 0.16, h + 0.015, d + 0.015], [0, 0, 0], '#f6dfb0', { b: 0.03, rough: 0.35 })
      })
    parcel(2.05, 0.18, 2.55, 0.72, 0.5, 0.6, 0.2)
    parcel(2.6, 0.18, 2.35, 0.5, 0.38, 0.5, -0.25)
    parcel(2.1, 0.68, 2.5, 0.5, 0.36, 0.44, -0.15)
    parcel(1.9, 0, 3.15, 0.42, 0.3, 0.36, 0.5)
    block(22.2, -11.35, 1.3, 1)
    pavers(p, 2.2, 3.4, 4)
  },

  confluent(p) {
    const navy = '#173a96', ribbon = '#39cbf5'
    p.cyl([2.25, 2.2, 0.26], [0, 0, 0], stone, { seg: 40, b: 0.07, rough: 0.8 })
    p.cyl([1.6, 1.4, 3.75], [0, 0.22, 0], navy, { seg: 40, rough: 0.07, tip: '#2f66d8' })
    for (let k = 1; k < 5; k++) p.cyl([1.655 - k * 0.036, 1.655 - k * 0.036, 0.11], [0, 0.78 + k * 0.6, 0], '#eaf3ff', { seg: 40, b: 0.03 })
    // Two streams climb around the tower.
    for (const start of [0.5, 0.5 + PI]) {
      const pts = Array.from({ length: 40 }, (_, i) => {
        const t = i / 39
        const a = start + t * PI * 1.9
        const r = 1.83 - t * 0.19
        return [Math.cos(a) * r, 0.7 + t * 3.1, Math.sin(a) * r]
      })
      p.rod(pts, 0.15, ribbon, { sides: 9, rough: 0.14 })
    }
    p.cyl([1.56, 1.42, 0.26], [0, 3.95, 0], '#eaf3ff', { seg: 40, b: 0.08 })
    p.cyl([1, 0.9, 0.36], [0, 4.2, 0], navy, { seg: 32, rough: 0.1 })
    p.ring([0.96, 0.09], [0, 4.58, 0], ribbon, { seg: 36, rough: 0.14 })
    p.ball(0.2, [0, 4.72, 0], '#eaf3ff', { seg: 14, rough: 0.12 })
    p.box([4.3, 0.2, 1.1], [0, 1.44, 1.85], '#eaf3ff', { b: 0.07 })
    p.text('CONFLUENT', 0.52, [0, 1.7, 2.2], '#1b46b4', { fat: 0.19 })
    for (const x of [-1.95, 1.95]) p.cyl([0.09, 0.09, 1.28], [x, 0.18, 2.2], '#eaf3ff', { seg: 12 })
    for (const x of [-0.4, 0.4]) {
      p.box([0.76, 1.14, 0.1], [x, 0.24, 1.62], '#eaf3ff', { b: 0.03 })
      p.box([0.58, 0.96, 0.1], [x, 0.33, 1.65], '#7fdcf7', glass)
    }
    for (const s of [-1, 1]) p.cyl([0.3, 0.36, 0.3], [s * 1.3, 0.24, 2.05], '#eaf3ff', { seg: 16 }), p.ball([0.34, 0.3, 0.34], [s * 1.3, 0.72, 2.05], '#125a22', { seg: 14, tip: '#3f9c36' })
    pavers(p, 2.2, 4.4, 4)
    // A small dock, because the tower stands at the stream.
    p.at([river(-14) - 5 - bank + 0.35, 0, 0], 0, () => {
      for (let i = 0; i < 6; i++) p.box([1.5, 0.1, 0.36], [0, -0.06, -1 + i * 0.4], i % 2 ? '#c98a4b' : '#d99c5c', { b: 0.03, rough: 0.55 })
      for (const z of [-1.2, 1.2]) p.cyl([0.12, 0.11, 0.9], [0.62, -0.6, z], '#8a562c', { seg: 9, tip: '#e8c58c' })
    })
  },

  pcl(p) {
    const concrete = '#d5d2c6', yellow = '#ffc414', orange = '#ff7a1c'
    // Half-built floors.
    p.at([-2.2, -0.06, -0.8], 0, () => {
      for (const y of [0.06, 1.06, 2.06]) p.box([3.6, 0.2, 3], [0, y, 0], concrete, { b: 0.04, rough: 0.8 })
      for (const y of [0.24, 1.24]) for (const x of [-1.55, 0, 1.55]) for (const z of [-1.25, 1.25]) p.box([0.26, 0.86, 0.26], [x, y, z], '#c3c0b2', { b: 0.03, rough: 0.8 })
      for (const x of [-1.55, 0, 1.55]) for (const z of [-1.25, 1.25]) for (const d of [-0.07, 0.07]) p.rod([[x + d, 2.2, z], [x + d, 2.55, z + d]], 0.026, '#b5562f', { sides: 6 })
      for (let i = 0; i < 4; i++) p.box([0.75, 0.46, 0.16], [-1.05 + i * 0.7, 1.24, -1.2], i % 2 ? '#c9583b' : '#d5694a', { b: 0.03, rough: 0.7 })
      p.at([1.95, 0, 0.5], 0, () => {
        for (const z of [-0.2, 0.2]) p.rod([[0.3, 0.1, z], [-0.12, 2.4, z]], 0.04, yellow, { sides: 7 })
        for (let i = 0; i < 7; i++) p.rod([[0.26 - i * 0.055, 0.35 + i * 0.3, -0.2], [0.26 - i * 0.055, 0.35 + i * 0.3, 0.2]], 0.03, yellow, { sides: 6 })
      })
    })
    // Digger.
    p.at([0.85, 0, 1.35], -0.3, () => {
      for (const z of [-0.42, 0.42]) {
        p.box([1.35, 0.34, 0.26], [0, 0, z], '#3a3a42', { b: 0.15 })
        for (const x of [-0.45, 0, 0.45]) p.cyl([0.11, 0.11, 0.05], [x, 0.17, z + (z > 0 ? 0.12 : -0.17)], '#8c8c94', { seg: 10, rot: [PI / 2, 0, 0] })
      }
      p.box([1.15, 0.42, 0.86], [-0.1, 0.36, 0], yellow, { b: 0.09, rough: 0.25 })
      p.box([0.52, 0.62, 0.6], [0.05, 0.74, -0.08], '#2b5c94', { rough: 0.08, b: 0.06 })
      p.box([0.62, 0.1, 0.7], [0.05, 1.34, -0.08], yellow, { b: 0.04, rough: 0.25 })
      p.rod([[0.42, 0.62, 0.2], [1.05, 1.5, 0.2], [1.75, 1.05, 0.2]], 0.09, yellow, { sides: 8, rough: 0.25 })
      p.rod([[1.75, 1.05, 0.2], [1.68, 0.42, 0.2]], 0.075, yellow, { sides: 8, rough: 0.25 })
      p.box([0.34, 0.34, 0.46], [1.6, 0.12, 0.2], '#55555f', { b: 0.07, rot: [0, 0, 0.3] })
    })
    // Pipes, bricks and cones.
    for (const [x, y] of [[0, 0], [0.34, 0], [0.68, 0], [0.17, 0.29], [0.51, 0.29]]) {
      p.cyl([0.16, 0.16, 1.7], [2.5 + x, 0.16 + y, -2.55], '#a9b4bd', { seg: 14, rot: [PI / 2, 0, 0] })
      p.cyl([0.115, 0.115, 0.03], [2.5 + x, 0.16 + y, -0.86], '#3c4650', { seg: 12, rot: [PI / 2, 0, 0] })
    }
    for (const [x, z] of [[3.6, 2.1], [2.75, 2.35], [-0.5, 0.95]]) {
      p.box([0.36, 0.05, 0.36], [x, 0, z], orange, { b: 0.02 })
      p.cyl([0.15, 0.03, 0.5], [x, 0.04, z], orange, { seg: 12, rough: 0.3 })
      p.cyl([0.108, 0.085, 0.1], [x, 0.23, z], '#ffffff', { seg: 12, b: 0.01 })
    }
    // Striped barrier along the front, and the name.
    for (let i = 0; i < 10; i++) if (i < 2 || i > 5) p.box([0.84, 0.26, 0.1], [-3.83 + i * 0.85, 0.42, 2.72], i % 2 ? '#ffffff' : orange, { b: 0.035, rough: 0.3 })
    for (const x of [-4.2, -2.6, 0.95, 4.2]) p.box([0.12, 0.8, 0.12], [x, 0, 2.66], '#55555f', { b: 0.03 }), p.ball(0.09, [x, 0.86, 2.66], '#ffb52e', { seg: 8, rough: 0.15 })
    p.box([3.2, 1.25, 0.14], [-0.8, 0.35, 2.76], '#fffdf3', { b: 0.05, rough: 0.3 })
    p.box([3.2, 0.2, 0.17], [-0.8, 0.35, 2.76], yellow, { b: 0.05, rough: 0.3 })
    p.text('PCL', 0.72, [-0.8, 0.7, 2.86], '#0e6a43', { fat: 0.2 })
    // The part of the crane that stands still.
    p.at([crane.x, 0, crane.z], 0, () => {
      p.box([1.4, 0.36, 1.4], [0, 0, 0], concrete, { b: 0.05, rough: 0.8 })
      lattice(p, 0.34, 0.34, 0.36, 2.94, 4, yellow, yellow)
    })
  },

  piko(p) {
    const violet = '#7d4ce6', deep = '#6a39d1', lilac = '#efe4ff'
    p.box([4.7, 0.22, 3.8], [0, 0, 0], stone, { b: 0.06, rough: 0.6 })
    p.prism([[-2.1, 0], [2.1, 0], [2.1, 2.05], [-2.1, 3.15]], 3.1, [0, 0.18, 0], violet, { b: 0.09, rough: 0.35 })
    for (let i = 0; i < 9; i++) {
      const x = -1.9 + i * 0.475
      p.box([0.05, 1.98 + (1.9 - x) * 0.26, 0.05], [x, 0.24, 1.545], deep, { b: 0.015 })
    }
    p.box([4.75, 0.2, 3.7], [0, 2.8, 0], lilac, { rot: [0, 0, -0.256], b: 0.08, rough: 0.28 })
    // Big window with the desk where the work got done.
    p.box([2.1, 1.35, 0.16], [0.75, 0.62, 1.56], white, { b: 0.05 })
    p.box([1.86, 1.12, 0.1], [0.75, 0.74, 1.62], '#ffe49a', { b: 0.02, rough: 0.5 })
    p.box([1.6, 0.09, 0.2], [0.75, 0.98, 1.68], '#b0713a', { b: 0.02 })
    p.box([0.62, 0.42, 0.05], [0.62, 1.16, 1.72], '#2a2d3b', { b: 0.02 })
    p.box([0.54, 0.34, 0.05], [0.62, 1.2, 1.735], '#53d3f2', { b: 0.015, rough: 0.12 })
    for (const [y, w, c] of [[1.43, 0.3, '#ffffff'], [1.35, 0.2, '#ffe36b'], [1.27, 0.34, '#ffffff']]) p.box([w, 0.035, 0.03], [0.62 - (0.4 - w) / 2, y, 1.765], c, { b: 0.008 })
    p.box([0.08, 0.12, 0.05], [0.62, 1.06, 1.71], '#2a2d3b', { b: 0.02 })
    p.rod([[1.3, 1.07, 1.72], [1.42, 1.34, 1.72], [1.25, 1.5, 1.74]], 0.018, '#ff5a4a', { sides: 5 })
    p.cyl([0.12, 0.05, 0.12], [1.22, 1.42, 1.74], '#ff5a4a', { seg: 10 })
    p.cyl([0.08, 0.1, 0.13], [0, 1.07, 1.73], '#ff8a3c', { seg: 9 })
    p.ball([0.13, 0.14, 0.09], [0, 1.3, 1.73], '#3aa337', { seg: 8 })
    door(p, -1.25, 0.2, 1.56, 0.82, 1.55, '#ffc531', '#ffd766')
    p.box([1.2, 0.14, 0.55], [-1.25, 0, 1.9], '#d8d2b8', { b: 0.04, rough: 0.6 })
    p.text('PIKO', 0.7, [0.72, 2.9, 1.55], '#4f22b8', { fat: 0.2, rot: [0, 0, -0.256] })
    // Dish, for working from far away.
    p.at([-1.05, 3.12, -0.35], 0.35, () => {
      p.cyl([0.1, 0.08, 0.55], [0, -0.1, 0], '#cfd6dd', { seg: 10 })
      p.cyl([0.1, 0.78, 0.26], [0, 0.55, 0.05], '#ffffff', { seg: 26, rot: [0.85, 0, 0], b: 0.03, rough: 0.25 })
      p.cyl([0.62, 0.62, 0.02], [0, 0.72, 0.24], '#dfe6ee', { seg: 24, rot: [0.85, 0, 0], b: 0.005 })
      p.rod([[0, 0.7, 0.2], [0, 1.08, 0.66]], 0.025, '#8c97a3', { sides: 5 })
      p.ball(0.085, [0, 1.1, 0.68], '#ff5a4a', { seg: 9, rough: 0.15 })
    })
    pavers(p, 2, 4, 4)
  },

  // A library made of giant books.
  kafka(p) {
    const book = (y, w, h, d, cover, edge, turn) =>
      p.at([0, y, 0], turn, () => {
        p.box([w - 0.3, h - 0.2, d - 0.3], [0, 0.1, -0.12], '#fff2cf', { b: 0.03, rough: 0.6 })
        for (let k = 1; k < Math.round((h - 0.2) / 0.13); k++) p.box([w - 0.27, 0.025, d - 0.27], [0, 0.1 + k * 0.13, -0.12], '#e3cf9f', { b: 0.008, rough: 0.6 })
        for (const at of [0, h - 0.14]) p.box([w, 0.15, d], [0, at, 0], cover, { b: 0.055, rough: 0.26 })
        p.box([w, h, 0.3], [0, 0, d / 2 - 0.12], cover, { b: 0.12, rough: 0.26 })
        for (const x of [-w / 2 + 0.34, w / 2 - 0.34]) p.box([0.12, h + 0.02, 0.33], [x, -0.01, d / 2 - 0.12], edge, { b: 0.04, rough: 0.2 })
      })
    p.box([6, 0.18, 4], [0, 0, 0], stone, { b: 0.06, rough: 0.6 })
    book(0.16, 5.6, 1.75, 3.5, '#d93a7c', gold, 0)
    book(1.91, 5.1, 1.02, 3.3, '#1198a5', gold, 0.05)
    book(2.93, 4.5, 0.72, 3.1, '#ffb727', '#e8503a', -0.07)
    p.at([0, 1.91, 0], 0.05, () => p.text('KAFKA', 0.56, [0, 0.23, 1.72], '#fff8e0', { fat: 0.18 }))
    // Open book as the roof.
    for (const s of [-1, 1]) {
      p.at([0, 3.66, 0], -0.07, () => {
        p.box([2.36, 0.1, 3], [s * 1.12, 0.2, 0], '#e8503a', { rot: [0, 0, s * 0.2], b: 0.04, rough: 0.26 })
        p.box([2.2, 0.2, 2.8], [s * 1.08, 0.28, 0], '#efe2c2', { rot: [0, 0, s * 0.2], b: 0.08, rough: 0.55 })
        for (let k = 0; k < 7; k++) p.box([k % 3 === 2 ? 1.05 : 1.6, 0.03, 0.09], [s * 1.1 - (k % 3 === 2 ? 0.27 : 0), 0.485 - (k % 3 === 2 ? s * 0.054 : 0), -1.02 + k * 0.33], '#b9a987', { rot: [0, 0, s * 0.2], b: 0.01 })
      })
    }
    p.box([0.34, 1.0, 0.05], [1.5, 2.1, 1.75], '#e8352b', { b: 0.015, rough: 0.3 })
    door(p, 0, 0.18, 1.72, 1, 1.42, '#8a5226', '#a66a35')
    for (const x of [-1.72, 1.72]) pane(p, x, 0.66, 1.79, 0.8, 0.66)
    for (const x of [-0.86, 0.86]) p.cyl([0.11, 0.05, 0.14], [x, 1.3, 1.88], gold, { seg: 12 }), p.ball(0.09, [x, 1.26, 1.88], '#ffe08a', { seg: 10, rough: 0.1 })
    p.box([1.7, 0.14, 0.55], [0, 0, 2.05], '#d8d2b8', { b: 0.04, rough: 0.6 })
    pavers(p, 2.4, 4.2, 4)
  },

  audiojev(p) {
    const red = '#ec3b34'
    p.box([3.7, 0.22, 3.5], [0, 0, 0], stone, { b: 0.06, rough: 0.8 })
    p.box([3.2, 1.3, 2.8], [0, 0.2, 0], '#fff4dc', { b: 0.08, rough: 0.5 })
    p.box([3.5, 0.2, 3.1], [0, 1.46, 0], red, { b: 0.08, rough: 0.26 })
    // One bar per option: how sure the model is.
    p.box([1.72, 0.98, 0.12], [-0.55, 0.36, 1.42], '#2a2d3b', { b: 0.05, rough: 0.2 })
    for (const [k, w, c] of [[0, 1.35, '#3ddc6b'], [1, 0.62, '#ffd23f'], [2, 0.34, '#ff8a3c'], [3, 0.16, '#ff5470']])
      p.box([w, 0.13, 0.08], [-1.28 + w / 2, 1.08 - k * 0.2, 1.49], c, { b: 0.035, rough: 0.15 })
    door(p, 0.98, 0.2, 1.4, 0.66, 1.06, '#2f72dd', '#4f8ff0')
    p.text('AUDIO JEV', 0.46, [0, 1.7, 1.4], '#ffffff', { fat: 0.19, gap: 0.36 })
    p.at([0, 1.64, -0.3], 0, () => lattice(p, 0.86, 0.17, 0, 2.1, 4, red, '#ffffff'))
    p.rod([[0, 3.72, -0.3], [0, 4.2, -0.3]], 0.06, '#dfe3e6', shiny)
    p.ball(0.17, [0, 4.26, -0.3], red, { seg: 16, rough: 0.12 })
    // Radio waves on both sides of the mast.
    for (const side of [0.65, PI + 0.65])
      for (const [k, R] of [0.42, 0.7, 0.98].entries())
        p.ring([R, 0.06], [0, 4.26, -0.3], ['#ffd23f', '#ff9a3c', '#ff5a4a'][k], { seg: 12, sides: 8, arc: 1.3, rot: [PI / 2, side, 0], rough: 0.2 })
  },

  badminton(p) {
    const line = (x, z, w, d) => p.box([w, 0.03, d], [x, 0.075, z], '#ffffff', { b: 0.008, rough: 0.5 })
    bare.push({ x: -16, z: 12.4, w: 5.1, d: 2.9 })
    p.box([10, 0.12, 5.6], [0, -0.05, 0], '#d9603a', { b: 0.05, rough: 0.6 })
    p.box([8.9, 0.04, 4.6], [0, 0.045, 0], '#128fa3', { b: 0.015, rough: 0.42 })
    for (const s of [-1, 1]) {
      line(0, s * 2.15, 8.6, 0.07)
      line(0, s * 1.83, 8.6, 0.06)
      line(s * 4.27, 0, 0.07, 4.36)
      line(s * 3.75, 0, 0.06, 4.3)
      line(s * 1.27, 0, 0.06, 4.3)
      line(s * 2.78, 0, 3, 0.06)
      p.cyl([0.2, 0.2, 0.1], [0, 0.05, s * 2.42], '#33363f', { seg: 14 })
      p.cyl([0.06, 0.06, 1.42], [0, 0.05, s * 2.42], '#f4f4ee', { seg: 10, rough: 0.2 })
    }
    p.box([0.05, 0.1, 4.84], [0, 1.36, 0], '#ffffff', { b: 0.02 })
    for (let i = 0; i < 6; i++) p.rod([[0, 0.7 + i * 0.12, -2.4], [0, 0.7 + i * 0.12, 2.4]], 0.01, '#4b3a34', { sides: 3 })
    for (let i = 0; i <= 34; i++) p.rod([[0, 0.68, -2.38 + i * 0.14], [0, 1.38, -2.38 + i * 0.14]], 0.009, '#4b3a34', { sides: 3 })
    block(-16, 12.4, 0.2, 5)
    // A shuttlecock as big as a tree.
    p.at([-4.2, 0, -3.35], 0, () => {
      p.ball([0.42, 0.4, 0.42], [0, 0.36, 0], '#fff4dc', { seg: 18 })
      p.cyl([0.43, 0.46, 0.16], [0, 0.46, 0], '#e8352b', { seg: 20, rough: 0.25 })
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * PI * 2
        p.at([Math.cos(a) * 0.36, 0.56, Math.sin(a) * 0.36], PI / 2 - a, () => {
          p.rod([[0, 0, 0], [0, 1.25, 0.5]], 0.025, '#e9e3d3', { sides: 5 })
          p.box([0.27, 0.72, 0.045], [0, 0.62, 0.25], '#ffffff', { rot: [0.38, 0, 0], b: 0.02, rough: 0.35 })
        })
      }
      p.ring([0.56, 0.02], [0, 1.02, 0], '#e8352b', { seg: 22, sides: 5 })
    })
    disc(-20.2, 9.05, 0.6)
    // Bench with two rackets.
    p.at([2.4, 0, -3.3], 0, () => {
      p.box([2.2, 0.1, 0.5], [0, 0.42, 0], '#d99c5c', { b: 0.04 })
      for (const x of [-0.85, 0.85]) p.box([0.12, 0.44, 0.4], [x, 0, 0], '#55555f', { b: 0.03 })
      for (const [x, c] of [[-0.5, '#e8352b'], [0.3, '#2f72dd']]) {
        p.ring([0.24, 0.03], [x, 0.55, 0], c, { seg: 20, sides: 6, rough: 0.2 })
        p.rod([[x + 0.24, 0.55, 0], [x + 0.62, 0.55, 0]], 0.02, '#dfe3e6', { sides: 5 })
        p.rod([[x + 0.62, 0.55, 0], [x + 0.84, 0.55, 0]], 0.035, '#33363f', { sides: 6 })
        for (const k of [-0.12, 0, 0.12]) p.rod([[x + k, 0.55, -0.2], [x + k, 0.55, 0.2]], 0.006, '#ffffff', { sides: 3 }), p.rod([[x - 0.2, 0.55, k], [x + 0.2, 0.55, k]], 0.006, '#ffffff', { sides: 3 })
      }
    })
    block(-13.6, 9.1, 2.2, 0.5)
  },

  climbing(p) {
    const r = random(9)
    const walls = [['#fff1d6', 0.02], ['#ff8440', 0.2], ['#46527a', -0.06], ['#fff1d6', 0.16]]
    const tones = ['#e8352b', '#2f8cf0', '#ffc531', '#37c25a', '#e94fa0', '#8a4fe8']
    const high = 3.4
    for (const x of [-3.2, -1.1, 1.1, 3.2]) p.rod([[x, 0, -2.1], [x, 2.7, -1.2]], 0.07, '#8a8f99', { sides: 7 })
    walls.forEach(([tone, lean], i) => {
      p.at([-2.58 + i * 1.72, 0, -1.05], 0, () => {
        p.box([1.76, high, 0.5], [0, 0, 0], tone, { rot: [lean, 0, 0], b: 0.07, rough: 0.55 })
        p.box([1.82, 0.16, 0.6], [0, high * Math.cos(lean), high * Math.sin(lean)], '#33363f', { rot: [lean, 0, 0], b: 0.05 })
        const on = (u, v, lift) => [u, v * Math.cos(lean) - lift * Math.sin(lean), v * Math.sin(lean) + lift * Math.cos(lean)]
        for (let k = 0; k < 12; k++) {
          const s = 0.1 + r() * 0.11
          const at = on((r() - 0.5) * 1.4, 0.55 + (k / 12) * (high - 0.75), 0.27)
          p.add(ball(s * 1.25, s, s * 0.8, 9, (x, y, z) => 0.85 + 0.25 * Math.sin(x * 4 + k) * Math.cos(y * 3 + z)), at, tones[(k + i * 2) % 6], { rough: 0.45 })
        }
      })
    })
    for (const [x, y, s, c, t] of [[-1.7, 1.45, 0.58, '#ffc531', 0.3], [1.72, 2.1, 0.62, '#e94fa0', 0.9], [0.05, 2.5, 0.46, '#37c25a', 0.1]])
      p.at([x, y, -0.62], 0, () => p.cyl([s, s * 0.28, s * 0.55], [0, 0, 0], c, { seg: 3, rot: [PI / 2, t, 0], b: 0.05, rough: 0.4 }))
    for (const [x, c] of [[-1.76, '#2f72dd'], [1.76, '#e8503a']]) {
      p.box([3.44, 0.42, 2.7], [x, 0, 0.95], c, { b: 0.13, rough: 0.42 })
      for (const s of [-0.56, 0.56]) p.box([0.045, 0.02, 2.4], [x + s, 0.41, 0.95], '#ffffff', { b: 0.008 })
    }
  },

  // The shop wears a giant wristwatch.
  watches(p) {
    const wall = '#f3e2bd', steel = '#d3dae4', strap = '#8a4520', ink = '#16336f'
    p.box([4.6, 0.2, 3.7], [0, 0, 0], stone, { b: 0.06, rough: 0.8 })
    const lean = 0.56
    p.prism([[-1.5, 0], [1.5, 0], [1.5, 2.1], [-1.5, 3.98]], 3.9, [0, 0.16, 0], wall, { rot: [0, -PI / 2, 0], b: 0.08, rough: 0.7 })
    const up = Math.cos(lean), out = Math.sin(lean)
    // A spot on the sloping roof: x across, v up the slope, lift away from it.
    const on = (x, v, lift) => [x, 3.3 + v * out + lift * up, -v * up + lift * out]
    const flat = { rot: [lean, 0, 0] }
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 8; k++)
        p.box([0.52, 0.15, 0.82], on(-1.89 + k * 0.54, -1.68 + i * 0.67, -0.02), ['#2f66b8', '#2a5cab', '#3571c6'][(i * 2 + k) % 3], { rot: [lean + 0.1, 0, 0], b: 0.05, rough: 0.28 })
    // Strap over the roof and down the front, then case, dial and hands.
    for (const v of [-1.62, 1.52]) p.box([1.36, 0.18, 0.86], on(0, v, 0.2), strap, { ...flat, b: 0.07, rough: 0.5 })
    p.box([1.3, 0.72, 0.18], [0, 1.72, 1.98], strap, { b: 0.07, rough: 0.5 })
    for (const x of [-0.55, 0.55])
      for (const v of [-1.93, -1.74, -1.55, 1.36, 1.55, 1.74]) p.box([0.05, 0.02, 0.12], on(x, v, 0.375), '#f0d6a6', { ...flat, b: 0.008 })
    for (const x of [-0.62, 0.62]) for (const v of [-1.18, 1.18]) p.box([0.24, 0.26, 0.5], on(x, v, 0.18), steel, { ...flat, b: 0.08, rough: 0.14 })
    p.cyl([1.34, 1.3, 0.42], on(0, 0, 0.12), steel, { ...flat, seg: 48, b: 0.08, rough: 0.16 })
    p.cyl([1.13, 1.13, 0.05], on(0, 0, 0.52), '#fbf5e6', { ...flat, seg: 48, b: 0.01, rough: 0.3 })
    p.ring([1.2, 0.085], on(0, 0, 0.56), '#eef2f7', { ...flat, seg: 48, sides: 10, rough: 0.12 })
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2
      p.box([i % 3 ? 0.06 : 0.1, 0.035, i % 3 ? 0.17 : 0.27], on(Math.sin(a) * 0.92, Math.cos(a) * 0.92, 0.57), ink, { rot: [lean, -a, 0], b: 0.01, rough: 0.2 })
    }
    const hand = (deg, long, w, c, lift) => {
      const a = (deg * PI) / 180
      p.rod([-0.12, long].map((k) => on(Math.sin(a) * k, Math.cos(a) * k, lift)), w, c, { sides: 7, rough: 0.15 })
    }
    // Ten past ten, the way watches are always shown.
    hand(-55, 0.52, 0.055, ink, 0.62)
    hand(60, 0.8, 0.042, ink, 0.66)
    hand(205, 0.86, 0.02, '#e8352b', 0.7)
    p.cyl([0.09, 0.09, 0.1], on(0, 0, 0.62), '#e8352b', { ...flat, seg: 16, b: 0.03 })
    p.rod([on(1.32, 0, 0.32), on(1.62, 0, 0.32)], 0.17, steel, { sides: 14, rough: 0.16 })
    // Shop front.
    door(p, 0, 0.18, 1.5, 0.86, 1.28, '#2f66b8', '#4a85da')
    for (let i = 0; i < 9; i++) p.box([0.46, 0.09, 0.72], [-1.84 + i * 0.46, 1.56, 1.84], i % 2 ? '#ffffff' : '#2f66b8', { rot: [0.42, 0, 0], b: 0.03, rough: 0.3 })
    for (const s of [-1, 1]) {
      pane(p, s * 1.22, 0.55, 1.5, 0.98, 0.84, { tone: '#bfe6f5', bars: false })
      for (const [k, c] of [['-0.24', gold], ['0.22', '#dfe5ee']]) {
        const x = s * 1.22 + Number(k)
        p.box([0.26, 0.16, 0.12], [x, 0.56, 1.62], '#7a4a22', { b: 0.03 })
        p.ring([0.135, 0.034], [x, 0.93, 1.64], c, { seg: 18, sides: 6, rot: [PI / 2, 0, 0], rough: 0.12 })
        p.cyl([0.11, 0.11, 0.03], [x, 0.93, 1.62], '#ffffff', { seg: 14, rot: [PI / 2, 0, 0], b: 0.005 })
      }
    }
    pavers(p, 1.9, 4, 5)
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
      p.rod([at(k, ...q), at(k + 1, ...q)], 0.065, tone, { sides: 6, rough: 0.28 })
      p.rod([at(k, ...q), at(k + 1, ...n)], 0.03, tone, { sides: 4, rough: 0.28 })
      p.rod([at(k, ...n), at(k + 1, ...q)], 0.03, tone, { sides: 4, rough: 0.28 })
      p.rod([at(k + 1, ...q), at(k + 1, ...n)], 0.035, tone, { sides: 4, rough: 0.28 })
    }
  }
}

function craneArm(p) {
  const yellow = '#ffc414'
  p.cyl([0.5, 0.5, 0.2], [0, 0, 0], '#55555f', { seg: 18 })
  p.box([0.95, 0.7, 0.85], [0, 0.2, 0], yellow, { b: 0.08, rough: 0.26 })
  p.box([0.62, 0.62, 0.56], [0.52, 0.02, 0.52], '#2b5c94', { rough: 0.08, b: 0.06 })
  p.box([0.7, 0.1, 0.64], [0.52, 0.64, 0.52], yellow, { b: 0.04, rough: 0.26 })
  // Boom: three rails with zigzag bars.
  const n = 9, step = 0.5
  for (const z of [-0.2, 0.2]) p.rod([[0.4, 0.75, z], [0.4 + n * step, 0.75, z]], 0.05, yellow, { sides: 6, rough: 0.26 })
  p.rod([[0.4, 1.18, 0], [0.2 + n * step, 1.18, 0]], 0.05, yellow, { sides: 6, rough: 0.26 })
  for (let i = 0; i < n; i++)
    for (const z of [-0.2, 0.2]) {
      const x = 0.4 + i * step
      p.rod([[x, 0.75, z], [x + step / 2, 1.18, 0], [x + step, 0.75, z]], 0.024, yellow, { sides: 4, rough: 0.26 })
      if (z > 0) p.rod([[x, 0.75, -0.2], [x, 0.75, 0.2]], 0.022, yellow, { sides: 4, rough: 0.26 })
    }
  // Counterweight side and the peak with its cables.
  p.box([1.7, 0.16, 0.5], [-1.2, 0.68, 0], yellow, { b: 0.05, rough: 0.26 })
  p.box([0.6, 0.7, 0.62], [-1.75, 0.2, 0], '#c9c6ba', { b: 0.06, rough: 0.8 })
  for (const z of [-0.24, 0.24]) p.rod([[z, 0.9, z], [0, 1.72, 0]], 0.055, yellow, { sides: 7, rough: 0.26 })
  for (const end of [[-1.9, 0.85, 0], [2.3, 1.2, 0], [4.1, 1.2, 0]]) p.rod([[0, 1.72, 0], end], 0.022, '#3a3a42', { sides: 5 })
  // Trolley, cable, hook and a beam on its way over.
  p.box([0.44, 0.14, 0.5], [3.4, 0.62, 0], '#55555f', { b: 0.04 })
  for (const z of [-0.09, 0.09]) p.rod([[3.4, 0.65, z], [3.4, -0.05, z * 0.4]], 0.018, '#3a3a42', { sides: 5 })
  p.box([0.22, 0.26, 0.16], [3.4, -0.28, 0], '#e8352b', { b: 0.05, rough: 0.2 })
  for (const x of [-0.5, 0.5]) p.rod([[3.4, -0.24, 0], [3.4 + x, -0.58, 0]], 0.018, '#3a3a42', { sides: 5 })
  p.box([1.5, 0.2, 0.24], [3.4, -0.78, 0], '#d5694a', { b: 0.03, rough: 0.4 })
}

function bridge(p, z) {
  const long = bank * 2 + 1.3
  const n = 13
  const r = random(Math.round(z * 10))
  p.at([river(z), 0, z], 0, () => {
    for (const s of [-1, 1]) p.box([long, 0.2, 0.16], [0, -0.26, s * 0.85], '#7a4a22', { b: 0.04, rough: 0.6 })
    for (let i = 0; i < n; i++)
      p.box([long / n - 0.045, 0.1, 2.44 + r() * 0.12], [-long / 2 + ((i + 0.5) * long) / n, -0.07 + r() * 0.015, 0], ['#d99a55', '#cc8b48', '#e2a662'][Math.floor(r() * 3)], { b: 0.03, rough: 0.5 })
    for (const s of [-1, 1]) {
      const posts = [-1, -0.34, 0.34, 1].map((k) => (k * long) / 2)
      for (const x of posts) {
        p.cyl([0.12, 0.11, 0.82], [x, -0.12, s * 1.2], '#8a562c', { seg: 9, rough: 0.55 })
        p.cyl([0.095, 0.095, 0.03], [x, 0.69, s * 1.2], '#f0cf92', { seg: 9, b: 0.01 })
      }
      for (let i = 1; i < posts.length; i++) {
        const [a, b] = [posts[i - 1], posts[i]]
        p.rod([[a, 0.56, s * 1.2], [a + (b - a) * 0.3, 0.44, s * 1.2], [a + (b - a) * 0.7, 0.44, s * 1.2], [b, 0.56, s * 1.2]], 0.035, '#f3e3bd', { sides: 6 })
      }
    }
  })
}

export function build(scene) {
  const material = plastic({ grounded: true })
  const add = (fn, parent = scene) => {
    const p = new Parts()
    fn(p)
    const mesh = new Mesh(p.geometry(), material)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  for (const { id, at: [x, z], size: [w, , d] } of places) {
    add((p) => p.at([x, 0, z], 0, () => draw[id](p)))
    // You can walk on the court. The building site is open dirt, so it casts no shade of its own.
    if (id !== 'badminton') block(x, z, w, d, id !== 'pcl')
  }
  for (const { z } of bridges) add((p) => bridge(p, z))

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
    // Marks the spot you clicked.
    flag(spot) {
      flag.position.set(spot.x, 0, spot.z)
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
