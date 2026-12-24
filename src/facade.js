// The outside of a house: windows, doors, bands, tiled roofs, and what stands on the roofs.
// A house is drawn around its own middle with its front towards +z. `far` is the side (-1 or 1) you never see from outside.
import { awning, cream, fresh, glow, gold, ink, lampAt, leaf, plant, spotOf, steel, wire, wood } from './kit.js'
import { random, tile } from './shapes.js'

const PI = Math.PI
export const FLOOR = 0.12 // how high the floor of a room lies
export const TALL = 2.1 // how high its walls are
const luck = random(19)
const pick = (list) => list[Math.floor(luck() * list.length)]
const warm = ['#ffc56e', '#ffd694', '#ffb45a', '#ffcf86']
const drapes = ['#c8604a', '#5f86a8', '#e8c070', '#7fa070', '#b07a9c']

// The two faces you see: the front, w wide, and one side, d wide. In `fn` the wall is at z = 0.
export function faces(p, w, d, far, fn) {
  p.at([0, 0, d / 2], 0, () => fn(w, true))
  p.at([(-far * w) / 2, 0, 0], (-far * PI) / 2, () => fn(d, false))
}

// A window with a thick frame, a sill, bars, and sometimes curtains. Behind most of them somebody is home.
export function win(p, x, y, w, h, { frame = cream, lit = luck() < 0.6, bars = true, sill = true, tone, box, shutters } = {}) {
  p.box([w, h, 0.05], [x, y, 0], tone ?? (lit ? pick(warm) : '#3a5490'), lit ? { b: 0, low: 0.75, ...glow(0.35 + luck() * 0.45) } : { b: 0, rough: 0.05, tip: '#6a86c8' })
  if (lit && luck() < 0.45) {
    const c = pick(drapes)
    for (const s of [-1, 1]) p.box([w * 0.2, h, 0.03], [x + s * w * 0.4, y, 0.015], c, { b: 0.01, ...glow(0.12) })
  }
  for (const s of [-1, 1]) p.box([0.1, h + 0.16, 0.14], [x + s * (w / 2 + 0.03), y - 0.07, 0.03], frame, { b: 0.04 })
  p.box([w + 0.2, 0.1, 0.15], [x, y + h - 0.02, 0.035], frame, { b: 0.04 })
  if (sill) p.box([w + 0.32, 0.09, 0.24], [x, y - 0.09, 0.07], frame, { b: 0.04 })
  if (bars) {
    p.box([0.05, h, 0.05], [x, y, 0.03], frame, { b: 0 })
    p.box([w, 0.05, 0.05], [x, y + h * 0.52, 0.03], frame, { b: 0 })
  }
  if (box) flowerBox(p, x, y - 0.2, 0.14, w + 0.14)
  if (shutters) for (const s of [-1, 1]) p.box([w * 0.46, h + 0.04, 0.06], [x + s * (w * 0.73 + 0.09), y - 0.02, 0.035], shutters, { b: 0.026 }), p.box([w * 0.3, h * 0.36, 0.03], [x + s * (w * 0.73 + 0.09), y + h * 0.55, 0.06], shutters, { b: 0.012, low: 0.8, tip: shutters })
}

function flowerBox(p, x, y, z, w) {
  p.box([w, 0.17, 0.22], [x, y, z], wood, { b: 0.045 })
  const n = Math.max(3, Math.round(w / 0.2))
  for (let i = 0; i < n; i++) {
    const at = x - w / 2 + ((i + 0.5) * w) / n
    p.ball([0.115, 0.1, 0.115], [at, y + 0.2, z], leaf, { seg: 9, rough: 1, tip: fresh })
    p.ball(0.055, [at + 0.03, y + 0.29, z + 0.05], pick(['#f0645a', '#f7cf52', '#f49ab8', '#fff1dc']), { seg: 8 })
  }
}

// Doors swing open when you come close. They are drawn together, see rooms.js.
export const doors = []
// A thick frame, warm light behind it, a lamp and a doormat. Two leaves if it is wider than 1.3.
export function doorway(p, x, { w = 1.04, h = 1.55, tone = '#c2452f', frame = cream, head = 0.14, light = 1, mat = '#b5764a' } = {}) {
  p.box([w, h, 0.04], [x, FLOOR, 0], '#ffcf87', { b: 0, low: 0.6, ...glow(0.75) })
  for (const s of [-1, 1]) p.box([0.15, h + 0.06, 0.2], [x + s * (w / 2 + 0.055), FLOOR, 0.05], frame, { b: 0.055 })
  p.box([w + 0.34, head, 0.24], [x, FLOOR + h, 0.06], frame, { b: 0.055 })
  const turn = Math.atan2(p.m.elements[8], p.m.elements[0]), two = w > 1.3, wide = two ? w / 2 : w
  // You look from the south-east, so an open leaf belongs on the far side of the opening.
  const back = Math.abs(p.m.elements[0]) > 0.7 ? -1 : 1
  for (const s of two ? [-1, 1] : [back]) {
    const at = spotOf(p, x + (s * w) / 2, FLOOR, 0.05)
    doors.push({ x: at.x, y: at.y, z: at.z, turn: turn + (s > 0 ? PI : 0), way: -s, w: wide, h, tone, hides: s !== back })
  }
  p.box([w + 0.1, 0.035, 0.4], [x, 0.055, 0.36], mat, { b: 0.015, rough: 1 })
  if (light) wallLamp(p, x + light * (w / 2 + 0.33), FLOOR + h - 0.12)
}

export function wallLamp(p, x, y, power = 0.9) {
  p.box([0.1, 0.16, 0.05], [x, y - 0.02, 0.02], ink, { b: 0.02 })
  p.rod([[x, y + 0.08, 0.03], [x, y + 0.14, 0.14]], 0.02, ink, { sides: 6 })
  p.lathe([[0.02, 0.1], [0.1, 0.03], [0.11, 0], [0, 0]], [x, y + 0.05, 0.16], ink, { seg: 12 })
  p.ball(0.07, [x, y + 0.03, 0.16], '#ffe3a4', { seg: 9, ...glow(2.4) })
  lampAt(p, x, y, 0.35, { power, reach: 3, size: 0.1 })
}

// A window you can look into: small things for sale on a deep ledge with light behind them.
export function showcase(p, x, y, w, h, goods, { frame = cream, light = 0.6 } = {}) {
  p.box([w, h, 0.04], [x, y, 0], '#ffd596', { b: 0, low: 0.7, ...glow(light) })
  p.box([w + 0.26, 0.16, 0.42], [x, y - 0.15, 0.14], frame, { b: 0.055 })
  p.box([w + 0.26, 0.13, 0.42], [x, y + h, 0.14], frame, { b: 0.055 })
  for (const s of [-1, 1]) p.box([0.11, h + 0.06, 0.38], [x + s * (w / 2 + 0.04), y - 0.03, 0.13], frame, { b: 0.045 })
  const n = Math.round(w / 0.75)
  for (let i = 1; i < n; i++) p.box([0.05, h, 0.05], [x - w / 2 + (i * w) / n, y, 0.29], frame, { b: 0.02 })
  p.at([x, y + 0.01, 0.13], 0, () => goods(w, h))
  lampAt(p, x, y + h * 0.5, 0.8, { power: 0.9, reach: 3, size: 0 })
}

// A rounded band all around, at a floor or under a roof.
export const band = (p, w, d, y, tone = cream, { h = 0.13, out = 0.07 } = {}) => p.box([w + out * 2, h, d + out * 2], [0, y, 0], tone, { b: h * 0.45 })

// A few bricks that stand out of the wall, near the corners.
export function bricks(p, wide, y0, y1, tone) {
  for (let i = 0; i < 9; i++) {
    const s = i % 2 ? 1 : -1, y = y0 + luck() * (y1 - y0)
    p.box([0.24, 0.1, 0.05], [s * (wide / 2 - 0.24 - luck() * 0.3), y, 0], tone, { b: 0.022 })
  }
}

// Rows of windows on both faces, floor by floor.
export function storeys(p, w, d, far, y, floors, { high = 1.12, wide = 0.56, tall = 0.68, apart = 1.02, frame, shutters, boxes = 0.3, tone } = {}) {
  faces(p, w, d, far, (long, front) => {
    const n = Math.max(2, Math.round((long - 0.2) / apart))
    for (let k = 0; k < floors; k++)
      for (let i = 0; i < n; i++) win(p, -long / 2 + ((i + 0.5) * long) / n, y + k * high + (high - tall) * 0.5, wide, tall, { frame, tone, shutters, box: front && luck() < boxes })
  })
}

// ---- Roofs. y is where the roof starts, w and d are the size of the house below it.

// Two slopes of fat tiles, with the ridge from side to side.
export function gable(p, w, d, y, high, tones, { over = 0.24, wall = cream, trim = cream, dormer = 0 } = {}) {
  const run = d / 2 + over, lean = Math.atan2(high, d / 2), long = run / Math.cos(lean), ridge = y + high
  p.prism([[-d / 2, 0], [d / 2, 0], [0, high]], w - 0.02, [0, y, 0], wall, { rot: [0, PI / 2, 0], b: 0.02 })
  const rows = Math.round(long / 0.4), deep = long / rows, wide = w + over * 2, cols = Math.round(wide / 0.46), each = wide / cols
  for (const s of [-1, 1]) {
    p.box([wide - 0.06, 0.08, long - 0.04], [0, ridge - (long / 2) * Math.sin(lean) - 0.02, (s * long * Math.cos(lean)) / 2], tones[0], { b: 0.02, rot: [s * lean, 0, 0], low: 0.6 })
    for (let k = 0; k < rows; k++)
      for (let i = 0; i < cols; i++) {
        const along = (k + 0.5) * deep
        p.add(tile(each - 0.015, 0.13, deep + 0.09, 0.09), [-wide / 2 + (i + 0.5) * each, ridge - along * Math.sin(lean) + 0.05, s * along * Math.cos(lean)], tones[(i * 2 + k * 3) % tones.length], { rot: [s * (lean + 0.09), 0, 0], rough: 0.45 })
      }
    // Boards along the edge you see from the side.
    for (const e of [-1, 1]) p.box([0.12, 0.17, long + 0.04], [e * (wide / 2 - 0.02), ridge - (long / 2) * Math.sin(lean) - 0.09, (s * long * Math.cos(lean)) / 2], trim, { b: 0.05, rot: [s * lean, 0, 0] })
  }
  const caps = Math.round(wide / 0.4)
  for (let i = 0; i < caps; i++) p.cyl([0.13, 0.13, wide / caps - 0.02], [-wide / 2 + (i * wide) / caps + 0.01, ridge + 0.1, 0], tones[0], { seg: 12, rot: [0, 0, -PI / 2], b: 0.05, rough: 0.45 })
  // Small houses on the slope, with a lit window.
  for (let i = 0; i < dormer; i++)
    p.at([-w / 2 + ((i + 0.5) * w) / dormer, ridge - high * 0.72, d * 0.36], 0, () => {
      p.box([0.78, 0.72, 0.9], [0, 0, -0.35], wall, { b: 0.05 })
      p.at([0, 0, 0.1], 0, () => win(p, 0, 0.16, 0.42, 0.42, { frame: trim, lit: true }))
      for (const e of [-1, 1]) p.box([0.62, 0.1, 1.12], [e * 0.24, 0.72, -0.28], tones[1 % tones.length], { b: 0.045, rot: [0, 0, -e * 0.62], rough: 0.45 })
    })
}

// A roof of round steps that get smaller, like a stack of cushions.
export function steps(p, w, d, y, high, tones, { over = 0.2, n = 5, top = 0.34 } = {}) {
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1), s = 1 - (1 - top) * t ** 1.15
    p.box([(w + over * 2) * s, high / n + 0.07, (d + over * 2) * s], [0, y + (k * high) / n, 0], tones[k % tones.length], { b: 0.1, rough: 0.45 })
  }
}

// A round roof over a hall, made of boards that run from side to side. Some of them are lit skylights.
export function barrel(p, w, d, y, high, tones, { over = 0.2, trim = cream, light = true } = {}) {
  const n = 13, half = d / 2 + over, at = (t) => [Math.cos(t) * half, Math.sin(t) * high]
  const arch = Array.from({ length: 15 }, (_, i) => at((i / 14) * PI)).map(([z, h]) => [z, h])
  p.prism(arch, w - 0.05, [0, y, 0], trim, { rot: [0, PI / 2, 0], b: 0.03 })
  for (let i = 0; i < n; i++) {
    const [a, b] = [at((i / n) * PI), at(((i + 1) / n) * PI)], [dz, dy] = [b[0] - a[0], b[1] - a[1]], long = Math.hypot(dz, dy)
    const spot = [0, y + (a[1] + b[1]) / 2 - 0.03, (a[0] + b[0]) / 2], rot = [-Math.atan2(dy, dz) + PI, 0, 0]
    p.box([w + over * 2, 0.14, long + 0.05], spot, tones[i % tones.length], { b: 0.05, rot, rough: 0.45 })
    if (light && (i === 3 || i === 4)) for (let k = 0; k < 4; k++) p.box([(w - 0.6) / 4 - 0.2, 0.06, long * 0.72], [-w / 2 + 0.3 + ((k + 0.5) * (w - 0.6)) / 4, spot[1] + 0.09 * Math.cos(rot[0]), spot[2] - 0.0], '#ffdc9c', { b: 0.02, rot, ...glow(0.55) })
  }
  p.box([w + over * 2 + 0.1, 0.12, d + over * 2 + 0.06], [0, y - 0.08, 0], trim, { b: 0.05 })
}

// A flat roof with a rounded wall around it.
export function flat(p, w, d, y, { wall = cream, trim = cream, deck = '#c4b09c' } = {}) {
  band(p, w, d, y - 0.02, trim, { h: 0.17, out: 0.11 })
  p.box([w - 0.1, 0.06, d - 0.1], [0, y + 0.13, 0], deck, { b: 0.02, rough: 0.9 })
  for (const s of [-1, 1]) {
    p.box([0.17, 0.32, d + 0.08], [s * (w / 2 - 0.05), y + 0.12, 0], wall, { b: 0.05 })
    p.box([w + 0.08, 0.32, 0.17], [0, y + 0.12, s * (d / 2 - 0.05)], wall, { b: 0.05 })
    p.box([0.25, 0.1, d + 0.18], [s * (w / 2 - 0.05), y + 0.4, 0], trim, { b: 0.045 })
    p.box([w + 0.18, 0.1, 0.25], [0, y + 0.4, s * (d / 2 - 0.05)], trim, { b: 0.045 })
  }
}

// ---- Things on roofs. All of them stand on height y.
export const roofs = {
  chimney(p, x, y, z, tone = '#c8705a') {
    p.box([0.46, 1.0, 0.46], [x, y - 0.4, z], tone, { b: 0.07 })
    p.box([0.6, 0.14, 0.6], [x, y + 0.56, z], cream, { b: 0.06 })
    for (const s of [-0.11, 0.11]) p.cyl([0.085, 0.07, 0.2], [x + s, y + 0.68, z], '#d9845f', { seg: 12, b: 0.03 })
  },
  tank(p, x, y, z) {
    for (const a of [-1, 1]) for (const b of [-1, 1]) p.rod([[x + a * 0.36, y, z + b * 0.36], [x + a * 0.28, y + 0.55, z + b * 0.28]], 0.04, ink, { sides: 7 })
    p.cyl([0.46, 0.46, 0.75], [x, y + 0.5, z], '#c08a5a', { seg: 20, b: 0.06 })
    for (const h of [0.62, 1.04]) p.ring([0.465, 0.022], [x, y + h, z], ink, { seg: 22, sides: 5 })
    p.lathe([[0.54, 0], [0.55, 0.05], [0.3, 0.26], [0.06, 0.4], [0, 0.41]], [x, y + 1.22, z], '#c8604a', { seg: 20 })
    p.ball(0.06, [x, y + 1.66, z], gold, { seg: 9 })
  },
  vents(p, x, y, z) {
    p.box([0.62, 0.4, 0.5], [x, y, z], steel, { b: 0.06 })
    p.cyl([0.17, 0.17, 0.05], [x, y + 0.39, z], ink, { seg: 16, b: 0.02 })
    for (let i = 0; i < 4; i++) p.box([0.29, 0.02, 0.05], [x, y + 0.435, z], steel, { b: 0, turn: (i * PI) / 4 })
    p.rod([[x + 0.55, y, z], [x + 0.55, y + 0.36, z], [x + 0.55, y + 0.42, z + 0.14]], 0.075, steel, { sides: 10 })
  },
  skylight(p, x, y, z, w = 0.9, d = 0.7) {
    p.box([w + 0.16, 0.14, d + 0.16], [x, y, z], cream, { b: 0.05 })
    p.box([w, 0.06, d], [x, y + 0.12, z], '#ffd68c', { b: 0.025, ...glow(0.7) })
    p.box([0.05, 0.05, d], [x, y + 0.15, z], cream, { b: 0 })
    p.box([w, 0.05, 0.05], [x, y + 0.15, z], cream, { b: 0 })
  },
  garden(p, x, y, z, w, d) {
    p.box([w, 0.2, d], [x, y, z], wood, { b: 0.06 })
    p.box([w - 0.14, 0.08, d - 0.14], [x, y + 0.15, z], '#6f9a52', { b: 0.03, rough: 1 })
    const n = Math.round(w / 0.42)
    for (let i = 0; i < n; i++) {
      const s = 0.17 + luck() * 0.09
      p.ball([s, s * 0.95, s], [x - w / 2 + ((i + 0.5) * w) / n, y + 0.26 + s * 0.4, z + (luck() - 0.5) * d * 0.4], leaf, { seg: 11, tip: fresh, rough: 1 })
      if (i % 2) p.ball(0.06, [x - w / 2 + ((i + 0.5) * w) / n + 0.1, y + 0.3 + s, z + 0.08], pick(['#f0645a', '#f7cf52', '#f49ab8']), { seg: 8 })
    }
  },
  // A deck chair, a parasol-less table and a string of lights.
  terrace(p, w, d, y) {
    p.box([w - 0.5, 0.05, d - 0.5], [0, y, 0], '#c08a5a', { b: 0.02 })
    for (let i = 1; i < 7; i++) p.box([w - 0.5, 0.012, 0.025], [0, y + 0.046, -d / 2 + 0.25 + (i * (d - 0.5)) / 7], '#8a5a3a', { b: 0 })
    p.at([w * 0.16, y + 0.05, d * 0.12], -0.5, () => {
      for (const s of [-1, 1]) p.rod([[s * 0.2, 0.04, 0.4], [s * 0.2, 0.2, 0], [s * 0.2, 0.55, -0.32]], 0.025, wood, { sides: 6 })
      for (let i = 0; i < 6; i++) p.box([0.4, 0.035, 0.15], [0, 0.09 + (i > 2 ? (i - 2) * 0.13 : i * 0.035), 0.32 - i * 0.13], i % 2 ? cream : '#e0704a', { b: 0.015, rot: [i > 2 ? -0.85 : 0.25, 0, 0] })
    })
    p.cyl([0.2, 0.2, 0.05], [w * 0.16 - 0.5, y + 0.3, d * 0.2], cream, { seg: 16, b: 0.02 })
    p.cyl([0.03, 0.03, 0.3], [w * 0.16 - 0.5, y, d * 0.2], ink, { seg: 7 })
    for (const s of [-1, 1]) plant(p, s * (w / 2 - 0.45), y + 0.05, -d / 2 + 0.45, { size: 0.95, pot: s > 0 ? '#e08a4a' : '#5f86a8', firm: false })
    const [a, b] = [[-w / 2 + 0.15, y + 1.35, -d / 2 + 0.15], [w / 2 - 0.15, y + 1.35, d / 2 - 0.15]]
    for (const [x, , z] of [a, b, [a[0], 0, b[2]], [b[0], 0, a[2]]]) p.cyl([0.03, 0.03, 1.36], [x, y, z], ink, { seg: 7 })
    wire(p, a, b, { n: 7, sag: 0.2 })
    wire(p, [a[0], a[1], b[2]], [b[0], a[1], a[2]], { n: 7, sag: 0.2 })
  },
  // My spare hoodie, a towel and one pair of socks, drying on the roof.
  washing(p, x, y, z, w = 2.3) {
    const [a, b] = [-w / 2, w / 2]
    for (const s of [a, b]) p.cyl([0.045, 0.04, 1.2], [x + s, y, z], wood, { seg: 8 }), p.ball(0.065, [x + s, y + 1.23, z], cream, { seg: 8 })
    p.rod([[x + a, y + 1.14, z], [x, y + 1.05, z], [x + b, y + 1.14, z]], 0.014, cream, { sides: 4 })
    p.box([0.46, 0.52, 0.09], [x - w * 0.24, y + 0.5, z], '#5a4fe8', { b: 0.04 })
    for (const s of [-1, 1]) p.box([0.15, 0.46, 0.09], [x - w * 0.24 + s * 0.29, y + 0.52, z], '#5a4fe8', { b: 0.04, rot: [0, 0, s * 0.26] })
    for (let i = 0; i < 4; i++) p.box([0.42, 0.15, 0.04], [x + w * 0.1, y + 0.48 + i * 0.145, z], i % 2 ? cream : '#eab243', { b: 0.012 })
    for (const s of [0, 0.17]) p.box([0.1, 0.28, 0.06], [x + w * 0.32 + s, y + 0.76, z], '#d8503a', { b: 0.028 }), p.box([0.16, 0.1, 0.06], [x + w * 0.32 + s + 0.03, y + 0.72, z], '#d8503a', { b: 0.028 })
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
export { awning, luck }
