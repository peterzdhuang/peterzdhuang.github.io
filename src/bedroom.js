// The bedroom around the rug, at its real size: a wooden floor, two walls with a window, the bed, a toy chest, the nightlight,
// and the toys that were left on the floor. Many of them are awake (see `awake` at the end).
import { Group, MathUtils, Matrix4, Mesh } from 'three'
import { make, many } from './copies.js'
import { floor } from './ground.js'
import { glow } from './kit.js'
import { lamp } from './lamps.js'
import { mood, paint } from './look.js'
import { random, sheet } from './shapes.js'
import { crayon, die, domino, letterBlock, lying, marble, pencil, star, windKey } from './things.js'

const PI = Math.PI
const west = mood.wall, north = -58
const white = '#f4eee0', wood = '#d9a566', red = '#e2503f', yellow = '#ffc93c', blue = '#3f78c8', green = '#5fae5a', pink = '#f49ab8', cream = '#fbf0d8'

// Everything inside stands on the floor of the room.
const on = (p, x, z, turn, fn, size) => p.at([x, floor, z], turn, fn, size)

function walls(p) {
  const tall = 84, tone = '#76809c', stripe = '#8791ad', r = random(12)
  p.box([1, tall, 180], [west - 0.5, floor, 30], tone, { b: 0, rough: 0.9 })
  p.box([180, tall, 1], [west + 89, floor, north - 0.5], tone, { b: 0, rough: 0.9 })
  for (let i = 0; i < 24; i++) p.box([0.04, tall, 3.4], [west, floor, north + 4 + i * 6.8], stripe, { b: 0, rough: 0.9 }), p.box([3.4, tall, 0.04], [west + 4 + i * 6.8, floor, north], stripe, { b: 0, rough: 0.9 })
  // Stickers that glow in the dark.
  for (let i = 0; i < 46; i++) {
    const [v, y, size, a] = [4 + r() * 100, 22 + r() * 46, 0.8 + r() * 1.1, r() * 6]
    if (i % 2) p.folds(star(size), [west + v, floor + y, north + 0.1], '#d6f0a0', { rot: [0, 0, a], ...glow(0.42) })
    else if (v < 40 || v > 84) p.folds(star(size), [west + 0.1, floor + y, north + v], '#d6f0a0', { rot: [a, PI / 2, 0], ...glow(0.42) })
  }
  p.of('painted', () => {
    p.box([0.8, 3.2, 180], [west + 0.4, floor, 30], white, { b: 0.16 })
    p.box([180, 3.2, 0.8], [west + 89, floor, north + 0.4], white, { b: 0.16 })
  })
}

// The window in the west wall, with the moon in it. Its light falls over the floor (see paint in look.js).
function sill(p) {
  p.at([west, floor, 13], PI / 2, () => {
    const [w, low, high] = [26, 17, 50], tall = high - low
    // The sky is paler near the ground, and around the moon.
    p.box([w, tall, 0.1], [0, low, 0], '#7fa6e8', { b: 0, tip: '#2c4a9c', ...glow(0.62) })
    for (const [r, tone, k] of [[6.4, '#4f74c4', 0.6], [4.6, '#7f9fdc', 0.62], [3.1, '#fff3cf', 1.8]]) p.cyl([r, r, 0.02], [4.6, high - 9, 0.1 - r * 0.008], tone, { seg: 40, b: 0, rot: [PI / 2, 0, 0], ...glow(k) })
    const r = random(5)
    for (let i = 0; i < 16; i++) p.folds(star(0.2 + r() * 0.24), [(r() - 0.5) * (w - 2), low + 3 + r() * (tall - 5), 0.12], '#ffffff', glow(1.5))
    p.of('painted', () => {
      for (const s of [-1, 1]) p.box([1.7, tall + 3, 1.5], [s * (w / 2 + 0.5), low - 1.5, 0.5], white, { b: 0.2 })
      p.box([w + 5, 1.8, 1.7], [0, high, 0.5], white, { b: 0.2 })
      p.box([w + 7, 1, 4], [0, low - 1, 1.8], white, { b: 0.24 })
      p.box([0.9, tall, 1], [0, low, 0.4], white, { b: 0.12 })
      for (const k of [1, 2]) p.box([w, 0.9, 1], [0, low + (tall * k) / 3, 0.4], white, { b: 0.12 })
    })
    // Curtains, held together in the middle.
    p.cyl([0.35, 0.35, w + 20], [-(w + 20) / 2, high + 4.4, 2.6], wood, { seg: 12, rot: lying, of: 'wood' })
    for (const s of [-1, 1]) {
      const rows = Array.from({ length: 13 }, (_, j) => {
        const t = j / 12, wide = 7.2 - 4.4 * Math.exp(-(((t - 0.42) / 0.2) ** 2)), y = 3 + t * (high + 1)
        return Array.from({ length: 25 }, (_, i) => [s * (w / 2 + 6 - (i / 24 - 0.5) * wide * 1.2), y, 2.5 + Math.sin(i * 1.55) * 0.7 * (wide / 7.2 + 0.2)])
      })
      p.add(sheet(rows, [0, 0, 1]), [0, 0, 0], '#e8705a', { rough: 1 })
      p.box([4, 1, 2.4], [s * (w / 2 + 6), 3 + 0.42 * (high + 1), 2.5], yellow, { b: 0.3, rough: 1 })
    }
    // A cactus and a cup of pencils on the sill.
    p.lathe([[0, 0], [1.3, 0], [1.7, 2.2], [1.4, 2.2], [0, 1.9]], [-7, low, 2.2], '#e08a5a', { seg: 20 })
    p.ball([1.1, 1.7, 1.1], [-7, low + 3.2, 2.2], green, { seg: 16, rough: 1 })
    p.lathe([[0, 0], [1.2, 0], [1.2, 2.9], [1.05, 2.9], [1.05, 0.4], [0, 0.4]], [8, low, 2.3], blue, { seg: 20, rough: 0.3 })
    for (const [i, tone] of [red, yellow, green].entries()) p.at([8 + (i - 1) * 0.5, low + 0.4, 2.3], [0.1 * (i - 1), 0, 0.12 * (1 - i)], () => pencil(p, tone, { long: 4.2, r: 0.2 }))
  })
}

// A bed with a patchwork quilt that hangs down on the side of the city.
function bed(p) {
  const [x0, x1, z0, z1, top] = [-28, 24, north + 1, -32.5, floor + 11.4], [mid, deep] = [(x0 + x1) / 2, z1 - z0]
  p.of('painted', () => {
    for (const x of [x0 + 0.9, x1 - 0.9]) p.box([1.8, x < 0 ? 24 : 16, deep], [x, floor + 1.6, (z0 + z1) / 2], '#f0e2c4', { b: 0.7 })
    for (const x of [x0 + 0.9, x1 - 0.9]) for (const z of [z0 + 1.2, z1 - 0.9]) p.box([2.1, x < 0 ? 27 : 19, 2.1], [x, floor, z], '#f0e2c4', { b: 0.3 }), p.ball(1.5, [x, floor + (x < 0 ? 28 : 20), z], red, { seg: 18 })
    p.box([x1 - x0, 3.6, 1.1], [mid, floor + 4.4, z1 - 0.5], '#f0e2c4', { b: 0.25 })
  })
  p.box([x1 - x0 - 3.4, 4.4, deep - 1.4], [mid, floor + 7, (z0 + z1) / 2], '#fbf6ea', { b: 1.2, rough: 0.94 })
  for (const [z, tilt] of [[z0 + 6.4, 0.08], [z1 - 6.4, -0.06]]) p.box([8.4, 3, 10.4], [x0 + 6.6, top - 0.5, z], '#eef3fb', { b: 1.45, rough: 0.94, rot: [0, tilt, -0.1] })

  // Patches follow the bed over its edge. v runs from the wall to the edge and then down.
  const size = 4.1, across = deep - 0.4, rows = 9, from = x0 + 11.6
  const spot = (x, v) => {
    const wave = Math.sin(x * 0.62) * 0.55 + Math.sin(x * 0.23 + 1) * 0.5, over = v - across, puff = 0.35 + Math.sin(x * 0.3 + v * 0.36) * 0.25
    if (over < 0) return [x, top + puff, z0 + 0.4 + v]
    const a = Math.min(over / 1.4, PI / 2), down = Math.max(over - 1.4 * (PI / 2), 0)
    return [x, top + puff * (1 - a / 1.7) - 1.4 * (1 - Math.cos(a)) - down, z1 + 1.4 * Math.sin(a) + wave * Math.min(1, down / 5) * 0.9]
  }
  const tones = [red, cream, blue, yellow, green, cream, pink]
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < rows; j++) {
      const grid = Array.from({ length: 6 }, (_, b) => Array.from({ length: 6 }, (_, a) => {
        const q = spot(from + (i + a / 5) * size, (j + b / 5) * size), fat = 0.5 * (1 - (a / 2.5 - 1) ** 4) * (1 - (b / 2.5 - 1) ** 4)
        return (j + b / 5) * size < across ? [q[0], q[1] + fat, q[2]] : [q[0], q[1], q[2] + fat]
      }))
      p.add(sheet(grid, [0, 0.6, 1]), [0, 0, 0], tones[(i * 3 + j * 2) % 7], { rough: 1 })
    }
}

// A bear that sits on the edge of the bed. Its head turns around the neck, because it watches you, and one arm waves.
const fur = '#b97a45', pale = '#e6bd86', neck = 5.3, shoulder = [2.1, 4.7, 0.6]
function bear(p) {
  p.ball([2.7, 3, 2.4], [0, 2.8, 0], fur, { seg: 26, rough: 1 })
  p.ball([1.8, 2.1, 1], [0, 2.7, 1.65], pale, { seg: 20, rough: 1 })
  for (const s of [-1, 1]) {
    // Legs hang over the edge.
    p.ball([1.25, 1.25, 2.5], [s * 1.6, 1, 2.6], fur, { seg: 18, rough: 1, turn: s * 0.2 })
    p.ball([1.15, 1.3, 0.5], [s * 2.15, 1.1, 5], pale, { seg: 16, rough: 1, turn: s * 0.2 })
  }
  p.ball([0.95, 2, 0.95], [-2.6, 3.3, 1], fur, { seg: 16, rough: 1, rot: [-0.7, 0, -0.35] })
  for (const a of [0, PI]) p.prism([[0, -0.35], [1.5, -0.95], [1.5, 0.95], [0, 0.35]], 0.5, [0, 5, 2.5], red, { b: 0.12, rough: 1, rot: [0, 0, a] })
  p.ball([0.45, 0.45, 0.4], [0, 5, 2.6], red, { seg: 12, rough: 1 })
}
const bearArm = (p) => (p.ball([0.95, 2.1, 0.95], [0, 1.5, 0], fur, { seg: 16, rough: 1 }), p.ball([0.6, 0.6, 0.3], [0, 2.7, 0.75], pale, { seg: 12, rough: 1 }))
const bearHead = (p) => p.at([0, -neck, 0], 0, () => {
  p.pompom(2.45, [0, 7.3, 0.2], fur, { n: 900, long: 0.05 })
  for (const s of [-1, 1]) {
    p.ball([0.95, 0.95, 0.5], [s * 1.85, 9.2, 0], fur, { seg: 16, rough: 1 })
    p.ball([0.6, 0.6, 0.3], [s * 1.85, 9.2, 0.35], pale, { seg: 14, rough: 1 })
    p.ball([0.3, 0.36, 0.16], [s * 0.85, 7.8, 2.5], '#1d1620', { seg: 12, rough: 0.12 })
    p.ball(0.09, [s * 0.85 + 0.1, 7.95, 2.66], '#ffffff', { seg: 6 })
  }
  p.ball([1.1, 0.85, 0.9], [0, 6.75, 2.2], pale, { seg: 18, rough: 1 })
  p.ball([0.42, 0.3, 0.24], [0, 7.15, 3], '#3a2430', { seg: 12, rough: 0.2 })
  p.rod([[0, 6.9, 3.1], [0, 6.55, 3.08], [-0.4, 6.35, 2.95]], 0.06, '#3a2430', { sides: 5 })
  p.rod([[0, 6.55, 3.08], [0.4, 6.35, 2.95]], 0.06, '#3a2430', { sides: 5 })
})

function chest(p) {
  const [w, d, h] = [20, 6.6, 10], tones = [blue, '#4f8ad8', blue, '#4f8ad8', blue]
  p.of('painted', () => {
    for (let i = 0; i < 5; i++) p.box([w, h / 5 - 0.06, d], [0, (i * h) / 5, 0], tones[i], { b: 0.14 })
    for (const s of [-1, 1]) p.box([1.4, h + 0.2, d + 0.5], [s * (w / 2 - 0.6), 0, 0], yellow, { b: 0.2 })
    p.box([w + 0.6, 0.8, d + 0.6], [0, h, 0], yellow, { b: 0.25 })
    // The lid leans against the wall.
    p.box([w + 0.6, 7.4, 0.9], [0, h + 0.7, -d / 2 + 0.1], blue, { b: 0.3, rot: [-0.12, 0, 0] })
    p.folds(star(2.4), [0, h * 0.5, d / 2 + 0.06], yellow, { thick: 0.16 })
  })
  p.box([w - 1.6, 0.3, d - 1.2], [0, h + 0.6, 0], '#2a2438', { b: 0 })
  // Toys that look out: a ball, a drum and a sword. A rabbit pops up between them.
  p.at([-5.6, h + 1.6, 0.2], [0.3, 0, 0.2], () => beachBall(p, 3, [red, cream, blue, yellow, green, cream]))
  p.at([6, h - 0.4, 0], [0.2, 0, -0.5], () => {
    p.cyl([1.9, 1.9, 2.6], [0, 0.6, 0], red, { seg: 26, b: 0.05, of: 'tin', rough: 0.3 })
    for (const y of [0.5, 3]) p.cyl([2.05, 2.05, 0.4], [0, y, 0], yellow, { seg: 26, b: 0.08, of: 'tin', rough: 0.3 })
  })
  p.at([8.6, h - 1, -0.8], [0, 0, 0.16], () => (p.box([0.9, 9.4, 0.36], [0, 0, 0], wood, { b: 0.16, of: 'wood' }), p.box([3, 0.7, 0.6], [0, 3, 0], red, { b: 0.2, of: 'painted' })))
}
const rabbit = (p) => {
  const h = 10
  p.ball([1.9, 1.8, 1.7], [1.6, h + 1.9, 0.4], '#f3dfe6', { seg: 20, rough: 1 })
  p.ball([1.6, 1.8, 1.4], [1.6, h - 0.6, 0.2], '#f3dfe6', { seg: 18, rough: 1 })
  for (const s of [-1, 1]) {
    p.ball([0.55, 2.3, 0.35], [1.6 + s * 0.8, h + 5, 0], '#f3dfe6', { seg: 14, rough: 1, rot: [0, 0, -s * (s > 0 ? 0.55 : 0.15)] })
    p.ball([0.22, 0.28, 0.12], [1.6 + s * 0.65, h + 2.3, 2], '#1d1620', { seg: 10, rough: 0.15 })
  }
  p.ball([0.26, 0.2, 0.16], [1.6, h + 1.8, 2.1], pink, { seg: 10 })
}
// Six coloured slices, and a white cap at both ends.
function beachBall(p, r, tones) {
  const n = 7, m = 12
  const slice = Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n }, (_, i) => {
    const [a, b] = [(j / m) * PI, ((i / (n - 1) - 0.5) * PI) / 3]
    return [Math.sin(a) * Math.sin(b) * r, Math.cos(a) * r, Math.sin(a) * Math.cos(b) * r]
  }))
  tones.forEach((tone, i) => p.add(sheet(slice, [0, 0, 1]), [0, 0, 0], tone, { rough: 0.25, turn: (i * PI) / 3 }))
  for (const s of [-1, 1]) p.ball([r * 0.2, r * 0.05, r * 0.2], [0, s * r * 0.975, 0], cream, { seg: 18, rough: 0.25 })
}

// A mushroom that shines all night.
function nightlight(p) {
  p.lathe([[2.5, 0], [2.6, 0.5], [1.6, 1], [1.3, 3], [1.5, 5], [0, 5.2]], [0, 0, 0], '#ffe9c4', { seg: 26, ...glow(0.55) })
  p.lathe([[1.4, 4.6], [4, 4.7], [4.5, 5.3], [4.2, 6.7], [3, 8], [1.4, 8.7], [0, 8.85]], [0, 0, 0], '#ff7a3c', { seg: 32, ...glow(0.85) })
  for (const [a, y, r] of [[0.2, 7, 0.62], [1.4, 6.3, 0.8], [2.7, 7.2, 0.55], [3.9, 6.4, 0.7], [5.2, 7.1, 0.75], [0.9, 8.3, 0.6]]) {
    const out = y > 8 ? 1.6 : 4.62 - (y - 5.3) * 0.72
    p.ball([r, r * 0.8, r], [Math.cos(a) * out, y, Math.sin(a) * out], '#fff3d8', { seg: 12, ...glow(1.5) })
  }
}

// A tin robot with a key in its back. It faces +z.
function robot(p) {
  p.of('tin', () => {
    const grey = '#9fb4c8', shiny = { rough: 0.28 }
    for (const s of [-1, 1]) {
      p.box([1.5, 0.9, 2.4], [s * 1.1, 0, 0.3], red, { b: 0.2, ...shiny })
      p.box([1.1, 2, 1.2], [s * 1.1, 0.8, 0], grey, { b: 0.14, ...shiny })
      p.cyl([0.62, 0.62, 0.5], [s * 2.35 - 0.25, 6.2, 0], yellow, { seg: 18, rot: lying, ...shiny })
      p.box([0.8, 3, 1], [s * 2.6, 3.3, 0.2], grey, { b: 0.2, ...shiny })
      p.ring([0.55, 0.2], [s * 2.6, 2.9, 0.2], red, { seg: 14, sides: 7, arc: 5, rot: [PI / 2, 0, 0], ...shiny })
      p.cyl([0.5, 0.5, 0.16], [s * 0.8, 9, 1.32], cream, { seg: 18, rot: [PI / 2, 0, 0], ...glow(0.6) })
      p.cyl([0.16, 0.16, 0.7], [s * 1.75 - 0.35, 9, 0], yellow, { seg: 12, rot: lying, ...shiny })
    }
    p.box([4.2, 4.4, 2.6], [0, 2.7, 0], grey, { b: 0.24, ...shiny })
    p.box([3, 2.2, 0.16], [0, 4.2, 1.3], '#27406f', { b: 0.06, ...shiny })
    for (const [x, tone] of [[-0.9, red], [0, yellow], [0.9, green]]) p.cyl([0.3, 0.3, 0.16], [x, 5.7, 1.36], tone, { seg: 14, rot: [PI / 2, 0, 0], ...glow(0.5) })
    p.ring([0.6, 0.08], [0, 4.95, 1.4], cream, { seg: 20, sides: 6, rot: [PI / 2, 0, 0], ...shiny })
    p.cyl([0.7, 0.7, 0.6], [0, 7, 0], yellow, { seg: 18, ...shiny })
    p.box([3.2, 2.7, 2.4], [0, 7.5, 0], grey, { b: 0.24, ...shiny })
    p.box([1.6, 0.2, 0.1], [0, 8.1, 1.22], red, { b: 0.04, ...shiny })
    p.rod([[0, 10.1, 0], [0, 11.3, 0]], 0.1, yellow, { sides: 8, ...shiny })
    p.ball(0.3, [0, 11.5, 0], red, { seg: 12, ...glow(0.8) })
  })
}

// What somebody drew before bedtime: a house, a tree and the sun, with crayons on a sheet of paper. It lies at x, z, turned a little.
const paper = [46.5, 1.5, 0.95]
function drawing(p) {
  const bend = (x, z) => 0.05 + Math.max(0, (x + z) * 0.16 - 1.05) ** 2 * 0.6
  p.add(sheet(Array.from({ length: 13 }, (_, j) => Array.from({ length: 15 }, (_, i) => [(i / 14 - 0.5) * 11, bend((i / 14 - 0.5) * 11, (j / 12 - 0.5) * 8), (j / 12 - 0.5) * 8]))), [0, 0, 0], '#fdf9ee', { rough: 0.9 })
  const line = (points, tone) => p.rod(points.map(([x, z]) => [x, bend(x, z) + 0.02, z]), 0.085, tone, { sides: 4, rough: 0.9 })
  line([[-2.6, 2.6], [-2.6, -0.2], [0.8, -0.2], [0.8, 2.6], [-2.6, 2.6]], blue)
  line([[-3.1, -0.2], [-0.9, -2.2], [1.3, -0.2]], red)
  line([[-1.4, 2.6], [-1.4, 1.1], [-0.4, 1.1], [-0.4, 2.6]], '#8a5a3e')
  line([[2.9, 2.6], [2.9, 0.8]], '#8a5a3e')
  line(Array.from({ length: 26 }, (_, i) => [2.9 + Math.sin(i * 1.9) * (0.4 + (i % 5) * 0.16), -0.2 + Math.cos(i * 1.9) * (0.4 + (i % 5) * 0.16)]), green)
  line(Array.from({ length: 13 }, (_, i) => [-4 + Math.sin(i * 0.524) * 0.75, -2.5 + Math.cos(i * 0.524) * 0.75]), yellow)
  for (let i = 0; i < 8; i++) line([[-4 + Math.sin(i * 0.785) * 1, -2.5 + Math.cos(i * 0.785) * 1], [-4 + Math.sin(i * 0.785) * 1.5, -2.5 + Math.cos(i * 0.785) * 1.5]], yellow)
  line(Array.from({ length: 40 }, (_, i) => [-4.9 + i * 0.25, 2.95 + (i % 2) * 0.45]), green)
}

// Toys that lie or stand still.
function toys(p) {
  const r = random(31)
  on(p, ...paper, () => drawing(p))
  for (const [x, z, a, tone] of [[44.6, 10.4, 0.2, green], [51.8, -4.6, 2, yellow], [40.4, -4.4, 1.2, blue], [50.6, 7.4, 0.6, '#8a5fc0']]) on(p, x, z, a, () => p.at([0, 0.3, 0], lying, () => crayon(p, tone, { long: 3.6, r: 0.3 })))
  // Building blocks under the window.
  p.of('painted', () => {
    on(p, -40, 9, 0.2, () => (p.box([5, 5, 5], [0, 0, 0], red, { b: 0.3 }), p.box([5, 5, 5], [0.3, 5, -0.2], yellow, { b: 0.3, turn: 0.35 }), p.prism([[-3, 0], [3, 0], [0, 3.4]], 5, [0.2, 10, -0.2], blue, { b: 0.25, turn: 0.2 })))
    on(p, -39.6, 16.6, -0.15, () => (p.cyl([2, 2, 5], [0, 0, -1.6], green, { seg: 28, b: 0.25 }), p.cyl([2, 2, 5], [0, 0, 4], green, { seg: 28, b: 0.25 }), p.box([4, 2.2, 10], [0, 5, 1.2], red, { b: 0.3 })))
  })
  on(p, 42, -14, 0.7, () => die(p, 2.6, cream))
  for (let i = 0; i < 12; i++) {
    const [x, z] = [38.6 + r() * 5, 14 + (r() - 0.5) * 12]
    on(p, x, z, 0, () => marble(p, [0, 0.62, 0], [blue, red, green, yellow, '#8fd0f0', pink][i % 6], 0.62))
  }
  // Rabbit slippers next to the bed.
  for (const [x, z, a] of [[32, -32, 0.75], [37.6, -30.4, 0.55]]) on(p, x, z, a, () => {
    p.box([3.1, 0.7, 7.4], [0, 0, 0], pink, { b: 0.32, rough: 1 })
    p.ball([1.6, 1.35, 2.3], [0, 1.1, 1.5], '#f6eef4', { seg: 22, rough: 1 })
    p.box([2.2, 0.1, 3], [0, 0.68, -1.7], '#c9789a', { b: 0.04, rough: 1 })
    for (const s of [-1, 1]) {
      p.ball([0.42, 0.2, 1.7], [s * 0.72, 2.3, 0.1], '#f6eef4', { seg: 14, rough: 1, rot: [0.5, s * 0.25, 0] })
      p.ball([0.24, 0.1, 1.2], [s * 0.72, 2.46, 0.15], pink, { seg: 12, rough: 1, rot: [0.5, s * 0.25, 0] })
      p.ball(0.17, [s * 0.6, 1.95, 3.05], '#1d1620', { seg: 10, rough: 0.15 })
    }
    p.ball([0.24, 0.18, 0.16], [0, 1.5, 3.75], '#e2708a', { seg: 10 })
  })
}

// The wooden track around the rug: straight and round pieces with small gaps.
const X = 36.2, Z = 27.2, R = 7
const straight = [(X - R) * 2, (Z - R) * 2], bend = (PI / 2) * R, long = (straight[0] + straight[1]) * 2 + bend * 4
function rail(s) {
  s = ((s % long) + long) % long
  // Clockwise from above, starting at the north side.
  for (const [k, side] of [straight[0], straight[1], straight[0], straight[1]].entries()) {
    const [ex, ez] = [[1, 0], [0, 1], [-1, 0], [0, -1]][k], [cx, cz] = [[1, -1], [1, 1], [-1, 1], [-1, -1]][k]
    if (s < side) return [cx * (X - R) + ez * R - ex * (side - s), cz * (Z - R) - ex * R + ez * (s - side)]
    s -= side
    if (s < bend) {
      const a = s / R
      return [cx * (X - R) + (ez * Math.cos(a) + ex * Math.sin(a)) * R, cz * (Z - R) + (-ex * Math.cos(a) + ez * Math.sin(a)) * R]
    }
    s -= bend
  }
}
function track(p) {
  const outline = [[-0.62, 0], [-0.62, 0.26], [-0.55, 0.32], [-0.38, 0.32], [-0.38, 0.2], [-0.22, 0.2], [-0.22, 0.32], [0.22, 0.32], [0.22, 0.2], [0.38, 0.2], [0.38, 0.32], [0.55, 0.32], [0.62, 0.26], [0.62, 0]]
  let from = 0
  for (const [k, side] of [straight[0], bend, straight[1], bend, straight[0], bend, straight[1], bend].entries()) {
    const n = k % 2 ? 2 : Math.round(side / 5.4)
    for (let i = 0; i < n; i++) {
      const [a, b] = [from + (side * i) / n + 0.05, from + (side * (i + 1)) / n - 0.05], steps = k % 2 ? 9 : 2
      p.strip(Array.from({ length: steps }, (_, j) => { const [x, z] = rail(a + ((b - a) * j) / (steps - 1)); return [x, floor, z] }), outline, ['#e0b174', '#d6a262'][i % 2], { of: 'wood', rough: 0.5 })
      // The round joint that holds two pieces together.
      const [x, z] = rail(b - 0.28)
      p.cyl([0.17, 0.17, 0.01], [x, floor + 0.316, z], '#9a6a3c', { seg: 14, b: 0 })
    }
    from += side
  }
}

const wheel = (p, x, z, r = 0.34) => {
  p.cyl([r, r, 0.16], [x - 0.08, r, z], '#8a5a3a', { seg: 18, rot: lying, b: 0.03, of: 'wood' })
  p.cyl([0.1, 0.1, 0.2], [x - 0.1, r, z], '#c9ced8', { seg: 10, rot: lying, b: 0.02 })
}
const wheels = (p, long) => { for (const x of [-0.5, 0.5]) for (const z of [-long, long]) wheel(p, x, z) }
const magnets = (p, end) => { for (const s of [-1, 1]) p.cyl([0.13, 0.13, 0.14], [0, 0.42, s * end - 0.07], '#c9ced8', { seg: 12, rot: [PI / 2, 0, 0], rough: 0.2 }) }
const engine = (p) => p.of('painted', () => {
  wheels(p, 0.85)
  magnets(p, 1.52)
  p.box([0.92, 0.3, 2.9], [0, 0.42, 0], blue, { b: 0.07 })
  p.cyl([0.46, 0.46, 1.75], [0, 1.1, -0.35], red, { seg: 24, rot: [PI / 2, 0, 0], b: 0.07 })
  p.cyl([0.3, 0.3, 0.12], [0, 1.1, 1.38], yellow, { seg: 20, rot: [PI / 2, 0, 0], b: 0.03 })
  p.box([1, 1.35, 0.95], [0, 0.7, -0.88], blue, { b: 0.08 })
  p.box([1.18, 0.16, 1.16], [0, 2.02, -0.88], yellow, { b: 0.06 })
  for (const s of [-1, 1]) p.box([0.03, 0.44, 0.46], [s * 0.5, 1.36, -0.88], '#ffd58a', { b: 0.01, ...glow(0.9) })
  p.cyl([0.13, 0.24, 0.62], [0, 1.5, 0.95], yellow, { seg: 18 })
  p.ball(0.17, [0, 1.6, 0.25], yellow, { seg: 12 })
  // Smoke of cotton wool.
  for (const [y, z, r] of [[2.3, 0.85, 0.26], [2.62, 0.62, 0.34], [2.95, 0.25, 0.42]]) p.pompom(r, [0, y, z], '#ffffff', { n: 60, long: 0.1 })
  p.ball(0.14, [0, 0.8, 1.5], '#fff0c4', { seg: 10, ...glow(2.4) })
})
const wagon = (k) => (p) => p.of('painted', () => {
  const tone = [green, yellow, red, blue][k]
  wheels(p, 0.72)
  magnets(p, 1.3)
  p.box([0.92, 0.24, 2.44], [0, 0.42, 0], tone, { b: 0.07 })
  if (k === 0) for (const s of [-1, 0, 1]) p.cyl([0.24, 0.24, 2.1], [s * (s ? 0.25 : 0), s ? 0.9 : 1.32, -1.05], '#c08a52', { seg: 14, rot: [PI / 2, 0, 0], b: 0.04, of: 'wood' })
  if (k === 1) for (const z of [-0.72, 0, 0.72]) p.at([0, 0.66, z], z, () => p.box([0.66, 0.66, 0.66], [0, 0, 0], [red, blue, green][Math.round(z / 0.72) + 1], { b: 0.05 }))
  if (k === 2) {
    p.box([1, 0.42, 2.4], [0, 0.62, 0], tone, { b: 0.08 })
    for (let i = 0; i < 8; i++) marble(p, [i % 2 ? 0.22 : -0.22, 1.12, -0.85 + i * 0.24], [blue, yellow, green, pink][i % 4], 0.26)
  }
  if (k === 3) p.box([0.96, 1.05, 2.3], [0, 0.64, 0], tone, { b: 0.1 }), p.cyl([0.52, 0.52, 2.4], [0, 1.62, 0], cream, { seg: 20, rot: [PI / 2, 0, 0], b: 0.05 })
  if (k === 3) for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) p.box([0.03, 0.4, 0.5], [s * 0.485, 0.98, z], '#ffd58a', { b: 0.01, ...glow(0.8) })
})

// A string of cotton ball lights that hangs along the wall over the bed.
function balls(p) {
  const tones = ['#ffd9a0', '#ffb3a0', '#ffe9b8', '#a8d8ff', '#ffc0d8', '#c8f0b8']
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7, [x, y, z] = [west + 8 + (k + t) * 19, floor + 40 - 16 * t * (1 - t), north + 1]
      p.ball(1, [x, y, z], tones[(i + k * 2) % 6], { seg: 14, ...glow(1.1) })
      lamp(x, y, z + 0.6, { tone: tones[(i + k * 2) % 6], power: 0, size: 0.6 })
    }
}

export function bedroom(scene) {
  const add = (fn, options, casts = true) => {
    const mesh = new Mesh(make(fn), paint(options))
    mesh.receiveShadow = true
    mesh.castShadow = casts
    scene.add(mesh)
    return mesh
  }
  add((p) => p.mark(300, 300, [60, floor, 60], '#8a5a3a', { rough: 0.42 }), { wood: 3.1 }, false)
  // Walls throw no shadow, or the moon could not shine in.
  add((p) => (walls(p), sill(p), balls(p)), {}, false)
  add((p) => {
    bed(p)
    p.at([3, floor + 11.9, -34.6], 0.35, () => bear(p))
    p.at([west + 4.4, floor, -14], PI / 2, () => chest(p))
    on(p, mood.night[0].at[0], mood.night[0].at[2], 0, () => nightlight(p))
    toys(p)
    track(p)
  })
  const [x, , z] = mood.night[0].at
  lamp(x, floor + 6.6, z, { tone: '#ff9a50', power: 0, size: 1.7 })
  return awake(scene, add)
}

// The toys that came alive. `run` moves them, and says where you are, for the bear.
function awake(scene, add) {
  // A place for something that moves, and the thing itself.
  const place = (x, y, z, turn = 0) => {
    const spot = new Group()
    spot.position.set(x, floor + y, z)
    spot.rotation.y = turn
    scene.add(spot)
    return spot
  }
  const toy = (fn, spot) => (spot.add(add(fn)), spot.children.at(-1))
  const train = [engine, wagon(0), wagon(1), wagon(2), wagon(3)].map((fn) => add(fn))

  const sofa = place(3, 11.9, -34.6, 0.35), head = toy(bearHead, sofa), arm = toy(bearArm, sofa)
  head.position.y = neck
  arm.position.set(...shoulder)
  const bunny = toy(rabbit, place(west + 4.4, 0, -14, PI / 2))
  const tin = place(0, 0, 0), key = toy((p) => p.at([0, 0, 0], [-PI / 2, 0, 0], () => windKey(p, 4.6)), tin)
  toy(robot, tin)
  key.position.set(0, 5.2, -1.2)
  const ball = toy((p) => p.at([0, 0, 0], [0.5, 0, 0.3], () => beachBall(p, 5.2, [red, cream, yellow, cream, blue, cream])), place(0, 5.2, -21))
  // A red crayon goes over the roof of the house again and again. Its tip is at the middle.
  const pen = toy((p) => p.at([0, 4.25, 0], [PI, 0, 0], () => crayon(p, red, { long: 3.6, r: 0.3 })), place(paper[0], 0.1, paper[1], paper[2]))
  // Letter blocks at the front. They face you.
  const name = [...'PETER'].map((letter, i) => {
    const along = -47.5 + i * 5.3, near = 31.5 + [0, 0.5, -0.3, 0.6, 0.1][i]
    return toy((p) => letterBlock(p, 4.4, letter, [red, blue, green, yellow, '#8a5fc0'][i]), place((near + along) * Math.SQRT1_2, 0, (near - along) * Math.SQRT1_2, PI / 4 + [0.1, -0.08, 0.05, -0.12, 0.09][i]))
  })
  // Dominoes in a curve. They fall one after the other, and get up again.
  const thick = 0.21, curve = Array.from({ length: 15 }, (_, i) => 0.25 + i * 0.13)
  const row = many(scene, make((p) => domino(p, [5, 3], { size: 1.25 })), curve.map((a) => ({ x: Math.cos(a) * 15, z: Math.sin(a) * 15, turn: -a })))
  row.position.set(-22, floor, 26)
  row.rotation.y = 0.35
  row.frustumCulled = false

  const m = new Matrix4(), tip = new Matrix4()
  const soft = (t) => MathUtils.smoothstep(t, 0, 1)
  let t = 0
  return {
    run(dt, you) {
      t += dt
      // Both axles of each wagon stay on the track.
      train.forEach((mesh, i) => {
        const s = 30 + t * 3.4 - (i ? 0.22 + i * 2.84 : 0), [a, b] = [rail(s + 0.8), rail(s - 0.8)]
        mesh.position.set((a[0] + b[0]) / 2, floor + 0.2, (a[1] + b[1]) / 2)
        mesh.rotation.y = Math.atan2(a[0] - b[0], a[1] - b[1])
      })
      const look = MathUtils.clamp(Math.atan2(you.x - 3, you.z + 34.6) - 0.35, -0.8, 0.8)
      head.rotation.set(0.22 + Math.sin(t * 1.3) * 0.05, look, Math.sin(t * 0.8) * 0.1)
      arm.rotation.set(0.25, 0, -0.75 + Math.sin(t * 5) * 0.3 * soft(Math.sin(t * 0.7) * 2))
      // The rabbit hides for a while, and pops up again.
      bunny.position.y = -4.6 * soft(Math.sin(t * 0.9 - 1.9) * 4 - 1.5) + Math.abs(Math.sin(t * 3)) * 0.2
      // The robot marches up and down below the window.
      const a = t * 0.24 + 0.4, step = t * 4.4
      tin.position.set(-39.8 + Math.cos(a) * 0.9, floor + Math.abs(Math.sin(step)) * 0.22, 28.2 + Math.sin(a) * 5)
      tin.rotation.set(0, Math.atan2(-Math.sin(a) * 0.9, Math.cos(a) * 5), Math.sin(step) * 0.075)
      key.rotation.z = t * 2.2
      ball.parent.position.x = 55.5 + Math.sin(t * 0.5) * 2.4
      ball.rotation.z = (-Math.sin(t * 0.5) * 2.4) / 5.2
      // Up one side of the roof, down the other, and back.
      const way = Math.abs(((t * 0.55) % 2) - 1) * 2 - 1
      pen.position.set(-0.9 + way * 2.2, 0, -2.2 + Math.abs(way) * 2)
      pen.rotation.set(-0.35, 0, -0.45 + Math.sin(t * 9) * 0.06)
      // The name hops, letter by letter.
      name.forEach((mesh, i) => {
        const hop = MathUtils.clamp(((t + 2.6 - i * 0.2) % 4.4) / 0.55, 0, 1)
        mesh.position.y = Math.sin(hop * PI) * 1.7
        mesh.rotation.z = Math.sin(hop * PI * 2) * 0.09
      })
      curve.forEach((a, i) => {
        const now = (t + 3) % 11, down = soft((now - 1 - i * 0.13) / 0.42) - soft((now - 6.4 - (14 - i) * 0.13) / 0.5)
        m.makeRotationY(-a).setPosition(Math.cos(a) * 15, 0, Math.sin(a) * 15).multiply(tip.makeTranslation(0, 0, thick)).multiply(tip.makeRotationX(down * (i === 14 ? 1.57 : 1.2))).multiply(tip.makeTranslation(0, 0, -thick))
        row.setMatrixAt(i, m)
      })
      row.instanceMatrix.needsUpdate = true
    },
  }
}
