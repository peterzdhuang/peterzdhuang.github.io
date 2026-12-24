// The ordinary houses between the 11 places. Four kinds of rooms (flat, shop, cafe, office), each with small variations.
// k says where things go: k.u(t) is t steps away from the far side wall, k.v(t) is t steps away from the back wall.
import { band, bare, brick, cuts, doorway, faces, FLOOR, gable, hole, knobs, painted, roofs, showcase, storeys, TALL, timber, tin, win } from './facade.js'
import { bouquet, set, toy } from './furniture.js'
import { awning, cream, fresh, glow, gold, ink, lampAt, leaf, plant, red, rug, roundRug, solid, steel, wood } from './kit.js'
import { house } from './rooms.js'
import { random } from './shapes.js'
import { letterBlock, sew, star } from './things.js'

const PI = Math.PI

// ---- Things on the walls.

// A postage stamp on the wall: a few flat shapes on a sheet with teeth all around. The wall is at z = 0.
export function picture(p, x, y, w, h, kind = 0) {
  const sheet = { b: 0, of: 'card', rough: 0.85 }
  p.box([w + 0.14, h + 0.14, 0.025], [x, y - 0.07, 0.005], '#fffaf0', sheet)
  for (const [long, across, upright] of [[w + 0.14, h + 0.17, 0], [h + 0.14, w + 0.17, 1]]) {
    const n = Math.round(long / 0.075)
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const at = ((i + 0.5) / n - 0.5) * long, out = (s * across) / 2
      p.box([0.045, 0.045, 0.025], [x + (upright ? out : at), y + h / 2 + (upright ? at : out) - 0.022, 0.005], '#fffaf0', sheet)
    }
  }
  p.box([w, h, 0.02], [x, y, 0.015], ['#fff1d8', '#dcecf0', '#ffe0cf', '#33436e'][kind % 4], { b: 0 })
  p.text(['8', '20', '6', '12'][kind % 4], h * 0.17, [x + w * 0.36, y + h * 0.78, 0.036], kind % 4 === 3 ? '#ffe9a8' : '#a8402f', { fat: 0.13 })
  p.at([x, y, 0.035], 0, () => {
    if (kind % 4 === 0) p.cyl([h * 0.2, h * 0.2, 0.01], [w * 0.15, h * 0.62, 0], '#e8704a', { seg: 18, rot: [PI / 2, 0, 0], b: 0 }), p.prism([[-w * 0.45, 0], [w * 0.45, 0], [w * 0.1, h * 0.5], [-w * 0.2, h * 0.3]], 0.012, [0, 0.02, 0], '#5f9a72', { b: 0 })
    if (kind % 4 === 1) for (const [i, c] of ['#3f78a8', '#6aa8c8', '#a8d0dc'].entries()) p.box([w * 0.8, h * 0.16, 0.012], [0, h * (0.14 + i * 0.22), 0], c, { b: 0.006 })
    if (kind % 4 === 2) for (const [i, c] of ['#c8503f', '#eab243', '#5f86a8'].entries()) p.cyl([w * 0.16, w * 0.16, 0.012], [(i - 1) * w * 0.24, h * (i === 1 ? 0.62 : 0.36), 0], c, { seg: 16, rot: [PI / 2, 0, 0], b: 0 })
    if (kind % 4 === 3) p.cyl([h * 0.17, h * 0.17, 0.012], [-w * 0.18, h * 0.66, 0], '#ffe9a8', { seg: 16, rot: [PI / 2, 0, 0], b: 0, ...glow(0.4) }), p.prism([[-w * 0.45, 0], [w * 0.45, 0], [w * 0.2, h * 0.42], [0, h * 0.2], [-w * 0.25, h * 0.34]].slice(0, 3), 0.012, [0, 0.02, 0], '#5f6fb0', { b: 0 })
  })
}

// A window in a far wall, seen from inside: night outside, curtains on both sides.
export function pane(p, x, y, w, h, { curtain = '#e8a04a', frame = cream } = {}) {
  p.box([w, h, 0.03], [x, y, 0], '#24386e', { b: 0, rough: 0.1, low: 1.5, tip: '#1c2a58' })
  for (const [a, b] of [[-0.3, 0.72], [0.12, 0.84], [0.32, 0.6]]) p.ball(0.014, [x + a * w, y + b * h, 0.02], '#fff', { seg: 5, ...glow(1.4) })
  for (const s of [-1, 1]) p.box([0.09, h + 0.14, 0.1], [x + s * (w / 2 + 0.03), y - 0.06, 0.03], frame, { b: 0.035 })
  p.box([w + 0.18, 0.09, 0.1], [x, y + h - 0.02, 0.03], frame, { b: 0.035 })
  p.box([w + 0.28, 0.08, 0.18], [x, y - 0.08, 0.06], frame, { b: 0.035 })
  p.box([0.045, h, 0.04], [x, y, 0.02], frame, { b: 0 })
  p.box([w, 0.045, 0.04], [x, y + h * 0.5, 0.02], frame, { b: 0 })
  if (!curtain) return
  p.rod([[x - w / 2 - 0.2, y + h + 0.13, 0.1], [x + w / 2 + 0.2, y + h + 0.13, 0.1]], 0.02, gold, { sides: 6 })
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.cyl([0.055, 0.045, h + 0.22], [x + s * (w / 2 + 0.13 - i * 0.08), y - 0.1, 0.09], curtain, { seg: 8, b: 0.02, rough: 0.9 })
}

export function clock(p, x, y, r = 0.24, rim = '#c8503f', z = 0.03) {
  p.cyl([r, r, 0.06], [x, y, z - 0.03], rim, { seg: 26, rot: [PI / 2, 0, 0], b: 0.024 })
  p.cyl([r * 0.82, r * 0.82, 0.02], [x, y, z + 0.02], '#fff8e8', { seg: 24, rot: [PI / 2, 0, 0], b: 0 })
  for (let i = 0; i < 12; i++) p.box([0.018, i % 3 ? 0.025 : 0.045, 0.008], [x + Math.sin((i * PI) / 6) * r * 0.66, y + Math.cos((i * PI) / 6) * r * 0.66 - 0.015, z + 0.042], ink, { b: 0 })
  p.rod([[x, y, z + 0.05], [x - r * 0.38, y + r * 0.26, z + 0.05]], 0.014, ink, { sides: 5 })
  p.rod([[x, y, z + 0.055], [x + r * 0.5, y + r * 0.32, z + 0.055]], 0.01, ink, { sides: 5 })
}

// A board on two brackets, with small things on it.
function shelfBoard(p, x, y, w, fn) {
  p.box([w, 0.06, 0.24], [x, y, 0.13], wood, { b: 0.027 })
  for (const s of [-1, 1]) p.box([0.05, 0.13, 0.16], [x + s * (w / 2 - 0.14), y - 0.11, 0.09], wood, { b: 0.02 })
  p.at([x, y + 0.06, 0.13], 0, fn)
}

// Runs `fn` with the wall at z = 0: the back wall, or the far side wall.
export const backWall = (p, k, fn) => p.at([0, 0, -k.d / 2 + 0.2], 0, () => fn(k.long))
export const sideWall = (p, k, fn) => p.at([k.far * (k.w / 2 - 0.2), 0, 0], k.turn, () => fn(k.deep))

// ---- The four room kits. v picks the variation.
const kits = {
  flat(p, k, v) {
    const [main, second, third] = [['#4f86a8', '#e8a04a', '#c8503f'], ['#c8604a', '#7fa070', '#eab243'], ['#8a6ab0', '#e0859a', '#5fa098']][v % 3]
    const { u, turn } = k, s = k.v
    if (k.w > 4) {
      // A long kitchen, a table for two and a place to sit.
      set(p, 'fridge', u(0.36), 0, s(0.3), { tone: third })
      set(p, 'counter', u(1.2), 0, s(0.3), { tone: main })
      set(p, 'stove', u(2.02), 0, s(0.3), { tone: cream })
      set(p, 'sink', u(2.84), 0, s(0.3), { tone: main })
      backWall(p, k, () => {
        for (const t of [1.2, 2.84]) p.box([0.94, 0.5, 0.3], [u(t), 1.22, 0.15], main, { b: 0.05 }), p.box([0.03, 0.42, 0.02], [u(t), 1.26, 0.302], ink, { b: 0 }), [-1, 1].forEach((e) => p.ball(0.024, [u(t) + e * 0.07, 1.34, 0.32], gold, { seg: 7 }))
        p.box([0.66, 0.24, 0.34], [u(2.02), 1.42, 0.17], steel, { b: 0.05, rough: 0.35 })
        p.cyl([0.12, 0.12, 0.3], [u(2.02), 1.62, 0.17], steel, { seg: 14, rough: 0.35 })
        clock(p, u(3.75), 1.5)
      })
      set(p, 'cups', u(1.3), 0.705, s(0.32), { tone: third, firm: false })
      roundRug(p, u(3.35), 0, s(1.95), 0.95, [second, cream, second])
      set(p, 'round', u(3.35), 0, s(1.95), { tone: cream })
      set(p, 'chair', u(3.35), 0, s(1.3), { tone: third })
      set(p, 'chair', u(3.35), 0, s(2.6), { tone: third, turn: PI })
      set(p, 'cups', u(3.35), 0.555, s(1.95), { tone: main, firm: false })
      rug(p, u(1.25), 0.02, s(3.0), 2.2, 1.7, [main, cream, main])
      set(p, 'sofa', u(0.42), 0, s(3.0), { turn, tone: main })
      set(p, 'low', u(1.35), 0, s(3.0), { turn, tone: cream })
      set(p, 'plant', u(0.35), 0, s(1.55), { tone: second })
      set(p, 'lamp', u(0.3), 0, s(4.2))
      lampAt(p, u(0.45), 1.05, s(4.15), { power: 0.6, reach: 2.6, size: 0.2 })
      sideWall(p, k, () => (pane(p, 0.2, 0.95, 0.95, 0.75, { curtain: second }), picture(p, -1.35, 1.1, 0.42, 0.5, v), picture(p, 1.5, 1.15, 0.38, 0.44, v + 2)))
      k.guest(p, u(3.35), s(1.3), 0, { sit: 0.4, outfit: 'long', say: 'Oh, a visitor! The kettle is on.' })
      k.guest(p, u(0.5), s(3.35), turn, { sit: 0.4, outfit: 'plain' })
      return
    }
    // One room with a bed, a desk and a soft chair.
    rug(p, u(1.75), 0, s(2.55), 1.9, 1.5, [second, cream, second])
    set(p, 'bed', u(0.68), 0, s(1.0), { tone: main })
    set(p, 'shelf', u(1.86), 0, s(0.18), { tone: second })
    set(p, v % 2 ? 'shrub' : 'plant', u(2.68), 0, s(0.32), { tone: third })
    set(p, 'desk', u(0.34), 0, s(2.95), { turn, tone: second })
    set(p, 'laptop', u(0.32), 0.565, s(2.85), { turn, firm: false })
    set(p, 'tablelamp', u(0.28), 0.565, s(3.42), { tone: third, firm: false })
    lampAt(p, u(0.45), 0.9, s(3.4), { power: 0.5, reach: 2.2, size: 0.14 })
    set(p, 'stool', u(0.95), 0, s(2.95), { tone: third })
    set(p, 'armchair', u(2.52), 0, s(1.55), { turn: turn + PI, tone: third })
    backWall(p, k, () => (picture(p, u(0.68), 1.05, 0.62, 0.46, v + 1), v % 2 ? clock(p, u(2.6), 1.45) : picture(p, u(2.62), 1.2, 0.32, 0.4, v)))
    sideWall(p, k, () => pane(p, -k.far * (k.deep / 2 - 1.05) * -1, 0.98, 0.8, 0.7, { curtain: second }))
    k.guest(p, u(2.5), s(1.55), turn + PI, { sit: 0.4, outfit: ['glasses', 'bun', 'curly'][v % 3], say: ['Shh. I am reading about roofs that come off.', 'My roof is see-through again, right? I can feel it.', 'Moved in last week. The walls are very clean plastic.'][v % 3] })
  },

  shop(p, k, v) {
    const { u, turn } = k, s = k.v, toys = v === 1
    const [main, second] = toys ? ['#eab243', '#4f86a8'] : ['#6aa070', '#e0859a']
    // Shelves along the back, a counter on the far side, and a table with the best things in the middle.
    set(p, toys ? 'toys' : 'vases', u(0.9), 0, s(0.2), { tone: second })
    set(p, toys ? 'toys' : 'vases', u(2.2), 0, s(0.2), { tone: second })
    for (const t of [1.75, 2.77]) set(p, 'counter', u(1.02), 0, s(t), { turn, tone: main })
    set(p, 'till', u(1.02), 0.705, s(1.6), { turn, tone: second, firm: false })
    p.at([u(1.02), 0.705, s(2.8)], turn, () => (toys ? [3, 4, 1] : [1, 2, 4]).forEach((n, i) => (toys ? toy(p, n, -0.28 + i * 0.28, 0, 0) : bouquet(p, -0.28 + i * 0.28, 0, 0, n))))
    set(p, 'round', u(2.25), 0, s(2.1), { tone: cream })
    p.at([u(2.25), 0.555, s(2.1)], 0.3, () => {
      if (toys) {
        // A train on a round track.
        p.ring([0.3, 0.014], [0, 0.01, 0], ink, { seg: 26, sides: 4 })
        for (const [i, c] of [red, '#4f86a8', gold, '#5f9a62'].entries()) p.at([Math.sin(i * 0.42) * 0.3, 0.02, Math.cos(i * 0.42) * 0.3], i * 0.42 + PI / 2, () => (p.box([0.075, i ? 0.06 : 0.08, 0.11], [0, 0.015, 0], c, { b: 0.02 }), i || p.cyl([0.018, 0.026, 0.05], [0, 0.09, 0.03], ink, { seg: 8, b: 0 })))
        toy(p, 3, 0, 0, 0)
      } else bouquet(p, 0, 0, 0, 0, 1.6), bouquet(p, 0.24, 0, 0.08, 3), bouquet(p, -0.22, 0, 0.1, 4)
    })
    if (toys) {
      set(p, 'parcel', u(2.88), 0, s(2.8), { tone: red, turn: 0.2 })
      p.at([u(0.45), 0, s(3.7)], turn + 0.4, () => {
        // A rocking horse.
        for (const z of [-0.14, 0.14]) p.rod([[z, 0.12, -0.42], [z, 0.03, -0.2], [z, 0.03, 0.2], [z, 0.12, 0.42]], 0.03, red, { sides: 7 })
        for (const x of [-0.12, 0.12]) for (const z of [-0.18, 0.18]) p.rod([[x, 0.05, z * 1.2], [x * 0.7, 0.34, z]], 0.032, wood, { sides: 7 })
        p.box([0.24, 0.24, 0.52], [0, 0.32, 0], '#e8c08a', { b: 0.11 })
        p.box([0.17, 0.36, 0.2], [0, 0.44, 0.24], '#e8c08a', { b: 0.08, rot: [0.35, 0, 0] })
        p.box([0.16, 0.17, 0.32], [0, 0.72, 0.4], '#e8c08a', { b: 0.075, rot: [0.3, 0, 0] })
        for (let i = 0; i < 4; i++) p.ball(0.055, [0, 0.86 - i * 0.1, 0.27 - i * 0.05], ink, { seg: 8 })
        p.box([0.25, 0.06, 0.24], [0, 0.55, -0.04], '#4f86a8', { b: 0.028 })
      })
    } else for (const [a, b, c] of [[0.4, 3.75, '#4f86a8'], [0.85, 3.85, '#e8a04a'], [2.9, 2.75, '#c8604a'], [2.75, 1.1, '#8a6ab0']]) set(p, 'bucket', u(a), 0, s(b), { tone: c, turn: a * 5 })
    backWall(p, k, () => {
      for (let i = 0; i < 9; i++) p.prism([[-0.09, 0], [0.09, 0], [0, -0.17]].reverse(), 0.012, [u(0.3 + i * 0.31), 1.88 - Math.sin((i / 8) * PI) * 0.1, 0.04], [red, cream, main, second][i % 4], { b: 0 })
    })
    sideWall(p, k, () => {
      shelfBoard(p, k.far * -0.3, 1.15, 1.5, () => { for (let i = 0; i < 5; i++) toys ? toy(p, (i * 5 + 2) % 6, -0.56 + i * 0.28, 0, 0) : bouquet(p, -0.56 + i * 0.28, 0, 0, i) })
      picture(p, k.far * 1.35, 1.1, 0.5, 0.42, v + 2)
    })
    rug(p, k.door, 0.0, s(k.deep - 0.55), 1.1, 0.8, [second, cream])
    k.guest(p, u(0.42), s(2.2), turn, { outfit: 'seller', say: toys ? 'Everything in here is a toy. So are we, a little.' : 'These never need water. They are painted, but do not tell them.' })
    k.guest(p, u(1.68), s(2.9), turn + PI, { outfit: 'long', kid: toys })
  },

  cafe(p, k, v) {
    const { u, turn } = k, s = k.v, noodles = v === 1
    const [main, second] = noodles ? ['#c2452f', '#eab243'] : ['#4f8f80', '#e8a04a']
    const n = Math.floor((k.long - 0.5) / 1.0)
    // The counter, with somebody behind it.
    for (let i = 0; i < n; i++) set(p, 'counter', u(0.5 + i), 0, s(1.15), { tone: main })
    set(p, 'cups', u(n - 1.15), 0.705, s(1.2), { tone: second, firm: false })
    if (noodles) {
      for (const [t, r] of [[0.45, 0.17], [0.95, 0.14]]) {
        p.cyl([r, r + 0.02, 0.24], [u(t), 0.705, s(1.12)], steel, { seg: 18, b: 0.04, rough: 0.3 })
        p.cyl([r - 0.02, r - 0.02, 0.02], [u(t), 0.94, s(1.12)], '#f0c060', { seg: 16, b: 0 })
        for (const e of [-1, 1]) p.ball(0.035, [u(t) + e * (r + 0.02), 0.86, s(1.12)], ink, { seg: 7 })
      }
      for (let i = 0; i < n + 1; i++) set(p, 'high', u(0.4 + i * 0.75), 0, s(1.85), { tone: second })
    } else {
      set(p, 'cakes', u(0.52), 0.705, s(1.15), { firm: false })
      set(p, 'till', u(n - 0.55), 0.705, s(1.12), { tone: second, firm: false })
    }
    // Back bar: shelves with cups, the machine and a menu.
    set(p, 'counter', u(0.5), 0, s(0.24), { tone: main, size: 0.96 })
    if (noodles) set(p, 'stove', u(1.36), 0, s(0.21), { tone: cream })
    else set(p, 'coffee', u(0.5), 0.68, s(0.24), { tone: '#d8503f', firm: false })
    backWall(p, k, () => {
      shelfBoard(p, u(0.62), 1.28, 1.05, () => { for (let i = 0; i < 6; i++) p.cyl([0.05, 0.06, 0.12], [-0.4 + i * 0.16, 0, 0], [cream, main, second][i % 3], { seg: 10, b: 0.02 }) })
      p.box([1.15, 0.78, 0.05], [u(2.05), 1.05, 0.02], wood, { b: 0.024 })
      p.box([1.03, 0.66, 0.02], [u(2.05), 1.11, 0.045], '#2f4038', { b: 0 })
      for (let i = 0; i < 4; i++) p.box([[0.55, 0.72, 0.42, 0.66][i], 0.04, 0.012], [u(2.05), 1.64 - i * 0.14, 0.06], i ? cream : gold, { b: 0 })
    })
    for (const [i, t] of (k.deep > 4.5 ? [2.6, 4.0] : [2.72]).entries()) {
      set(p, 'round', u(0.95), 0, s(t), { tone: cream })
      set(p, 'cups', u(0.95), 0.555, s(t), { tone: main, firm: false })
      set(p, 'chair', u(0.33), 0, s(t), { tone: second, turn })
      set(p, 'chair', u(1.57), 0, s(t), { tone: second, turn: turn + PI })
      if (!i) k.guest(p, u(0.33), s(t), turn, { sit: 0.4, outfit: 'phone', say: noodles ? 'Get the big bowl. There is no small bowl.' : 'I sit here for the lamp. The coffee is good too.' })
    }
    set(p, 'plant', u(k.long - 0.3), 0, s(0.35), { tone: second })
    set(p, 'shrub', u(0.35), 0, s(k.deep - 0.4), { tone: main })
    sideWall(p, k, () => (picture(p, k.far * -(k.deep / 2 - 2.65), 1.05, 0.56, 0.44, v + 1), k.deep > 4.2 && picture(p, k.far * -(k.deep / 2 - 3.6), 1.15, 0.36, 0.4, v)))
    k.guest(p, u(n - 0.9), s(0.68), 0, { outfit: 'seller', say: noodles ? 'One bowl, extra noodles. Careful, it is hot.' : 'One flat white for the person in the hoodie?' })
  },

  office(p, k, v) {
    const { u, turn } = k, s = k.v
    const [main, second] = [['#4f86a8', '#e8a04a'], ['#8a6ab0', '#5fa098']][v % 2]
    // Desks along the far wall, a board to think on, and a cooler to talk at.
    for (const t of k.deep > 4.2 ? [1.0, 2.75] : [1.35]) {
      set(p, 'desk', u(0.36), 0, s(t), { turn, tone: main })
      set(p, 'screens', u(0.34), 0.565, s(t), { turn, firm: false })
      set(p, 'chair', u(1.02), 0, s(t), { turn: turn + PI, tone: second })
      lampAt(p, u(0.7), 0.9, s(t), { tone: '#a8d4ff', power: 0.3, reach: 1.8, size: 0 })
    }
    backWall(p, k, () => p.put('whiteboard', [u(k.long > 3 ? 1.6 : 1.45), 0.98, 0.02]))
    set(p, 'cooler', u(k.long - 0.32), 0, s(0.3))
    set(p, 'plant', u(0.35), 0, s(k.deep - 0.38), { tone: second })
    if (k.long > 3) {
      set(p, 'server', u(2.35), 0, s(0.34), { tone: main })
      set(p, 'round', u(2.45), 0, s(2.0), { tone: cream })
      set(p, 'cups', u(2.45), 0.555, s(2.0), { tone: second, firm: false })
      set(p, 'stool', u(2.45), 0, s(1.35), { tone: second })
    } else set(p, 'sideboard', u(k.long - 0.24), 0, s(1.5), { turn: turn + PI, tone: second })
    sideWall(p, k, () => (picture(p, k.far * -(k.deep / 2 - 1.0), 1.2, 0.7, 0.44, v + 1), k.deep > 4.2 && pane(p, k.far * -(k.deep / 2 - 2.75), 1.02, 0.8, 0.66, { curtain: null })))
    k.guest(p, u(0.98), s(k.deep > 4.2 ? 1.0 : 1.35), turn + PI, { sit: 0.4, outfit: 'headphones', say: ['Working late. The deadline is also a miniature.', 'Two monitors, one bug. It is winning.'][v % 2] })
    if (k.long > 3) k.guest(p, u(2.45), s(2.65), PI, { outfit: 'phone' })
  },
}

// ---- The outsides.

// A round board on an arm, with a small picture of what the house is about.
function blade(p, x, y, tone, fn) {
  p.rod([[x, y + 0.36, 0], [x, y + 0.36, 0.34]], 0.024, ink, { sides: 6 })
  p.at([x, y, 0.38], PI / 2, () => {
    p.cyl([0.32, 0.32, 0.1], [0, 0, -0.05], cream, { seg: 26, rot: [PI / 2, 0, 0], b: 0.04 })
    for (const e of [0, PI]) p.at([0, 0, 0], e, () => p.at([0, 0, 0.055], 0, () => (p.cyl([0.25, 0.25, 0.012], [0, 0, -0.005], tone, { seg: 24, rot: [PI / 2, 0, 0], b: 0, ...glow(0.35) }), fn())))
  })
}
const icons = {
  flower: (p) => { for (let i = 0; i < 6; i++) p.ball([0.055, 0.055, 0.02], [Math.cos(i * 1.047) * 0.09, Math.sin(i * 1.047) * 0.09, 0.02], '#fff1dc', { seg: 9 }); p.ball([0.05, 0.05, 0.03], [0, 0, 0.03], gold, { seg: 9 }) },
  bear: (p) => { p.ball([0.13, 0.12, 0.03], [0, -0.02, 0.02], '#8a5a3a', { seg: 14 }); for (const e of [-1, 1]) p.ball([0.05, 0.05, 0.02], [e * 0.1, 0.09, 0.02], '#8a5a3a', { seg: 9 }), p.ball(0.014, [e * 0.045, 0.0, 0.05], ink, { seg: 6 }); p.ball([0.05, 0.04, 0.02], [0, -0.055, 0.045], cream, { seg: 9 }) },
  cup: (p) => { p.lathe([[0, -0.08], [0.07, -0.08], [0.1, 0.05], [0, 0.05]], [-0.02, 0, 0.02], cream, { seg: 12 }); p.ring([0.045, 0.014], [0.1, -0.01, 0.02], cream, { seg: 12, sides: 5, rot: [PI / 2, 0, 0] }) },
  bowl: (p) => { p.lathe([[0, -0.1], [0.05, -0.1], [0.14, 0.01], [0, 0.01]], [0, 0, 0.02], cream, { seg: 14 }); for (const e of [0, 0.05]) p.rod([[-0.02 + e, 0.02, 0.03], [0.09 + e, 0.17, 0.03]], 0.01, ink, { sides: 4 }) },
}

// Big toys on the roof say what is sold below, so nobody needs a sign to read.
const giants = {
  flower(p, x, y, z) {
    p.at([x, y, z], PI / 4, () => {
      p.rod([[0, 0, 0], [0.06, 0.7, 0], [0, 1.25, 0.05]], 0.07, leaf, { sides: 9 })
      for (const e of [-1, 1]) p.ball([0.3, 0.07, 0.15], [e * 0.3, 0.48 + e * 0.06, 0], leaf, { seg: 12, tip: fresh, rot: [0, 0, e * 0.5] })
      p.at([0, 1.32, 0.08], 0, () => {
        for (let i = 0; i < 8; i++) p.add(petal(), [Math.cos((i * PI) / 4) * 0.33, Math.sin((i * PI) / 4) * 0.33, 0], i % 2 ? '#f49ab8' : '#f7b0c8', { rot: [0, 0, (i * PI) / 4], rough: 0.45 })
        p.ball([0.2, 0.2, 0.13], [0, 0, 0.06], '#f7cf52', { seg: 16, rough: 0.45 })
      })
    })
  },
  bear(p, x, y, z) {
    p.at([x, y, z], PI / 4, () => {
      const fur = '#c08a5a', soft = { seg: 18, rough: 0.6 }
      p.ball([0.42, 0.44, 0.38], [0, 0.42, 0], fur, soft)
      p.ball([0.27, 0.28, 0.1], [0, 0.4, 0.32], '#ecd2a8', soft)
      p.ball([0.4, 0.36, 0.36], [0, 1.08, 0.03], fur, soft)
      p.ball([0.17, 0.13, 0.12], [0, 1.0, 0.35], '#ecd2a8', soft)
      p.ball([0.055, 0.04, 0.04], [0, 1.06, 0.46], ink, { seg: 9, rough: 0.2 })
      for (const e of [-1, 1]) {
        p.ball([0.13, 0.13, 0.08], [e * 0.3, 1.38, 0], fur, soft), p.ball([0.075, 0.075, 0.04], [e * 0.3, 1.38, 0.06], '#ecd2a8', { seg: 10 })
        p.ball([0.035, 0.045, 0.025], [e * 0.15, 1.16, 0.345], ink, { seg: 9, rough: 0.2 })
        p.ball([0.13, 0.13, 0.24], [e * 0.25, 0.14, 0.34], fur, soft), p.ball([0.09, 0.09, 0.02], [e * 0.25, 0.15, 0.57], '#ecd2a8', { seg: 12 })
        p.ball([0.12, 0.24, 0.12], [e * 0.42, 0.55, 0.12], fur, { ...soft, rot: [-0.5, 0, e * 0.45] })
      }
      for (const e of [-1, 1]) p.ball([0.12, 0.08, 0.05], [e * 0.11, 0.78, 0.36], '#d8503f', { seg: 10 })
      p.ball(0.05, [0, 0.78, 0.39], '#d8503f', { seg: 9 })
    })
  },
  cup(p, x, y, z) {
    p.at([x, y, z], 0.4, () => {
      p.cyl([0.72, 0.78, 0.09], [0, 0, 0], cream, { seg: 28, b: 0.04 })
      p.lathe([[0, 0.08], [0.3, 0.08], [0.46, 0.2], [0.56, 0.5], [0.58, 0.84], [0.5, 0.84], [0.48, 0.74], [0, 0.74]], [0, 0, 0], '#e2483f', { seg: 28, rough: 0.2 })
      for (let i = 0; i < 9; i++) p.ball([0.07, 0.07, 0.03], [Math.sin(i * 0.7) * 0.555, 0.5 + (i % 2) * 0.12, Math.cos(i * 0.7) * 0.555], cream, { seg: 9, rot: [0, i * 0.7, 0] })
      p.ring([0.54, 0.045], [0, 0.83, 0], cream, { seg: 28, sides: 8 })
      p.cyl([0.49, 0.49, 0.03], [0, 0.72, 0], '#8a5a3a', { seg: 26, b: 0 })
      p.cyl([0.24, 0.24, 0.02], [0.06, 0.745, 0.05], '#f3dcb8', { seg: 20, b: 0 })
      p.ring([0.24, 0.07], [0.68, 0.46, 0], '#e2483f', { seg: 20, sides: 9, rot: [PI / 2, 0, 0], rough: 0.2 })
    })
  },
}
const petal = () => {
  const s = { p: [], n: [], i: [] }
  for (let k = 0; k <= 8; k++) for (let i = 0; i < 12; i++) {
    const [a, b] = [(k / 8) * PI, (i / 12) * PI * 2], n = [Math.cos(a), Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b)]
    s.p.push(n[0] * 0.24, n[1] * 0.15, n[2] * 0.06), s.n.push(n[0], n[1] * 1.4, n[2] * 2.5)
  }
  for (let k = 0; k < 8; k++) for (let i = 0; i < 12; i++) {
    const [a, b] = [k * 12 + i, k * 12 + ((i + 1) % 12)]
    s.i.push(a, b, b + 12, a, b + 12, a + 12)
  }
  return s
}

// ---- What toy the house is. Each draws the walls, the upper floors and the roof, and says how high something on the roof stands.
const skins = {
  // Plastic bricks, another colour for each floor, and a plate full of knobs on top.
  bricks: (tones, more) => (p, o) => {
    const { w, d, far, upper, floors, high, top, trim } = o
    for (let f = 0; f <= floors; f++) p.box([w, f ? high : upper, d], [0, f ? upper + (f - 1) * high : 0, 0], tones[f % tones.length], brick)
    storeys(p, w, d, far, upper, floors, { frame: trim })
    knobs(p, w + 0.1, d + 0.1, top, tones[(floors + 1) % tones.length])
    more?.(p, o)
    return top + 0.17
  },
  // A tin for biscuits: round corners, rolled rims, and a lid that bulges.
  tin: (p, { w, d, far, upper, top, wall, accent }) => {
    p.box([w, top, d], [0, 0, 0], wall, { b: 0.34, ...tin })
    for (const [y, out, h, tone] of [[0, 0.06, 0.12, gold], [upper - 0.06, 0.03, 0.09, gold], [top - 0.34, 0.1, 0.12, gold]]) p.box([w + out * 2, h, d + out * 2], [0, y, 0], tone, { b: h * 0.45, ...tin })
    p.box([w + 0.12, 0.62, d + 0.12], [0, top - 0.28, 0], accent, { b: 0.28, ...tin })
    // Its lid is printed: a line all around, and a flower in every corner.
    const print = { b: 0, ...tin }, [a, b, lid] = [w / 2 - 0.6, d / 2 - 0.6, top + 0.395]
    p.box([w - 0.7, 0.12, d - 0.7], [0, top + 0.28, 0], '#ffe3a6', { b: 0.06, ...tin })
    for (const s of [-1, 1]) {
      p.box([a * 2 + 0.07, 0.012, 0.07], [0, lid, s * b], wall, print), p.box([0.07, 0.012, b * 2], [s * a, lid, 0], wall, print)
      for (const t of [-1, 1]) {
        const [x, z] = [s * (a - 0.4), t * (b - 0.4)]
        for (let i = 0; i < 5; i++) p.cyl([0.12, 0.12, 0.012], [x + Math.cos(i * 1.257) * 0.17, lid, z + Math.sin(i * 1.257) * 0.17], '#e2483f', { seg: 12, ...print })
        p.cyl([0.1, 0.1, 0.018], [x, lid, z], accent, { seg: 12, ...print })
      }
    }
    faces(p, w, d, far, (long, front) => {
      // Printed on: a window, dots, and flowers.
      const n = front ? 3 : 4
      for (let i = 0; i < n; i++) {
        const x = -long / 2 + ((i + 0.5) * long) / n
        hole(p, cuts.arch(0.52, 0.66), [x, upper + 0.08], { rim: accent, wide: 0.08, deep: 0.02, ...tin })
        if (i) for (const h of [0.2, 0.42, 0.64]) p.cyl([0.05, 0.05, 0.012], [x - long / n / 2, upper + h, 0], i % 2 ? '#e2483f' : gold, { seg: 10, b: 0, rot: [PI / 2, 0, 0], ...tin })
      }
    })
    return top + 0.4
  },
  // A paper box from the noodle shop, still open, with the noodles in it.
  pail: (p, { w, d, top }) => {
    const paper = { rough: 0.55, b: 0.02 }
    p.box([w, top, d], [0, 0, 0], '#fbf4e8', paper)
    p.box([w + 0.012, 0.3, d + 0.012], [0, 0.22, 0], '#e2483f', { ...paper, b: 0 })
    for (const [x, z, wide, turn] of [[0, d / 2, w, 0], [0, -d / 2, w, PI], [w / 2, 0, d, PI / 2], [-w / 2, 0, d, -PI / 2]]) p.at([x, top - 0.02, z], turn, () => {
      p.at([0, 0, 0], [0.42, 0, 0], () => {
        p.prism([[-wide / 2, 0], [wide / 2, 0], [wide / 2 + 0.12, 0.8], [-wide / 2 - 0.12, 0.8]], 0.05, [0, 0, 0], '#fbf4e8', { b: 0, rough: 0.55 })
        p.box([wide * 0.8, 0.07, 0.06], [0, 0.62, 0], '#e2483f', { b: 0 })
      })
    })
    p.box([w - 0.05, 0.3, d - 0.05], [0, top, 0], '#f0b95a', { b: 0.12, rough: 0.5 })
    const r = random(44)
    for (let i = 0; i < 34; i++) p.ring([0.22 + r() * 0.34, 0.055], [(r() - 0.5) * (w - 0.9), top + 0.3 + r() * 0.2, (r() - 0.5) * (d - 0.9)], ['#ffe08a', '#ffd670', '#fff0b4'][i % 3], { seg: 15, sides: 5, rot: [(r() - 0.5) * 0.9, 0, (r() - 0.5) * 0.9], rough: 0.4 })
    for (const [x, z] of [[-0.75, 0.75], [0.35, 1.0]]) p.ball([0.42, 0.2, 0.34], [x, top + 0.48, z], '#fffaf0', { seg: 14, rough: 0.4 }), p.ball([0.19, 0.1, 0.17], [x, top + 0.6, z + 0.02], '#ffa42e', { seg: 12, rough: 0.35 })
    for (let i = 0; i < 9; i++) p.ring([0.1, 0.035], [(r() - 0.5) * 2, top + 0.58, (r() - 0.5) * 2.2], '#6cc04a', { seg: 10, sides: 5 })
    for (const e of [0, 0.34]) p.rod([[-0.3 + e, top + 0.2, -0.5], [0.5 + e * 1.6, top + 3.2, -1.7]], 0.07, '#c8322a', { sides: 8, rough: 0.3 })
    return top
  },
  // A wooden doll's house: painted boards, hearts, hinges on its side, and a roof that lifts off.
  doll: (tones) => (p, { w, d, far, upper, floors, high, top, wall, trim }) => {
    p.box([w, top, d], [0, 0, 0], wall, { b: 0.05, ...painted })
    faces(p, w, d, far, (long) => { for (let y = 0.5; y < top - 0.1; y += 0.3) p.box([long - 0.12, 0.028, 0.012], [0, y, 0], '#4f86b4', { b: 0 }) })
    for (const y of [0, upper - 0.09]) p.box([w + 0.16, y ? 0.16 : 0.3, d + 0.16], [0, y, 0], trim, { b: 0.05, ...painted })
    storeys(p, w, d, far, upper, floors, { frame: trim, high })
    gable(p, w, d, top, 1.35, tones, { wall, trim })
    p.at([(-far * w) / 2, 0, 0], (-far * PI) / 2, () => {
      for (const s of [-1, 1]) p.ball([0.11, 0.11, 0.05], [s * 0.085, top + 0.62, 0.02], tones[0], { seg: 12, rough: 0.3 })
      p.prism([[-0.17, 0.58], [0, 0.36], [0.17, 0.58]], 0.08, [0, top, 0.02], tones[0], { b: 0.01, rough: 0.3 })
      for (const y of [0.55, top - 0.5]) p.cyl([0.06, 0.06, 0.34], [-d / 2, y, 0.02], gold, { seg: 10, b: 0.02, ...tin }), p.box([0.3, 0.26, 0.03], [-d / 2 + 0.18, y + 0.04, 0], gold, { b: 0.01, ...tin })
    })
    roofs.chimney(p, far * w * 0.24, top + 1.0, -d * 0.2, '#e2483f')
    return top
  },
  // A milk carton. The top folds to a ridge from side to side.
  milk: (p, { w, d, far, upper, floors, top, wall, accent }) => {
    const waxed = { rough: 0.32, b: 0.04 }, rise = 1.45, [x, z] = [w / 2, d / 2]
    p.box([w, top, d], [0, 0, 0], wall, waxed)
    p.box([w + 0.014, 0.95, d + 0.014], [0, 0, 0], accent, waxed)
    faces(p, w, d, far, (long) => { for (let i = 0, n = 5; i < n; i++) p.cyl([long / n / 2 + 0.004, long / n / 2 + 0.004, 0.014], [-long / 2 + ((i + 0.5) * long) / n, 0.95, -0.007], i % 2 ? wall : accent, { seg: 22, b: 0, rot: [PI / 2, 0, 0], ...waxed }) })
    storeys(p, w, d, far, upper, floors, { frame: accent })
    const ends = [-1, 1].flatMap((s) => {
      const [a, b, ridge, dent] = [[s * x, 0, -z], [s * x, 0, z], [s * x, rise, 0], [s * (x - 1.0), rise - 0.02, 0]]
      return [[a, b, dent], [a, dent, ridge], [b, dent, ridge]]
    })
    p.folds([[[-x, 0, z], [x, 0, z], [x, rise, 0], [-x, rise, 0]], [[-x, 0, -z], [x, 0, -z], [x, rise, 0], [-x, rise, 0]], ...ends], [0, top, 0], wall, { thick: 0.05, rough: 0.32 })
    p.box([w, 0.5, 0.12], [0, top + rise - 0.04, 0], accent, waxed)
    for (let i = 0; i < 9; i++) p.box([0.03, 0.36, 0.13], [-x + 0.2 + (i * (w - 0.4)) / 8, top + rise + 0.03, 0], wall, { b: 0 })
    const lean = Math.atan2(z, rise)
    p.text('MILK', 0.68, [0.44, top + 0.3 * rise, z * 0.7 + 0.04], accent, { fat: 0.18, gap: 0.64, rot: [-lean, 0, 0] })
    p.at([-x + 0.52, top + rise * 0.5, z * 0.5], [PI / 2 - lean, 0, 0], () => (p.cyl([0.36, 0.36, 0.1], [0, 0.02, 0], '#fbf4e8', { seg: 20, b: 0.02 }), p.cyl([0.3, 0.3, 0.34], [0, 0.1, 0], '#e2483f', { seg: 20, b: 0.05, rough: 0.25 })))
    return top
  },
  // Soft felt, sewn together by hand.
  felt: (p, { w, d, far, upper, floors, top, wall, trim, accent }) => {
    const soft = { rough: 1, b: 0.22 }
    p.box([w, top, d], [0, 0, 0], wall, soft)
    faces(p, w, d, far, (long) => {
      // Blanket stitch up both edges and under the roof.
      for (const s of [-1, 1]) for (let y = 0.3; y < top - 0.4; y += 0.27) p.box([0.24, 0.045, 0.04], [s * (long / 2 - 0.2), y, 0.005], trim, { b: 0.015, rough: 1 }), p.box([0.045, 0.25, 0.04], [s * (long / 2 - 0.32), y, 0.005], trim, { b: 0.015, rough: 1 })
      // A round flap for each piece of the roof.
      const n = Math.round(long / 0.7)
      for (let i = 0; i < n; i++) p.cyl([long / n / 2, long / n / 2, 0.12], [-long / 2 + ((i + 0.5) * long) / n, top - 0.08, 0.02], accent, { seg: 18, rot: [PI / 2, 0, 0], b: 0.04, rough: 1 })
    })
    storeys(p, w, d, far, upper, floors, { frame: trim, boxes: 1 })
    p.box([w + 0.26, 0.34, d + 0.26], [0, top - 0.06, 0], accent, { rough: 1, b: 0.16 })
    sew(p, [-w / 2, w / 2, -d / 2, d / 2], top + 0.275, { tone: trim, step: 0.4, gap: 0.16, round: 0.3 })
    return top + 0.28
  },
  // Letter blocks, stacked by hand. Some have a window instead of a letter.
  letters: (p, { w, d, top }) => {
    const rows = 4, s = top / rows, n = 3, m = 4, r = random(17), tones = ['#e2483f', '#3f86d8', '#58b44f', '#f5862e', '#8a63dc'], words = 'BCDEFGHKLMNRSTUVWYZ'
    p.box([w - 0.5, top - 0.1, d - 0.5], [0, 0, 0], '#6b4426', { b: 0 })
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
      if (j < rows - 1 && i < n - 1 && k < m - 1) continue
      const at = [(i - (n - 1) / 2) * s + (r() - 0.5) * 0.05, j * s, (k - (m - 1) / 2) * s - 0.06], tone = tones[Math.floor(r() * 5)], one = () => words[Math.floor(r() * words.length)]
      p.at(at, (r() - 0.5) * 0.07, () => {
        letterBlock(p, s - 0.015, j ? one() : '', tone, one())
        if (j && r() < 0.4) for (const turn of [0, PI / 2]) p.at([0, 0, 0], turn, () => p.at([0, 0, s / 2 + 0.03], 0, () => win(p, 0, s * 0.26, s * 0.46, s * 0.5, { frame: tone, lit: true, sill: false })))
      })
    }
    p.at([0.12, top, 0.95], 0.5, () => letterBlock(p, 1.05, 'A', '#e2483f', 'B'))
    p.prism([[-1.3, 0], [1.3, 0], [0, 1.15]], 1.3, [-0.05, top, -0.85], '#58b44f', { b: 0.06, turn: PI / 2 - 0.12, ...painted })
    p.cyl([0.5, 0.02, 1.1], [0.12, top + 1.05, 0.95], '#ffc62e', { seg: 24, b: 0.02, ...painted })
    return top
  },
  // A box to sort shapes into: every hole has a block that fits.
  sorter: (p, { w, d, far, upper, floors, high, top, accent }) => {
    const tones = ['#e2483f', '#3f86d8', '#ffc62e', '#58b44f', '#8a63dc'], list = ['circle', 'square', 'triangle', 'hexagon'], frame = { deep: 0.06, wide: 0.1, ...painted }
    p.box([w, top, d], [0, 0, 0], bare, { b: 0.08, ...timber })
    for (let f = 0; f < floors; f++) {
      band(p, w, d, upper + f * high - 0.06, tones[(f + 1) % 5], { h: 0.12, out: 0.03, ...painted })
      faces(p, w, d, far, (long, front) => {
        const n = front ? 3 : 5
        for (let i = 0; i < n; i++) hole(p, cuts[list[(i + f + (front ? 1 : 0)) % 4]](0.32), [-long / 2 + ((i + 0.5) * long) / n, upper + f * high + 0.58], { rim: tones[(i * 2 + f) % 5], k: 0.7, ...frame })
      })
    }
    p.box([w + 0.18, 0.2, d + 0.18], [0, top, 0], accent, { b: 0.07, ...painted })
    // The blocks that belong to the holes, tipped out on the lid.
    const y = top + 0.2, block = (kind, s, [x, h, z], tone, turn) => p.prism(cuts[kind](s), 0.8, [x, h, z], tone, { b: 0.05, turn, ...painted })
    block('circle', 0.46, [-0.75, y + 0.46, 1.5], tones[0], 0.7), block('square', 0.5, [0.55, y + 0.43, 1.1], tones[1], 0.4), block('triangle', 0.55, [0.6, y + 1.3, 1.08], tones[2], 0.55), block('hexagon', 0.48, [-0.55, y + 0.42, -0.3], tones[3], 1.2)
    for (const [i, tone] of [tones[4], tones[2]].entries()) p.folds(star(0.62), [0.45, y + 0.05 + i * 0.14, -1.3], tone, { thick: 0.13, rot: [-PI / 2, 0, i * 0.5], rough: 0.4 })
    return y
  },
}

// A house with a shop, cafe, flat or office below and `floors` of windows above it.
function ordinary({ id, spot: [x, z], size: [w, d], floors, tones: [wall, trim, accent], skin, kit, v, sign, giant, east, door = 0.7, prop, style }) {
  const upper = FLOOR + TALL + 0.06, high = 1.12, top = upper + floors * high, side = Math.sign(door) // the end of the front that the door is on
  house({
    id, x, z, w, d, east, door, style,
    inside: (p, k) => kits[kit](p, k, v),
    outside(p, k) {
      const y = skin(p, { w, d, far: k.far, upper, floors, high, top, wall, trim, accent })
      const shop = kit === 'shop' || kit === 'cafe'
      faces(p, w, d, k.far, (long, front) => {
        if (front) {
          doorway(p, door, { tone: accent, frame: trim, light: shop ? 0 : -side })
          const wide = long / 2 + Math.abs(door) - 1.16, mid = -side * (long / 2 - 0.29 - wide / 2)
          if (shop && wide > 0.8) showcase(p, mid, FLOOR + 0.48, wide, 0.95, (sw) => {
            const n = Math.round(sw / 0.3)
            for (let i = 0; i < n; i++) p.at([-sw / 2 + ((i + 0.5) * sw) / n, 0, 0.02], 0, () => ({ toys: () => toy(p, (i * 2 + 1) % 6, 0, 0, 0), flowers: () => bouquet(p, 0, 0, 0, i, 1.3), cakes: () => (p.cyl([0.12, 0.1, 0.03], [0, 0, 0], cream, { seg: 14, b: 0.01 }), p.cyl([0.09, 0.08, 0.13], [0, 0.03, 0], ['#c8604a', '#f3dcb8', '#8a5a3a'][i % 3], { seg: 14, b: 0.03 }), p.ball(0.03, [0, 0.18, 0], '#d8323f', { seg: 7 })), bowls: () => (p.lathe([[0, 0], [0.06, 0], [0.13, 0.12], [0, 0.12]], [0, 0, 0], i % 2 ? cream : '#4f86a8', { seg: 14 }), p.ball([0.1, 0.04, 0.1], [0, 0.12, 0], '#ffe6a0', { seg: 10 })) })[prop]?.(), 1.35)
          }, { frame: trim })
          else if (wide > 0.5) win(p, mid, FLOOR + 0.62, Math.min(1.1, wide - 0.1), 0.82, { frame: trim, lit: true, box: true })
          if (shop) awning(p, 0, upper - 0.36, 0.02, long - 0.1, [accent, cream], { deep: 0.62, drop: 0.3 })
          if (sign) blade(p, side * (long / 2 - 0.12), upper + 0.42, accent, () => icons[sign](p))
        } else {
          const n = Math.round(long / 1.5)
          for (let i = 0; i < n; i++) win(p, -long / 2 + ((i + 0.5) * long) / n, FLOOR + 0.62, 0.7, 0.8, { frame: trim, lit: true })
        }
      })
      if (giant) giants[giant](p, -k.far * w * 0.05, y, d * 0.02)
    },
    street(p) {
      // Pots at the door, and a board for the shops. Around the corner it stands left of the door, out of your way.
      const shop = kit === 'shop' || kit === 'cafe', front = d / 2 + 0.36
      if (!shop) plant(p, door + side * 0.88, 0, front, { size: 1.05, pot: accent })
      else p.at([door + (east ? -side : side) * 0.92, 0, front + 0.1], side * -0.35, () => {
        for (const e of [-1, 1]) p.box([0.46, 0.66, 0.05], [0, 0, e * 0.12], wood, { b: 0.02, rot: [-e * 0.18, 0, 0] })
        p.box([0.36, 0.46, 0.012], [0, 0.12, 0.125], '#2f4038', { b: 0, rot: [-0.18, 0, 0] })
        for (let i = 0; i < 3; i++) p.box([0.25 - (i % 2) * 0.08, 0.035, 0.012], [0, 0.48 - i * 0.11, 0.075 + i * 0.02], i ? cream : gold, { b: 0, rot: [-0.18, 0, 0] })
        solid(p, 0, 0, 0.4, 0.3)
      })
    },
  })
}

const warmRoom = { wall: '#f6dfb4', dado: '#c07f50' }, rose = { wall: '#f3cfc0', dado: '#a8604f', floor: ['#c98a5a', '#bd7d4e'] }, mint = { wall: '#cfe4d2', dado: '#5f9080', floor: ['#d6a36c', '#ca945c'] }, sky = { wall: '#cddcec', dado: '#5f80a8', floor: ['#cf9c68', '#c38f5a'] }

// [middle], [width of the front, depth], floors above the room, colours: wall, trim, accent.
export const others = [
  { id: 'cafe', spot: [-12.1, -2.4], size: [3.9, 5.4], floors: 1, tones: ['#2f9f96', cream, '#ffb43a'], skin: skins.tin, giant: 'cup', kit: 'cafe', v: 0, prop: 'cakes', sign: 'cup', door: 1.0, style: { ...mint, floor: ['#f0e4d0', '#8fb0a4'], tiles: 0.5 } },
  { id: 'toys', spot: [-27.5, 12.3], size: [3.5, 4.4], floors: 1, tones: ['#ffc62e', '#fbf4e8', '#e2483f'], skin: skins.bricks(['#ffc62e', '#3f86d8', '#e2483f']), giant: 'bear', kit: 'shop', v: 1, prop: 'toys', sign: 'bear', door: 0.85, style: sky },
  { id: 'noodles', spot: [-20.15, 7.45], size: [3.4, 3.7], east: true, floors: 0, tones: ['#fbf4e8', '#fbf4e8', '#e2483f'], skin: skins.pail, kit: 'cafe', v: 1, prop: 'bowls', sign: 'bowl', door: -0.85, style: { wall: '#f6d8b0', dado: '#a8402f', floor: ['#8a5a3e', '#7f5036'] } },
  { id: 'rowhouse', spot: [-3.0, 12.3], size: [3.5, 4.4], floors: 1, tones: ['#6fb0e4', '#fbf4e8', '#ffb43a'], skin: skins.doll(['#e2483f', '#ee5a48']), kit: 'flat', v: 1, door: 0.8, style: rose },
  { id: 'studio', spot: [23.05, 7.5], size: [3.3, 3.7], east: true, floors: 1, tones: ['#fbf4e8', '#fbf4e8', '#3f86d8'], skin: skins.milk, kit: 'office', v: 1, door: -0.8, style: warmRoom },
  { id: 'flowers', spot: [9.25, -1.4], size: [3.5, 4.4], floors: 1, tones: ['#f284a8', '#fbf4e8', '#4fae5a'], skin: skins.felt, giant: 'flower', kit: 'shop', v: 0, prop: 'flowers', sign: 'flower', door: 0.85, style: { ...mint, floor: ['#e8dcc8', '#c8b49a'], tiles: 0.45 } },
  { id: 'flat', spot: [23.2, -1.4], size: [3.5, 4.4], floors: 2, tones: [bare, '#fbf4e8', '#f5862e'], skin: skins.letters, kit: 'flat', v: 2, door: 0.8, style: { wall: '#e6d8ec', dado: '#8a70a0', floor: ['#cf9c68', '#c38f5a'] } },
  { id: 'tower', spot: [-26.3, -15.4], size: [4.8, 5.0], floors: 4, tones: ['#e2483f', '#fbf4e8', '#3f86d8'], skin: skins.bricks(['#e2483f', '#ffc62e', '#3f86d8', '#58b44f', '#f5862e', '#e2483f'], (p, { w, d, top, far }) => (roofs.tank(p, far * w * 0.2, top + 0.27, -d * 0.18), roofs.garden(p, -far * w * 0.16, top + 0.27, d * 0.24, 2.1, 0.8), roofs.cat(p, -far * (w / 2 - 0.4), top + 0.27, -d * 0.1))), kit: 'flat', v: 0, door: 1.2, style: warmRoom },
  { id: 'office', spot: [23.65, -15.4], size: [3.1, 5.0], floors: 3, tones: [bare, '#fbf4e8', '#3f86d8'], skin: skins.sorter, kit: 'office', v: 0, door: 0.55, style: mint },
]
export const raiseOthers = () => others.forEach(ordinary)
