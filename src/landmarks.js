// Ten of the 11 places: what they look like from outside, and the room that shows what I did there. (The house has its own file.)
// See kits.js for how k says where things stand.
import { Euler, Matrix4 } from 'three'
import { make, many, put } from './copies.js'
import { bare, brick, card, carton, cuts, doorway, faces, FLOOR, hole, knobs, luck, painted, showcase, TALL, timber, tin, wallLamp, win } from './facade.js'
import { row, set } from './furniture.js'
import { awning, cream, fresh, glow, gold, ink, lampAt, leaf, plant, post, roundRug, rug, solid, steel, wood } from './kit.js'
import { backWall, clock, pane, picture, sideWall } from './kits.js'
import { places } from './places.js'
import { house } from './rooms.js'
import { ball, random } from './shapes.js'
import { button, crayon, glasses, pencil, star, stick, straw, toyBrick, windKey } from './things.js'

const PI = Math.PI
const at = (id) => places.find((p) => p.id === id)
const place = (id, o) => {
  const { at: [x, z], size: [w, , d], door } = at(id)
  house({ id, x, z, w, d, door: door[0] - x, ...o })
}
const top = FLOOR + TALL + 0.06
const lying = { rot: [PI / 2, 0, 0] } // for discs that hang on a wall
const line = (p, points, r, tone, o) => p.rod(points, r, tone, { sides: 5, ...o })
const magnets = ['#e2483f', '#ffc62e', '#3fa8e0', '#58b44f', '#f5862e'] // letters from the door of a fridge
// The marble run around the Confluent tower: where stream 0 or 1 is at height t, from 0 to 1. Both end at the same spot.
const chute = (i, t) => {
  const a = PI / 4 + t * PI * (5 + i), r = 2.26 - t * 1.03
  return [Math.cos(a) * r, top + 0.34 + t * 4.8, Math.sin(a) * r]
}
// Marbles that roll down it again and again. They leave with the roof.
export function marbles(scene, { x, z, melt }) {
  const balls = Array.from({ length: 10 }, (_, i) => ({ x, z, tint: magnets[(i * 2) % 5] }))
  const mesh = many(scene, make((p) => p.ball(0.15, [0, 0, 0], '#fff', { seg: 14, rough: 0.06, tint: true })), balls, { melt, veil: 1 })
  mesh.frustumCulled = false
  return (time) => {
    for (const i of balls.keys()) {
      const t = (time * 0.07 + i * 0.1) % 1, [along, y, out] = chute(i % 2, 1 - t)
      put(mesh, i, { x: x + along, y: y + 0.15, z: z + out, s: Math.min(1, t * 30, (1 - t) * 30) })
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}

// Bars that say how sure somebody is about something.
const bars = (p, x, y, w, list, high = 0.13, gap = 0.2) => list.forEach(([part, tone], i) => {
  p.box([w, high * 0.5, 0.012], [x, y - i * gap + high * 0.25, 0], '#3a4260', { b: 0 })
  p.box([w * part, high, 0.03], [x - (w * (1 - part)) / 2, y - i * gap, 0.012], tone, { b: 0.012, ...glow(0.9) })
})
// A line that goes up, on a dark screen.
const chart = (p, x, y, w, h, tone = '#8fe0b0', points = [0.15, 0.3, 0.22, 0.45, 0.4, 0.68, 0.62, 0.95]) => {
  p.box([w + 0.12, h + 0.12, 0.06], [x, y - 0.06, 0], ink, { b: 0.025, rough: 0.3 })
  p.box([w, h, 0.02], [x, y, 0.03], '#2a3a66', { b: 0, ...glow(0.25) })
  line(p, points.map((v, i) => [x - w / 2 + 0.05 + (i * (w - 0.1)) / (points.length - 1), y + 0.05 + v * (h - 0.12), 0.05]), 0.014, tone, glow(1.5))
}

// Four legs that narrow from w0 to w1, with crossed bars, in stripes of two colours.
function mast(p, w0, w1, y0, high, count, a, b) {
  const spot = (k, x, z) => {
    const t = k / count, w = w0 + (w1 - w0) * t
    return [x * w, y0 + high * t, z * w]
  }
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  for (let k = 0; k < count; k++)
    for (let i = 0; i < 4; i++) {
      const [q, n] = [legs[i], legs[(i + 1) % 4]], tone = k % 2 ? b : a
      p.rod([spot(k, ...q), spot(k + 1, ...q)], 0.07, tone, { sides: 8, rough: 0.4 })
      p.rod([spot(k, ...q), spot(k + 1, ...n)], 0.032, tone, { sides: 5 })
      p.rod([spot(k, ...n), spot(k + 1, ...q)], 0.032, tone, { sides: 5 })
      p.rod([spot(k + 1, ...q), spot(k + 1, ...n)], 0.04, tone, { sides: 5 })
    }
}

// A friendly robot, about as tall as a child.
function robot(p, x, y, z, turn, tone, fn) {
  p.at([x, y, z], turn, () => {
    for (const s of [-1, 1]) p.box([0.15, 0.13, 0.22], [s * 0.11, 0, 0.02], ink, { b: 0.055 })
    p.box([0.42, 0.4, 0.32], [0, 0.11, 0], tone, { b: 0.11, rough: 0.35 })
    p.box([0.24, 0.16, 0.02], [0, 0.23, 0.155], cream, { b: 0.01 })
    for (const [i, c] of ['#8fe0b0', '#ffd27a', '#ff8a6a'].entries()) p.ball(0.022, [-0.065 + i * 0.065, 0.31, 0.17], c, { seg: 8, ...glow(1.4) })
    p.box([0.54, 0.4, 0.4], [0, 0.55, 0], cream, { b: 0.14, rough: 0.35 })
    p.box([0.42, 0.25, 0.03], [0, 0.63, 0.19], ink, { b: 0.012, rough: 0.2 })
    for (const s of [-1, 1]) {
      p.ball([0.04, 0.055, 0.015], [s * 0.1, 0.76, 0.215], '#8fe4ff', { seg: 10, ...glow(1.8) })
      p.cyl([0.07, 0.07, 0.05], [s * 0.27, 0.74, 0], tone, { seg: 14, rot: [0, 0, PI / 2], b: 0.02 })
      line(p, [[s * 0.21, 0.42, 0], [s * 0.3, 0.32, 0.12], [s * 0.2, 0.3, 0.27]], 0.045, steel, { sides: 8 })
      p.ball(0.06, [s * 0.19, 0.3, 0.29], tone, { seg: 10 })
    }
    line(p, [[-0.06, 0.68, 0.212], [0, 0.665, 0.215], [0.06, 0.68, 0.212]], 0.01, '#8fe4ff', glow(1.6))
    line(p, [[0, 0.94, 0], [0, 1.08, 0]], 0.016, steel)
    p.ball(0.045, [0, 1.11, 0], '#ffb054', { seg: 10, ...glow(1.8) })
    fn?.()
  })
  post(p, x, z, 0.28)
}
// An open book, w wide, lying flat.
const openBook = (p, x, y, z, w, cover, turn = 0, lean = 0) => p.at([x, y, z], turn, () => {
  p.box([w, 0.03, w * 0.68], [0, 0, 0], cover, { b: 0.012, rot: [lean, 0, 0] })
  for (const s of [-1, 1]) {
    p.box([w * 0.45, 0.045, w * 0.6], [s * w * 0.235, 0.02, 0], '#fffaf0', { b: 0.02, rot: [lean, 0, s * 0.07] })
    for (let i = 0; i < 4; i++) p.box([w * (i === 3 ? 0.2 : 0.32), 0.005, 0.018], [s * w * 0.235 - (i === 3 ? 0.03 : 0), 0.07 + Math.sin(lean) * (0.17 - i * 0.1) * w, (-0.17 + i * 0.1) * w], '#9aa0b4', { b: 0, rot: [lean, 0, 0] })
  }
})

export function raisePlaces() {
  // ---- My school: a brick hall with a green roof, columns and a golden dome. Inside is a classroom.
  place('ualberta', {
    gap: 1.4, porch: [3.7, 1.5],
    style: { wall: '#f4e2b8', dado: '#3f8a5a', floor: ['#d29a63', '#c58b54'], cap: '#5b3a28' },
    inside(p, k) {
      const { u, v } = k
      backWall(p, k, () => {
        // The board: a tree, because that is what computer science draws all day.
        p.box([2.9, 1.2, 0.07], [-1.75, 0.72, 0.02], wood, { b: 0.032 })
        p.box([2.72, 1.02, 0.02], [-1.75, 0.81, 0.055], '#2f5a48', { b: 0 })
        const node = (x, y, c = cream) => p.ring([0.075, 0.016], [x, y, 0.075], c, { seg: 14, sides: 4, rot: [PI / 2, 0, 0] })
        const tree = [[-2.4, 1.66], [-2.75, 1.36], [-2.05, 1.36], [-2.93, 1.05], [-2.57, 1.05], [-2.23, 1.05], [-1.87, 1.05]]
        tree.forEach(([x, y], i) => node(x, y, i === 4 ? '#ffd27a' : cream))
        for (const [a, b] of [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]) line(p, [tree[a], tree[b]].map(([x, y], i) => [x, y + (i ? 0.08 : -0.08), 0.075]), 0.01, cream, { sides: 4 })
        for (let i = 0; i < 5; i++) p.box([[0.7, 0.5, 0.62, 0.36, 0.55][i], 0.035, 0.012], [-1.35 + [0.35, 0.33, 0.39, 0.26, 0.275][i], 1.62 - i * 0.15, 0.07], i === 2 ? '#ffd27a' : cream, { b: 0 })
        p.box([2.5, 0.05, 0.12], [-1.75, 0.7, 0.09], wood, { b: 0.022 })
        for (const [x, c] of [[-2.2, '#fff'], [-2.0, '#ffd27a'], [-1.2, '#f49ab8']]) p.cyl([0.018, 0.018, 0.12], [x, 0.77, 0.1], c, { seg: 7, rot: [0, 0, PI / 2], b: 0 })
        // When I expect to graduate.
        p.at([0.1, 0.92, 0], 0, () => {
          p.box([0.92, 1.02, 0.05], [0, 0, 0.02], cream, { b: 0.02 })
          p.box([0.92, 0.36, 0.06], [0, 0.68, 0.02], '#c8503f', { b: 0.025 })
          p.text('DEC', 0.2, [0, 0.76, 0.07], '#fff8e8', { fat: 0.17 })
          p.text('2027', 0.3, [0, 0.22, 0.06], '#2f5a48', { fat: 0.17 })
          for (const s of [-1, 1]) p.cyl([0.03, 0.03, 0.1], [s * 0.25, 0.99, 0.06], steel, { seg: 8 })
        }, 0.8)
        pane(p, 3.35, 0.95, 0.75, 0.8, { curtain: '#eab243' })
      })
      for (const t of [5.5, 6.55]) set(p, 'shelf', u(t), 0, v(0.18), { tone: '#eab243' })
      sideWall(p, k, () => (pane(p, 0.9, 0.95, 0.95, 0.8, { curtain: '#3f8a5a' }), clock(p, -0.15, 1.52, 0.23, '#eab243'), picture(p, -1.25, 1.02, 0.66, 0.5, 3)))
      // The front desk with a globe and an apple.
      p.box([1.5, 0.56, 0.5], [u(1.75), 0, v(0.95)], '#9a5f3c', { b: 0.05 })
      p.box([1.64, 0.08, 0.62], [u(1.75), 0.55, v(0.95)], '#c98d55', { b: 0.036 })
      solid(p, u(1.75), v(0.95), 1.6, 0.6)
      p.ball(0.14, [u(1.2), 0.86, v(0.95)], '#4f9ac8', { seg: 14 })
      p.ring([0.165, 0.014], [u(1.2), 0.86, v(0.95)], gold, { seg: 18, sides: 5, rot: [PI / 2 - 0.3, 0, 0] })
      p.cyl([0.09, 0.05, 0.06], [u(1.2), 0.63, v(0.95)], gold, { seg: 12 })
      p.ball([0.07, 0.065, 0.07], [u(2.3), 0.69, v(1.0)], '#d8402e', { seg: 10 })
      p.cyl([0.012, 0.008, 0.05], [u(2.3), 0.74, v(1.0)], wood, { seg: 5, b: 0 })
      openBook(p, u(1.75), 0.63, v(1.0), 0.42, '#3f78a8')
      // Desks for students, with their laptops.
      for (const [i, t] of [0.95, 2.6].entries()) for (const [j, s] of [2.15, 3.35].entries()) {
        set(p, 'table', u(t), 0, v(s), { tone: '#e0b074' })
        for (const e of [-0.3, 0.3]) set(p, 'chair', u(t + e), 0, v(s + 0.62), { turn: PI, tone: ['#3f8a5a', '#eab243'][(i + j) % 2] })
        set(p, 'laptop', u(t + 0.3), 0.57, v(s), { turn: PI, firm: false })
        if ((i + j) % 2) set(p, 'cups', u(t - 0.25), 0.57, v(s), { tone: '#3f8a5a', firm: false })
        else p.box([0.26, 0.04, 0.19], [u(t - 0.28), 0.57, v(s)], '#c8503f', { b: 0.016, turn: 0.2 }), p.box([0.23, 0.035, 0.17], [u(t - 0.27), 0.61, v(s)], '#4f86a8', { b: 0.014, turn: -0.1 })
      }
      // The study corner.
      roundRug(p, u(6.4), 0, v(2.55), 1.0, ['#3f8a5a', cream, '#eab243'])
      set(p, 'sofa', u(6.4), 0, v(3.4), { turn: PI, tone: '#3f8a5a' })
      set(p, 'low', u(6.4), 0, v(2.35), { tone: cream })
      set(p, 'plant', u(7.6), 0, v(1.2), { tone: '#eab243' })
      set(p, 'lamp', u(7.6), 0, v(3.7))
      lampAt(p, u(7.55), 1.05, v(3.65), { power: 0.7, reach: 2.8, size: 0.2 })
      k.guest(p, u(2.75), v(0.42), 0.35, { outfit: 'glasses', talk: 1, say: 'Today: trees. Not the puffy ones outside, the other kind.' })
      k.guest(p, u(0.65), v(2.77), PI, { sit: 0.4, outfit: 'plain' })
      k.guest(p, u(2.3), v(3.97), PI, { sit: 0.4, outfit: 'curly', say: 'I have an exam. Is this road shorter than the other one?' })
    },
    outside(p, k) {
      // Wooden blocks: three rows of them, two long roof blocks, and a tower in between. Nothing is glued.
      const { w, d } = k, green = '#2f9f62', red = '#dd4f3c', yellow = '#ffc62e', step = top / 3, r = random(8)
      p.box([w - 0.7, top - 0.02, d - 0.7], [0, 0, 0], '#5b3820', { b: 0 })
      faces(p, w, d, k.far, (long, front) => {
        for (let j = 0; j < 3; j++) {
          // At the corner the two walls take turns.
          const [from, to] = front ? [-long / 2, long / 2 - (j % 2) * 0.62] : [-long / 2 + (1 - (j % 2)) * 0.62, long / 2], n = Math.round((to - from) / 1.45)
          const cut = (i) => (i % n ? from + ((i + (r() - 0.5) * 0.4) * (to - from)) / n : i ? to : from)
          for (let i = 0, a = cut(0), b; i < n; i++, a = b) {
            b = cut(i + 1)
            const tone = (i * 3 + j * 2 + front) % 5 ? undefined : [red, green, yellow][(i + j) % 3]
            p.box([b - a - 0.015, step - 0.012, 0.6], [(a + b) / 2, j * step, -0.31 - r() * 0.05], tone ?? ['#e8bd84', '#dfb074', '#edc793'][Math.floor(r() * 3)], { b: 0.065, ...(tone ? painted : timber) })
          }
        }
        for (const x of front ? [-3.45, -2.2, 2.2, 3.45] : [-1.5, 0, 1.5]) hole(p, cuts.arch(0.56, 1.0), [x, 0.72], { rim: bare, wide: 0.12, deep: 0.1, ...timber })
      })
      p.box([w + 0.24, 0.16, d + 0.24], [0, top, 0], bare, { b: 0.06, ...timber })
      const y = top + 0.16
      for (const s of [-1, 1]) p.prism([[-d / 2 - 0.05, 0], [d / 2 + 0.05, 0], [0, 1.65]], 2.72, [s * 2.68, y, 0], green, { turn: PI / 2 + s * 0.035, b: 0.07, ...painted })
      p.at([0, y, 0.1], 0.06, () => {
        p.box([2.2, 1.45, 2.3], [0, 0, 0], bare, { b: 0.07, ...timber })
        for (const turn of [0, PI / 2]) p.at([0, 0, 0], turn, () => p.at([0, 0, turn ? 1.1 : 1.15], 0, () => hole(p, cuts.arch(0.8, 1.05), [0, 0.2], { rim: red, wide: 0.13, deep: 0.08, ...painted })))
        p.cyl([0.98, 0.98, 0.62], [0, 1.46, 0], red, { seg: 30, b: 0.06, ...painted })
        p.lathe([[0.9, 0], [0.93, 0.06], [0.88, 0.32], [0.7, 0.62], [0.4, 0.84], [0, 0.93]], [0.02, 2.08, 0], yellow, { seg: 30, ...painted })
        // A paper flag on a toothpick.
        p.rod([[0, 2.95, 0], [0, 4.0, 0]], 0.035, bare, { sides: 7, ...timber })
        p.folds([[[0, 3.42, 0], [0.72, 3.66, 0.1], [0, 3.94, 0]]], [0, 0, 0], green, { thick: 0.02, rough: 0.85 })
      })
      // The porch: a plank on round blocks, and a triangle on top.
      p.at([0, 0, d / 2], 0, () => {
        doorway(p, 0, { w: 1.4, h: 1.6, tone: green, frame: yellow, light: 0 })
        for (const s of [-1, 1]) wallLamp(p, s * 1.15, 1.45, { tone: yellow })
        p.box([3.9, 0.46, 1.35], [0, 2.02, 0.5], green, { b: 0.06, ...painted })
        p.text('UALBERTA', 0.29, [0, 2.11, 1.19], '#fff0b8', { fat: 0.2, ...glow(0.45) })
        p.prism([[-1.85, 0], [1.85, 0], [0, 1.0]], 1.0, [0, 2.48, 0.55], yellow, { b: 0.06, turn: -0.03, ...painted })
        p.cyl([0.24, 0.24, 0.06], [0, 2.86, 1.03], red, { seg: 22, ...lying, b: 0.02 })
      })
    },
    street(p, { d }) {
      for (const [i, w] of [3.9, 3.6].entries()) p.box([w, 0.07, 1.5 - i * 0.16], [0, i * 0.06, d / 2 + 0.7], bare, { b: 0.03, ...timber })
      for (const [i, x] of [-1.55, -0.86, 0.86, 1.55].entries()) {
        p.cyl([0.2, 0.2, 1.86], [x, 0.12, d / 2 + 0.98], i % 3 ? '#fbf0d8' : '#dd4f3c', { seg: 18, b: 0.05, ...painted })
        post(p, x, d / 2 + 0.98, 0.18)
      }
    },
  })

  // ---- Amazon: an office tower with a parcel on top. Inside, a belt of parcels, a wall of alarms and two helpful robots.
  place('amazon', {
    gap: 1.5,
    style: { wall: '#e4ddea', dado: '#3a5580', floor: ['#d8d0de', '#c2b8cc'], tiles: 0.6, cap: '#33405e', rail: '#f0a045' },
    inside(p, k) {
      const { u, v, turn } = k, orange = '#ee9038'
      // The belt runs along the back wall and out through a flap.
      p.box([3.0, 0.3, 0.62], [u(1.6), 0.12, v(0.42)], '#5a6484', { b: 0.06 })
      p.box([3.04, 0.07, 0.52], [u(1.6), 0.4, v(0.42)], ink, { b: 0.03 })
      for (let i = 0; i < 9; i++) p.box([0.03, 0.012, 0.5], [u(0.25 + i * 0.34), 0.468, v(0.42)], '#4a5070', { b: 0 })
      for (const t of [0.4, 1.6, 2.8]) for (const s of [-0.2, 0.2]) p.cyl([0.035, 0.045, 0.16], [u(t), 0, v(0.42 + s)], ink, { seg: 8 })
      solid(p, u(1.6), v(0.42), 3.0, 0.62)
      for (const [t, w, h, c] of [[0.5, 0.42, 0.32, orange], [1.15, 0.32, 0.4, '#4f86a8'], [1.8, 0.5, 0.26, '#5f9a62'], [2.6, 0.34, 0.34, '#c8503f']]) {
        p.box([w, h, 0.36], [u(t), 0.47, v(0.42)], '#dba468', { b: 0.03, rough: 0.8 })
        p.box([w * 0.2, h + 0.006, 0.366], [u(t), 0.47, v(0.42)], c, { b: 0.03 })
        // Price tags, because pricing is what my team does.
        p.box([0.13, 0.16, 0.02], [u(t) + w * 0.34, 0.47 + h * 0.3, v(0.62)], '#fff8e4', { b: 0.008, rot: [0, 0, 0.3] })
      }
      backWall(p, k, () => {
        // Alarms: three are fine, one needs help.
        p.box([2.5, 0.92, 0.07], [u(2.0), 0.98, 0.02], ink, { b: 0.03, rough: 0.3 })
        chart(p, u(1.2), 1.1, 0.7, 0.62, '#8fe0b0', [0.4, 0.44, 0.38, 0.46, 0.42, 0.44])
        chart(p, u(2.02), 1.1, 0.7, 0.62, '#ffb054', [0.95, 0.9, 0.72, 0.6, 0.34, 0.22, 0.16])
        for (let i = 0; i < 4; i++) p.ball(0.07, [u(2.8), 1.7 - i * 0.17, 0.06], i === 2 ? '#ff6a4a' : '#8fe0b0', { seg: 11, ...glow(i === 2 ? 1.8 : 1) })
        for (let i = 0; i < 4; i++) p.box([0.26 - (i % 2) * 0.07, 0.03, 0.01], [u(3.05), 1.685 - i * 0.17, 0.06], '#c9ced8', { b: 0, ...glow(0.4) })
      })
      sideWall(p, k, () => (pane(p, -0.05, 0.9, 1.3, 0.9, { curtain: null }), picture(p, -1.4, 1.05, 0.5, 0.5, 0)))
      set(p, 'shelf', u(0.2), 0, v(1.55), { turn, tone: orange })
      // On call: a desk, two screens and a lamp that turns orange when something breaks.
      set(p, 'desk', u(0.4), 0, v(3.0), { turn, tone: orange })
      set(p, 'screens', u(0.38), 0.565, v(3.0), { turn, firm: false })
      set(p, 'chair', u(1.05), 0, v(3.0), { turn: turn + PI, tone: '#4f86a8' })
      p.cyl([0.05, 0.04, 0.1], [u(0.3), 0.565, v(3.62)], ink, { seg: 10 })
      p.ball([0.08, 0.1, 0.08], [u(0.3), 0.72, v(3.62)], '#ff9a3c', { seg: 12, ...glow(2) })
      lampAt(p, u(0.4), 0.8, v(3.6), { tone: '#ff9a3c', power: 0.6, reach: 2.0, size: 0.14 })
      roundRug(p, u(2.7), 0, v(2.35), 0.95, ['#3a5580', '#f0a045', '#e4ddea'])
      // One robot checks the runbooks, the other one runs them.
      robot(p, u(2.45), 0, v(2.05), 0.75, orange, () => openBook(p, 0, 0.32, 0.36, 0.34, '#4f86a8', 0, 0.5))
      robot(p, u(3.6), 0, v(1.5), -0.35, '#4f86a8')
      set(p, 'plant', u(0.35), 0, v(4.25), { tone: orange })
      set(p, 'parcel', u(4.2), 0, v(2.75), { tone: orange, turn: 0.2 })
      set(p, 'parcel', u(4.2), 0.325, v(2.75), { tone: '#4f86a8', turn: -0.15, size: 0.8, firm: false })
      set(p, 'parcel', u(4.25), 0, v(3.4), { tone: '#c8503f', turn: -0.2, size: 0.85 })
      k.guest(p, u(1.05), v(3.0), turn + PI, { sit: 0.4, outfit: 'headphones', say: 'Quiet night on call. The robot took that alarm, not me.' })
    },
    outside(p, k) {
      // Three cardboard boxes on top of each other, and one more that is still open. The windows are cut out.
      const { w, d } = k, kraft = '#d8a263', orange = '#f08a2e', mark = '#6b4022'
      const stack = (y, a, h, b, turn, rows, per, tape) => p.at([0, y, 0], turn, () => {
        carton(p, a, h, b, tape)
        faces(p, a, b, k.far, (long) => {
          for (let f = 0; f < rows; f++) for (let i = 0; i < per; i++) {
            const [x, y, lean] = [-long / 2 + ((i + 0.5) * long) / per + (luck() - 0.5) * 0.08, 0.2 + f * 0.74, (luck() - 0.5) * 0.1], [u, v] = [0.44, 0.5]
            hole(p, cuts.door(u, v), [x, y], { rim: '#a8743e', lean, k: 0.4 + luck() * 0.5 })
            // Some still hang on one side, like a shutter.
            if (luck() < 0.3) p.at([x - u / 2, y, 0.03], -2.0 - luck() * 0.6, () => p.box([u, v, 0.035], [u / 2, 0, 0], '#e2b276', { ...card, b: 0 }))
          }
        })
      })
      stack(0.06, w, top, d, 0, 0, 0, { tape: orange, wide: 0.55, across: true, at: -1.2 })
      stack(top + 0.06, 4.1, 3.1, 4.1, 0.05, 4, 4, { hang: 0.24 })
      stack(top + 3.16, 3.0, 2.36, 3.0, -0.08, 3, 3, { across: true, hang: 0.2 })
      // What is printed on the lowest box: this side up, and an address.
      p.at([w / 2 + 0.02, 0, 0], PI / 2, () => {
        for (const x of [-1.75, -1.2]) p.prism([[-0.08, 0], [0.08, 0], [0.08, 0.5], [-0.08, 0.5]], 0.012, [x, 0.9, 0], mark, { b: 0, rough: 0.9 }), p.prism([[-0.22, 0], [0.22, 0], [0, 0.3]], 0.012, [x, 1.36, 0], mark, { b: 0, rough: 0.9 })
        p.box([1.6, 0.05, 0.012], [-1.48, 0.72, 0], mark, { b: 0 })
        p.box([1.5, 1.05, 0.015], [1.35, 0.75, 0], '#fbf4e4', { b: 0, turn: 0, rot: [0, 0, 0.03] })
        for (let i = 0; i < 13; i++) p.box([0.035 + (i % 3) * 0.02, 0.36, 0.012], [0.82 + i * 0.088, 0.86, 0.01], ink, { b: 0 })
        for (let i = 0; i < 3; i++) p.box([1.0 - i * 0.24, 0.06, 0.012], [1.2 - i * 0.12, 1.62 - i * 0.13, 0.01], ink, { b: 0 })
      })
      // The open box, with two parcels in it.
      p.at([0, top + 5.52, 0], 0.22, () => {
        const [a, h, b] = [2.0, 1.0, 1.7]
        p.box([a - 0.06, 0.5, b - 0.06], [0, 0, 0], '#8a5a30', { ...card, b: 0 })
        for (const [x, z, wide, turn] of [[0, b / 2, a, 0], [0, -b / 2, a, PI], [a / 2, 0, b, PI / 2], [-a / 2, 0, b, -PI / 2]]) p.at([x, 0, z], turn, () => {
          p.box([wide, h, 0.07], [0, 0, 0], kraft, card)
          p.at([0, h - 0.02, 0], [turn % PI ? 1.9 : 1.2, 0, 0], () => p.box([wide - 0.06, 0.78, 0.06], [0, 0, 0], '#e6b57c', card))
        })
        for (const [x, z, s, tone, bow, turn] of [[-0.4, 0.1, 0.95, '#3f86d8', '#ffd24a', 0.3], [0.52, -0.2, 0.72, '#e2503f', '#fbf4e4', -0.4]]) p.at([x, 0.5, z], turn, () => {
          p.box([s, s * 0.95, s], [0, 0, 0], tone, { b: 0.04, rough: 0.5 })
          p.box([s * 0.2, s * 0.96, s * 1.01], [0, 0, 0], bow, { b: 0.02, rough: 0.35 }), p.box([s * 1.01, s * 0.96, s * 0.2], [0, 0, 0], bow, { b: 0.02, rough: 0.35 })
          for (const e of [-1, 1]) p.ring([s * 0.16, s * 0.06], [e * s * 0.15, s * 1.0, 0], bow, { seg: 12, sides: 5, rot: [PI / 2 - 0.4, 0, 0] })
        })
      })
      p.at([0, 0, d / 2], 0, () => {
        doorway(p, 0, { w: 1.5, h: 1.6, tone: orange, frame: '#e6b57c', light: 0, of: 'card' })
        p.box([4.2, 0.1, 1.15], [0, 1.9, 0.52], '#e6b57c', { ...card, rot: [0.05, 0, 0] })
        for (const s of [-1, 1]) p.at([s * 1.9, 0.06, 0.88], 0, () => straw(p, 1.84, orange)), p.ball([0.08, 0.1, 0.08], [s * 1.1, 1.8, 0.7], '#ffe3a4', { seg: 9, ...glow(2.4) }), lampAt(p, s * 1.1, 1.75, 0.8, { power: 0.8, reach: 3, size: 0.09 })
        // Magnets from the fridge.
        p.text('AMAZON', 0.56, [0, 2.06, 0.9], magnets, { fat: 0.21, ...glow(0.22) })
      })
    },
    street(p, { d }) {
      for (const s of [-1, 1]) post(p, s * 1.9, d / 2 + 0.88, 0.1)
      const parcel = (x, y, z, s, turn) => p.at([x, y, z], turn, () => carton(p, s, s * 0.74, s * 0.84, { tape: '#f08a2e', wide: s * 0.2, hang: s * 0.74 }))
      parcel(1.45, 0, d / 2 + 0.45, 0.62, 0.15), parcel(1.5, 0.46, d / 2 + 0.42, 0.42, -0.2), parcel(-1.45, 0, d / 2 + 0.42, 0.5, -0.12)
      solid(p, 1.45, d / 2 + 0.45, 0.65, 0.55), solid(p, -1.45, d / 2 + 0.42, 0.5, 0.45)
    },
  })

  // ---- Confluent: a round tower with two streams around it. Inside, I break clusters on purpose.
  place('confluent', {
    gap: 1.4,
    style: { wall: '#d3def4', dado: '#2f4fa0', floor: ['#c8cfe4', '#aeb8d6'], tiles: 0.55, cap: '#24386e', rail: '#7fd0ea' },
    inside(p, k) {
      const { u, v, turn } = k
      for (const [t, c] of [[0.45, '#5a78c8'], [1.15, '#5a78c8'], [1.85, '#5a78c8']]) set(p, 'server', u(t), 0, v(0.34), { tone: c })
      // This one had a visitor with a hammer.
      p.at([u(2.75), 0.12, v(0.62)], 0.25, () => {
        p.box([1.3, 0.56, 0.52], [0, 0, 0], '#5a78c8', { b: 0.06, rot: [0, 0, 0.12] })
        for (let i = 0; i < 5; i++) p.box([0.14, 0.44, 0.03], [-0.44 + i * 0.22, 0.05 + i * 0.026, 0.26], '#4a4c60', { b: 0.014, rot: [0, 0, 0.12] })
        for (const [x, y] of [[-0.3, 0.3], [0.14, 0.4]]) p.box([0.04, 0.04, 0.015], [x, y, 0.28], '#ff6a4a', { b: 0, ...glow(1.8) })
        for (const [x, y, s] of [[0.2, 0.85, 0.13], [0.36, 1.05, 0.17], [0.2, 1.28, 0.13]]) p.ball([s, s * 0.85, s], [x, y, 0], '#8f8aa4', { seg: 11, rough: 1 })
        for (const [x, z] of [[-0.75, 0.3], [-0.6, 0.5], [0.72, 0.42]]) p.box([0.13, 0.05, 0.09], [x, -0.12, z], '#7a86b0', { b: 0.02, turn: x * 5 })
      })
      solid(p, u(2.75), v(0.62), 1.35, 0.6)
      p.at([u(3.72), 0, v(0.95)], 0.3, () => {
        p.rod([[0, 0.02, 0.42], [0, 0.72, 0]], 0.045, '#c98d55', { sides: 9 })
        p.cyl([0.17, 0.17, 0.5], [-0.25, 0.8, -0.06], '#e2503f', { seg: 18, rot: [0, 0, -PI / 2], b: 0.05 })
        for (const s of [-0.26, 0.2]) p.cyl([0.18, 0.18, 0.06], [s, 0.8, -0.06], gold, { seg: 18, rot: [0, 0, -PI / 2], b: 0.02 })
      })
      // The button.
      roundRug(p, u(2.95), 0, v(2.35), 0.85, ['#24386e', '#7fd0ea', '#d3def4'])
      p.cyl([0.34, 0.3, 0.46], [u(2.95), 0, v(2.35)], gold, { seg: 22, b: 0.05 })
      for (let i = 0; i < 8; i++) p.at([u(2.95), 0.1, v(2.35)], (i * PI) / 4, () => p.box([0.1, 0.24, 0.03], [0, 0, 0.31], ink, { b: 0.012, rot: [0, 0, 0.45] }))
      p.cyl([0.24, 0.24, 0.05], [u(2.95), 0.45, v(2.35)], steel, { seg: 22, b: 0.02, rough: 0.3 })
      p.cyl([0.18, 0.16, 0.12], [u(2.95), 0.48, v(2.35)], '#ff4f3c', { seg: 22, b: 0.05, ...glow(0.5) })
      post(p, u(2.95), v(2.35), 0.36)
      lampAt(p, u(2.95), 0.85, v(2.35), { tone: '#ff6a4a', power: 0.35, reach: 1.7, size: 0.1 })
      // Leader election: three operators, one crown.
      for (const [i, [h, c]] of [[0.24, '#7fd0ea'], [0.42, gold], [0.16, '#e0859a']].entries()) {
        const [x, z] = [u(0.5), v(1.72 + i * 0.68)]
        p.box([0.62, h, 0.6], [x, 0, z], cream, { b: 0.06 })
        p.at([x, h, z], turn, () => {
          p.text(String([2, 1, 3][i]), 0.13, [0, -h + 0.05, 0.315], ink, { fat: 0.2 })
          p.lathe([[0, 0], [0.13, 0], [0.16, 0.06], [0.13, 0.22], [0, 0.26]], [0, 0, 0], c, { seg: 16, rough: 0.35 })
          p.ball([0.15, 0.14, 0.14], [0, 0.36, 0], cream, { seg: 14 })
          for (const s of [-1, 1]) p.ball([0.018, 0.026, 0.01], [s * 0.05, 0.375, 0.135], ink, { seg: 7 })
          if (i === 1) {
            p.cyl([0.1, 0.12, 0.07], [0, 0.47, 0], gold, { seg: 14, b: 0.01, rough: 0.3 })
            for (let j = 0; j < 6; j++) p.ball(0.024, [Math.cos(j * 1.047) * 0.115, 0.56, Math.sin(j * 1.047) * 0.115], '#ffe08a', { seg: 7, ...glow(0.5) })
          }
        })
      }
      solid(p, u(0.5), v(2.4), 0.62, 2.0)
      // Node pools: every block in its place, no room wasted.
      p.at([u(3.95), 0, v(3.3)], turn + PI, () => {
        p.box([1.0, 0.08, 0.5], [0, 0, 0], wood, { b: 0.03 })
        for (const s of [-1, 1]) p.box([0.07, 0.8, 0.5], [s * 0.47, 0, 0], wood, { b: 0.03 })
        const c = ['#ee9038', '#4fb8d8', '#5f9a62', '#e0859a', gold, '#8a6ab0']
        for (const [x, y, w, h, i] of [[-0.31, 0, 1, 2, 0], [-0.1, 0, 1, 1, 1], [0.21, 0, 2, 1, 2], [0, 1, 2, 1, 3], [0.31, 1, 1, 2, 4], [-0.205, 2, 2, 1, 5]]) p.box([w * 0.2, h * 0.2, 0.36], [x, 0.09 + y * 0.21, 0], c[i], { b: 0.035, rough: 0.35 })
      })
      solid(p, u(3.95), v(3.3), 0.5, 1.0)
      backWall(p, k, () => {
        // Streams in glass tubes, all the way to the corner.
        for (const [y, c] of [[1.62, '#7fd0ea'], [1.82, '#a5e8c0']]) {
          p.rod([[u(0.1), y, 0.12], [u(k.long - 0.1), y, 0.12]], 0.055, '#8fa8dc', { sides: 9, rough: 0.2 })
          for (let i = 0; i < 14; i++) p.ball(0.062, [u(0.25 + i * 0.33 + (y > 1.7 ? 0.14 : 0)), y, 0.13], c, { seg: 9, ...glow(1.3) })
        }
        chart(p, u(3.9), 0.92, 0.8, 0.5, '#7fd0ea', [0.95, 0.94, 0.9, 0.5, 0.2, 0.08, 0.06])
      })
      sideWall(p, k, () => { for (const [y, c] of [[1.62, '#7fd0ea'], [1.82, '#a5e8c0']]) { p.rod([[-k.deep / 2 + 0.1, y, 0.12], [k.deep / 2 - 0.1, y, 0.12]], 0.055, '#8fa8dc', { sides: 9, rough: 0.2 }); for (let i = 0; i < 12; i++) p.ball(0.062, [-k.deep / 2 + 0.3 + i * 0.36, y, 0.13], c, { seg: 9, ...glow(1.3) }) } })
      set(p, 'plant', u(0.4), 0, v(4.25), { tone: '#4fb8d8' })
      k.guest(p, u(2.2), v(1.75), 0.6, { outfit: 'helmet', talk: 1, say: 'Press the red button if you like. The cluster comes back stronger.' })
    },
    outside(p, k) {
      // Rings on a stick, the biggest one below, with a marble run around them. Its two streams flow together at the bottom.
      const { w, d } = k, navy = '#2f62c8', pale = '#fbf0d8'
      p.box([w, top, d], [0, 0, 0], navy, { b: 0.2, ...painted })
      p.box([w + 0.12, 0.24, d + 0.12], [0, 0, 0], bare, { b: 0.08, ...timber })
      p.box([w + 0.12, 0.2, d + 0.12], [0, top - 0.04, 0], bare, { b: 0.08, ...timber })
      faces(p, w, d, k.far, (long, front) => {
        for (const x of front ? [-1.85, 1.85] : [-1.6, -0.5, 0.6, 1.7]) hole(p, cuts.circle(0.36), [x, 1.12], { rim: '#ffc62e', wide: 0.12, deep: 0.1, ...painted })
      })
      const y = top + 0.16, tones = ['#e2483f', '#f5862e', '#ffc62e', '#58b44f', '#3fa8e0', '#6a5fd0', '#e0689a']
      for (const [i, tone] of tones.entries()) {
        const r = 1.92 - i * 0.155
        p.cyl([r - 0.32, r - 0.32, 0.12], [0, y + i * 0.74 - 0.02, 0], '#ffdc9a', { seg: 26, b: 0, ...glow(0.7) })
        p.cyl([r, r, 0.66], [0.03 * Math.sin(i * 2), y + i * 0.74 + 0.08, 0.03 * Math.cos(i * 3)], tone, { seg: 34, b: 0.28, rough: 0.22 })
      }
      p.cyl([0.2, 0.18, 0.4], [0, y + 5.2, 0], bare, { seg: 14, b: 0.03, ...timber })
      p.ball(0.5, [0, y + 5.85, 0], '#e2483f', { seg: 24, rough: 0.2 })
      for (const [i, tone] of ['#ffd24a', '#7fd4f4'].entries()) {
        p.strip(Array.from({ length: 72 }, (_, k) => chute(i, 1 - k / 71)), [[-0.2, 0.16], [-0.14, 0.05], [0, 0], [0.14, 0.05], [0.2, 0.16], [0.25, 0.16], [0.18, 0.01], [0, -0.05], [-0.18, 0.01], [-0.25, 0.16], [-0.2, 0.16]], tone, { rough: 0.22 })
        // Pegs that hold it.
        for (let k = 1; k < 9; k++) { const [x, h, z] = chute(i, k / 9), far = Math.hypot(x, z); p.rod([[x * 1.06, h - 0.1, z * 1.06], [(x / far) * 0.9, h - 0.1, (z / far) * 0.9]], 0.05, bare, { sides: 6, ...timber }) }
      }
      p.at([0, 0, d / 2], 0, () => {
        doorway(p, 0, { w: 1.4, h: 1.6, tone: '#3fa8e0', frame: pale, light: 0 })
        p.box([4.4, 0.18, 1.0], [0, 1.86, 0.45], pale, { b: 0.06, ...painted })
        p.text('CONFLUENT', 0.42, [0, 2.05, 0.8], magnets, { fat: 0.21, ...glow(0.22) })
        for (const s of [-1, 1]) p.ball([0.08, 0.1, 0.08], [s * 1.0, 1.82, 0.62], '#ffe3a4', { seg: 9, ...glow(2.4) }), lampAt(p, s * 1.0, 1.75, 0.75, { power: 0.8, reach: 3, size: 0.09 })
      })
    },
    street(p, { d }) {
      for (const s of [-1, 1]) plant(p, s * 1.4, 0, d / 2 + 0.42, { size: 1.25, pot: '#4f78c8' })
    },
  })

  // ---- PCL: a half-built house next to a crane. The site office is in the ground floor.
  place('pcl', {
    style: { wall: '#ecd4ae', dado: null, floor: ['#cfc4ba', '#c2b7ae'], tiles: 0.9, cap: '#e8a93c', rail: '#a8683c' },
    inside(p, k) {
      const { u, v, turn } = k
      // Studs in the walls: nobody has painted here yet.
      backWall(p, k, () => { for (let i = 0; i < 9; i++) p.box([0.09, TALL - 0.1, 0.06], [u(0.15 + i * 0.63), 0, 0.01], '#c98d55', { b: 0.02 }) })
      sideWall(p, k, () => {
        for (let i = 0; i < 8; i++) p.box([0.09, TALL - 0.1, 0.06], [-k.deep / 2 + 0.15 + i * 0.64, 0, 0.01], '#c98d55', { b: 0.02 })
        // Hard hats on hooks, and two vests.
        p.box([1.9, 0.09, 0.08], [0.95, 1.45, 0.06], wood, { b: 0.03 })
        for (const [i, c] of ['#f2b52f', '#fff8e8', '#e8703a', '#4f86a8'].entries()) p.lathe([[0.2, 0], [0.2, 0.025], [0.155, 0.03], [0.14, 0.12], [0.07, 0.18], [0, 0.19]], [0.25 + i * 0.46, 1.27, 0.24], c, { seg: 18, rough: 0.35 })
        for (const x of [0.5, 1.4]) p.box([0.34, 0.42, 0.06], [x, 0.74, 0.08], '#f58a2f', { b: 0.028 }), p.box([0.35, 0.05, 0.065], [x, 0.88, 0.08], '#ffe08a', { b: 0.02, ...glow(0.3) })
      })
      // The plan table: a blue sheet, and the house as it will be one day.
      p.box([1.7, 0.09, 0.95], [u(2.6), 0.5, v(2.3)], '#c98d55', { b: 0.036 })
      for (const s of [-1, 1]) for (const e of [-1, 1]) line(p, [[u(2.6) + s * 0.7, 0.5, v(2.3)], [u(2.6) + s * 0.74, 0.02, v(2.3) + e * 0.36]], 0.035, '#a8683c', { sides: 7 })
      solid(p, u(2.6), v(2.3), 1.7, 0.95)
      p.box([1.0, 0.012, 0.7], [u(2.32), 0.59, v(2.3)], '#3f6fc0', { b: 0 })
      for (const [a, b, w, h] of [[0, 0, 0.7, 0.02], [0, 0.24, 0.7, 0.02], [0, -0.22, 0.7, 0.02], [-0.34, 0, 0.02, 0.46], [0.34, 0, 0.02, 0.46], [0.08, 0.12, 0.02, 0.24]]) p.box([w, 0.006, h], [u(2.32) + a, 0.602, v(2.3) + b], '#dcecff', { b: 0, ...glow(0.1) })
      p.rod([[u(2.32) - 0.5, 0.62, v(2.3) - 0.35], [u(2.32) - 0.5, 0.62, v(2.3) + 0.35]], 0.035, '#f4f8ff', { sides: 8 })
      for (const [y, s] of [[0.59, 0.4], [0.75, 0.4], [0.91, 0.32]]) p.box([s, 0.14, s], [u(3.18), y, v(2.3)], '#f4ead8', { b: 0.03 }), p.box([s + 0.05, 0.03, s + 0.05], [u(3.18), y + 0.13, v(2.3)], '#e8a93c', { b: 0.012 })
      // Shares for everyone: the platform I built, with coins next to it.
      set(p, 'desk', u(1.2), 0, v(0.38), { tone: '#e8a93c' })
      p.at([u(1.2), 0.565, v(0.3)], 0, () => {
        p.cyl([0.12, 0.1, 0.03], [0, 0, 0], ink, { seg: 12 })
        p.box([0.05, 0.12, 0.05], [0, 0, 0], ink, { b: 0 })
        p.at([0, 0.14, 0], 0, () => chart(p, 0, 0, 0.72, 0.42, '#ffd27a'))
        for (const [x, n] of [[0.48, 5], [0.58, 3], [0.38, 2]]) for (let i = 0; i < n; i++) p.cyl([0.045, 0.045, 0.024], [x, i * 0.025, 0.14 + (x > 0.5 ? 0.06 : 0)], gold, { seg: 14, b: 0.008, rough: 0.3 })
      })
      set(p, 'stool', u(1.2), 0, v(1.02), { tone: '#4f86a8' })
      // The answer desk: ask it about the rules, day or night.
      p.box([0.95, 0.5, 0.5], [u(3.3), 0, v(0.45)], '#4f86a8', { b: 0.05 })
      p.box([1.05, 0.08, 0.6], [u(3.3), 0.49, v(0.45)], cream, { b: 0.036 })
      solid(p, u(3.3), v(0.45), 1.0, 0.55)
      p.at([u(3.3), 0.57, v(0.45)], 0, () => {
        p.box([0.34, 0.28, 0.26], [0, 0, 0], cream, { b: 0.09, rough: 0.35 })
        p.box([0.26, 0.15, 0.02], [0, 0.07, 0.125], ink, { b: 0.008 })
        for (const s of [-1, 1]) p.ball([0.022, 0.03, 0.01], [s * 0.055, 0.145, 0.14], '#8fe4ff', { seg: 8, ...glow(1.8) })
        p.box([0.52, 0.34, 0.06], [0.34, 0.38, 0], '#fffaf0', { b: 0.028 })
        p.prism([[-0.06, 0], [0.06, 0.02], [-0.08, -0.12]].reverse(), 0.05, [0.2, 0.4, 0], '#fffaf0', { b: 0 })
        for (const [i, w] of [0.34, 0.26, 0.3].entries()) p.box([w, 0.03, 0.01], [0.34 - (0.34 - w) / 2, 0.61 - i * 0.075, 0.035], '#4f86a8', { b: 0 })
      })
      // Tools and stuff.
      p.at([u(0.45), 0, v(3.4)], turn, () => {
        p.box([0.56, 0.26, 0.3], [0, 0, 0], '#d8503f', { b: 0.05 })
        p.rod([[-0.2, 0.26, 0], [-0.2, 0.38, 0], [0.2, 0.38, 0], [0.2, 0.26, 0]], 0.022, ink, { sides: 7 })
        p.box([0.1, 0.06, 0.02], [0, 0.17, 0.15], gold, { b: 0.008 })
      })
      solid(p, u(0.45), v(3.4), 0.32, 0.56)
      for (let i = 0; i < 4; i++) p.box([0.2, 0.06, 1.5], [u(0.45 + (i % 2) * 0.22), 0.0 + Math.floor(i / 2) * 0.065, v(1.6)], i % 3 ? '#d6a066' : '#c98d55', { b: 0.015 })
      solid(p, u(0.55), v(1.6), 0.5, 1.5)
      for (const [t, s] of [[4.75, 0.45], [4.62, 1.02]]) p.box([0.52, 0.2, 0.36], [u(t), 0, v(s)], '#d8d0c4', { b: 0.09, rough: 1, turn: t * 3 }), p.box([0.5, 0.19, 0.34], [u(t), 0.19, v(s)], '#cabfb2', { b: 0.09, rough: 1, turn: t }), post(p, u(t), v(s), 0.27)
      k.guest(p, u(2.4), v(1.45), 0, { outfit: 'helmet', say: 'The top floor comes next. For now the sky is the roof.' })
      k.guest(p, u(3.7), v(3.05), PI + 0.4, { outfit: 'helmet', talk: 1 })
    },
    outside(p, k) {
      // Plastic bricks. The ground floor is done, and the next one has only two walls so far.
      const { w, d } = k, yellow = '#ffc62e', red = '#e2483f', blue = '#3f86d8', white = '#f4f0e6'
      p.box([w, top, d], [0, 0, 0], yellow, brick)
      p.box([w + 0.02, 0.48, d + 0.02], [0, 0, 0], red, brick)
      faces(p, w, d, k.far, (long, front) => {
        if (front) {
          doorway(p, k.door, { tone: blue, frame: white, light: -1, of: 'plastic' })
          win(p, -0.8, 0.7, 1.5, 0.9, { frame: white, lit: true })
        } else for (const x of [-1.4, 0.7]) win(p, x, 0.7, 1.0, 0.9, { frame: white, lit: true })
      })
      knobs(p, w + 0.1, d + 0.1, top, '#b4bccb')
      const y = top + 0.17, tones = [red, white, yellow, blue, '#58b44f']
      for (let j = 0; j < 4; j++) {
        for (let i = 0; i < 3 - (j > 1) - (j > 2); i++) toyBrick(p, [-w / 2 + 0.95 + i * 1.68 + (j % 2) * 0.42, y + j * 0.48, -d / 2 + 0.46], tones[(i * 2 + j) % 5])
        for (let i = 0; i < 2 - (j > 2); i++) toyBrick(p, [-w / 2 + 0.46, y + j * 0.48, -d / 2 + 1.75 + i * 1.68 - (j % 2) * 0.42], tones[(i + j * 2 + 1) % 5], { turn: PI / 2 })
      }
      // Loose bricks that wait for their turn.
      for (const [x, z, h, turn, tone, long] of [[1.6, 1.5, 0, 0.5, red, 4], [1.75, 1.55, 0.48, 0.2, blue, 2], [0.2, 1.9, 0, -0.3, '#58b44f', 2], [2.1, -0.4, 0, 1.2, white, 3], [0.5, 0.1, 0, 0.9, yellow, 4]]) toyBrick(p, [x, y + h, z], tone, { turn, long })
      // Work lamps on the top floor.
      for (const [x, z] of [[-1.5, 1.9], [1.6, -1.7]]) {
        for (const e of [0, 2.1, 4.2]) line(p, [[x, y + 0.7, z], [x + Math.cos(e) * 0.26, y + 0.1, z + Math.sin(e) * 0.26]], 0.03, blue)
        p.box([0.4, 0.3, 0.16], [x, y + 0.62, z], red, { b: 0.05, turn: 0.6, rough: 0.3 })
        p.box([0.3, 0.2, 0.02], [x + 0.047, y + 0.67, z + 0.07], '#fff0c0', { b: 0, turn: 0.6, ...glow(2) })
      }
      // Scaffolding on the side you see: wooden sticks through round joints.
      p.at([w / 2 + 0.45, 0, 0], 0, () => {
        const dowel = (points) => line(p, points, 0.05, bare, { sides: 7, ...timber }), high = [0.6, 1.75, 2.95]
        for (const z of [-1.9, 0, 1.9]) for (const x of [-0.24, 0.24]) {
          dowel([[x, 0.05, z], [x, 3.4, z]])
          for (const [i, h] of high.entries()) p.cyl([0.13, 0.13, 0.14], [x, h - 0.07, z], [red, blue, '#58b44f'][i], { seg: 12, b: 0.03, ...painted })
        }
        for (const h of high) for (const x of [-0.24, 0.24]) dowel([[x, h, -1.9], [x, h, 1.9]])
        for (const h of [0.68, 1.83]) p.box([0.6, 0.07, 4.0], [0, h, 0], '#58b44f', { b: 0.03, ...painted })
      })
    },
    street(p, { w, d }) {
      solid(p, w / 2 + 0.45, 0, 0.66, 4.0)
    },
  })

  // ---- Piko: my own office, built with my own hands. Remote work.
  place('piko', {
    style: { wall: '#e6d4f0', dado: '#8a62c0', floor: ['#d6a36c', '#c98f58'], cap: '#4a3478', rail: '#f2c050' },
    inside(p, k) {
      const { u, v, turn } = k, violet = '#8a68d0'
      // A desk made of two crates and one long board.
      p.at([u(0.42), 0, v(1.75)], turn, () => {
        for (const x of [-0.72, 0.72]) for (let i = 0; i < 4; i++) p.box([0.5, 0.1, 0.5], [x, 0.02 + i * 0.12, 0], i % 2 ? '#c98d55' : '#d6a066', { b: 0.03 })
        p.box([2.2, 0.08, 0.66], [0, 0.5, 0], '#e8c08a', { b: 0.036 })
        // The team on a call: nine small faces.
        p.cyl([0.14, 0.12, 0.03], [0, 0.58, -0.12], ink, { seg: 14 })
        p.box([0.05, 0.12, 0.05], [0, 0.58, -0.14], ink, { b: 0 })
        p.box([0.92, 0.56, 0.06], [0, 0.68, -0.14], ink, { b: 0.028, rough: 0.3 })
        for (let i = 0; i < 9; i++) {
          const [x, y] = [-0.28 + (i % 3) * 0.28, 0.72 + Math.floor(i / 3) * 0.165]
          p.box([0.25, 0.145, 0.012], [x, y, -0.105], ['#7fb0d8', '#f0c060', '#9fd0a8', '#e8a0b0'][(i * 5) % 4], { b: 0, ...glow(0.5) })
          p.ball([0.04, 0.045, 0.01], [x, y + 0.08, -0.094], ['#f6cda6', '#d99b6c', '#8a5532'][i % 3], { seg: 9, ...glow(0.3) })
          p.box([0.11, 0.04, 0.01], [x, y, -0.094], [violet, '#c8503f', '#3f78a8'][(i * 2) % 3], { b: 0.004, ...glow(0.2) })
        }
        p.box([0.42, 0.03, 0.15], [0, 0.58, 0.16], cream, { b: 0.012 })
      })
      solid(p, u(0.42), v(1.75), 0.66, 2.2)
      set(p, 'tablelamp', u(0.36), 0.58, v(2.62), { tone: gold, firm: false })
      set(p, 'cups', u(0.5), 0.58, v(0.9), { tone: violet, firm: false })
      lampAt(p, u(0.5), 0.9, v(2.6), { power: 0.6, reach: 2.4, size: 0.14 })
      lampAt(p, u(0.8), 0.95, v(1.7), { tone: '#a8d4ff', power: 0.35, reach: 1.9, size: 0 })
      set(p, 'chair', u(1.1), 0, v(1.75), { turn: turn + PI, tone: violet })
      rug(p, u(2.35), 0, v(2.5), 1.9, 1.6, [violet, cream, '#f2c050'])
      // The wall of tools.
      sideWall(p, k, () => {
        pane(p, 0.55, 1.35, 0.9, 0.55, { curtain: null })
        p.box([1.25, 0.8, 0.05], [-1.35, 0.98, 0.02], '#d6a066', { b: 0.022 })
        line(p, [[-1.75, 1.1, 0.08], [-1.75, 1.5, 0.08]], 0.025, wood), p.box([0.24, 0.1, 0.09], [-1.75, 1.5, 0.08], steel, { b: 0.03, rough: 0.3 })
        p.prism([[-0.22, 0], [0.22, 0.05], [0.22, 0.13], [-0.22, 0.17]], 0.02, [-1.3, 1.42, 0.07], steel, { b: 0.004, rough: 0.3 }), p.box([0.13, 0.17, 0.05], [-1.02, 1.42, 0.07], '#d8503f', { b: 0.02 })
        line(p, [[-1.4, 1.1, 0.08], [-1.4, 1.27, 0.08]], 0.028, gold), line(p, [[-1.4, 1.27, 0.08], [-1.4, 1.36, 0.08]], 0.012, steel)
        p.ring([0.07, 0.022], [-1.1, 1.2, 0.08], steel, { seg: 12, sides: 6, rot: [PI / 2, 0, 0], arc: 5 }), line(p, [[-1.1, 1.12, 0.08], [-1.1, 1.02, 0.08]], 0.022, '#4f86a8')
      })
      // 100 GB a day go in at the top and come out as good ideas.
      p.at([u(2.5), 0, v(0.5)], 0, () => {
        p.box([1.25, 0.82, 0.72], [0, 0.1, 0], '#5fa8b8', { b: 0.1, rough: 0.35 })
        for (const x of [-0.45, 0.45]) p.cyl([0.06, 0.08, 0.12], [x, 0, 0.2], ink, { seg: 10 })
        p.lathe([[0.1, 0], [0.12, 0.08], [0.34, 0.34], [0.36, 0.38], [0.3, 0.38], [0, 0.3]], [-0.28, 0.92, 0], gold, { seg: 20, rough: 0.35 })
        for (let i = 0; i < 9; i++) p.ball(0.055, [-0.28 + Math.cos(i * 2.4) * (0.05 + i * 0.02), 1.28 + (i % 3) * 0.05, Math.sin(i * 2.4) * (0.05 + i * 0.02)], ['#ff8a6a', '#8fe0b0', '#ffd27a', '#8fc8ff'][i % 4], { seg: 8, ...glow(0.7) })
        p.cyl([0.17, 0.17, 0.03], [0.24, 0.6, 0.35], cream, { seg: 20, ...lying, b: 0.01 })
        line(p, [[0.24, 0.6, 0.39], [0.33, 0.7, 0.39]], 0.014, '#d8503f')
        for (const [x, y, r] of [[-0.3, 0.42, 0.17], [-0.05, 0.36, 0.11]]) {
          p.cyl([r, r, 0.05], [x, y, 0.35], '#f2c050', { seg: 18, ...lying, b: 0.015 })
          for (let i = 0; i < 8; i++) p.box([0.05, 0.05, 0.05], [x + Math.cos((i * PI) / 4) * r, y + Math.sin((i * PI) / 4) * r - 0.025, 0.375], '#f2c050', { b: 0.015 })
          p.cyl([r * 0.35, r * 0.35, 0.02], [x, y, 0.4], ink, { seg: 12, ...lying, b: 0 })
        }
        p.rod([[0.62, 0.4, 0], [0.86, 0.4, 0], [0.92, 0.3, 0.1]], 0.09, steel, { sides: 10, rough: 0.35 })
        // Hearts: people liked what it suggested.
        for (const [x, z, s] of [[0.95, 0.3, 1], [1.12, 0.5, 0.8], [0.84, 0.56, 0.7]]) p.at([x, 0.06, z], 0.5, () => { for (const e of [-1, 1]) p.ball([0.055 * s, 0.05 * s, 0.035], [e * 0.038 * s, 0.05 * s, 0], '#f0607a', { seg: 9, ...glow(0.4) }); p.prism([[-0.085 * s, 0.045 * s], [0, -0.05 * s], [0.085 * s, 0.045 * s]], 0.05, [0, 0, 0], '#f0607a', { b: 0.01, ...glow(0.4) }) })
      })
      solid(p, u(2.5), v(0.5), 1.25, 0.8)
      backWall(p, k, () => (chart(p, u(3.85), 1.1, 0.72, 0.5, '#ffd27a'), picture(p, u(0.85), 1.2, 0.5, 0.44, 2)))
      // Still building: a plank on two trestles, sawdust and a saw.
      p.at([u(4.05), 0, v(1.75)], PI / 2, () => {
        for (const x of [-0.4, 0.4]) for (const e of [-1, 1]) line(p, [[x, 0.42, 0], [x, 0.02, e * 0.2]], 0.032, '#c98d55', { sides: 7 })
        p.box([1.2, 0.07, 0.26], [0, 0.42, 0], '#e8c08a', { b: 0.028 })
        p.cyl([0.05, 0.05, 0.1], [0.4, 0.49, 0], '#d8503f', { seg: 10 })
      })
      solid(p, u(4.05), v(1.75), 0.45, 1.1)
      set(p, 'armchair', u(0.55), 0, v(3.7), { turn: turn - 0.35, tone: '#f2c050' })
      set(p, 'plant', u(0.35), 0, v(4.4), { tone: violet })
      set(p, 'parcel', u(4.35), 0, v(3.2), { tone: violet, turn: 0.3 })
      k.guest(p, u(0.58), v(3.7), turn - 0.35, { sit: 0.4, outfit: 'bun', say: 'I came for the office tour. This is the whole tour.' })
    },
    outside(p, k) {
      // Wooden sticks from ice lollies, some of them painted, glued side by side. Higher on the left.
      const { w, d } = k, violet = '#8a63dc', r = random(31), dyed = () => [violet, '#a585ec', violet, bare, '#7750cc'][Math.floor(r() * 5)]
      p.prism([[-w / 2 + 0.05, 0], [w / 2 - 0.05, 0], [w / 2 - 0.05, 2.55], [-w / 2 + 0.05, 3.8]], d - 0.1, [0, 0, 0], '#5b3f8a', { b: 0, rough: 0.8 })
      const upright = (x, z, high, turn) => p.at([x, 0, z], turn, () => stick(p, [0, high / 2, 0], high, { wide: 0.43, thick: 0.08, rot: [0, PI / 2, PI / 2 + (r() - 0.5) * 0.03], tone: dyed(), of: 'painted' }))
      const lean = Math.atan2(1.3, w), long = Math.hypot(w, 1.3) + 0.5, slope = (x) => 2.72 + ((w / 2 - x) / w) * 1.3
      for (let i = 0; i < 12; i++) { const x = -w / 2 + 0.22 + i * 0.433; upright(x, d / 2 - 0.02, slope(x) + r() * 0.1, 0) }
      for (let i = 0; i < 12; i++) upright((-k.far * w) / 2 + k.far * 0.02, -d / 2 + 0.2 + i * 0.418, 2.66 + r() * 0.12, PI / 2)
      p.at([0, 0, d / 2], 0, () => {
        for (const [y, tone] of [[0.24, bare], [2.34, '#ffc62e']]) stick(p, [0, y, 0.05], w + 0.3, { wide: 0.36, thick: 0.08, rot: [PI / 2, 0, 0], tone, of: 'painted' })
        doorway(p, k.door, { tone: '#ffc62e', light: 1 })
        // The window with my desk in it.
        p.box([2.2, 1.12, 0.05], [-1.0, 0.72, 0.0], '#ffd596', { b: 0, low: 0.75, ...glow(0.55) })
        for (const s of [-1, 1]) p.box([0.13, 1.3, 0.2], [-1.0 + s * 1.12, 0.64, 0.05], cream, { b: 0.05 })
        p.box([2.5, 0.13, 0.22], [-1.0, 1.82, 0.05], cream, { b: 0.055 })
        p.box([2.6, 0.12, 0.36], [-1.0, 0.62, 0.1], cream, { b: 0.05 })
        p.box([0.7, 0.44, 0.05], [-1.05, 0.98, 0.08], ink, { b: 0.02 }), p.box([0.6, 0.34, 0.012], [-1.05, 1.03, 0.108], '#5fc0e0', { b: 0, ...glow(0.8) })
        for (const [i, wide] of [0.3, 0.42, 0.24].entries()) p.box([wide, 0.03, 0.01], [-1.3 + wide / 2, 1.28 - i * 0.08, 0.117], i % 2 ? '#ffe08a' : '#fff', { b: 0, ...glow(0.8) })
        p.box([0.08, 0.26, 0.05], [-1.05, 0.73, 0.08], ink, { b: 0 })
        p.ball([0.15, 0.16, 0.12], [-1.78, 1.0, 0.13], leaf, { seg: 11, tip: fresh, rough: 1 }), p.cyl([0.08, 0.1, 0.16], [-1.78, 0.74, 0.13], '#e8703a', { seg: 11 })
        line(p, [[-0.32, 0.75, 0.13], [-0.18, 1.12, 0.13], [-0.4, 1.36, 0.14]], 0.022, '#d8503f'), p.lathe([[0.14, 0], [0.05, 0.14], [0, 0.15]], [-0.44, 1.24, 0.14], '#d8503f', { seg: 14 })
        // The name hangs from the edge of the roof and follows its slope.
        for (const x of [0.05, 1.45]) line(p, [[x, 3.12 - x * 0.25, 0.3], [x, 2.86 - x * 0.25, 0.38]], 0.024, ink)
        p.text('PIKO', 0.62, [0.75, 2.3, 0.4], magnets, { fat: 0.23, rot: [0, 0, -lean], ...glow(0.22) })
      })
      p.at([(-k.far * w) / 2, 0, 0], PI / 2, () => {
        for (const y of [0.24, 2.2]) stick(p, [0, y, 0.05], d + 0.3, { wide: 0.36, thick: 0.08, rot: [PI / 2, 0, 0], tone: y > 1 ? '#ffc62e' : bare, of: 'painted' })
        for (const x of [-1.2, 1.1]) win(p, x, 0.75, 0.85, 0.85, { lit: true, box: true })
      })
      // The roof: two rows of longer sticks that run downhill, the upper row over the lower one.
      for (const [row, from] of [[0, 0.24], [1, -0.24]]) for (let i = 0; i < 12; i++) {
        const u = from * long + (r() - 0.5) * 0.16
        stick(p, [u * Math.cos(lean), 3.37 + row * 0.07 - u * Math.sin(lean), -d / 2 - 0.12 + (i * (d + 0.24)) / 11], long * 0.56, { wide: 0.5, thick: 0.08, turn: (r() - 0.5) * 0.04, rot: [0, 0, -lean], tone: ['#ffc62e', bare, '#ffd45e', '#edc793'][Math.floor(r() * 4)], of: 'painted' })
      }
      // The dish on the roof, a bottle cap on a straw: this job was remote.
      p.at([-1.3, 3.72, -0.5], 0.7, () => {
        straw(p, 0.8, '#e2483f', 0.12)
        p.lathe([[0, 0], [0.32, 0.05], [0.62, 0.2], [0.78, 0.38], [0.74, 0.4], [0.55, 0.24], [0, 0.07]], [0, 0.72, 0.0], '#f4f0e6', { seg: 28, rot: [0.75, 0, 0], rough: 0.25 })
        line(p, [[0, 0.85, 0.1], [0, 1.25, 0.62]], 0.04, '#3fa8e0'), p.ball(0.13, [0, 1.27, 0.65], '#ff7a5a', { seg: 12, ...glow(0.9) })
      })
    },
    street(p, { d, door }) {
      p.at([door - 0.95, 0, d / 2 + 0.38], 0.3, () => {
        // Paint that is still wet.
        for (const [x, c] of [[0, '#f2b83c'], [0.3, '#8f6fd8']]) p.cyl([0.13, 0.13, 0.24], [x, 0, 0], steel, { seg: 16, rough: 0.35, b: 0.02 }), p.cyl([0.115, 0.115, 0.02], [x, 0.232, 0], c, { seg: 16, b: 0 })
        p.box([0.05, 0.03, 0.34], [0.05, 0.25, 0.02], wood, { b: 0.013, turn: 0.5 })
      })
    },
  })

  // ---- The Kafka library: a house made of giant books. My two pull requests lie open inside.
  place('kafka', {
    style: { wall: '#f2dcc0', dado: '#8a3f5a', floor: ['#c98d55', '#bd8049'], cap: '#5b2f42', rail: '#eab243' },
    inside(p, k) {
      const { u, v, turn } = k, rose = '#c84f7a'
      for (const t of [0.95, 2.02, 3.09, 4.16]) set(p, 'shelf', u(t), 0, v(0.18), { tone: rose })
      for (const t of [1.0, 2.07]) set(p, 'shelf', u(0.18), 0, v(t), { turn, tone: '#3f98a4' })
      // The ladder on its rail.
      p.at([u(2.55), 0, v(0.58)], 0, () => {
        for (const s of [-1, 1]) line(p, [[s * 0.19, 0.03, 0.12], [s * 0.19, 1.75, -0.2]], 0.032, '#e0b074', { sides: 8 })
        for (let i = 0; i < 6; i++) line(p, [[-0.19, 0.22 + i * 0.27, 0.08 - i * 0.05], [0.19, 0.22 + i * 0.27, 0.08 - i * 0.05]], 0.024, '#e0b074')
      })
      backWall(p, k, () => p.rod([[u(0.4), 1.86, 0.32], [u(4.75), 1.86, 0.32]], 0.025, gold, { sides: 8, rough: 0.35 }))
      // A log: one long row of books, always added at the end. The arrow is where you read.
      rug(p, u(2.55), 0, v(2.25), 3.5, 1.7, [rose, '#f2dcc0', '#8a3f5a'])
      p.box([2.9, 0.09, 0.72], [u(2.55), 0.46, v(2.25)], '#a8683c', { b: 0.04 })
      for (const s of [-1, 1]) for (const e of [-1, 1]) p.cyl([0.04, 0.055, 0.46], [u(2.55) + s * 1.3, 0, v(2.25) + e * 0.25], wood, { seg: 10 })
      solid(p, u(2.55), v(2.25), 2.9, 0.75)
      p.box([2.6, 0.05, 0.3], [u(2.55), 0.55, v(2.12)], '#5b3826', { b: 0.02 })
      const tones = ['#c84f7a', '#3f98a4', '#eab243', '#5f86c8', '#e8803f', '#6aa868']
      for (let i = 0; i < 17; i++) p.box([0.115, 0.3, 0.22], [u(1.38 + i * 0.14), 0.6, v(2.12)], tones[(i * 5) % 6], { b: 0.022 }), p.box([0.07, 0.05, 0.01], [u(1.38 + i * 0.14), 0.79, v(2.235)], cream, { b: 0 })
      p.prism([[-0.09, 0.1], [0, -0.05], [0.09, 0.1]], 0.06, [u(3.2), 1.02, v(2.12)], '#ff8a5a', { b: 0.012, ...glow(1.4) })
      lampAt(p, u(3.2), 1.05, v(2.2), { tone: '#ff9a6a', power: 0.25, reach: 1.4, size: 0.08 })
      // Lamps with green shades.
      for (const t of [1.35, 3.75]) {
        p.cyl([0.08, 0.06, 0.03], [u(t), 0.55, v(2.45)], gold, { seg: 12, rough: 0.3 })
        line(p, [[u(t), 0.56, v(2.45)], [u(t), 0.8, v(2.45)]], 0.014, gold)
        p.box([0.3, 0.11, 0.14], [u(t), 0.78, v(2.45)], '#4fae74', { b: 0.05, ...glow(0.45) })
        lampAt(p, u(t), 0.9, v(2.5), { power: 0.55, reach: 2.2, size: 0.12 })
      }
      for (const t of [1.7, 2.6, 3.5]) set(p, 'stool', u(t), 0, v(2.98), { tone: '#3f98a4' })
      // PR 22831 and PR 22667, on stands with their own light.
      for (const [t, s, a, word, c] of [[5.35, 0.75, 0, '22831', rose], [5.35, 1.95, 0, '22667', '#3f98a4']]) {
        p.at([u(t), 0, v(s)], a, () => {
          p.cyl([0.24, 0.17, 0.07], [0, 0, 0], '#8a5233', { seg: 18, b: 0.03 })
          p.cyl([0.06, 0.05, 0.62], [0, 0.05, 0], '#8a5233', { seg: 12 })
          p.box([0.72, 0.05, 0.46], [0, 0.64, 0.02], '#8a5233', { b: 0.02, rot: [0.42, 0, 0] })
          openBook(p, 0, 0.7, 0.02, 0.62, c, 0, 0.42)
          p.box([0.72, 0.2, 0.05], [0, 0.4, 0.24], cream, { b: 0.022 })
          p.text(word, 0.115, [0, 0.445, 0.275], c, { fat: 0.2 })
          post(p, 0, 0, 0.32)
          lampAt(p, 0, 1.5, 0.2, { power: 0.6, reach: 1.8, size: 0 })
        })
      }
      set(p, 'armchair', u(0.55), 0, v(3.25), { turn: turn - 0.3, tone: rose })
      set(p, 'lamp', u(0.35), 0, v(3.95))
      lampAt(p, u(0.45), 1.05, v(3.9), { power: 0.7, reach: 2.6, size: 0.2 })
      set(p, 'plant', u(5.75), 0, v(3.0), { tone: '#eab243' })
      sideWall(p, k, () => (picture(p, -0.95, 1.1, 0.5, 0.44, 2), clock(p, -0.15, 1.6, 0.2, '#eab243')))
      k.guest(p, u(0.58), v(3.25), turn - 0.3, { sit: 0.4, outfit: 'glasses', say: 'Shh. Someone is reading from the latest offset.' })
      k.guest(p, u(3.15), v(1.42), 0, { outfit: 'seller', say: 'New books go at the end of the row. Always at the end.' })
    },
    outside(p, k) {
      const { w, d } = k
      // One real book: pages, two covers bound in cloth, and a round back that faces the street.
      const book = (y, a, h, b, cover, edge, turn) => p.at([0, y, 0], turn, () => {
        p.box([a - 0.34, h - 0.2, b - 0.3], [0, 0.1, -0.1], '#fbf0d4', { b: 0.03, rough: 0.85 })
        for (let q = 0.2; q < h - 0.18; q += 0.11) p.box([a - 0.31, 0.025, b - 0.27], [0, q, -0.1], '#dcc99c', { b: 0 })
        p.of('felt', () => {
          for (const s of [0, h - 0.15]) p.box([a, 0.16, b], [0, s, 0], cover, { b: 0.05, rough: 0.7 })
          p.box([a, h, 0.4], [0, 0, b / 2 - 0.2], cover, { b: 0.16, rough: 0.7 })
        })
        for (const s of [-1, 1]) for (const e of [0.34, 0.54]) p.box([0.07, h + 0.02, 0.43], [s * (a / 2 - e), -0.01, b / 2 - 0.2], edge, { b: 0.03, rough: 0.25 })
      })
      book(0, w + 0.1, top + 0.1, d + 0.06, '#e0487c', gold, 0)
      book(top + 0.1, w - 0.5, 0.95, d - 0.3, '#2f9fae', '#ffe0a0', 0.06)
      book(top + 1.05, w - 1.1, 0.66, d - 0.55, '#ffc02e', '#e2483f', -0.09)
      p.at([0, top + 0.1, 0], 0.06, () => p.text('KAFKA', 0.52, [0, 0.21, d / 2 - 0.1], '#fff4da', { fat: 0.21, ...glow(0.35) }))
      // Somebody left a book open on top, with their glasses on it, and a pencil to mark the page.
      p.at([0, top + 1.72, 0], -0.05, () => {
        for (const s of [-1, 1]) {
          p.box([2.5, 0.12, 3.3], [s * 1.18, 0.18, 0], '#8a5fd0', { b: 0.05, rot: [0, 0, s * 0.2], of: 'felt', rough: 0.7 })
          for (let i = 0; i < 3; i++) p.box([2.34 - i * 0.05, 0.1, 3.06 - i * 0.05], [s * (1.14 - i * 0.01), 0.28 + i * 0.08, 0], i % 2 ? '#e8dcc0' : '#fbf3df', { b: 0.045, rough: 0.85, rot: [0, 0, s * (0.2 - i * 0.02)] })
          for (let i = 0; i < 8; i++) { const wide = i % 4 === 3 ? 1.0 : 1.7; p.box([wide, 0.02, 0.09], [s * 1.12 - (1.7 - wide) / 2, 0.545 + (s > 0 ? -1 : 1) * 0.16 * ((1.7 - wide) / 2), -1.2 + i * 0.34], '#a8a0b8', { b: 0, rot: [0, 0, s * 0.165] }) }
        }
        p.at([-0.1, 0.72, 0.5], [0, 0.35, 0.0], () => glasses(p, '#e2483f'))
        p.at([1.9, 0.86, 1.6], [PI / 2, 0, 2.75], () => pencil(p, '#58b44f', { long: 3.4, r: 0.13, rubber: true }))
      })
      // The door and two windows are cut into the lowest book.
      p.at([0, 0, d / 2 + 0.03], 0, () => {
        doorway(p, k.door, { tone: '#8a5fd0', frame: '#fbe8c0', light: -1 })
        for (const x of [-2.05, -0.85]) win(p, x, 0.72, 0.74, 0.92, { frame: '#fbe8c0', lit: true, box: true })
      })
    },
    street(p, { d, door }) {
      // Books that somebody left outside.
      p.at([door + 1.0, 0, d / 2 + 0.42], 0.3, () => {
        for (const [y, a, c] of [[0, 0.1, '#3f98a4'], [0.12, -0.2, '#eab243'], [0.23, 0.15, '#8a5fc0']]) p.box([0.5 - y * 0.3, 0.11, 0.36], [0, y, 0], c, { b: 0.035, turn: a }), p.box([0.47 - y * 0.3, 0.06, 0.37], [0.02, y + 0.025, 0], '#fbf3df', { b: 0.015, turn: a })
        solid(p, 0, 0, 0.5, 0.4)
      })
    },
  })

  // ---- Audio Jev: a house like an old radio, with the tower on its roof. Inside is the studio.
  place('audiojev', {
    style: { wall: '#3f4668', dado: '#5a628c', floor: ['#c98d55', '#bd8049'], cap: '#2a2f4a', rail: '#e8604a', glow: '#ffb48a' },
    inside(p, k) {
      const { u, v, turn } = k, red = '#e2503f'
      // Soft foam on the walls, so the room hears only you.
      const foam = (x0, n, m, y0) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) p.lathe([[0.17, 0], [0.16, 0.02], [0, 0.13]], [x0 + i * 0.25, y0 + j * 0.25, 0.0], ['#e8803f', '#5f86c8', '#e8604a', '#7a68b0'][(i * 2 + j) % 4], { seg: 4, rot: [PI / 2, 0, 0], rough: 1, turn: 0 }) }
      backWall(p, k, () => {
        // Say one word: these are the options, and how sure the model is.
        p.box([1.9, 1.05, 0.08], [u(1.5), 0.85, 0.03], ink, { b: 0.035, rough: 0.3 })
        for (let i = 0; i < 4; i++) p.ball(0.05, [u(1.5) - 0.78, 1.67 - i * 0.22, 0.09], ['#7fe090', '#ffd05a', '#ff9a4a', '#ff6a7a'][i], { seg: 10, ...glow(1) })
        p.at([0, 0, 0.085], 0, () => bars(p, u(1.5) + 0.1, 1.61, 1.4, [[0.86, '#7fe090'], [0.42, '#ffd05a'], [0.24, '#ff9a4a'], [0.1, '#ff6a7a']], 0.13, 0.22))
        foam(u(2.85), 5, 3, 1.15)
        // The red lamp that says: quiet please.
        p.box([1.05, 0.3, 0.1], [u(3.35), 1.86, 0.04], ink, { b: 0.04 })
        p.text('ON AIR', 0.17, [u(3.35), 1.92, 0.1], '#ff5a46', { fat: 0.19, ...glow(1.5) })
      })
      lampAt(p, u(3.3), 1.8, v(0.4), { tone: '#ff6a4a', power: 0.45, reach: 2, size: 0.1 })
      lampAt(p, u(1.5), 1.2, v(0.6), { tone: '#a8d8ff', power: 0.4, reach: 2.2, size: 0 })
      sideWall(p, k, () => foam(-0.9, 8, 3, 1.15))
      // The mixing desk: every knob does something, nobody knows what.
      p.at([u(0.45), 0, v(2.35)], turn, () => {
        p.box([1.9, 0.5, 0.6], [0, 0, 0], '#8a5a3a', { b: 0.06 })
        p.box([1.96, 0.12, 0.7], [0, 0.46, 0], ink, { b: 0.05, rot: [0.16, 0, 0] })
        for (let i = 0; i < 11; i++) {
          p.box([0.025, 0.012, 0.26], [-0.8 + i * 0.16, 0.565, 0.1], '#5a628c', { b: 0, rot: [0.16, 0, 0] })
          p.box([0.07, 0.05, 0.05], [-0.8 + i * 0.16, 0.565, 0.02 + ((i * 7) % 5) * 0.04], [cream, red, gold][i % 3], { b: 0.016 })
          p.cyl([0.026, 0.022, 0.04], [-0.8 + i * 0.16, 0.6, -0.14], ['#7fe090', '#ffd05a', '#8fc8ff'][(i * 2) % 3], { seg: 9, ...glow(0.7) })
        }
        for (const s of [-1, 1]) {
          p.box([0.34, 0.5, 0.3], [s * 0.74, 0.56, -0.2], '#5b3826', { b: 0.05 })
          p.cyl([0.12, 0.12, 0.03], [s * 0.74, 0.74, -0.045], ink, { seg: 18, ...lying, b: 0.01 }), p.cyl([0.05, 0.08, 0.03], [s * 0.74, 0.74, -0.03], steel, { seg: 14, ...lying, b: 0.01 }), p.cyl([0.05, 0.05, 0.03], [s * 0.74, 0.95, -0.045], ink, { seg: 12, ...lying, b: 0.01 })
        }
      })
      solid(p, u(0.45), v(2.35), 0.65, 1.95)
      set(p, 'stool', u(1.15), 0, v(2.35), { tone: red })
      // The table with two microphones.
      roundRug(p, u(2.75), 0, v(2.3), 1.05, [red, '#3f4668', cream])
      p.cyl([0.62, 0.66, 0.09], [u(2.75), 0.48, v(2.3)], '#d6a066', { seg: 28, b: 0.04 })
      p.cyl([0.3, 0.12, 0.48], [u(2.75), 0, v(2.3)], '#8a5a3a', { seg: 18, b: 0.04 })
      post(p, u(2.75), v(2.3), 0.6)
      for (const s of [-1, 1]) p.at([u(2.75), 0.57, v(2.3)], 0, () => {
        p.cyl([0.09, 0.07, 0.03], [s * 0.12, 0, -0.2], ink, { seg: 12 })
        line(p, [[s * 0.12, 0.02, -0.2], [s * 0.1, 0.26, -0.14], [s * 0.34, 0.32, 0.04]], 0.018, steel)
        p.cyl([0.05, 0.05, 0.12], [s * 0.33, 0.24, 0.05], ink, { seg: 12, b: 0.02 }), p.ball([0.065, 0.075, 0.065], [s * 0.33, 0.37, 0.05], steel, { seg: 12, rough: 0.4 })
      })
      // The server in the corner does the thinking.
      set(p, 'server', u(3.6), 0, v(0.95), { turn: -0.5, tone: red })
      set(p, 'armchair', u(0.6), 0, v(3.95), { turn: turn - 0.5, tone: '#5f86c8' })
      set(p, 'shrub', u(0.35), 0, v(0.4), { tone: gold })
      k.guest(p, u(2.75), v(3.15), PI, { outfit: 'headphones', talk: 1, say: 'Say one word. Any word. It is very sure of itself.' })
    },
    outside(p, k) {
      const { w, d } = k, shell = '#ee4f3a', face = '#fff0cc'
      // The case: two halves of shiny plastic, with a seam where they meet and a screw in each corner.
      p.box([w, 3.5, d], [0, 0, 0], shell, { b: 0.38, rough: 0.2 })
      p.box([w + 0.03, 3.53, 0.05], [0, -0.015, 0.4], '#8f2a1e', { b: 0.02 })
      p.box([w + 0.1, 0.2, d + 0.1], [0, 0, 0], '#8a2f24', { b: 0.08 })
      p.at([0, 0, d / 2], 0, () => {
        p.box([w - 0.5, 1.1, 0.14], [0, 2.06, 0], face, { b: 0.06, rough: 0.25 })
        for (const s of [-1, 1]) p.cyl([0.09, 0.09, 0.05], [s * (w / 2 - 0.42), 3.3, 0], steel, { seg: 12, ...lying, b: 0.015, ...tin }), p.box([0.13, 0.025, 0.01], [s * (w / 2 - 0.42), 3.29, 0.052], ink, { b: 0, rot: [0, 0, s * 0.6] })
        // The dial, and one bar for each option.
        p.box([1.9, 0.66, 0.06], [0.75, 2.28, 0.05], ink, { b: 0.028 })
        p.at([0, 0, 0.085], 0, () => bars(p, 0.75, 2.75, 1.6, [[0.88, '#7fe090'], [0.46, '#ffd05a'], [0.26, '#ff9a4a'], [0.12, '#ff6a7a']], 0.085, 0.14))
        p.cyl([0.48, 0.48, 0.08], [-1.2, 2.61, 0.04], '#8a4a3a', { seg: 30, ...lying, b: 0.03 })
        for (const r of [0.12, 0.24, 0.36]) p.ring([r, 0.03], [-1.2, 2.61, 0.13], face, { seg: 26, sides: 6, rot: [PI / 2, 0, 0] })
        p.ball(0.06, [-1.2, 2.61, 0.13], gold, { seg: 10 })
        doorway(p, k.door, { tone: '#3f86d8', frame: face, light: 1, of: 'plastic' })
        win(p, -0.85, 0.68, 1.35, 0.9, { frame: face, lit: true, box: true })
      })
      p.at([w / 2, 0, 0], PI / 2, () => {
        for (const x of [-1.2, 0.5]) win(p, x, 0.68, 0.95, 0.9, { frame: face, lit: true })
        // Slots where the sound comes out.
        for (let i = 0; i < 6; i++) p.box([2.9, 0.075, 0.05], [0, 2.12 + i * 0.17, 0], '#a83f32', { b: 0.025 })
        for (const y of [2.05, 2.75]) p.cyl([0.17, 0.17, 0.12], [-1.85, y + 0.12, 0], face, { seg: 18, ...lying, b: 0.04 }), p.box([0.03, 0.12, 0.02], [-1.85, y + 0.13, 0.125], '#8a4a3a', { b: 0 })
      })
      // The name, an antenna to pull out, and the tower.
      p.box([w - 0.5, 0.1, d - 0.5], [0, 3.46, 0], '#8a2f24', { b: 0.04 })
      p.text('AUDIO JEV', 0.42, [0, 3.62, d / 2 - 0.42], '#ffe2a8', { fat: 0.21, gap: 0.36, ...glow(0.5) })
      p.at([w / 2 - 0.55, 3.5, -d / 2 + 0.5], [-0.12, 0, -0.62], () => {
        for (const [y, r, h] of [[0, 0.11, 1.3], [1.3, 0.08, 1.2], [2.5, 0.055, 1.1]]) p.cyl([r, r, h], [0, y, 0], '#d3dae6', { seg: 12, b: 0.02, ...tin })
        p.ball(0.12, [0, 3.65, 0], '#d3dae6', { seg: 12, ...tin })
      })
      p.at([-0.3, 3.5, -0.4], 0, () => {
        p.box([1.8, 0.16, 1.8], [0, 0, 0], face, { b: 0.07 })
        mast(p, 0.72, 0.15, 0.14, 2.7, 5, '#3f86d8', '#ffc62e')
        p.cyl([0.3, 0.3, 0.09], [0, 2.8, 0], '#e2503f', { seg: 18, b: 0.04 })
        p.cyl([0.05, 0.04, 0.55], [0, 2.86, 0], cream, { seg: 9 })
        p.ball(0.17, [0, 3.5, 0], '#ff5a46', { seg: 16, ...glow(1.7) })
        for (const s of [PI / 4, PI / 4 + PI]) for (const [i, r] of [0.42, 0.7, 0.98].entries()) p.ring([r, 0.055], [0, 3.5, 0], ['#ffd05a', '#ff9a4a', '#ff6a5a'][i], { seg: 14, sides: 8, arc: 1.3, rot: [PI / 2, s + 0.65 - PI / 4, 0], ...glow(0.5) })
        lampAt(p, 0, 3.5, 0, { tone: '#ff6a4a', power: 0, reach: 1, size: 0.3 })
      })
    },
  })

  // ---- The badminton hall. Somebody is always in the middle of a rally.
  place('badminton', {
    gap: 1.4, light: 1.1,
    style: { wall: '#f8ecd2', dado: '#2f9a94', floor: ['#e09060', '#d68555'], cap: '#1f6f74', rail: '#ffd27a' },
    inside(p, k) {
      const { u, v } = k, [x, z] = [u(3.65), v(2.45)], [L, W] = [3.2, 1.55]
      p.slab([L * 2 + 0.7, 0.035, W * 2 + 0.6, 0.18], [x, 0, z], '#2f9a80', { b: 0.012, rough: 0.5 })
      const mark = (a, b, w, d) => p.box([w, 0.008, d], [x + a, 0.034, z + b], '#fff8e8', { b: 0, rough: 0.6 })
      for (const s of [-1, 1]) mark(0, s * W, L * 2 + 0.05, 0.05), mark(0, s * (W - 0.2), L * 2, 0.04), mark(s * L, 0, 0.05, W * 2), mark(s * (L - 0.3), 0, 0.04, W * 2), mark(s * 0.95, 0, 0.04, W * 2), mark((s * (L + 0.95)) / 2, 0, L - 0.95, 0.04)
      // The net.
      for (const s of [-1, 1]) p.cyl([0.17, 0.13, 0.07], [x, 0, z + s * (W + 0.12)], ink, { seg: 16, b: 0.03 }), p.cyl([0.04, 0.035, 0.98], [x, 0.03, z + s * (W + 0.12)], cream, { seg: 10 }), p.ball(0.05, [x, 1.02, z + s * (W + 0.12)], gold, { seg: 9 })
      p.box([0.045, 0.075, W * 2 + 0.24], [x, 0.93, z], '#fff8e8', { b: 0.02 })
      for (let i = 0; i < 4; i++) p.box([0.012, 0.014, W * 2 + 0.24], [x, 0.5 + i * 0.11, z], '#5a4a58', { b: 0 })
      for (let i = 0; i <= 24; i++) p.box([0.012, 0.46, 0.014], [x, 0.48, z - W - 0.12 + (i * (W * 2 + 0.24)) / 24], '#5a4a58', { b: 0 })
      solid(p, x, z, 0.1, W * 2 + 0.3)
      backWall(p, k, () => {
        for (const t of [1.3, 6.2]) pane(p, u(t), 1.05, 1.3, 0.72, { curtain: null })
        // The score, and rackets on the wall.
        p.box([1.5, 0.66, 0.07], [u(3.65), 1.2, 0.02], ink, { b: 0.03 })
        p.text('21', 0.34, [u(3.65) - 0.38, 1.36, 0.07], '#ffd27a', { fat: 0.17, ...glow(1) }), p.text('18', 0.34, [u(3.65) + 0.38, 1.36, 0.07], '#8fe0b0', { fat: 0.17, ...glow(1) })
      })
      sideWall(p, k, () => {
        for (const [i, c] of ['#e2503f', '#4f86c8', '#eab243'].entries()) p.at([1.1 - i * 0.6, 0.85, 0.06], 0, () => racket(p, c))
        picture(p, -1.35, 1.05, 0.7, 0.5, 1)
      })
      set(p, 'bench', u(1.55), 0, v(4.55), { turn: PI, tone: '#ffd27a' })
      p.at([u(2.75), 0, v(4.55)], 0, () => {
        // A tube and a basket of shuttlecocks.
        p.cyl([0.24, 0.27, 0.3], [0, 0, 0], '#d6a066', { seg: 18, b: 0.04 })
        for (let i = 0; i < 7; i++) p.at([Math.cos(i * 2.4) * (i ? 0.13 : 0), 0.3, Math.sin(i * 2.4) * (i ? 0.13 : 0)], i, () => shuttle(p, 0.42, [0.35, 0, 0.2]))
        p.cyl([0.075, 0.075, 0.42], [0.42, 0, 0.05], '#4f9a62', { seg: 14, b: 0.02 }), p.cyl([0.08, 0.08, 0.05], [0.42, 0.4, 0.05], cream, { seg: 14, b: 0.015 })
        post(p, 0, 0, 0.28)
      })
      for (const [t, c] of [[0.85, '#4f86c8'], [1.05, '#e2503f']]) p.cyl([0.045, 0.05, 0.19], [u(t + 0.25), 0.36, v(4.55)], c, { seg: 10, b: 0.015 }), p.cyl([0.025, 0.025, 0.04], [u(t + 0.25), 0.55, v(4.55)], cream, { seg: 8, b: 0 })
      set(p, 'plant', u(8.0), 0, v(0.35), { tone: '#ffd27a' })
      k.guest(p, x - 2.0, z + 0.3, PI / 2, { outfit: 'racket', talk: 1.5, phase: 0, say: 'Peter plays here. Grab a racket, there is always one more.' })
      k.guest(p, x + 2.0, z - 0.3, -PI / 2, { outfit: 'racket', talk: 1.5, phase: PI, say: 'Twenty-one to eighteen. One more game? One more game.' })
      k.guest(p, u(1.95), v(4.5), PI, { sit: 0.36, outfit: 'cap' })
      k.room.rally = { x: k.x + x, y: 1.5, z: k.z + z, far: 1.7 }
    },
    outside(p, k) {
      // A shoe box. Its lid became a court: lines of white tape, a net between two pencils, and a real shuttlecock.
      const { w, d } = k, green = '#1fa58a', orange = '#f5862e', white = '#fbf4e4'
      p.box([w, top + 0.3, d], [0, 0, 0], '#f6dfb2', card)
      p.box([w + 0.015, 0.34, d + 0.015], [0, 0.3, 0], orange, { ...card, b: 0 }), p.box([w + 0.015, 0.1, d + 0.015], [0, 0.72, 0], orange, { ...card, b: 0 })
      faces(p, w, d, k.far, (long, front) => {
        for (const x of front ? [-3.4, -2.05, -0.7, 0.65] : [-1.6, 0, 1.6]) hole(p, cuts.door(0.86, 0.72), [x, 0.95], { rim: '#c79a5e', wide: 0.06, lean: (luck() - 0.5) * 0.06, k: 0.6 })
        if (!front) return
        doorway(p, k.door, { w: 1.4, h: 1.6, tone: orange, frame: '#e6b57c', light: -1, of: 'card' })
      })
      p.at([0, top - 0.45, 0], 0.014, () => {
        const [a, h, b] = [w + 0.26, 0.92, d + 0.26], tape = { b: 0, rough: 0.35 }
        p.box([a, h, b], [0, 0, 0], green, { ...card, b: 0.05 })
        p.box([a - 0.5, 0.012, b - 0.5], [0, h - 0.002, 0], '#17907a', { ...tape, rough: 0.8 })
        const mark = (x, z, u, v) => p.box([u, 0.02, v], [x, h + 0.005, z], white, tape)
        for (const s of [-1, 1]) mark(0, s * 2.1, 7.5, 0.09), mark(0, s * 1.75, 7.5, 0.07), mark(s * 3.7, 0, 0.09, 4.2), mark(s * 3.3, 0, 0.07, 4.2), mark(s * 1.15, 0, 0.07, 4.2), mark(s * 2.42, 0, 2.5, 0.07)
        for (const [s, tone] of [[-1, '#e2483f'], [1, '#ffc62e']]) p.at([0, h, s * 2.35], 0, () => { p.cyl([0.3, 0.26, 0.16], [0, 0, 0], tone, { seg: 18, b: 0.05, rough: 0.6 }), p.cyl([0.06, 0.06, 1.25], [0, 0.1, 0], tone, { seg: 8, rough: 0.35 }), p.cyl([0.06, 0.012, 0.16], [0, 1.34, 0], bare, { seg: 8, b: 0, ...timber }) })
        p.box([0.04, 0.09, 4.62], [0, h + 1.12, 0], white, { b: 0.015, rough: 1 })
        for (let i = 0; i < 4; i++) p.box([0.014, 0.018, 4.62], [0, h + 0.55 + i * 0.15, 0], white, { b: 0 })
        for (let i = 0; i <= 24; i++) p.box([0.014, 0.62, 0.018], [0, h + 0.53, -2.3 + i * 0.192], white, { b: 0 })
        // The sticker on the side of the lid.
        p.box([4.9, 0.66, 0.015], [-1.25, 0.13, b / 2], white, { b: 0, rot: [0, 0, 0.012], rough: 0.5 })
        p.text('BADMINTON', 0.42, [-1.25, 0.25, b / 2 + 0.05], ['#e2483f', '#17907a', '#f5862e', '#3f86d8'], { fat: 0.21, ...glow(0.12) })
      })
      p.at([k.door - 0.3, top + 0.86, 0.75], 0.5, () => shuttle(p, 4.9, [-1.32, 0, 0], 0.2))
    },
  })

  // ---- The climbing gym. No ropes: soft mats and a lot of colours.
  const holds = ['#e2503f', '#3f8fd0', '#f2b83c', '#5fae66', '#e0689a', '#8f6fd8']
  const hold = (p, x, y, z, s, tone, i, o) => p.add(ball(s * 1.25, s, s * 0.75, 11, (a, b, c) => 0.86 + 0.2 * Math.sin(a * 3 + i) * Math.cos(b * 2.4 + c + i)), [x, y, z], tone, { rough: 0.45, ...o })
  place('climbing', {
    gap: 1.4,
    style: { wall: '#5f6f98', dado: null, floor: ['#d2a878', '#c69a68'], cap: '#f08a45', rail: '#f08a45' },
    inside(p, k) {
      const { u, v, turn } = k, r = random(12)
      // Panels that lean in at different angles, full of holds.
      const panels = (long, list) => {
        const wide = long / list.length
        list.forEach(([tone, lean], i) => p.at([-long / 2 + (i + 0.5) * wide, 0, 0.14], 0, () => {
          p.box([wide - 0.03, 2.05, 0.2], [0, 0, 0], tone, { b: 0.07, rot: [lean, 0, 0], rough: 0.8 })
          for (let n = 0; n < 11; n++) {
            const h = 0.3 + (n / 11) * 1.65, x = (r() - 0.5) * (wide - 0.35)
            hold(p, x, h, 0.12 + h * Math.sin(lean) + 0.02, 0.07 + r() * 0.055, holds[(i * 2 + (n % 3 ? 0 : 3)) % 6], n)
          }
        }))
      }
      backWall(p, k, () => panels(k.long, [['#f4e6cc', 0.02], ['#f08a45', 0.16], ['#7f90bc', 0.04], ['#f4e6cc', 0.2], ['#5fa8a0', 0.06]]))
      sideWall(p, k, () => panels(k.deep, [['#f4e6cc', 0.1], ['#7f90bc', 0.02], ['#f08a45', 0.14]]))
      // Big shapes screwed onto the wall.
      for (const [t, y, s, c] of [[2.0, 1.25, 0.34, '#f2b83c'], [4.6, 1.4, 0.38, '#e0689a']]) p.cyl([s, s * 0.3, s * 0.6], [u(t), y, v(0.3)], c, { seg: 3, rot: [PI / 2, 0.4, 0], b: 0.05, rough: 0.6 })
      // Mats: you can walk on them.
      for (const [t, w, c] of [[1.55, 2.1, '#4f7fd0'], [3.7, 2.1, '#e2503f'], [5.7, 1.8, '#4f7fd0']]) {
        p.box([w, 0.1, 1.5], [u(t), 0, v(1.25)], c, { b: 0.045, rough: 0.8 })
        for (const s of [-0.62, 0.62]) p.box([w - 0.1, 0.012, 0.05], [u(t), 0.095, v(1.25 + s)], cream, { b: 0 })
      }
      p.box([1.35, 0.1, 2.3], [u(0.85), 0.004, v(3.15)], '#f2b83c', { b: 0.045, rough: 0.8 })
      // Shoes to borrow, chalk, and a bench to look at the wall from.
      p.at([u(5.95), 0, v(3.0)], turn + PI, () => {
        p.box([1.2, 0.72, 0.34], [0, 0, 0], '#c98d55', { b: 0.05 })
        for (let j = 0; j < 2; j++) {
          p.box([1.08, 0.24, 0.02], [0, 0.08 + j * 0.32, 0.165], '#5b3826', { b: 0 })
          for (let i = 0; i < 4; i++) for (const e of [-0.055, 0.055]) p.box([0.085, 0.09, 0.2], [-0.4 + i * 0.27 + e, 0.09 + j * 0.32, 0.12], holds[(i + j * 2) % 6], { b: 0.04 })
        }
      })
      solid(p, u(5.95), v(3.0), 0.36, 1.2)
      p.cyl([0.24, 0.19, 0.34], [u(2.4), 0, v(2.45)], cream, { seg: 18, b: 0.05 }), p.ball([0.19, 0.07, 0.19], [u(2.4), 0.34, v(2.45)], '#ffffff', { seg: 14, rough: 1 }), post(p, u(2.4), v(2.45), 0.24)
      set(p, 'bench', u(3.4), 0, v(3.4), { turn: PI, tone: '#f08a45' })
      set(p, 'plant', u(0.4), 0, v(4.35), { tone: '#f08a45' })
      k.guest(p, u(3.95), v(0.62), PI, { y: 0.62, outfit: 'pony', talk: 2, say: 'Almost at the top! Do not talk to me about the way down.' })
      k.guest(p, u(4.4), v(2.05), PI + 0.3, { outfit: 'curly', talk: 1, say: 'Everybody falls here. The mat is soft.' })
      k.guest(p, u(3.05), v(3.38), PI, { sit: 0.36, outfit: 'cap' })
    },
    outside(p, k) {
      // A peg board: a wooden box full of holes, with pegs, beads and buttons in them. They are holds for very small people.
      const { w, d } = k, blue = '#3f78d8', orange = '#f5862e', r = random(5), step = 0.5
      p.box([w, 3.3, d], [0, 0, 0], blue, { b: 0.08, ...painted })
      p.box([w + 0.12, 0.26, d + 0.12], [0, 0, 0], bare, { b: 0.07, ...timber })
      faces(p, w, d, k.far, (long, front) => {
        const n = Math.floor((long - 0.4) / step)
        for (let i = 0; i <= n; i++) for (let j = 0; j < 6; j++) {
          const x = (i - n / 2) * step, y = 0.55 + j * step
          if (front && y < 1.95) continue
          const tone = holds[Math.floor(r() * 6)], kind = r()
          if (kind < 0.24) p.cyl([0.13, 0.15, 0.26], [x, y, 0], tone, { seg: 12, ...lying, b: 0.05, rough: 0.25 })
          else if (kind < 0.36) p.ball(0.17, [x, y, 0.1], tone, { seg: 12, rough: 0.25 })
          else if (kind < 0.44) p.at([x, y, 0], [PI / 2, 0, 0], () => button(p, [0, 0, 0], tone, { r: 0.24, turn: r() * 3 }))
          else if (kind < 0.5) p.folds(star(0.24), [x, y, 0.06], tone, { thick: 0.1, rough: 0.3 })
          else p.cyl([0.065, 0.065, 0.012], [x, y, -0.002], '#1f3f86', { seg: 8, ...lying, b: 0 })
        }
        if (!front) return
        doorway(p, k.door, { w: 1.4, h: 1.6, tone: orange, frame: '#ffc62e', light: -1 })
        for (const x of [-2.55, -1.2, 0.15]) win(p, x, 0.72, 1.0, 0.9, { frame: '#ffc62e', lit: true })
      })
      // The lid is a tray with a mountain of modelling clay in it.
      p.box([w + 0.16, 0.16, d + 0.16], [0, 3.28, 0], orange, { b: 0.06, ...painted })
      for (const s of [-1, 1]) p.box([0.2, 0.3, d + 0.16], [s * (w / 2 - 0.02), 3.4, 0], orange, { b: 0.06, ...painted }), p.box([w + 0.16, 0.3, 0.2], [0, 3.4, s * (d / 2 - 0.02)], orange, { b: 0.06, ...painted })
      p.text('CLIMB', 0.72, [-0.7, 3.74, d / 2 - 0.04], magnets, { fat: 0.24, ...glow(0.22) })
      p.at([0.5, 3.42, -0.55], 0.3, () => {
        const clay = (x, y, z, a, b, c, tone, i) => p.add(ball(a, b, c, 26, (u, v, q) => 0.93 + 0.07 * Math.sin(u * 4 + i) * Math.cos(q * 3.4 + i) + 0.03 * Math.sin(v * 9 + u * 7)), [x, y, z], tone, { rough: 0.5 })
        clay(0, 0.12, 0, 2.1, 0.5, 1.5, '#7ccf52', 1), clay(-0.1, 0.55, -0.05, 1.5, 0.8, 1.12, '#b8a89c', 2), clay(0.02, 1.2, -0.05, 0.95, 0.75, 0.78, '#cfc2b8', 3), clay(0.0, 1.72, -0.05, 0.6, 0.45, 0.54, '#fffaf4', 4)
        for (const [i, [x, y, z]] of [[0.75, 0.75, 0.9], [-0.2, 0.7, 1.08], [1.1, 0.45, 0.82], [0.3, 1.2, 0.76], [-0.75, 1.0, 0.7], [0.92, 1.1, 0.42], [0.45, 1.62, 0.42]].entries()) p.ball(0.15, [x, y, z], holds[i % 6], { seg: 11, rough: 0.25 })
        line(p, [[0, 2.0, 0], [0, 2.9, 0]], 0.035, bare), p.folds([[[0, 2.42, 0], [0.62, 2.62, 0.05], [0, 2.86, 0]]], [0, 0, 0], '#e2483f', { thick: 0.02, rough: 0.85 })
      })
    },
  })

  // ---- The watch shop wears a giant wristwatch. Inside is the bench where I put them together.
  place('watches', {
    style: { wall: '#f2dcb4', dado: '#4a6aa0', floor: ['#c98d55', '#bd8049'], cap: '#5b3a28', rail: cream },
    inside(p, k) {
      const { u, v, turn } = k, blue = '#4a78c0'
      // Clocks everywhere. All of them say ten past ten.
      backWall(p, k, () => {
        for (const [t, y, r, c] of [[0.45, 1.6, 0.22, '#c8503f'], [1.05, 1.3, 0.3, blue], [1.72, 1.68, 0.2, gold], [1.78, 1.12, 0.17, '#5fa06a'], [2.35, 1.42, 0.27, '#8a6ab0'], [0.4, 1.02, 0.16, '#e8903f'], [2.95, 1.75, 0.17, '#c8503f'], [2.95, 1.2, 0.2, '#4fa0a8']]) clock(p, u(t), y, r, c)
      })
      // Gears on the side wall, just because they are pretty.
      sideWall(p, k, () => {
        const gear = (x, y, r, n, tone, a) => { p.cyl([r, r, 0.06], [x, y, 0], tone, { seg: 24, ...lying, b: 0.02, rough: 0.35 }); for (let i = 0; i < n; i++) p.box([0.09, 0.1, 0.055], [x + Math.cos((i / n) * PI * 2 + a) * r, y + Math.sin((i / n) * PI * 2 + a) * r - 0.05, 0.03], tone, { b: 0.022, rough: 0.35 }); p.cyl([r * 0.55, r * 0.55, 0.02], [x, y, 0.055], '#f2dcb4', { seg: 20, ...lying, b: 0 }); for (let i = 0; i < 3; i++) p.box([r * 1.2, 0.05, 0.02], [x, y - 0.025, 0.065], tone, { b: 0, rot: [0, 0, 0] }); p.cyl([r * 0.18, r * 0.18, 0.04], [x, y, 0.06], ink, { seg: 12, ...lying, b: 0.01 }) }
        gear(0.4, 1.5, 0.3, 12, gold, 0), gear(-0.17, 1.27, 0.24, 10, '#d08a4a', 0.2), gear(-0.72, 1.55, 0.3, 12, steel, 0.1)
      })
      // My bench: a lamp, a big lens, tiny tools, and a watch without its lid.
      p.at([u(0.42), 0, v(2.3)], turn, () => {
        p.box([1.9, 0.09, 0.72], [0, 0.52, 0], '#b8764a', { b: 0.04 })
        for (const x of [-0.72, 0.72]) {
          p.box([0.42, 0.48, 0.6], [x, 0.04, 0], '#8a5233', { b: 0.04 })
          for (let i = 0; i < 3; i++) p.box([0.34, 0.12, 0.03], [x, 0.09 + i * 0.145, 0.295], '#c98d55', { b: 0.013 }), p.ball(0.02, [x, 0.15 + i * 0.145, 0.322], gold, { seg: 7 })
        }
        p.box([0.84, 0.015, 0.5], [0, 0.61, 0.04], '#3f7a62', { b: 0 })
        p.cyl([0.17, 0.17, 0.05], [0, 0.62, 0.06], steel, { seg: 24, b: 0.02, rough: 0.3 }), p.cyl([0.14, 0.14, 0.012], [0, 0.668, 0.06], '#fff8e8', { seg: 22, b: 0 })
        for (const [x, z, r, c] of [[0.03, 0.03, 0.05, gold], [-0.05, 0.1, 0.035, '#d08a4a'], [0.05, 0.12, 0.028, steel]]) p.cyl([r, r, 0.02], [x, 0.678, z], c, { seg: 12, b: 0.006, rough: 0.3 })
        for (const [i, c] of ['#e2503f', '#4f86c8', '#5fa06a', gold].entries()) p.cyl([0.013, 0.02, 0.2], [0.3 + i * 0.06, 0.63, 0.17], c, { seg: 7, rot: [PI / 2, 0, 0], b: 0.005 })
        line(p, [[-0.42, 0.6, -0.2], [-0.42, 1.0, -0.22], [-0.12, 1.12, -0.04]], 0.024, steel), p.lathe([[0.14, 0], [0.13, 0.03], [0.05, 0.13], [0, 0.14]], [-0.08, 0.98, 0.0], '#4f86c8', { seg: 16 }), p.cyl([0.11, 0.11, 0.012], [-0.08, 0.975, 0], '#fff0c8', { seg: 14, b: 0, ...glow(2.2) })
        line(p, [[0.42, 0.6, -0.2], [0.4, 0.86, -0.1], [0.22, 0.9, 0.05]], 0.018, ink), p.ring([0.12, 0.018], [0.14, 0.9, 0.09], gold, { seg: 18, sides: 6, rot: [0.5, 0, 0], rough: 0.3 })
      })
      solid(p, u(0.42), v(2.3), 0.72, 1.9)
      lampAt(p, u(0.5), 1.05, v(2.35), { power: 0.9, reach: 2.6, size: 0.14 })
      set(p, 'stool', u(1.1), 0, v(2.3), { tone: blue })
      // A tall clock, taller than most people.
      p.at([u(3.6), 0, v(0.3)], 0, () => {
        p.box([0.56, 0.32, 0.4], [0, 0, 0], '#8a5233', { b: 0.05 }), p.box([0.42, 0.9, 0.32], [0, 0.3, 0], '#a8663f', { b: 0.04 }), p.box([0.56, 0.52, 0.4], [0, 1.16, 0], '#8a5233', { b: 0.06 }), p.box([0.66, 0.1, 0.48], [0, 1.66, 0], '#a8663f', { b: 0.045 })
        p.box([0.26, 0.66, 0.02], [0, 0.42, 0.155], ink, { b: 0.008 }), line(p, [[0, 1.05, 0.175], [0.04, 0.66, 0.175]], 0.012, gold), p.cyl([0.075, 0.075, 0.025], [0.045, 0.6, 0.165], gold, { seg: 16, ...lying, b: 0.01, rough: 0.3 })
        clock(p, 0, 1.42, 0.2, gold, 0.2)
      })
      solid(p, u(3.6), v(0.3), 0.58, 0.42)
      // The counter with the good ones on cushions.
      p.at([u(2.75), 0, v(2.35)], 0, () => {
        p.box([1.25, 0.5, 0.6], [0, 0, 0], blue, { b: 0.06 }), p.box([1.32, 0.09, 0.68], [0, 0.48, 0], '#e8d0a0', { b: 0.04 })
        for (const [i, c] of [gold, steel, '#d08a4a'].entries()) p.at([-0.38 + i * 0.38, 0.57, 0.02], 0, () => watch(p, c, ['#8a4a34', '#2f3f68', '#3f7a62'][i]))
      })
      solid(p, u(2.75), v(2.35), 1.3, 0.66)
      rug(p, u(2.75), 0, v(3.5), 1.7, 1.0, ['#4a6aa0', cream, '#c8604a'])
      set(p, 'plant', u(0.35), 0, v(4.15), { tone: '#c8503f' })
      k.guest(p, u(2.75), v(1.65), 0, { outfit: 'seller', say: 'It is always ten past ten in here. We are never late.' })
    },
    outside(p, k) {
      const { w, d } = k, wall = '#ffd98a', lean = 0.44, back = top + d * Math.tan(lean)
      p.box([w, top, d], [0, 0, 0], wall, { b: 0.07, ...painted })
      p.box([w + 0.12, 0.26, d + 0.12], [0, 0, 0], bare, { b: 0.07, ...timber })
      p.prism([[-d / 2, top - 0.1], [d / 2, top - 0.1], [d / 2, top + 0.04], [-d / 2, back]], w, [0, 0, 0], wall, { rot: [0, -PI / 2, 0], b: 0.05, ...painted })
      // A spot on the sloping roof: x across, h up the slope, lift away from it.
      const [up, out] = [Math.cos(lean), Math.sin(lean)], mid = (top + back) / 2 + 0.04
      const on = (x, h, lift) => [x, mid + h * out + lift * up, -h * up + lift * out], flat = { rot: [lean, 0, 0] }
      const long = d / up + 0.44, rows = 6
      // Six painted boards, each one a little over the next.
      for (let i = 0; i < rows; i++) p.box([w + 0.4, 0.16, long / rows + 0.12], on(0, -long / 2 + ((i + 0.5) * long) / rows, 0), i % 2 ? '#3f86d8' : '#4a94e4', { rot: [lean + 0.05, 0, 0], b: 0.05, ...painted })
      // A real watch: strap, case, face and hands.
      p.at([0, 0, 0], 0, () => {
        for (const h of [-1.95, 1.9]) p.box([1.5, 0.22, 1.25], on(0, h, 0.18), '#a85a3a', { ...flat, b: 0.09, of: 'felt', rough: 0.6 })
        for (const x of [-0.6, 0.6]) for (const h of [-2.4, -2.15, -1.9, -1.65, 1.6, 1.85, 2.1, 2.35]) p.box([0.06, 0.03, 0.14], on(x, h, 0.4), '#ffe0b0', { ...flat, b: 0.012 })
        for (const x of [-0.68, 0.68]) for (const h of [-1.32, 1.32]) p.box([0.28, 0.3, 0.52], on(x, h, 0.18), steel, { ...flat, b: 0.1, rough: 0.3 })
        p.cyl([1.52, 1.46, 0.48], on(0, 0, 0.14), steel, { ...flat, seg: 48, b: 0.1, rough: 0.3 })
        p.cyl([1.28, 1.28, 0.05], on(0, 0, 0.6), '#fff4d8', { ...flat, seg: 48, b: 0.01, ...glow(0.3) })
        p.ring([1.36, 0.1], on(0, 0, 0.64), gold, { ...flat, seg: 48, sides: 10, rough: 0.32 })
        for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; p.box([i % 3 ? 0.07 : 0.12, 0.04, i % 3 ? 0.18 : 0.3], on(Math.sin(a) * 1.04, Math.cos(a) * 1.04, 0.65), '#2f4a8a', { rot: [lean, -a, 0], b: 0.015 }) }
        // Ten past ten, the way watches are always shown.
        const hand = (deg, far, r, c, lift) => { const a = (deg * PI) / 180; p.rod([-0.14, far].map((q) => on(Math.sin(a) * q, Math.cos(a) * q, lift)), r, c, { sides: 8 }) }
        hand(-55, 0.6, 0.065, '#2f4a8a', 0.7), hand(60, 0.92, 0.05, '#2f4a8a', 0.75), hand(205, 0.98, 0.024, '#e2503f', 0.8)
        p.cyl([0.11, 0.11, 0.12], on(0, 0, 0.7), '#e2503f', { ...flat, seg: 18, b: 0.04 })
        p.rod([on(1.52, 0, 0.36), on(1.84, 0, 0.36)], 0.19, gold, { sides: 14, rough: 0.32 })
      })
      faces(p, w, d, k.far, (wide, front) => {
        if (!front) { for (const x of [-1.2, 0.9]) win(p, x, 0.72, 0.85, 0.9, { frame: '#e2483f', lit: true }); return }
        doorway(p, k.door, { tone: '#3f86d8', frame: '#e2483f', light: 0 })
        showcase(p, -0.95, 0.62, 1.75, 0.92, () => { for (const [i, c] of [gold, steel, '#d08a4a'].entries()) p.at([-0.55 + i * 0.55, 0, 0.02], 0, () => watch(p, c, ['#8a4a34', '#2f3f68', '#3f7a62'][i], 1.5)) })
        awning(p, 0, 1.86, 0.02, wide - 0.1, ['#4a78c0', cream], { deep: 0.6, drop: 0.3 })
      })
    },
  })
}

// A small wristwatch on a cushion.
const watch = (p, c, strap, s = 1) => p.at([0, 0, 0], 0, () => {
  p.box([0.24, 0.15, 0.2], [0, 0, 0], '#fff1dc', { b: 0.06, rough: 0.9 })
  p.box([0.1, 0.17, 0.215], [0, 0, 0], strap, { b: 0.07 })
  p.cyl([0.09, 0.09, 0.035], [0, 0.17, 0.05], c, { seg: 18, b: 0.012, rough: 0.3, rot: [0.5, 0, 0] })
  p.cyl([0.07, 0.07, 0.01], [0, 0.198, 0.064], '#fffaf0', { seg: 16, b: 0, rot: [0.5, 0, 0], ...glow(0.2) })
}, s)

// A racket that hangs with its handle down.
export const racket = (p, c) => {
  p.ring([0.15, 0.018], [0, 0.52, 0], c, { seg: 20, sides: 6, rot: [PI / 2, 0, 0] })
  for (let i = -2; i <= 2; i++) p.box([0.005, 0.27 - Math.abs(i) * 0.03, 0.005], [i * 0.05, 0.385 + Math.abs(i) * 0.015, 0], cream, { b: 0 }), p.box([0.27 - Math.abs(i) * 0.03, 0.005, 0.005], [0, 0.52 + i * 0.05, 0], cream, { b: 0 })
  line(p, [[0, 0.37, 0], [0, 0.15, 0]], 0.012, steel), line(p, [[0, 0.15, 0], [0, -0.03, 0]], 0.022, ink)
}

// A shuttlecock, 0.4 tall times s, with the cork down: 12 feathers, tied together by two red threads.
export const shuttle = (p, s, rot = [0, 0, 0], shine = 0) => p.at([0, 0, 0], 0, () => {
  p.m = p.m.clone().multiply(new Matrix4().makeRotationFromEuler(new Euler(...rot)))
  const lit = (k) => (shine ? glow(shine * k) : { rough: 0.7 })
  p.lathe([[0, 0], [0.045, 0.006], [0.07, 0.035], [0.074, 0.075], [0.07, 0.1], [0, 0.1]], [0, 0, 0], '#fffaf0', { seg: 18, ...lit(0.6) })
  p.ring([0.071, 0.013], [0, 0.088, 0], '#e2503f', { seg: 20, sides: 6 })
  p.lathe([[0.05, 0.1], [0.11, 0.26], [0, 0.27]], [0, 0, 0], '#ffd9a0', { seg: 14, ...lit(1) })
  for (let i = 0; i < 12; i++) p.at([0, 0.09, 0], (i / 12) * PI * 2, () => p.prism([[-0.014, 0], [0.014, 0], [0.045, 0.2], [0.04, 0.27], [0, 0.3], [-0.04, 0.27], [-0.045, 0.2]], 0.01, [0, 0, 0.05], i % 2 ? '#fffaf0' : '#ecdfe4', { rot: [0.34, 0, 0], b: 0, ...lit(0.5) }))
  for (const [h, w] of [[0.17, 0.085], [0.235, 0.108]]) p.ring([w, 0.007], [0, h, 0], '#e2503f', { seg: 24, sides: 5 })
}, s)

// ---- The building site around PCL: what stands there day and night.
export const crane = { x: 3.4, y: 6.5, z: -1.7 } // measured from the middle of the block, see ground.js
export function site(p) {
  const yellow = '#f2b83c', orange = '#f07f3f'
  // A toy digger, with a key on its back.
  p.at([1.2, 0, 1.55], -0.35, () => {
    p.at([-0.76, 0.72, -0.2], [0, 0, PI / 2], () => windKey(p, 1.1, steel))
    for (const z of [-0.44, 0.44]) {
      p.box([1.5, 0.4, 0.32], [0, 0, z], '#3a3b50', { b: 0.19 })
      for (const x of [-0.5, 0, 0.5]) p.cyl([0.13, 0.13, 0.06], [x, 0.2, z + (z > 0 ? 0.13 : -0.19)], '#a8adc0', { seg: 14, ...lying, b: 0.02 })
    }
    p.box([1.3, 0.5, 0.95], [-0.12, 0.4, 0], yellow, { b: 0.16, rough: 0.35 })
    p.box([0.62, 0.72, 0.68], [0.05, 0.82, -0.1], '#9fd8f0', { rough: 0.12, b: 0.12 })
    p.box([0.76, 0.14, 0.82], [0.05, 1.5, -0.1], yellow, { b: 0.06, rough: 0.35 })
    p.cyl([0.06, 0.05, 0.35], [-0.55, 0.86, 0.26], '#3a3b50', { seg: 10 })
    p.rod([[0.45, 0.7, 0.24], [1.15, 1.62, 0.24], [1.9, 1.15, 0.24]], 0.11, yellow, { sides: 10, rough: 0.35 })
    p.rod([[1.9, 1.15, 0.24], [1.82, 0.5, 0.24]], 0.09, yellow, { sides: 10, rough: 0.35 })
    p.box([0.42, 0.42, 0.56], [1.72, 0.12, 0.24], '#5a5c74', { b: 0.12, rot: [0, 0, 0.3] })
    p.box([0.1, 0.16, 0.02], [0.4, 0.62, 0.48], '#fff0c0', { b: 0, turn: PI / 2, ...glow(2) })
    disc3(p, 0, 0, 0.75)
  })
  // A pile of crayons, and cones.
  for (const [i, [x, y]] of [[0, 0], [0.4, 0], [0.8, 0], [0.2, 0.34], [0.6, 0.34]].entries()) p.at([4.53 + x, 0.2 + y, -0.25 + (i % 2) * 0.12], [PI / 2, 0, 0], () => crayon(p, magnets[i], { long: 1.75, r: 0.19 }))
  solid(p, 4.93, 0.85, 1.15, 1.9)
  for (const [x, z] of [[0.35, 2.45], [2.75, 2.4], [5.1, 2.5]]) {
    p.box([0.42, 0.06, 0.42], [x, 0, z], orange, { b: 0.025 }), p.cyl([0.17, 0.045, 0.54], [x, 0.05, z], orange, { seg: 18, b: 0.03 })
    for (const [h, r] of [[0.2, 0.138], [0.36, 0.1]]) p.cyl([r + 0.008, r - 0.012, 0.09], [x, h, z], cream, { seg: 18, b: 0.01 })
    post(p, x, z, 0.18)
  }
  // The fence: striped boards, and the name.
  const board = (x0, x1, z) => { const n = Math.round((x1 - x0) / 0.46); for (let i = 0; i < n; i++) p.box([(x1 - x0) / n - 0.02, 0.3, 0.09], [x0 + ((i + 0.5) * (x1 - x0)) / n, 0.36, z], i % 2 ? cream : orange, { b: 0.04, of: 'painted' }); for (const x of [x0, x1]) p.box([0.13, 0.78, 0.13], [x, 0, z], bare, { b: 0.04, of: 'wood', rough: 0.7 }), p.ball(0.1, [x, 0.85, z], '#ffb84a', { seg: 11, ...glow(1.6) }), lampAt(p, x, 0.85, z, { tone: '#ffa84a', power: 0.25, reach: 1.6, size: 0.1 }); solid(p, (x0 + x1) / 2, z, x1 - x0, 0.16) }
  board(3.95, 6.0, 2.85)
  p.box([2.7, 1.15, 0.16], [2.2, 0.42, 2.85], cream, { b: 0.06, of: 'painted' }), p.box([2.7, 0.2, 0.18], [2.2, 0.42, 2.85], yellow, { b: 0.06, of: 'painted' })
  for (const x of [1.05, 3.35]) p.box([0.12, 1.5, 0.12], [x, 0, 2.8], bare, { b: 0.04, of: 'wood', rough: 0.7 })
  p.text('PCL', 0.62, [2.2, 0.76, 2.95], '#2f8a58', { fat: 0.24, ...glow(0.12) })
  for (const x of [1.6, 2.8]) line(p, [[x, 1.5, 2.8], [x, 1.78, 2.86], [x, 1.76, 3.12]], 0.024, ink), p.lathe([[0.11, 0], [0.1, 0.03], [0.03, 0.12]], [x, 1.64, 3.14], ink, { seg: 12 }), p.ball(0.06, [x, 1.65, 3.14], '#fff0c0', { seg: 9, ...glow(2.4) }), lampAt(p, x, 1.6, 3.3, { power: 1.1, reach: 2.4, size: 0.09 })
  solid(p, 2.2, 2.85, 2.7, 0.2)
  for (const s of [0, 1]) for (let i = 0; i < 5; i++) p.box([0.09, 0.8, 1.0], [s ? 6.1 : -0.0, 0, -3.1 + i * 1.12], i % 2 ? '#3f8fd0' : cream, { b: 0.035, of: 'painted' })
  solid(p, 6.1, -0.8, 0.14, 5.6)
  // The part of the crane that stands still.
  p.at([crane.x, 0, crane.z], 0, () => {
    for (const z of [-0.42, 0.42]) toyBrick(p, [0, 0, z], '#d8452f', { long: 4 })
    mast(p, 0.36, 0.36, 0.4, crane.y - 0.4, 7, yellow, '#f6cf6a')
    solid(p, 0, 0, 1.7, 1.7)
  })
}
const disc3 = (p, x, z, r) => post(p, x, z, r)

export function craneArm(p) {
  const yellow = '#f2b83c'
  p.cyl([0.55, 0.55, 0.22], [0, 0, 0], '#5a5c74', { seg: 22, b: 0.06 })
  p.box([1.05, 0.76, 0.95], [0, 0.2, 0], yellow, { b: 0.12, rough: 0.35 })
  p.box([0.7, 0.72, 0.64], [0.56, 0, 0.56], '#ffd58a', { b: 0.09, ...glow(0.4) })
  p.box([0.8, 0.13, 0.74], [0.56, 0.7, 0.56], yellow, { b: 0.055 })
  // The long arm: three rails with zigzag bars.
  const n = 10, step = 0.55
  for (const z of [-0.23, 0.23]) p.rod([[0.4, 0.78, z], [0.4 + n * step, 0.78, z]], 0.062, yellow, { sides: 8, rough: 0.4 })
  p.rod([[0.4, 1.28, 0], [0.2 + n * step, 1.28, 0]], 0.062, yellow, { sides: 8, rough: 0.4 })
  for (let i = 0; i < n; i++) for (const z of [-0.23, 0.23]) {
    const x = 0.4 + i * step
    p.rod([[x, 0.78, z], [x + step / 2, 1.28, 0], [x + step, 0.78, z]], 0.032, yellow, { sides: 5 })
    if (z > 0) p.rod([[x, 0.78, -0.23], [x, 0.78, 0.23]], 0.028, yellow, { sides: 5 })
  }
  // Counterweight, peak and cables. A red light warns the planes.
  p.box([1.8, 0.2, 0.56], [-1.25, 0.68, 0], yellow, { b: 0.08 }), p.box([0.7, 0.8, 0.72], [-1.85, 0.18, 0], '#3f8fd0', { b: 0.06 }), p.studs(0.7, 0.72, [-1.85, 0.98, 0], '#3f8fd0', { step: 0.36 })
  for (const z of [-0.26, 0.26]) p.rod([[z, 0.92, z], [0, 1.85, 0]], 0.065, yellow, { sides: 8 })
  for (const end of [[-1.9, 0.9, 0], [2.6, 1.3, 0], [5.3, 1.3, 0]]) p.rod([[0, 1.85, 0], end], 0.024, ink, { sides: 5 })
  p.ball(0.11, [0, 1.96, 0], '#ff5a46', { seg: 12, ...glow(1.8) }), p.ball(0.09, [5.95, 0.95, 0], '#ff5a46', { seg: 10, ...glow(1.8) })
  // Trolley, cable, hook, and a brick on its way over.
  p.box([0.5, 0.17, 0.58], [4.2, 0.62, 0], '#5a5c74', { b: 0.06 })
  for (const z of [-0.1, 0.1]) p.rod([[4.2, 0.65, z], [4.2, -1.3, z * 0.4]], 0.02, ink, { sides: 5 })
  p.box([0.26, 0.3, 0.2], [4.2, -1.55, 0], '#e2503f', { b: 0.07 })
  for (const x of [-0.5, 0.5]) p.rod([[4.2, -1.5, 0], [4.2 + x, -1.88, 0]], 0.02, ink, { sides: 5 })
  toyBrick(p, [4.2, -2.36, 0], '#58b44f')
}
