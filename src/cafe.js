// The modern neighbour: a cafe with an open glass front, two flats above it and a terrace on the roof.
import { cream, darkWood, glow, gold, leaf, parasol, plant, solid, spotOf, wire } from './kit.js'
import { lamp, screens } from './lamps.js'

const PI = Math.PI
export const cafe = { x: -12.1, inside: [-13.9, -10.3, -5.4, 0.2], roof: 4.62 }
const black = '#2b2d31', white = '#ece6da', timber = '#b27a48', F = 0.1, tall = 2.15

function wall(p, x, z, w, d) {
  solid(p, x, z, w, d)
  const at = spotOf(p, x, 0, z)
  screens.push({ x: at.x, z: at.z, w: w / 2, d: d / 2 })
}

function keep(p) {
  p.box([3.9, F, 5.95], [0, 0, -2.65], '#8f8b86', { b: 0.02 })
  for (let i = 0; i < 9; i++) p.box([0.4, 0.02, 5.6], [-1.66 + i * 0.415, F, -2.65], i % 2 ? '#c59a68' : '#b98b58', { b: 0 })
  p.box([3.8, tall, 0.16], [0, F, -5.52], white, { b: 0 })
  p.box([0.16, tall, 5.8], [-1.85, F, -2.65], '#b5654a', { b: 0 })
  p.box([3.8, 0.1, 0.2], [0, F + tall, -5.52], black, { b: 0 })
  p.box([0.2, 0.1, 5.8], [-1.85, F + tall, -2.65], black, { b: 0 })
  p.box([0.14, 0.24, 5.8], [1.86, F, -2.65], black, { b: 0 })
  p.box([2.05, 0.24, 0.12], [-0.86, F, 0.22], black, { b: 0 })
  p.box([0.62, 0.24, 0.12], [1.58, F, 0.22], black, { b: 0 })
  wall(p, 0, -5.52, 3.8, 0.2)
  wall(p, -1.85, -2.65, 0.2, 5.8)
  wall(p, 1.86, -2.65, 0.2, 5.8)
  solid(p, -0.86, 0.22, 2.05, 0.16)
  solid(p, 1.58, 0.22, 0.62, 0.16)

  // Counter with cakes under a light, a coffee machine, cups on shelves and a menu.
  p.box([2.5, 0.62, 0.55], [-0.45, F, -4.25], darkWood, { b: 0.02 })
  for (let i = 0; i < 9; i++) p.box([0.2, 0.52, 0.02], [-1.56 + i * 0.278, F + 0.05, -3.96], timber, { b: 0 })
  p.box([2.6, 0.06, 0.64], [-0.45, F + 0.62, -4.25], '#efe9de', { b: 0.015 })
  solid(p, -0.45, -4.25, 2.5, 0.6)
  p.box([0.9, 0.3, 0.4], [-1.1, F + 0.68, -4.25], '#ffe2a6', { b: 0.02, ...glow(0.9) })
  for (let i = 0; i < 5; i++) p.cyl([0.07, 0.05, 0.09], [-1.45 + i * 0.17, F + 0.98, -4.2], ['#c8432f', '#6b3d24', '#f3e8d2'][i % 3], { seg: 7, b: 0.01 })
  p.box([0.62, 0.36, 0.4], [0.35, F + 0.68, -4.3], '#c9cdd1', { b: 0.03, rough: 0.2 })
  for (const x of [0.2, 0.5]) p.cyl([0.05, 0.05, 0.1], [x, F + 0.72, -4.06], black, { seg: 6, b: 0 })
  for (const y of [1.1, 1.45]) {
    p.box([1.5, 0.04, 0.2], [0.85, F + y, -5.34], timber, { b: 0 })
    for (let i = 0; i < 7; i++) p.cyl([0.05, 0.06, 0.11], [0.25 + i * 0.2, F + y + 0.04, -5.34], [cream, '#3f7f8a', '#c8432f'][i % 3], { seg: 7, b: 0 })
  }
  p.box([1.3, 0.72, 0.05], [-0.95, F + 1.1, -5.41], '#26302c', { b: 0.01 })
  for (let i = 0; i < 4; i++) p.box([[0.7, 0.9, 0.55, 0.8][i], 0.045, 0.02], [-1.0, F + 1.66 - i * 0.15, -5.38], i ? '#f3e8d2' : gold, { b: 0 })
  const seats = []
  for (const [x, z] of [[-1.05, -1.5], [0.95, -2.3]]) seats.push(...parasol(p, x, z, timber, { y: F, n: 2, turn: PI / 2, shade: false }))
  plant(p, 1.55, F, -5.0, { size: 1.5, pot: '#e9dcc2' })
  plant(p, -1.5, F, -0.35, { size: 1.3, pot: '#3f7f8a' })
  for (const [x, z] of [[-0.45, -3.6], [0, -1.4]]) {
    const at = spotOf(p, x, F + 1.7, z)
    lamp(at.x, at.y, at.z, { tone: '#ffc27a', power: 1.25, reach: 4, size: 0 })
  }
  return seats
}

function lid(p) {
  // Glass front with the door open, and a flat canopy with the name on it.
  for (const x of [-1.86, -0.9, 0.16, 1.28, 1.86]) p.box([0.08, tall, 0.12], [x, F, 0.22], black, { b: 0 })
  for (const y of [1.5, 2.05]) p.box([3.8, 0.07, 0.12], [0, F + y, 0.22], black, { b: 0 })
  p.box([0.14, tall, 5.8], [1.86, F, -2.65], '#b5654a', { b: 0 })
  p.box([3.95, 0.14, 1.15], [0, F + tall, 0.6], black, { b: 0.02 })
  p.text('CAFE', 0.62, [0, F + tall + 0.18, 1.05], '#ffd9a0', { fat: 0.11, gap: 0.75, ...glow(0.9) })
  for (const x of [-1.2, 0, 1.2]) {
    p.ball(0.06, [x, F + tall - 0.03, 0.85], '#ffe0a0', { seg: 6, ...glow(3) })
    const at = spotOf(p, x, F + tall - 0.1, 0.95)
    lamp(at.x, at.y, at.z, { power: 0.75, reach: 3, size: 0.09 })
  }
  // Lamps over the counter.
  for (const x of [-1.2, -0.45, 0.3]) {
    p.rod([[x, F + 1.62, -3.95], [x, F + tall, -3.95]], 0.012, black, { sides: 3 })
    p.lathe([[0.15, 0], [0.13, 0.08], [0.03, 0.2]], [x, F + 1.46, -3.95], gold, { seg: 9 })
    p.ball(0.07, [x, F + 1.47, -3.95], '#ffe6b0', { seg: 6, ...glow(3) })
  }

  // Two floors of flats: big windows, a strip of timber, a balcony full of plants.
  const base = F + tall + 0.06
  p.box([3.8, 2.3, 5.75], [0, base, -2.7], white, { b: 0.03 })
  p.box([3.9, 0.12, 5.85], [0, base + 1.1, -2.7], '#cfc6b6', { b: 0.02 })
  for (let i = 0; i < 6; i++) p.box([0.13, 2.2, 0.06], [-1.72 + i * 0.17, base + 0.05, 0.2], timber, { b: 0 })
  const lit = [1, 0, 1, 1, 0, 1, 1]
  const window = (x, y, z, w, h, k, turn = 0) =>
    p.at([x, y, z], turn, () => {
      p.box([w + 0.12, h + 0.12, 0.08], [0, -0.06, 0], black, { b: 0 })
      if (lit[k % 7]) p.box([w, h, 0.06], [0, 0, 0.03], ['#ffd08a', '#ffc06a'][k % 2], { b: 0, ...glow(0.65) })
      else p.box([w, h, 0.06], [0, 0, 0.03], '#3f5a73', { b: 0, rough: 0.05 })
      p.box([0.05, h, 0.06], [0, 0, 0.06], black, { b: 0 })
    })
  for (const k of [0, 1]) {
    window(0.1, base + 0.25 + k * 1.12, 0.18, 1.0, 0.72, k)
    window(1.32, base + 0.25 + k * 1.12, 0.18, 0.7, 0.72, k + 2)
    for (let i = 0; i < 4; i++) window(1.9, base + 0.25 + k * 1.12, -0.75 - i * 1.3, 0.8, 0.72, k * 3 + i, PI / 2)
  }
  p.box([2.3, 0.08, 0.6], [0.7, base + 1.12, 0.45], '#cfc6b6', { b: 0.01 })
  for (let i = 0; i < 12; i++) p.box([0.025, 0.42, 0.025], [-0.42 + i * 0.204, base + 1.2, 0.72], black, { b: 0 })
  p.box([2.3, 0.04, 0.05], [0.7, base + 1.62, 0.72], black, { b: 0 })
  for (const x of [-0.2, 0.35, 1.5]) p.ball([0.2, 0.17, 0.17], [x, base + 1.36, 0.6], leaf, { seg: 7, tip: '#94ad52', rough: 1 })

  // Terrace on the roof: deck, rail, planters, a parasol and a string of lights.
  const top = base + 2.3
  p.box([3.9, 0.1, 5.85], [0, top, -2.7], '#cfc6b6', { b: 0.02 })
  p.box([3.5, 0.03, 5.4], [0, top + 0.1, -2.7], '#a87850', { b: 0 })
  for (let i = 0; i < 10; i++) p.box([0.03, 0.4, 0.03], [-1.86 + i * 0.413, top + 0.1, 0.14], black, { b: 0 })
  for (let i = 0; i < 14; i++) p.box([0.03, 0.4, 0.03], [1.86, top + 0.1, -5.5 + i * 0.434], black, { b: 0 })
  p.box([3.8, 0.04, 0.05], [0, top + 0.5, 0.14], black, { b: 0 })
  p.box([0.05, 0.04, 5.7], [1.86, top + 0.5, -2.7], black, { b: 0 })
  for (const z of [-0.5, -5.1]) {
    p.box([1.1, 0.26, 0.34], [-1.1, top + 0.1, z], timber, { b: 0.01 })
    for (const k of [-0.32, 0, 0.32]) p.ball([0.21, 0.2, 0.19], [-1.1 + k, top + 0.46, z], leaf, { seg: 7, tip: '#94ad52', rough: 1 })
  }
  for (const [x, z] of [[-1.75, -0.2], [1.75, -0.2], [1.75, -5.2], [-1.75, -5.2]]) p.cyl([0.03, 0.03, 1.5], [x, top + 0.1, z], black, { seg: 4 })
  const y = top + 1.58
  wire(p, [-1.75, y, -0.2], [1.75, y, -5.2], { n: 9, sag: 0.25 })
  wire(p, [1.75, y, -0.2], [-1.75, y, -5.2], { n: 9, sag: 0.25 })
}

export const parts = { keep: (p) => { let seats; p.at([cafe.x, 0, 0], 0, () => (seats = keep(p))); return seats }, lid: (p) => p.at([cafe.x, 0, 0], 0, () => lid(p)) }
