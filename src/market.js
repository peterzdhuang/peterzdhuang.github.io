// The market street between the home and the badminton hall: paving, stalls, a food truck, tables and strings of light.
import { Mesh } from 'three'
import { awning, cream, darkWood, fresh, glow, gold, ink, lampAt, leaf, parasol, plant, pole, post, red, solid, stall, wire, wood } from './kit.js'
import { paint } from './look.js'
import { Parts } from './shapes.js'

const PI = Math.PI
// Every stall looks towards the camera: x, z, what it sells, its two colours, how wide it is.
export const stalls = [
  [-8.7, 1.5, 'flowers', ['#5fa872', cream], 1.7],
  [-2.15, 1.5, 'lights', ['#d8503f', '#f7cf72'], 1.8],
  [-10.6, 5.05, 'buns', ['#3f86a8', cream], 1.9],
  [-8.2, 5.05, 'fruit', ['#ee8f3a', cream], 1.9],
  [-3.5, 5.05, 'toys', ['#8a6ac0', cream], 1.9],
]

function truck(p) {
  const main = '#f2b83c'
  for (const x of [-0.95, 0.85]) for (const s of [-1, 1]) {
    p.cyl([0.27, 0.27, 0.2], [x, 0.27, s * 0.62 - 0.1], ink, { seg: 20, rot: [PI / 2, 0, 0], b: 0.07 })
    p.cyl([0.14, 0.14, 0.05], [x, 0.27, s * 0.7 - (s < 0 ? 0.05 : 0)], cream, { seg: 16, rot: [PI / 2, 0, 0], b: 0.02 })
  }
  p.box([2.9, 1.3, 1.4], [-0.05, 0.26, 0], main, { b: 0.2, rough: 0.35 })
  p.box([2.96, 0.26, 1.46], [-0.05, 0.36, 0], cream, { b: 0.1, rough: 0.4 })
  p.box([0.6, 0.78, 1.26], [1.5, 0.26, 0], main, { b: 0.18, rough: 0.35 })
  p.box([0.05, 0.4, 1.0], [1.42, 1.02, 0], '#a8c8ee', { b: 0.02, rough: 0.1 })
  for (const s of [-1, 1]) p.ball([0.05, 0.1, 0.1], [1.8, 0.6, s * 0.42], '#fff0c4', { seg: 12, ...glow(1.9) })
  // The hatch: warm light, a counter, sauces and an awning.
  p.box([1.62, 0.68, 0.05], [-0.35, 0.8, 0.69], '#ffdc9a', { b: 0, ...glow(0.8) })
  for (const s of [-1, 1]) p.box([0.1, 0.78, 0.12], [-0.35 + s * 0.85, 0.75, 0.72], cream, { b: 0.04 })
  p.box([1.9, 0.09, 0.42], [-0.35, 0.72, 0.86], wood, { b: 0.042 })
  for (const [i, c] of ['#e2503f', '#f7cf52', '#6fb060'].entries()) p.cyl([0.045, 0.05, 0.13], [-0.95 + i * 0.13, 0.81, 0.9], c, { seg: 10, b: 0.02 }), p.cyl([0.022, 0.008, 0.06], [-0.95 + i * 0.13, 0.93, 0.9], cream, { seg: 7, b: 0 })
  for (const x of [-0.2, 0.12]) fries(p, x, 0.81, 0.92, 0.42)
  p.at([0, 0, 0], 0, () => awning(p, -0.35, 1.46, 0.7, 1.9, [red, cream], { deep: 0.62, drop: 0.26 }))
  // The menu, and what this truck is about, big enough to see from the river.
  p.box([0.62, 0.5, 0.05], [0.95, 0.8, 0.71], '#2f4038', { b: 0.02 })
  for (let i = 0; i < 3; i++) p.box([0.42 - (i % 2) * 0.12, 0.045, 0.02], [0.93, 1.17 - i * 0.12, 0.74], i ? cream : gold, { b: 0 })
  p.box([1.5, 0.1, 0.9], [-0.1, 1.54, 0], cream, { b: 0.045 })
  fries(p, -0.35, 1.62, 0, 1.9)
  p.cyl([0.13, 0.13, 0.26], [0.75, 1.54, -0.2], '#b9c0d0', { seg: 14, rough: 0.3 })
  p.lathe([[0.2, 0], [0.2, 0.04], [0, 0.14]], [0.75, 1.82, -0.2], '#b9c0d0', { seg: 14, rough: 0.3 })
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

// The big lamp of the street: a paper shuttlecock on a pole.
function bigLamp(p) {
  p.cyl([0.09, 0.06, 1.5], [0, 0.3, 0], darkWood, { seg: 12 })
  p.lathe([[0, 0], [0.16, 0.02], [0.25, 0.14], [0.26, 0.26], [0.24, 0.3], [0, 0.3]], [0, 1.68, 0], '#fff6e6', { seg: 24 })
  p.ring([0.245, 0.045], [0, 1.96, 0], red, { seg: 24, sides: 8 })
  p.lathe([[0.17, 2.0], [0.36, 2.44], [0.5, 2.72], [0, 2.76]], [0, 0, 0], '#ffc46a', { seg: 22, ...glow(0.9) })
  for (let i = 0; i < 14; i++) p.at([0, 1.98, 0], (i / 14) * PI * 2, () => p.prism([[-0.05, 0], [0.05, 0], [0.125, 0.74], [0.09, 0.92], [0, 0.99], [-0.09, 0.92], [-0.125, 0.74]], 0.03, [0, 0, 0.18], '#ffe8c0', { rot: [0.44, 0, 0], b: 0.012, ...glow(0.45) }))
  for (const [y, w] of [[2.24, 0.34], [2.5, 0.47]]) p.ring([w, 0.028], [0, y, 0], red, { seg: 28, sides: 6 })
  lampAt(p, 0, 2.5, 0, { power: 1.4, reach: 4.4, size: 0.32 })
}

function bike(p, x, z, turn, tone) {
  p.at([x, 0, z], turn, () => {
    for (const s of [-0.33, 0.33]) p.ring([0.2, 0.034], [s, 0.235, 0], ink, { seg: 20, sides: 7, rot: [PI / 2, 0, 0] }), p.ball(0.035, [s, 0.235, 0], gold, { seg: 7 })
    for (const line of [[[-0.33, 0.235, 0], [-0.08, 0.26, 0], [0.24, 0.54, 0], [-0.14, 0.52, 0], [-0.33, 0.235, 0]], [[0.33, 0.235, 0], [0.22, 0.66, 0]], [[-0.08, 0.26, 0], [-0.17, 0.66, 0]]]) p.rod(line, 0.026, tone, { sides: 7, rough: 0.35 })
    p.rod([[0.16, 0.68, -0.15], [0.22, 0.68, 0], [0.16, 0.68, 0.15]], 0.022, ink, { sides: 6 })
    p.box([0.23, 0.07, 0.13], [-0.18, 0.65, 0], '#8a5a3e', { b: 0.032 })
    p.lathe([[0, 0], [0.09, 0], [0.13, 0.17], [0.11, 0.17], [0, 0.04]], [0.4, 0.46, 0], '#d9a860', { seg: 12 })
  })
}

// Draws the market and says where people can sit: [x, z, turn, how high].
export function market(scene) {
  const p = new Parts(), seats = []
  p.slab([13.5, 0.14, 7.2, 0.5], [-7.5, -0.125, 5.35], '#c0aeb2', { rough: 0.9, b: 0.02 })
  // Rows of small round stones, in two colours.
  for (const z of [2.35, 4.5]) for (let i = 0; i < 26; i++) p.slab([0.44, 0.014, 0.2, 0.09], [-13.75 + i * 0.5, 0.01, z], i % 2 ? '#d8c6c0' : '#a8929c', { b: 0, rough: 0.7 })
  for (const [x, n] of [[-14.0, 3], [-1.0, 4]]) for (let i = 0; i < n; i++) p.lathe([[0.11, 0], [0.1, 0.4], [0.07, 0.48], [0, 0.5]], [x, 0, 2.35 + i], '#5a628a', { seg: 14 }), p.ring([0.1, 0.022], [x, 0.36, 2.35 + i], cream, { seg: 14, sides: 6 }), post(p, x, 2.35 + i, 0.11)

  for (const [x, z, sells, tones, w] of stalls) stall(p, x, z, 0, { sells, tones, w })
  // Crates of fruit and barrels around them.
  for (const [x, z, t] of [[-9.4, 5.4, 0.3], [-9.36, 4.75, 0.1], [-2.2, 5.25, 0.5], [-7.55, 1.3, 0.4]]) {
    p.box([0.46, 0.09, 0.4], [x, 0.02, z], '#c08a52', { b: 0.03, turn: t }), p.box([0.46, 0.09, 0.4], [x, 0.15, z], '#d09a60', { b: 0.03, turn: t }), p.box([0.4, 0.25, 0.34], [x, 0, z], '#8a5a3a', { b: 0, turn: t })
    for (let k = 0; k < 6; k++) p.ball(0.09, [x + Math.cos(k * 1.05) * 0.12 * (k ? 1 : 0), 0.29 + (k ? 0 : 0.06), z + Math.sin(k * 1.05) * 0.1 * (k ? 1 : 0)], ['#ee7a35', '#8fb84a', '#f0c040'][Math.floor(Math.abs(x)) % 3], { seg: 9 })
    post(p, x, z, 0.24)
  }
  for (const [x, z] of [[-11.85, 5.2], [-6.95, 5.3]]) {
    p.lathe([[0.17, 0], [0.22, 0.14], [0.23, 0.28], [0.22, 0.42], [0.18, 0.54], [0.15, 0.54], [0, 0.5]], [x, 0, z], wood, { seg: 18 })
    for (const y of [0.1, 0.44]) p.ring([0.205, 0.022], [x, y, z], ink, { seg: 20, sides: 5 })
    post(p, x, z, 0.23)
  }

  p.at([-13.0, 0, 7.2], PI / 2, () => truck(p))
  for (const [x, z, tone, n, t] of [[-13.05, 1.45, '#4f9a88', 3, 0.4], [-10.45, 7.75, '#f0a03c', 3, 0.5], [-7.95, 7.8, '#e2604c', 3, 1.0], [-2.95, 7.5, '#4f86b8', 4, 0.5]]) seats.push(...parasol(p, x, z, tone, { n, turn: t }).map((s) => [...s, 0.38]))

  // A long round bench with flowers in the middle, under the big lamp.
  p.box([2.5, 0.3, 1.05], [-5.6, 0, 6.6], '#d8ccd8', { b: 0.12, rough: 0.8 })
  p.box([2.6, 0.09, 1.15], [-5.6, 0.27, 6.6], '#c98d55', { b: 0.042 })
  p.box([1.75, 0.14, 0.46], [-5.6, 0.34, 6.6], '#d8ccd8', { b: 0.055, rough: 0.8 })
  for (const x of [-0.66, -0.3, 0.3, 0.66]) p.ball([0.23, 0.22, 0.21], [-5.6 + x, 0.56, 6.6], leaf, { seg: 14, tip: fresh, rough: 1 }), p.ball(0.055, [-5.6 + x + 0.1, 0.73, 6.7], x > 0 ? '#f49ab8' : '#f7cf52', { seg: 8 }), p.ball(0.055, [-5.6 + x - 0.1, 0.7, 6.72], '#fff1dc', { seg: 8 })
  solid(p, -5.6, 6.6, 2.5, 1.0)
  for (const [x, s] of [[-6.35, 1], [-5.95, 1], [-4.85, 1]]) seats.push([x, 6.6 + s * 0.4, 0, 0.36])
  p.at([-5.6, 0, 6.6], 0, () => bigLamp(p))

  // Poles with strings of lights, zigzag over the street.
  const north = [-9.95, -6.95, -3.85, -1.2].map((x) => [x, 2.95, 2.4]), south = [-11.95, -9.2, -6.6, -4.3].map((x) => [x, 3.1, 7.9])
  const zig = [south[0], north[0], south[1], north[1], south[2], north[2], south[3], north[3]]
  for (const [x, y, z] of zig) pole(p, x, z, y - 0.05)
  for (let i = 0; i < zig.length - 1; i++) wire(p, zig[i], zig[i + 1], { n: 8, tones: i % 2 ? ['#ffd58a'] : ['#ffd58a', '#ff9a6a', '#ffe9b8', '#ffb45a'] })

  // Boards, bikes and pots.
  for (const [x, z, t] of [[-9.95, 1.55, 0.4], [-11.75, 5.95, 0.9], [-4.75, 5.35, 0.2]])
    p.at([x, 0, z], t, () => {
      for (const s of [-1, 1]) p.box([0.46, 0.66, 0.05], [0, 0, s * 0.12], wood, { b: 0.02, rot: [-s * 0.18, 0, 0] })
      p.box([0.36, 0.46, 0.012], [0, 0.12, 0.125], '#2f4038', { b: 0, rot: [-0.18, 0, 0] })
      for (let k = 0; k < 3; k++) p.box([0.25 - (k % 2) * 0.08, 0.035, 0.012], [0, 0.48 - k * 0.11, 0.075 + k * 0.02], k ? cream : gold, { b: 0, rot: [-0.18, 0, 0] })
      solid(p, 0, 0, 0.4, 0.3)
    })
  bike(p, -14.0, 1.0, 1.4, '#e2604c')
  bike(p, -1.35, 8.35, 0.3, '#5fa884')
  for (const [x, z, s, c] of [[-6.95, 1.9, 1.15, '#c8603a'], [-3.85, 1.9, 1.15, '#5f86a8'], [-1.15, 6.2, 1.35, '#e08a4a'], [-4.35, 8.55, 1.25, '#5fa884']]) plant(p, x, 0, z, { size: s, pot: c })

  const mesh = new Mesh(p.geometry(), paint({ veil: 0.6 }))
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  return seats
}
