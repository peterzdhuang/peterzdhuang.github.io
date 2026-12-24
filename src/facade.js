// The outside of a toy house: walls of bricks and boxes, windows, holes, doors, and what stands on the roofs.
// A house is drawn around its own middle with its front towards +z. `far` is the side (-1 or 1) you never see from outside.
import { cream, fresh, glow, gold, ink, lampAt, leaf, spotOf } from './kit.js'
import { random } from './shapes.js'

const PI = Math.PI
export const FLOOR = 0.12 // how high the floor of a room lies
export const TALL = 2.1 // how high its walls are
export const luck = random(19)
const pick = (list) => list[Math.floor(luck() * list.length)]
const warm = ['#ffc56e', '#ffd694', '#ffb45a', '#ffcf86']
const drapes = ['#e2503f', '#3f86d8', '#f7c93a', '#58b44f', '#e0689a']

// What walls are made of.
export const bare = '#e6ba80'
export const timber = { of: 'wood', rough: 0.6 }, painted = { of: 'painted', rough: 0.38 }, brick = { of: 'bricks', rough: 0.26, b: 0.03 }, card = { of: 'card', rough: 0.85, b: 0.035 }, tin = { of: 'tin', rough: 0.24 }

// The two faces you see: the front, w wide, and one side, d wide. In `fn` the wall is at z = 0.
export function faces(p, w, d, far, fn) {
  p.at([0, 0, d / 2], 0, () => fn(w, true))
  p.at([(-far * w) / 2, 0, 0], (-far * PI) / 2, () => fn(d, false))
}

// A window with a thick frame, a sill, bars, and sometimes curtains. Behind most of them somebody is home.
export function win(p, x, y, w, h, { frame = cream, lit = luck() < 0.7, bars = true, sill = true, box } = {}) {
  p.box([w, h, 0.05], [x, y, 0], lit ? pick(warm) : '#3a5490', lit ? { b: 0, low: 0.75, ...glow(0.35 + luck() * 0.45) } : { b: 0, rough: 0.05, tip: '#6a86c8' })
  if (lit && luck() < 0.45) {
    const c = pick(drapes)
    for (const s of [-1, 1]) p.box([w * 0.2, h, 0.03], [x + s * w * 0.4, y, 0.015], c, { b: 0.01, ...glow(0.12) })
  }
  const shiny = { rough: 0.3 }
  for (const s of [-1, 1]) p.box([0.12, h + 0.16, 0.16], [x + s * (w / 2 + 0.03), y - 0.07, 0.03], frame, { b: 0.05, ...shiny })
  p.box([w + 0.2, 0.12, 0.17], [x, y + h - 0.02, 0.035], frame, { b: 0.05, ...shiny })
  if (sill) p.box([w + 0.32, 0.1, 0.26], [x, y - 0.09, 0.07], frame, { b: 0.045, ...shiny })
  if (bars) {
    p.box([0.06, h, 0.05], [x, y, 0.03], frame, { b: 0, ...shiny })
    p.box([w, 0.06, 0.05], [x, y + h * 0.52, 0.03], frame, { b: 0, ...shiny })
  }
  if (box) flowerBox(p, x, y - 0.2, 0.14, w + 0.14)
}

function flowerBox(p, x, y, z, w) {
  p.box([w, 0.17, 0.22], [x, y, z], bare, { b: 0.045, ...timber })
  const n = Math.max(3, Math.round(w / 0.2))
  for (let i = 0; i < n; i++) {
    const at = x - w / 2 + ((i + 0.5) * w) / n
    p.ball([0.115, 0.1, 0.115], [at, y + 0.2, z], leaf, { seg: 9, rough: 1, tip: fresh })
    p.ball(0.06, [at + 0.03, y + 0.29, z + 0.05], pick(['#f0645a', '#f7cf52', '#f49ab8', '#fff1dc']), { seg: 8 })
  }
}

// ---- Holes that somebody cut or sawed into a wall, with light behind them.
const circle = (r, n = 18) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * PI * 2) * r, Math.sin((i / n) * PI * 2) * r])
export const cuts = {
  circle: (s) => circle(s),
  square: (s) => [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => [a * 0.86, b * 0.86]),
  triangle: (s) => [[-s, -s * 0.8], [s, -s * 0.8], [0, s * 0.95]],
  hexagon: (s) => circle(s, 6),
  // These two stand on their foot.
  door: (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]],
  arch: (w, h) => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: 9 }, (_, i) => [Math.cos((i * PI) / 8) * (w / 2), h - w / 2 + Math.sin((i * PI) / 8) * (w / 2)])],
}
// `rim` is the colour around the hole, `wide` how wide it is.
export function hole(p, outline, [x, y], { rim = '#8a5a32', wide = 0.045, k = 0.35 + luck() * 0.4, lean = 0, deep = 0.05, ...o } = {}) {
  const [a, b] = [0, 1].map((j) => 1 + wide / Math.max(...outline.map((q) => Math.abs(q[j]))))
  const rot = [0, 0, lean]
  p.prism(outline.map(([u, v]) => [u * a, v * b]), deep, [x, y, 0], rim, { b: 0, rough: 0.8, rot, ...o })
  p.prism(outline, deep + 0.02, [x, y, 0], pick(warm), { b: 0, low: 0.72, rot, ...glow(k) })
}

// ---- Doors swing open when you come close. They are drawn together, see rooms.js.
export const doors = []
// A thick frame, warm light behind it, a lamp and a doormat. Two leaves if it is wider than 1.3.
export function doorway(p, x, { w = 1.04, h = 1.55, tone = '#c2452f', frame = cream, head = 0.16, light = 1, mat = '#e8a04a', bulb, of = 'painted' } = {}) {
  p.box([w, h, 0.04], [x, FLOOR, 0], '#ffcf87', { b: 0, low: 0.6, ...glow(0.75) })
  for (const s of [-1, 1]) p.box([0.17, h + 0.06, 0.22], [x + s * (w / 2 + 0.065), FLOOR, 0.05], frame, { b: 0.055, of, rough: 0.4 })
  p.box([w + 0.38, head, 0.26], [x, FLOOR + h, 0.06], frame, { b: 0.055, of, rough: 0.4 })
  const turn = Math.atan2(p.m.elements[8], p.m.elements[0]), two = w > 1.3, wide = two ? w / 2 : w
  // You look from the south-east, so an open leaf belongs on the far side of the opening.
  const back = Math.abs(p.m.elements[0]) > 0.7 ? -1 : 1
  for (const s of two ? [-1, 1] : [back]) {
    const at = spotOf(p, x + (s * w) / 2, FLOOR, 0.05)
    doors.push({ x: at.x, y: at.y, z: at.z, turn: turn + (s > 0 ? PI : 0), way: -s, w: wide, h, tone, hides: s !== back })
  }
  p.box([w + 0.1, 0.035, 0.4], [x, 0.055, 0.36], mat, { b: 0.015, rough: 1 })
  if (light) wallLamp(p, x + light * (w / 2 + 0.36), FLOOR + h - 0.12, { tone: bulb })
}

// One bulb of a string of fairy lights, in its coloured socket.
export function wallLamp(p, x, y, { power = 0.9, tone = '#e2503f' } = {}) {
  p.cyl([0.05, 0.05, 0.12], [x, y + 0.1, 0.13], tone, { seg: 10, b: 0.015, rough: 0.3 })
  p.rod([[x, y + 0.2, 0.13], [x, y + 0.3, 0.1], [x, y + 0.3, 0]], 0.018, ink, { sides: 5 })
  p.ball([0.075, 0.1, 0.075], [x, y + 0.03, 0.13], '#ffe3a4', { seg: 10, ...glow(2.4) })
  lampAt(p, x, y, 0.35, { power, reach: 3, size: 0.1 })
}

// A window you can look into: small things for sale on a deep ledge with light behind them.
export function showcase(p, x, y, w, h, goods, { frame = cream, light = 0.6 } = {}) {
  p.box([w, h, 0.04], [x, y, 0], '#ffd596', { b: 0, low: 0.7, ...glow(light) })
  p.box([w + 0.26, 0.16, 0.42], [x, y - 0.15, 0.14], frame, { b: 0.055, ...painted })
  p.box([w + 0.26, 0.13, 0.42], [x, y + h, 0.14], frame, { b: 0.055, ...painted })
  for (const s of [-1, 1]) p.box([0.11, h + 0.06, 0.38], [x + s * (w / 2 + 0.04), y - 0.03, 0.13], frame, { b: 0.045, ...painted })
  const n = Math.round(w / 0.75)
  for (let i = 1; i < n; i++) p.box([0.05, h, 0.05], [x - w / 2 + (i * w) / n, y, 0.29], frame, { b: 0.02 })
  p.at([x, y + 0.01, 0.13], 0, () => goods(w, h))
  lampAt(p, x, y + h * 0.5, 0.8, { power: 0.9, reach: 3, size: 0 })
}

// A rounded band all around, at a floor or under a roof.
export const band = (p, w, d, y, tone = cream, { h = 0.13, out = 0.07, ...o } = {}) => p.box([w + out * 2, h, d + out * 2], [0, y, 0], tone, { b: h * 0.45, ...o })

// Rows of windows on both faces, floor by floor.
export function storeys(p, w, d, far, y, floors, { high = 1.12, wide = 0.56, tall = 0.68, apart = 1.02, frame, boxes = 0.3 } = {}) {
  faces(p, w, d, far, (long, front) => {
    const n = Math.max(2, Math.round((long - 0.2) / apart))
    for (let k = 0; k < floors; k++)
      for (let i = 0; i < n; i++) win(p, -long / 2 + ((i + 0.5) * long) / n, y + k * high + (high - tall) * 0.5, wide, tall, { frame, box: front && luck() < boxes })
  })
}

// A flat plate of plastic, full of knobs.
export function knobs(p, w, d, y, tone) {
  p.box([w, 0.17, d], [0, y, 0], tone, { b: 0.03, rough: 0.26 })
  p.studs(w - 0.04, d - 0.04, [0, y + 0.17, 0], tone, { step: 0.42, rough: 0.26, seg: 9 })
}

// A cardboard box. Tape runs over its lid and hangs down in front, or on the side if `across`.
export function carton(p, w, h, d, { tone = '#d8a263', tape = '#f2d29a', wide = 0.5, hang = 0.7, across = false, at = 0 } = {}) {
  p.box([w, h, d], [0, 0, 0], tone, card)
  const sticky = { b: 0, rough: 0.2 }
  if (across) p.box([w + 0.03, 0.02, wide], [0, h - 0.008, at], tape, sticky), p.box([w + 0.035, hang, wide], [0, h - hang, at], tape, sticky)
  else p.box([wide, 0.02, d + 0.03], [at, h - 0.008, 0], tape, sticky), p.box([wide, hang, d + 0.035], [at, h - hang, 0], tape, sticky)
}

// Two slopes made of a few painted boards, with the ridge from side to side. y is where the roof starts, w and d are the size of the house.
export function gable(p, w, d, y, high, tones, { over = 0.26, wall = cream, trim = cream, boards = 5 } = {}) {
  const run = d / 2 + over, lean = Math.atan2(high, d / 2), long = run / Math.cos(lean), ridge = y + high, wide = w + over * 2, deep = long / boards
  p.prism([[-d / 2, 0], [d / 2, 0], [0, high]], w - 0.02, [0, y, 0], wall, { rot: [0, PI / 2, 0], b: 0.02, ...painted })
  for (const s of [-1, 1]) {
    for (let k = 0; k < boards; k++) {
      const along = (k + 0.5) * deep
      p.box([wide, 0.12, deep + 0.1], [0, ridge - along * Math.sin(lean) + 0.02, s * along * Math.cos(lean)], tones[k % tones.length], { b: 0.045, rot: [s * (lean + 0.07), 0, 0], ...painted })
    }
    for (const e of [-1, 1]) p.box([0.12, 0.2, long + 0.04], [e * (wide / 2 - 0.04), ridge - (long / 2) * Math.sin(lean) - 0.12, (s * long * Math.cos(lean)) / 2], trim, { b: 0.05, rot: [s * lean, 0, 0], ...painted })
  }
  p.cyl([0.14, 0.14, wide + 0.1], [-(wide + 0.1) / 2, ridge + 0.1, 0], tones[0], { seg: 14, rot: [0, 0, -PI / 2], b: 0.04, ...painted })
}

// ---- Things on roofs. All of them stand on height y.
export const roofs = {
  // A block with a puff of cotton wool for smoke.
  chimney(p, x, y, z, tone = '#e2503f') {
    p.box([0.5, 1.1, 0.5], [x, y - 0.4, z], tone, { b: 0.05, ...painted })
    p.box([0.64, 0.16, 0.64], [x, y + 0.66, z], cream, { b: 0.05, ...painted })
    for (const [a, b, s] of [[0, 0.98, 0.2], [0.16, 1.24, 0.27], [0.02, 1.56, 0.34]]) p.pompom(s, [x + a, y + b, z], '#f2f0f8', { n: 46, long: 0.1, seed: 3 })
  },
  // A water tank made from a reel of thread and a cone.
  tank(p, x, y, z) {
    for (const h of [0, 0.88]) p.cyl([0.5, 0.5, 0.1], [x, y + h, z], bare, { seg: 22, b: 0.03, ...timber })
    p.lathe(Array.from({ length: 15 }, (_, i) => [i % 2 ? 0.45 : 0.41, 0.1 + i * 0.056]), [x, y, z], '#3f86d8', { seg: 20, rough: 1 })
    p.lathe([[0.56, 0], [0.56, 0.05], [0, 0.66]], [x, y + 0.98, z], '#e2503f', { seg: 20, ...painted })
    p.ball(0.08, [x, y + 1.68, z], gold, { seg: 10 })
  },
  garden(p, x, y, z, w, d) {
    p.box([w, 0.2, d], [x, y, z], bare, { b: 0.05, ...timber })
    const n = Math.round(w / 0.42)
    for (let i = 0; i < n; i++) p.pompom(0.18 + luck() * 0.08, [x - w / 2 + ((i + 0.5) * w) / n, y + 0.32, z + (luck() - 0.5) * d * 0.3], i % 3 ? '#4f9a4a' : '#f49ab8', { n: 50, seed: i })
  },
  // Somebody has to watch the street.
  cat(p, x, y, z, tone = '#e09a50', turn = 0.6) {
    p.at([x, y, z], turn, () => {
      p.ball([0.12, 0.14, 0.15], [0, 0.13, -0.02], tone, { seg: 11 })
      p.ball(0.1, [0, 0.31, 0.06], tone, { seg: 11 })
      for (const s of [-1, 1]) p.lathe([[0.035, 0], [0, 0.075]], [s * 0.055, 0.385, 0.05], tone, { seg: 6 }), p.ball(0.013, [s * 0.036, 0.33, 0.152], ink, { seg: 6 })
      p.rod([[0.03, 0.05, -0.15], [0.16, 0.06, -0.2], [0.22, 0.12, -0.12], [0.2, 0.2, -0.06]], 0.028, tone, { sides: 7 })
    })
  },
}
