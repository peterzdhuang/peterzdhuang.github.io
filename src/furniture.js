// The furniture of every room. Each piece is one shape, and the copies you see are only those in the room you are in.
// A piece stands on the floor around its own middle and faces +z. Parts with `tint` take the colour a room asks for.
import { InstancedBufferAttribute, InstancedMesh, Vector3 } from 'three'
import { make } from './copies.js'
import { paint } from './look.js'
import { random } from './shapes.js'
import { block, disc } from './world.js'

const PI = Math.PI
const oak = '#c98d55', walnut = '#8a5233', cream = '#f6ead2', steel = '#c9ced8', ink = '#2a2b38', gold = '#eab243', leaf = '#5f9a52', fresh = '#a5cc6a'
const tint = { tint: true }
const glow = (k) => ({ rough: 1.03 + k, b: 0 })
const r = random(8)
const pick = (list) => list[Math.floor(r() * list.length)]
const covers = ['#c8503f', '#3f78a8', '#eab243', '#5f9a62', '#f0e0bf', '#8a5f9c', '#e08a4a']

const legs = (p, x, z, h, thick = 0.034, tone = oak) => {
  for (const s of [-1, 1]) for (const t of [-1, 1]) p.cyl([thick * 0.75, thick, h], [s * x, 0, t * z], tone, { seg: 8, b: 0.012 })
}
const knob = (p, x, y, z, tone = gold) => p.ball(0.026, [x, y, z], tone, { seg: 8, rough: 0.3 })
// A row of books, w wide, standing on y.
export const row = (p, x, y, z, w, high = 0.27) => {
  for (let at = 0; at < w - 0.05; ) {
    const thick = 0.045 + r() * 0.04, tall = high * (0.74 + r() * 0.26)
    p.box([thick, tall, 0.17], [x - w / 2 + at + thick / 2, y, z], pick(covers), { b: 0.014, rough: 0.7 })
    at += thick + 0.004
  }
}
const screen = (p, x, y, z, w, h, tone = '#7fc8f0') => {
  p.box([w, h, 0.05], [x, y, z], ink, { b: 0.022, rough: 0.3 })
  p.box([w - 0.07, h - 0.07, 0.012], [x, y + 0.035, z + 0.025], '#2c4a78', glow(0.35))
  for (const [k, wide] of [0.62, 0.4, 0.7, 0.3].entries()) p.box([w * wide * 0.8, 0.022, 0.008], [x - w * 0.42 + (w * wide * 0.8) / 2, y + h - 0.1 - (k * (h - 0.13)) / 4, z + 0.034], k % 2 ? '#ffd27a' : tone, glow(1.3))
}

// Each piece: its width and depth on the floor (one number for round things), and how to draw it.
const pieces = {
  chair: [0.4, 0.4, (p) => {
    legs(p, 0.17, 0.17, 0.32)
    p.box([0.45, 0.07, 0.45], [0, 0.29, 0], oak, { b: 0.034 })
    p.box([0.4, 0.075, 0.4], [0, 0.34, 0.01], '#fff', { b: 0.037, rough: 0.85, ...tint })
    for (const s of [-1, 1]) p.rod([[s * 0.18, 0.34, -0.19], [s * 0.185, 0.76, -0.24]], 0.028, oak, { sides: 7 })
    p.box([0.46, 0.19, 0.06], [0, 0.58, -0.23], '#fff', { b: 0.03, rot: [-0.12, 0, 0], ...tint })
  }],
  stool: [0.36, 0, (p) => {
    for (let i = 0; i < 3; i++) p.rod([[Math.cos(i * 2.1) * 0.09, 0.3, Math.sin(i * 2.1) * 0.09], [Math.cos(i * 2.1) * 0.17, 0.02, Math.sin(i * 2.1) * 0.17]], 0.024, oak, { sides: 7 })
    p.cyl([0.18, 0.2, 0.09], [0, 0.29, 0], '#fff', { seg: 16, b: 0.04, rough: 0.85, ...tint })
  }],
  high: [0.34, 0, (p) => {
    p.cyl([0.17, 0.12, 0.04], [0, 0, 0], ink, { seg: 16, b: 0.015 })
    p.cyl([0.03, 0.03, 0.5], [0, 0.02, 0], steel, { seg: 8, rough: 0.3 })
    p.ring([0.11, 0.014], [0, 0.2, 0], steel, { seg: 14, sides: 5 })
    p.cyl([0.17, 0.19, 0.09], [0, 0.5, 0], '#fff', { seg: 16, b: 0.04, ...tint })
  }],
  sofa: [1.7, 0.72, (p) => {
    for (const s of [-1, 1]) for (const t of [-1, 1]) p.cyl([0.03, 0.04, 0.1], [s * 0.7, 0, t * 0.24], walnut, { seg: 8, b: 0.01 })
    p.box([1.66, 0.2, 0.7], [0, 0.08, 0], '#dcdcdc', { b: 0.07, rough: 0.8, ...tint })
    p.box([1.6, 0.5, 0.2], [0, 0.2, -0.26], '#ececec', { b: 0.09, rough: 0.8, ...tint })
    for (const s of [-1, 1]) p.box([0.2, 0.36, 0.7], [s * 0.75, 0.13, 0], '#ececec', { b: 0.09, rough: 0.8, ...tint }), p.box([0.63, 0.15, 0.5], [s * 0.325, 0.25, 0.07], '#fff', { b: 0.065, rough: 0.8, ...tint })
    p.box([0.32, 0.29, 0.13], [-0.47, 0.37, -0.08], cream, { b: 0.06, rough: 0.9, rot: [-0.32, 0, 0.12] })
    p.box([0.3, 0.27, 0.12], [0.5, 0.37, -0.08], gold, { b: 0.06, rough: 0.9, rot: [-0.32, 0, -0.16] })
  }],
  armchair: [0.82, 0.7, (p) => {
    for (const s of [-1, 1]) for (const t of [-1, 1]) p.cyl([0.03, 0.04, 0.1], [s * 0.28, 0, t * 0.24], walnut, { seg: 8, b: 0.01 })
    p.box([0.8, 0.2, 0.68], [0, 0.08, 0], '#dcdcdc', { b: 0.07, rough: 0.8, ...tint })
    p.box([0.72, 0.56, 0.2], [0, 0.2, -0.25], '#ececec', { b: 0.09, rough: 0.8, ...tint })
    for (const s of [-1, 1]) p.box([0.18, 0.34, 0.66], [s * 0.32, 0.13, 0], '#ececec', { b: 0.085, rough: 0.8, ...tint })
    p.box([0.5, 0.15, 0.5], [0, 0.25, 0.06], '#fff', { b: 0.065, rough: 0.8, ...tint })
  }],
  bed: [1.2, 1.95, (p) => {
    for (const s of [-1, 1]) for (const t of [-1, 1]) p.cyl([0.045, 0.055, 0.12], [s * 0.52, 0, t * 0.88], walnut, { seg: 8 })
    p.box([1.22, 0.16, 1.96], [0, 0.08, 0], oak, { b: 0.06 })
    p.box([1.26, 0.6, 0.12], [0, 0.1, -0.95], oak, { b: 0.06 })
    p.box([1.1, 0.2, 1.84], [0, 0.18, 0.02], cream, { b: 0.08, rough: 0.9 })
    p.box([0.78, 0.16, 0.38], [0, 0.34, -0.65], '#fffaf0', { b: 0.075, rough: 0.9 })
    p.box([1.17, 0.17, 1.24], [0, 0.26, 0.35], '#fff', { b: 0.08, rough: 0.9, ...tint })
    p.box([1.18, 0.08, 0.24], [0, 0.38, -0.2], cream, { b: 0.04, rough: 0.9 })
  }],
  table: [1.25, 0.74, (p) => {
    legs(p, 0.52, 0.27, 0.5, 0.042)
    p.box([1.1, 0.07, 0.6], [0, 0.44, 0], walnut, { b: 0.02 })
    p.box([1.28, 0.08, 0.76], [0, 0.49, 0], '#fff', { b: 0.038, ...tint })
  }],
  round: [0.8, 0, (p) => {
    p.cyl([0.24, 0.16, 0.06], [0, 0, 0], ink, { seg: 18, b: 0.025 })
    p.cyl([0.045, 0.04, 0.46], [0, 0.04, 0], ink, { seg: 10 })
    p.cyl([0.42, 0.44, 0.075], [0, 0.48, 0], '#fff', { seg: 26, b: 0.036, ...tint })
  }],
  low: [0.95, 0.55, (p) => {
    legs(p, 0.36, 0.17, 0.26, 0.036, walnut)
    p.box([0.98, 0.075, 0.56], [0, 0.25, 0], '#fff', { b: 0.036, ...tint })
    p.box([0.26, 0.035, 0.19], [-0.2, 0.325, 0.02], '#3f78a8', { b: 0.012, turn: 0.3 })
    p.box([0.23, 0.035, 0.17], [-0.19, 0.36, 0.02], '#eab243', { b: 0.012, turn: 0.1 })
  }],
  desk: [1.3, 0.6, (p) => {
    for (const z of [-0.23, 0.23]) p.cyl([0.026, 0.034, 0.5], [0.58, 0, z], oak, { seg: 8, b: 0.01 })
    p.box([0.4, 0.44, 0.52], [-0.42, 0.05, 0], '#fff', { b: 0.03, ...tint })
    for (const y of [0.1, 0.29]) p.box([0.33, 0.16, 0.03], [-0.42, y, 0.258], cream, { b: 0.014 }), knob(p, -0.42, y + 0.08, 0.285)
    p.box([1.34, 0.075, 0.64], [0, 0.49, 0], oak, { b: 0.036 })
  }],
  // Two screens, keyboard and mouse, for the top of a desk.
  screens: [0, 0, (p) => {
    for (const [x, a] of [[-0.3, 0.22], [0.3, -0.22]]) p.at([x, 0, -0.1], a, () => (p.cyl([0.1, 0.08, 0.025], [0, 0, 0], ink, { seg: 12, b: 0.01 }), p.cyl([0.022, 0.022, 0.16], [0, 0, 0], ink, { seg: 6, b: 0 }), screen(p, 0, 0.12, 0, 0.54, 0.35, x < 0 ? '#8fe0b0' : '#7fc8f0')))
    p.box([0.42, 0.028, 0.14], [0, 0, 0.16], cream, { b: 0.012 })
    p.ball([0.035, 0.022, 0.05], [0.3, 0.012, 0.17], cream, { seg: 8 })
  }],
  laptop: [0, 0, (p) => {
    p.box([0.46, 0.028, 0.3], [0, 0, 0], steel, { b: 0.012, rough: 0.35 })
    p.box([0.4, 0.006, 0.14], [0, 0.028, -0.04], ink, { b: 0 })
    p.at([0, 0.02, -0.15], 0, () => {
      p.box([0.46, 0.31, 0.024], [0, 0, 0], steel, { b: 0.01, rot: [-0.28, 0, 0], rough: 0.35 })
      p.box([0.4, 0.25, 0.008], [0, 0.03, 0.006], '#8fd4ff', { rot: [-0.28, 0, 0], ...glow(1.1) })
    })
  }],
  shelf: [1.0, 0.32, (p) => {
    p.box([1.0, 1.6, 0.05], [0, 0.04, -0.13], walnut, { b: 0.02 })
    for (const s of [-1, 1]) p.box([0.065, 1.64, 0.32], [s * 0.48, 0.02, 0], oak, { b: 0.03 })
    for (const y of [0.06, 0.46, 0.86, 1.24]) p.box([0.94, 0.05, 0.3], [0, y, 0], oak, { b: 0.02 })
    p.box([1.08, 0.07, 0.36], [0, 1.6, 0], '#fff', { b: 0.034, ...tint })
    row(p, -0.12, 0.11, 0.02, 0.64, 0.3)
    row(p, 0.1, 0.51, 0.02, 0.68, 0.3)
    row(p, -0.16, 0.91, 0.02, 0.56, 0.28)
    row(p, 0.2, 1.29, 0.02, 0.44, 0.26)
    p.lathe([[0, 0], [0.06, 0], [0.09, 0.1], [0.04, 0.2], [0.05, 0.24]], [0.28, 0.91, 0.02], '#fff', { seg: 10, ...tint })
    p.ball(0.075, [-0.3, 0.58, 0.03], '#3f78a8', { seg: 10 })
    p.box([0.2, 0.17, 0.2], [0.33, 0.11, 0.02], '#e08a4a', { b: 0.03 })
    p.ball([0.08, 0.07, 0.08], [-0.24, 1.36, 0.02], fresh, { seg: 9, rough: 1 })
    p.cyl([0.05, 0.065, 0.07], [-0.24, 1.29, 0.02], cream, { seg: 9 })
  }],
  sideboard: [1.15, 0.42, (p) => {
    legs(p, 0.47, 0.14, 0.14, 0.03, walnut)
    p.box([1.16, 0.46, 0.42], [0, 0.12, 0], oak, { b: 0.05 })
    for (const s of [-1, 0, 1]) p.box([0.33, 0.34, 0.03], [s * 0.36, 0.18, 0.205], '#fff', { b: 0.014, ...tint }), knob(p, s * 0.36 + (s > 0 ? -0.11 : 0.11), 0.37, 0.235)
  }],
  plant: [0.34, 0, (p) => {
    p.lathe([[0, 0], [0.13, 0], [0.17, 0.05], [0.2, 0.26], [0.21, 0.3], [0.17, 0.3], [0.16, 0.26], [0, 0.26]], [0, 0, 0], '#fff', { seg: 16, ...tint })
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, up = 0.42 + (i % 3) * 0.17, out = 0.2 - (i % 3) * 0.05
      const [x, z] = [Math.cos(a) * out, Math.sin(a) * out]
      p.rod([[0, 0.24, 0], [x * 0.5, up - 0.08, z * 0.5], [x, up, z]], 0.012, leaf, { sides: 4 })
      p.add(leafShape(), [x * 1.25, up + 0.02, z * 1.25], i % 2 ? '#6aa858' : '#4f8f55', { turn: PI / 2 - a, rot: [0.5 - (i % 3) * 0.35, 0, 0], tip: fresh, rough: 0.6 })
    }
  }],
  shrub: [0.34, 0, (p) => {
    p.lathe([[0, 0], [0.14, 0], [0.19, 0.24], [0.21, 0.28], [0.17, 0.28], [0, 0.25]], [0, 0, 0], '#fff', { seg: 16, ...tint })
    p.cyl([0.03, 0.026, 0.3], [0, 0.24, 0], walnut, { seg: 7 })
    for (const [x, y, z, s] of [[0, 0.72, 0, 0.23], [0.14, 0.6, 0.07, 0.15], [-0.13, 0.62, 0.06, 0.16], [0.02, 0.6, -0.13, 0.15]]) p.ball(s, [x, y, z], leaf, { seg: 12, tip: fresh, rough: 1 })
  }],
  lamp: [0.3, 0, (p) => {
    p.cyl([0.17, 0.13, 0.045], [0, 0, 0], ink, { seg: 16, b: 0.02 })
    p.cyl([0.022, 0.022, 1.05], [0, 0.03, 0], gold, { seg: 7, rough: 0.35 })
    p.lathe([[0.215, 0], [0.225, 0.02], [0.15, 0.32], [0, 0.33]], [0, 1.0, 0], '#ffdf9e', { seg: 18, ...glow(1.1) })
    p.cyl([0.18, 0.18, 0.015], [0, 1.0, 0], '#fff3d0', { seg: 14, ...glow(2) })
  }],
  tablelamp: [0, 0, (p) => {
    p.lathe([[0, 0], [0.08, 0], [0.1, 0.06], [0.05, 0.16], [0.02, 0.2]], [0, 0, 0], '#fff', { seg: 12, ...tint })
    p.lathe([[0.14, 0], [0.145, 0.015], [0.09, 0.17], [0, 0.175]], [0, 0.18, 0], '#ffdf9e', { seg: 14, ...glow(1.2) })
  }],
  // Kitchen and shop counters come in pieces of one step, so they can stand in a row.
  counter: [1.0, 0.56, (p) => {
    p.box([0.96, 0.1, 0.46], [0, 0, -0.02], ink, { b: 0.02 })
    p.box([1.0, 0.56, 0.54], [0, 0.08, 0], '#fff', { b: 0.03, ...tint })
    for (const s of [-1, 1]) p.box([0.41, 0.42, 0.03], [s * 0.24, 0.15, 0.268], '#efefef', { b: 0.014, ...tint }), knob(p, s * 0.09, 0.44, 0.3)
    p.box([1.02, 0.075, 0.62], [0, 0.63, 0], cream, { b: 0.034, rough: 0.35 })
  }],
  sink: [1.0, 0.56, (p) => {
    p.box([0.96, 0.1, 0.46], [0, 0, -0.02], ink, { b: 0.02 })
    p.box([1.0, 0.56, 0.54], [0, 0.08, 0], '#fff', { b: 0.03, ...tint })
    for (const s of [-1, 1]) p.box([0.41, 0.42, 0.03], [s * 0.24, 0.15, 0.268], '#efefef', { b: 0.014, ...tint }), knob(p, s * 0.09, 0.44, 0.3)
    p.box([1.02, 0.075, 0.62], [0, 0.63, 0], cream, { b: 0.034, rough: 0.35 })
    p.box([0.5, 0.03, 0.36], [0.05, 0.69, 0.03], steel, { b: 0.014, rough: 0.3 })
    p.box([0.4, 0.02, 0.26], [0.05, 0.71, 0.03], '#7f8a9c', { b: 0, rough: 0.3 })
    p.rod([[0.05, 0.7, -0.2], [0.05, 0.95, -0.2], [0.05, 1.0, -0.12], [0.05, 0.94, -0.05]], 0.02, steel, { sides: 7, rough: 0.3 })
    for (const [x, c] of [[-0.36, '#e08a4a'], [-0.27, '#3f78a8']]) p.cyl([0.05, 0.05, 0.13], [x, 0.7, -0.14], c, { seg: 10 })
  }],
  stove: [0.62, 0.56, (p) => {
    p.box([0.62, 0.68, 0.54], [0, 0.02, 0], '#fff', { b: 0.05, ...tint })
    p.box([0.46, 0.28, 0.03], [0, 0.14, 0.262], ink, { b: 0.014, rough: 0.2 })
    p.box([0.36, 0.17, 0.02], [0, 0.19, 0.275], '#ff9a4a', glow(0.8))
    p.rod([[-0.19, 0.47, 0.31], [0.19, 0.47, 0.31]], 0.016, steel, { sides: 6, rough: 0.3 })
    for (let i = 0; i < 4; i++) p.cyl([0.03, 0.03, 0.03], [-0.2 + i * 0.13, 0.57, 0.262], ink, { seg: 9, rot: [PI / 2, 0, 0], b: 0.008 })
    p.box([0.56, 0.03, 0.46], [0, 0.69, -0.01], ink, { b: 0.012, rough: 0.3 })
    p.cyl([0.11, 0.12, 0.15], [-0.13, 0.72, 0.02], '#c8503f', { seg: 16, b: 0.03 })
    p.cyl([0.125, 0.11, 0.025], [-0.13, 0.86, 0.02], '#c8503f', { seg: 16, b: 0.01 })
    p.ball(0.025, [-0.13, 0.9, 0.02], gold, { seg: 7 })
    p.cyl([0.1, 0.11, 0.035], [0.14, 0.72, -0.08], ink, { seg: 14, b: 0.01 })
  }],
  fridge: [0.64, 0.56, (p) => {
    p.box([0.64, 1.36, 0.56], [0, 0.03, 0], '#fff', { b: 0.12, rough: 0.35, ...tint })
    p.box([0.62, 0.025, 0.03], [0, 0.88, 0.272], ink, { b: 0 })
    for (const [y, h] of [[0.96, 0.22], [0.52, 0.28]]) p.rod([[-0.22, y, 0.31], [-0.22, y + h, 0.31]], 0.02, steel, { sides: 7, rough: 0.3 })
    for (const [x, y, c] of [[0.1, 0.72, '#eab243'], [0.17, 0.62, '#c8503f'], [0.05, 0.6, '#5f9a62']]) p.box([0.06, 0.06, 0.02], [x, y, 0.275], c, { b: 0.009 })
  }],
  till: [0, 0, (p) => {
    p.box([0.36, 0.1, 0.3], [0, 0, 0], '#fff', { b: 0.03, ...tint })
    p.box([0.32, 0.16, 0.18], [0, 0.08, -0.05], '#fff', { b: 0.05, ...tint })
    p.box([0.24, 0.1, 0.02], [0, 0.24, -0.09], ink, { b: 0.009 })
    p.box([0.18, 0.05, 0.012], [0, 0.265, -0.078], '#8fe0b0', glow(1.2))
    for (let i = 0; i < 6; i++) p.box([0.045, 0.02, 0.04], [-0.08 + (i % 3) * 0.08, 0.1, 0.065 + Math.floor(i / 3) * 0.055], cream, { b: 0.008 })
  }],
  coffee: [0, 0, (p) => {
    p.box([0.62, 0.38, 0.36], [0, 0.03, 0], '#fff', { b: 0.07, rough: 0.35, ...tint })
    p.box([0.5, 0.05, 0.16], [0, 0.03, 0.2], ink, { b: 0.015 })
    p.box([0.5, 0.12, 0.03], [0, 0.24, 0.175], steel, { b: 0.014, rough: 0.3 })
    for (const x of [-0.13, 0.13]) p.cyl([0.035, 0.045, 0.07], [x, 0.2, 0.2], ink, { seg: 9, b: 0.01 }), p.lathe([[0, 0], [0.03, 0], [0.045, 0.06], [0.035, 0.06], [0, 0.015]], [x, 0.08, 0.2], cream, { seg: 10 })
    for (let i = 0; i < 6; i++) p.lathe([[0, 0], [0.035, 0], [0.05, 0.07], [0.04, 0.07], [0, 0.015]], [-0.2 + (i % 3) * 0.13, 0.41 + (i > 2 ? 0.05 : 0), 0.04], i % 2 ? '#c8503f' : cream, { seg: 9 })
    p.ball(0.022, [0.2, 0.3, 0.195], '#c8503f', { seg: 7 })
  }],
  // A glass case with cakes.
  cakes: [0, 0, (p) => {
    p.box([0.95, 0.05, 0.42], [0, 0, 0], walnut, { b: 0.02 })
    p.box([0.9, 0.34, 0.02], [0, 0.05, -0.18], '#ffe2a6', glow(0.8))
    for (const s of [-1, 1]) p.box([0.035, 0.36, 0.4], [s * 0.45, 0.04, 0], steel, { b: 0.015 })
    p.box([0.94, 0.035, 0.42], [0, 0.39, 0], steel, { b: 0.015, rough: 0.3 })
    p.box([0.88, 0.02, 0.3], [0, 0.21, -0.02], cream, { b: 0 })
    for (let i = 0; i < 5; i++) {
      const [x, c] = [-0.34 + i * 0.17, ['#c8503f', '#f0a0ae', '#8a5233', '#f6ead2', '#eab243'][i]]
      p.cyl([0.065, 0.055, 0.07], [x, 0.05, 0.06], c, { seg: 10, b: 0.02 })
      p.cyl([0.06, 0.06, 0.06], [x, 0.23, 0.04], ['#8a5233', '#f6ead2', '#e08a4a', '#c8503f', '#a5cc6a'][i], { seg: 10, b: 0.02 })
      p.ball(0.02, [x, 0.13, 0.06], '#c8323a', { seg: 6 })
    }
  }],
  // Two cups and a plate.
  cups: [0, 0, (p) => {
    for (const [x, z, c] of [[-0.13, 0.04, '#fff'], [0.14, -0.06, '#fff']]) {
      p.cyl([0.075, 0.08, 0.012], [x, 0, z], cream, { seg: 14, b: 0.005 })
      p.lathe([[0, 0], [0.035, 0], [0.055, 0.075], [0.045, 0.075], [0.04, 0.055], [0, 0.055]], [x, 0.012, z], c, { seg: 12, ...tint })
      p.ring([0.026, 0.009], [x + 0.062, 0.052, z], c, { seg: 10, sides: 5, rot: [PI / 2, 0, 0], ...tint })
    }
    p.cyl([0.09, 0.1, 0.014], [0.02, 0, 0.13], cream, { seg: 14, b: 0.005 })
    for (const x of [-0.02, 0.05]) p.ball([0.032, 0.022, 0.032], [x, 0.03, 0.13], '#c98d55', { seg: 8 })
  }],
  bench: [1.4, 0.42, (p) => {
    for (const s of [-1, 1]) p.box([0.09, 0.3, 0.36], [s * 0.55, 0, 0], ink, { b: 0.03 })
    for (const z of [-0.13, 0, 0.13]) p.box([1.45, 0.07, 0.125], [0, 0.29, z], '#fff', { b: 0.032, ...tint })
  }],
  parcel: [0.42, 0.36, (p) => {
    p.box([0.44, 0.32, 0.36], [0, 0, 0], '#d9a066', { b: 0.03, rough: 0.8 })
    p.box([0.085, 0.326, 0.366], [0, 0, 0], '#fff', { b: 0.03, ...tint })
    p.box([0.13, 0.09, 0.012], [0.13, 0.17, 0.178], cream, { b: 0 })
  }],
  server: [0.62, 0.56, (p) => {
    p.box([0.64, 1.4, 0.56], [0, 0.03, 0], '#fff', { b: 0.06, ...tint })
    p.box([0.52, 1.24, 0.02], [0, 0.11, 0.275], ink, { b: 0.008 })
    for (let i = 0; i < 6; i++) {
      p.box([0.46, 0.14, 0.035], [0, 0.15 + i * 0.195, 0.285], '#4a4c60', { b: 0.014, rough: 0.4 })
      for (let k = 0; k < 4; k++) p.box([0.035, 0.035, 0.012], [-0.17 + k * 0.07, 0.2 + i * 0.195, 0.304], (i * 3 + k) % 5 ? '#8fe0b0' : '#ffb054', glow((i + k) % 3 ? 1.4 : 0.4))
      p.box([0.1, 0.02, 0.012], [0.14, 0.21 + i * 0.195, 0.304], steel, { b: 0 })
    }
  }],
  whiteboard: [0, 0, (p) => {
    p.box([1.36, 0.84, 0.05], [0, 0, 0], oak, { b: 0.024 })
    p.box([1.24, 0.72, 0.012], [0, 0.06, 0.024], '#fbf8ef', { b: 0, rough: 0.35 })
    p.box([1.0, 0.035, 0.08], [0, -0.01, 0.05], oak, { b: 0.015 })
    for (const [x, y, w, h, c] of [[-0.42, 0.52, 0.24, 0.15, '#3f78a8'], [0.02, 0.52, 0.24, 0.15, '#5f9a62'], [0.42, 0.52, 0.2, 0.15, '#c8503f'], [-0.2, 0.18, 0.26, 0.15, '#eab243'], [0.3, 0.18, 0.26, 0.15, '#8a5f9c']]) p.box([w, h, 0.012], [x, y, 0.032], c, { b: 0 })
    for (const line of [[[-0.3, 0.59], [-0.1, 0.59]], [[0.14, 0.59], [0.32, 0.59]], [[-0.4, 0.51], [-0.24, 0.34]], [[0.04, 0.51], [0.24, 0.34]]]) p.rod(line.map(([x, y]) => [x, y, 0.04]), 0.008, ink, { sides: 3 })
    for (const [x, c] of [[-0.1, '#c8503f'], [0.02, '#3f78a8']]) p.cyl([0.014, 0.014, 0.1], [x, 0.04, 0.07], c, { seg: 6, rot: [0, 0, PI / 2], b: 0 })
  }],
  cooler: [0.36, 0.36, (p) => {
    p.box([0.36, 0.72, 0.36], [0, 0.02, 0], cream, { b: 0.05 })
    p.box([0.22, 0.2, 0.02], [0, 0.44, 0.178], ink, { b: 0.008 })
    for (const [x, c] of [[-0.05, '#3f78a8'], [0.05, '#c8503f']]) p.cyl([0.018, 0.018, 0.05], [x, 0.56, 0.19], c, { seg: 6, b: 0 })
    p.lathe([[0.06, 0], [0.14, 0.09], [0.145, 0.34], [0.1, 0.4], [0, 0.41]], [0, 0.74, 0], '#9fd8f0', { seg: 16, rough: 0.2 })
  }],
  // Open shop shelves: toys, and pots of flowers.
  toys: [1.2, 0.36, (p) => {
    rack(p)
    for (const [i, y] of [0.12, 0.52, 0.92].entries()) for (let k = 0; k < 4; k++) toy(p, (i * 2 + k) % 6, -0.42 + k * 0.28, y, 0.02)
  }],
  vases: [1.2, 0.36, (p) => {
    rack(p)
    for (const [i, y] of [0.12, 0.52, 0.92].entries()) for (let k = 0; k < 4; k++) bouquet(p, -0.42 + k * 0.28, y, 0.02, (i + k * 2) % 5, 0.75)
  }],
  // Flowers in a tall bucket.
  bucket: [0.34, 0, (p) => bouquet(p, 0, 0, 0, 0, 1.5, true)],
}

const rack = (p) => {
  for (const s of [-1, 1]) p.box([0.07, 1.42, 0.36], [s * 0.6, 0, 0], '#fff', { b: 0.033, ...tint })
  for (const y of [0.05, 0.45, 0.85, 1.25]) p.box([1.18, 0.065, 0.36], [0, y, 0], oak, { b: 0.03 })
  p.box([1.18, 1.3, 0.03], [0, 0.05, -0.165], walnut, { b: 0 })
}

// Six small toys, about as big as a hand.
export function toy(p, kind, x, y, z) {
  p.at([x, y, z], 0, () => {
    if (kind === 0) {
      p.box([0.11, 0.055, 0.2], [0, 0.03, 0], '#c8503f', { b: 0.025 })
      p.box([0.095, 0.055, 0.1], [0, 0.075, -0.01], '#9fd8f0', { b: 0.025 })
      for (const a of [-1, 1]) for (const b of [-1, 1]) p.cyl([0.032, 0.032, 0.03], [a * 0.055 + 0.015, 0.032, b * 0.06], ink, { seg: 9, rot: [0, 0, PI / 2], b: 0.008 })
    } else if (kind === 1) {
      for (const [k, c] of ['#c8503f', '#eab243', '#5f9a62', '#3f78a8'].entries()) p.ring([0.078 - k * 0.013, 0.026], [0, 0.03 + k * 0.045, 0], c, { seg: 14, sides: 7 })
      p.ball(0.03, [0, 0.21, 0], '#e08a4a', { seg: 8 })
    } else if (kind === 2) {
      for (const [a, b, c] of [[-0.05, 0, '#3f78a8'], [0.055, 0, '#eab243'], [0, 0.095, '#c8503f']]) p.box([0.092, 0.092, 0.092], [a, b, 0], c, { b: 0.018, turn: a * 3 })
    } else if (kind === 3) {
      // A bear.
      p.ball([0.07, 0.075, 0.062], [0, 0.075, 0], '#b9804a', { seg: 11 })
      p.ball(0.062, [0, 0.18, 0.005], '#b9804a', { seg: 11 })
      p.ball([0.03, 0.024, 0.022], [0, 0.168, 0.056], cream, { seg: 8 })
      for (const s of [-1, 1]) p.ball(0.024, [s * 0.046, 0.23, 0], '#b9804a', { seg: 7 }), p.ball([0.026, 0.026, 0.042], [s * 0.045, 0.03, 0.05], '#a06c3c', { seg: 7 }), p.ball(0.008, [s * 0.022, 0.193, 0.06], ink, { seg: 5 })
    } else if (kind === 4) {
      // A robot with a key in its back.
      p.box([0.12, 0.12, 0.09], [0, 0.03, 0], '#5fb0b8', { b: 0.02 })
      p.box([0.1, 0.08, 0.08], [0, 0.155, 0], cream, { b: 0.02 })
      for (const s of [-1, 1]) p.ball(0.014, [s * 0.024, 0.2, 0.04], '#c8503f', { seg: 6 }), p.box([0.03, 0.09, 0.04], [s * 0.078, 0.05, 0], '#eab243', { b: 0.014 }), p.box([0.04, 0.04, 0.06], [s * 0.032, 0, 0.005], ink, { b: 0.012 })
      p.rod([[0, 0.235, 0], [0, 0.275, 0]], 0.007, gold, { sides: 5 })
      p.ball(0.014, [0, 0.285, 0], '#c8503f', { seg: 6 })
    } else {
      p.ball(0.095, [0, 0.095, 0], '#3f78a8', { seg: 14 })
      p.ring([0.093, 0.016], [0, 0.095, 0], cream, { seg: 18, sides: 5, rot: [0.4, 0, 0.3] })
    }
  })
}

const blooms = ['#e2574a', '#f2c33f', '#ee86a6', '#f6ecd8', '#b07ad0']
export function bouquet(p, x, y, z, kind, size = 1, tinted = false) {
  p.at([x, y, z], 0, () => {
    p.lathe([[0, 0], [0.085, 0], [0.11, 0.2], [0.09, 0.2], [0, 0.17]], [0, 0, 0], tinted ? '#fff' : ['#7fb0c0', '#d9d2c2', '#c98060'][kind % 3], { seg: 12, tint: tinted })
    for (let k = 0; k < 7; k++) {
      const a = k * 2.4, out = k ? 0.075 : 0, up = 0.29 + (k % 3) * 0.035
      p.ball([0.05, 0.043, 0.05], [Math.cos(a) * out * 1.25, up, Math.sin(a) * out * 1.25], blooms[(kind + (k % 4 === 3 ? 1 : 0)) % 5], { seg: 8 })
      p.ball(0.02, [Math.cos(a) * out * 1.25, up + 0.036, Math.sin(a) * out * 1.25], kind === 1 ? '#8a5233' : '#ffdf7a', { seg: 6 })
      if (k % 2) p.ball([0.055, 0.03, 0.03], [Math.cos(a + 0.8) * 0.11, 0.24, Math.sin(a + 0.8) * 0.11], leaf, { seg: 7, turn: -a - 0.8, tip: fresh })
    }
  }, size)
}

// One leaf: a flat drop, 0.26 long, that points along +z.
let leafCache
function leafShape() {
  if (leafCache) return leafCache
  const s = { p: [], n: [], i: [] }
  const add = (x, y, z, up) => (s.p.push(x, y, z), s.n.push(x * 2.5 * up, up, 0), s.p.length / 3 - 1)
  const wide = [0, 0.055, 0.075, 0.062, 0.03, 0]
  for (const up of [1, -1]) {
    const rows = wide.map((w, k) => [-1, 0, 1].map((t) => add(t * w, Math.abs(t) * 0.02 - ((k / 5) ** 2) * 0.05 + up * 0.004, -0.06 + k * 0.052, up)))
    for (let k = 0; k < 5; k++) for (const t of [0, 1]) s.i.push(rows[k][t], rows[k][t + 1], rows[k + 1][t + 1], rows[k][t], rows[k + 1][t + 1], rows[k + 1][t])
  }
  return (leafCache = s)
}

const v = new Vector3()
// Puts a piece into a room. Pieces that stand on the floor are in your way, unless `firm` is false.
export function set(p, kind, x, y, z, { firm = true, ...o } = {}) {
  p.put(kind, [x, y, z], o)
  const [w, d] = pieces[kind], size = o.size ?? 1
  if (!firm || !w) return
  v.set(x, 0, z).applyMatrix4(p.m)
  const e = p.items.at(-1).spot.elements, lean = Math.abs(e[0]) / size
  if (!d) disc(v.x, v.z, (w * size) / 2)
  else if (lean > 0.98) block(v.x, v.z, w * size, d * size)
  else if (lean < 0.2) block(v.x, v.z, d * size, w * size)
  else disc(v.x, v.z, (Math.min(w, d) * size) / 2 + 0.05)
}

// One mesh per kind of furniture. `show` fills them with what stands in the open rooms.
export class Stock {
  constructor(scene, rooms) {
    const most = {}
    for (const { items } of rooms) for (const { kind } of items) most[kind] = (most[kind] ?? 0) + 1
    this.kinds = Object.fromEntries(Object.entries(most).map(([kind, n]) => {
      const g = make(pieces[kind][2])
      g.setAttribute('tint', new InstancedBufferAttribute(new Float32Array(n * 3), 3))
      const mesh = new InstancedMesh(g, paint({ tinted: true }), n)
      mesh.receiveShadow = true
      mesh.frustumCulled = false
      mesh.count = 0
      scene.add(mesh)
      return [kind, mesh]
    }))
  }

  show(open, shades) {
    for (const mesh of Object.values(this.kinds)) mesh.count = 0
    shades.start()
    for (const { items } of open)
      for (const { kind, spot, tone } of items) {
        const mesh = this.kinds[kind], i = mesh.count++
        mesh.setMatrixAt(i, spot)
        mesh.geometry.attributes.tint.setXYZ(i, tone.r, tone.g, tone.b)
        const [w, d] = pieces[kind], e = spot.elements, size = Math.hypot(e[0], e[1], e[2])
        if (w) shades.add(e[12], e[13], e[14], (w + 0.42) * size, ((d || w) + 0.42) * size, Math.atan2(e[8], e[0]))
      }
    for (const mesh of Object.values(this.kinds)) {
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = mesh.geometry.attributes.tint.needsUpdate = true
    }
    shades.done()
  }
}
