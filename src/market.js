// The market street between the home and the badminton hall: a jigsaw puzzle for a floor, stalls, a food truck, tables and fairy lights.
import { Mesh } from 'three'
import { awning, cream, fairy, glow, gold, ink, lampAt, parasol, plant, pole, post, red, solid, stall, wire } from './kit.js'
import { paint } from './look.js'
import { Parts } from './shapes.js'
import { cap, pawn, pin, points, puzzlePiece, reel, ruler, star, stick, windKey } from './things.js'

const PI = Math.PI
// Every stall looks towards the camera: x, z, what it sells, its two colours, how wide it is.
export const stalls = [
  [-8.7, 1.5, 'flowers', ['#4f9f66', cream], 1.7],
  [-2.15, 1.5, 'lights', ['#d8503f', '#f7cf72'], 1.8],
  [-10.6, 5.05, 'buns', ['#3f86c8', cream], 1.9],
  [-8.2, 5.05, 'fruit', ['#ee8f3a', cream], 1.9],
  [-3.5, 5.05, 'toys', ['#8a6ac0', cream], 1.9],
]

// Ten by six pieces with a picture of the sky. look.js draws the cuts between them.
function puzzle(p) {
  const printed = { of: 'puzzle', rough: 0.75, b: 0 }, sand = '#d9ae7a'
  let y = 0.015
  const disc = (x, z, r, tone) => p.cyl([r, r, 0.004], [x, y, z], tone, { ...printed, seg: 40 })
  p.slab([12.5, 0.14, 7.5, 0.12], [-7.5, -0.125, 5], '#3f7fc4', { ...printed, b: 0.02 })
  p.slab([11.7, 0.004, 6.7, 0.2], [-7.5, y, 5], sand, printed)
  y += 0.003
  for (const [x, z] of [[-5.1, 3.4], [-12.5, 6.1]]) {
    for (let i = 0; i < 12; i++) p.prism([[-0.2, 0], [0.2, 0], [0, 0.42]], 0.004, [x + Math.sin((i * PI) / 6) * 1.0, y, z + Math.cos((i * PI) / 6) * 1.0], '#e2702a', { ...printed, rot: [PI / 2, 0, 0], turn: (i * PI) / 6 })
    disc(x, z, 0.95, '#f2b41c')
  }
  for (const [x, z, r, tone] of [[-9.7, 3.4, 0.85, '#d8452f'], [-2.4, 3.6, 0.7, '#2f78c8'], [-11.9, 3.9, 0.55, '#6a55b8'], [-7.0, 8.0, 0.55, '#2f78c8'], [-12.7, 2.4, 0.4, '#f2b41c'], [-4.6, 7.9, 0.5, '#d8452f'], [-9.0, 6.9, 0.45, '#f2b41c']])
    p.folds(star(r), [x, y, z], tone, { ...printed, rot: [-PI / 2, 0, r * 5], thick: 0.004 })
  // A moon, and clouds.
  disc(-9.3, 8.0, 0.7, '#f2b41c')
  for (const [x, z] of [[-7.4, 3.3], [-2.4, 7.6]]) for (const [a, b, r] of [[0, 0, 0.62], [0.65, 0.14, 0.45], [-0.62, 0.16, 0.42]]) disc(x + a, z + b, r, '#6fb4e2')
  y += 0.003
  disc(-9.0, 7.8, 0.6, sand)
  // One piece is left over.
  p.at([-11.6, 0.02, 8.35], 0.5, () => puzzlePiece(p, '#d8452f'))
}

// A tin truck with a key on its roof.
function truck(p) {
  const main = '#f2b83c', tin = { of: 'tin', rough: 0.3 }
  for (const x of [-0.95, 0.85]) for (const s of [-1, 1]) {
    p.cyl([0.27, 0.27, 0.2], [x, 0.27, s * 0.62 - 0.1], ink, { seg: 20, rot: [PI / 2, 0, 0], b: 0.07 })
    p.cyl([0.14, 0.14, 0.05], [x, 0.27, s * 0.7 - (s < 0 ? 0.05 : 0)], '#c9ced8', { seg: 16, rot: [PI / 2, 0, 0], b: 0.02, ...tin })
  }
  p.box([2.9, 1.3, 1.4], [-0.05, 0.26, 0], main, { b: 0.14, ...tin })
  p.box([2.96, 0.26, 1.46], [-0.05, 0.36, 0], cream, { b: 0.08, ...tin })
  p.box([0.6, 0.78, 1.26], [1.5, 0.26, 0], main, { b: 0.14, ...tin })
  p.box([0.05, 0.4, 1.0], [1.42, 1.02, 0], '#a8c8ee', { b: 0.02, rough: 0.1 })
  for (const s of [-1, 1]) p.ball([0.05, 0.1, 0.1], [1.8, 0.6, s * 0.42], '#fff0c4', { seg: 12, ...glow(1.9) })
  // The hatch: warm light, a counter, sauces and an awning.
  p.box([1.62, 0.68, 0.05], [-0.35, 0.8, 0.69], '#ffdc9a', { b: 0, ...glow(0.8) })
  for (const s of [-1, 1]) p.box([0.1, 0.78, 0.12], [-0.35 + s * 0.85, 0.75, 0.72], cream, { b: 0.04 })
  stick(p, [-0.35, 0.74, 0.88], 1.95, { wide: 0.42 })
  for (const [i, c] of ['#e2503f', '#f7cf52', '#6fb060'].entries()) p.cyl([0.045, 0.05, 0.13], [-0.95 + i * 0.13, 0.81, 0.9], c, { seg: 10, b: 0.02 }), p.cyl([0.022, 0.008, 0.06], [-0.95 + i * 0.13, 0.93, 0.9], cream, { seg: 7, b: 0 })
  for (const x of [-0.2, 0.12]) fries(p, x, 0.81, 0.92, 0.42)
  awning(p, -0.35, 1.46, 0.7, 1.9, [red, cream], { deep: 0.62, drop: 0.26 })
  // The menu, and what this truck is about, big enough to see from the river.
  p.box([0.62, 0.5, 0.05], [0.95, 0.8, 0.71], '#2f4038', { b: 0.02 })
  for (let i = 0; i < 3; i++) p.box([0.42 - (i % 2) * 0.12, 0.045, 0.02], [0.93, 1.17 - i * 0.12, 0.74], i ? cream : gold, { b: 0 })
  p.box([1.5, 0.1, 0.9], [-0.35, 1.54, 0], cream, { b: 0.045, ...tin })
  fries(p, -0.5, 1.62, 0, 1.9)
  p.at([0.85, 1.52, 0], 0.5, () => windKey(p, 1.35))
  lampAt(p, -0.35, 1.35, 1.2, { power: 1.25, reach: 3.2, size: 0 })
  solid(p, 0, 0, 3.3, 1.5)
}
// A paper box of fries, 0.7 tall times s.
function fries(p, x, y, z, s) {
  p.at([x, y, z], 0.3, () => {
    p.lathe([[0, 0], [0.15, 0], [0.24, 0.34], [0.21, 0.34], [0, 0.26]], [0, 0, 0], red, { seg: 4, turn: PI / 4, rough: 0.6 })
    p.ball([0.08, 0.08, 0.02], [0, 0.18, 0.148], cream, { seg: 12 })
    for (let i = 0; i < 14; i++) {
      const [a, b] = [((i % 5) - 2) * 0.058, (Math.floor(i / 5) - 1) * 0.075]
      p.box([0.05, 0.36 + (i * 7) % 5 * 0.035, 0.05], [a, 0.2, b], i % 3 ? '#ffd55c' : '#f7c23c', { b: 0.012, rot: [b * 0.9, 0, -a * 1.1] })
    }
  }, s)
}

// The big lamp of the street: a star that glows in the dark, on a stick in a reel of thread. It smiles at you.
function bigLamp(p) {
  p.at([0, 0.36, 0], 0, () => reel(p, '#3f86c8', { r: 0.26, h: 0.34 }))
  p.cyl([0.06, 0.06, 1.5], [0, 0.4, 0], '#e2b67c', { seg: 12, of: 'wood', b: 0.01 })
  p.at([0, 2.3, 0], PI / 4, () => {
    p.sawn(points(0.74, 0.54), 0.26, [0, 0, 0], '#ffcf5a', { ...glow(0.62), b: 0.07 })
    for (const s of [-1, 1]) p.ball([0.045, 0.075, 0.03], [s * 0.15, 0.06, 0.13], ink, { seg: 10, rough: 0.2 }), p.ball([0.07, 0.045, 0.02], [s * 0.26, -0.07, 0.13], '#f08a5a', { seg: 10, ...glow(0.3) })
    p.rod([[-0.09, -0.08, 0.135], [0, -0.13, 0.14], [0.09, -0.08, 0.135]], 0.018, ink, { sides: 5 })
  })
  lampAt(p, 0, 2.3, 0, { power: 1.4, reach: 4.4, size: 0.32 })
}

// A bike bent from coloured wire.
function bike(p, x, z, turn, tone) {
  p.at([x, 0, z], turn, () => {
    for (const s of [-0.33, 0.33]) p.ring([0.2, 0.034], [s, 0.235, 0], tone, { seg: 20, sides: 7, rot: [PI / 2, 0, 0], rough: 0.3 }), p.ball(0.035, [s, 0.235, 0], gold, { seg: 7 })
    for (const line of [[[-0.33, 0.235, 0], [-0.08, 0.26, 0], [0.24, 0.54, 0], [-0.14, 0.52, 0], [-0.33, 0.235, 0]], [[0.33, 0.235, 0], [0.22, 0.66, 0]], [[-0.08, 0.26, 0], [-0.17, 0.66, 0]]]) p.rod(line, 0.026, tone, { sides: 7, rough: 0.3 })
    p.rod([[0.16, 0.68, -0.15], [0.22, 0.68, 0], [0.16, 0.68, 0.15]], 0.022, tone, { sides: 6, rough: 0.3 })
    p.box([0.23, 0.07, 0.13], [-0.18, 0.65, 0], gold, { b: 0.032 })
    p.lathe([[0, 0], [0.09, 0], [0.13, 0.17], [0.11, 0.17], [0, 0.04]], [0.4, 0.46, 0], '#d9a860', { seg: 12 })
  })
}

// Draws the market and says where people can sit: [x, z, turn, how high].
export function market(scene) {
  const p = new Parts(), seats = []
  puzzle(p)
  // Pawns keep the cars out.
  const team = ['#e2503f', '#f2b83c', '#3f86d0', '#4f9f66']
  for (const [x, n] of [[-14.0, 3], [-1.0, 4]]) for (let i = 0; i < n; i++) p.at([x, 0, 2.35 + i], 0, () => pawn(p, team[i]), 0.86), post(p, x, 2.35 + i, 0.11)

  for (const [x, z, sells, tones, w] of stalls) stall(p, x, z, 0, { sells, tones, w })
  // Bottle caps full of beads, and pin cushions on reels of thread.
  for (const [i, [x, z, t]] of [[-9.4, 5.4, 0.3], [-9.36, 4.75, 0.1], [-2.2, 5.25, 0.5], [-7.55, 1.3, 0.4]].entries()) {
    p.at([x, 0, z], t, () => {
      cap(p, 0.27, 0.2, team[(i + 2) % 4])
      for (let k = 0; k < 9; k++) p.ball(0.095, [k ? Math.cos(k * 0.785) * 0.155 : 0, k ? 0.17 : 0.24, k ? Math.sin(k * 0.785) * 0.155 : 0], ['#ee7a35', '#8fd04a', '#f0c040', '#f49ab8'][(i + (k % 3 ? 0 : 1)) % 4], { seg: 10, rough: 0.2 })
    })
    post(p, x, z, 0.24)
  }
  for (const [x, z, tone] of [[-11.85, 5.2, '#8a5fc0'], [-6.95, 5.3, '#e2503f']]) {
    p.at([x, 0, z], 0, () => {
      reel(p, tone, { r: 0.23, h: 0.44 })
      p.ball([0.2, 0.14, 0.2], [0, 0.5, 0], '#d8402e', { seg: 16, rough: 1 })
      for (let k = 0; k < 6; k++) p.at([Math.cos(k * 1.05) * 0.1, 0.58, Math.sin(k * 1.05) * 0.1], [Math.sin(k * 1.05) * 0.5, 0, -Math.cos(k * 1.05) * 0.5], () => pin(p, [0, 0, 0], fairy[k], 0.2, 0.05))
    })
    post(p, x, z, 0.23)
  }

  p.at([-13.0, 0, 7.2], PI / 2, () => truck(p))
  for (const [x, z, tone, n, t] of [[-13.05, 1.45, '#2f9f8a', 3, 0.4], [-10.45, 7.75, '#f0a03c', 3, 0.5], [-7.95, 7.8, '#e2504c', 3, 1.0], [-2.95, 7.5, '#3f86d0', 4, 0.5]]) seats.push(...parasol(p, x, z, tone, { n, turn: t }).map((s) => [...s, 0.38]))

  // A ruler on two wooden blocks is a long bench, under the big lamp.
  for (const [x, tone] of [[-1.0, '#e2503f'], [1.0, '#4f9f66']]) p.box([0.36, 0.28, 0.8], [-5.6 + x, 0, 6.6], tone, { b: 0.04, of: 'painted' })
  p.at([-5.6, 0.28, 6.6], 0, () => ruler(p, 2.7, 0.96))
  for (const x of [-0.62, 0.62]) p.at([-5.6 + x, 0.37, 6.55], 0, () => (cap(p, 0.2, 0.14, gold), p.pompom(0.2, [0, 0.26, 0], x > 0 ? '#f49ab8' : '#8fd06a', { n: 90, long: 0.22 })))
  solid(p, -5.6, 6.6, 2.5, 1.0)
  for (const [x, s] of [[-6.35, 1], [-5.95, 1], [-4.85, 1]]) seats.push([x, 6.6 + s * 0.4, 0, 0.36])
  p.at([-5.6, 0, 6.6], 0, () => bigLamp(p))

  // Pencils hold the fairy lights that zigzag over the street.
  const north = [-9.95, -6.95, -3.85, -1.2].map((x) => [x, 2.95, 2.4]), south = [-11.95, -9.2, -6.6, -4.3].map((x) => [x, 3.1, 7.9])
  const zig = [south[0], north[0], south[1], north[1], south[2], north[2], south[3], north[3]]
  for (const [i, [x, y, z]] of zig.entries()) pole(p, x, z, y - 0.05, ['#e2503f', '#3f86d0', '#f2b83c', '#4f9f66', '#8a5fc0'][i % 5])
  for (let i = 0; i < zig.length - 1; i++) wire(p, zig[i], zig[i + 1], { n: 8 })

  // Boards, bikes and pots.
  for (const [x, z, t] of [[-9.95, 1.55, 0.4], [-11.75, 5.95, 0.9], [-4.75, 5.35, 0.2]])
    p.at([x, 0, z], t, () => {
      for (const s of [-1, 1]) p.box([0.46, 0.66, 0.05], [0, 0, s * 0.12], '#d9a865', { b: 0.02, rot: [-s * 0.18, 0, 0], of: 'wood', rough: 0.7 })
      p.box([0.36, 0.46, 0.012], [0, 0.12, 0.125], '#2f4038', { b: 0, rot: [-0.18, 0, 0] })
      for (let k = 0; k < 3; k++) p.box([0.25 - (k % 2) * 0.08, 0.035, 0.012], [0, 0.48 - k * 0.11, 0.075 + k * 0.02], k ? cream : gold, { b: 0, rot: [-0.18, 0, 0] })
      solid(p, 0, 0, 0.4, 0.3)
    })
  bike(p, -14.0, 1.0, 1.4, '#e2604c')
  bike(p, -1.35, 8.35, 0.3, '#3f9f7a')
  for (const [x, z, s, c] of [[-6.95, 1.9, 1.15, '#e2703a'], [-3.85, 1.9, 1.15, '#3f86c8'], [-1.15, 6.2, 1.35, '#f0a03a'], [-4.35, 8.55, 1.25, '#4f9f66']]) plant(p, x, 0, z, { size: s, pot: c })

  const mesh = new Mesh(p.geometry(), paint({ veil: 0.6 }))
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  return seats
}
