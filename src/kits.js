// The ordinary houses between the 11 places. Four kinds of rooms (flat, shop, cafe, office), each with small variations.
// k says where things go: k.u(t) is t steps away from the far side wall, k.v(t) is t steps away from the back wall.
import { band, bricks, doorway, faces, flat as flatRoof, gable, roofs, showcase, steps, storeys, TALL, FLOOR, win } from './facade.js'
import { bouquet, set, toy } from './furniture.js'
import { awning, cream, fresh, glow, gold, ink, lampAt, leaf, plant, red, rug, roundRug, solid, steel, table, wood } from './kit.js'
import { house } from './rooms.js'

const PI = Math.PI

// ---- Things on the walls.

// A framed picture: a few flat shapes on a pale sheet. The wall is at z = 0.
export function picture(p, x, y, w, h, kind = 0, frame = wood) {
  p.box([w + 0.12, h + 0.12, 0.05], [x, y - 0.06, 0.02], frame, { b: 0.022 })
  p.box([w, h, 0.02], [x, y, 0.045], ['#fff1d8', '#dcecf0', '#ffe0cf', '#33436e'][kind % 4], { b: 0 })
  p.at([x, y, 0.06], 0, () => {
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
    if (noodles) set(p, 'stove', u(1.36), 0, s(0.26), { tone: cream })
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
    sideWall(p, k, () => (picture(p, k.far * -(k.deep / 2 - 2.65), 1.05, 0.56, 0.44, v + 1), picture(p, k.far * -(k.deep / 2 - 3.6), 1.15, 0.36, 0.4, v)))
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
  bowl(p, x, y, z) {
    p.at([x, y, z], 0.5, () => {
      p.lathe([[0, 0], [0.26, 0], [0.28, 0.07], [0.62, 0.42], [0.7, 0.62], [0.62, 0.62], [0.55, 0.5], [0, 0.5]], [0, 0, 0], '#d8503f', { seg: 26, rough: 0.35 })
      p.ring([0.665, 0.035], [0, 0.6, 0], cream, { seg: 26, sides: 7 })
      p.cyl([0.58, 0.6, 0.06], [0, 0.5, 0], '#e8a850', { seg: 24, b: 0.02 })
      for (let i = 0; i < 7; i++) p.ring([0.16 + (i % 3) * 0.1, 0.035], [Math.cos(i) * 0.16, 0.57 + (i % 2) * 0.03, Math.sin(i) * 0.14], '#ffe6a0', { seg: 18, sides: 6 })
      p.ball([0.17, 0.09, 0.14], [-0.24, 0.62, 0.22], '#fffaf0', { seg: 12 })
      p.ball([0.08, 0.05, 0.07], [-0.24, 0.68, 0.23], '#f7a83c', { seg: 10 })
      for (const e of [0, 0.16]) p.rod([[0.05 + e, 0.55, -0.1], [0.75 + e, 1.35, -0.5]], 0.035, '#5b3826', { sides: 8 })
      for (const [a, b] of [[0.3, 0.2], [0.18, 0.34], [0.36, 0.02]]) p.ring([0.05, 0.018], [a, 0.63, b], fresh, { seg: 10, sides: 5 })
    })
  },
  cup(p, x, y, z) {
    p.at([x, y, z], 0.4, () => {
      p.cyl([0.72, 0.78, 0.09], [0, 0, 0], cream, { seg: 28, b: 0.04 })
      p.lathe([[0, 0.08], [0.3, 0.08], [0.46, 0.2], [0.56, 0.5], [0.58, 0.84], [0.5, 0.84], [0.48, 0.74], [0, 0.74]], [0, 0, 0], '#4f8f80', { seg: 28, rough: 0.35 })
      p.ring([0.54, 0.045], [0, 0.83, 0], cream, { seg: 28, sides: 8 })
      p.cyl([0.49, 0.49, 0.03], [0, 0.72, 0], '#8a5a3a', { seg: 26, b: 0 })
      p.cyl([0.24, 0.24, 0.02], [0.06, 0.745, 0.05], '#f3dcb8', { seg: 20, b: 0 })
      p.ring([0.24, 0.07], [0.68, 0.46, 0], '#4f8f80', { seg: 20, sides: 9, rot: [PI / 2, 0, 0] })
      for (const [a, h] of [[-0.16, 0.5], [0.12, 0.62]]) p.rod([[a, 0.95, 0], [a + 0.1, 1.05 + h * 0.3, 0], [a - 0.06, 1.0 + h * 0.7, 0], [a + 0.05, 1.0 + h, 0]], 0.045, '#e8e6f4', { sides: 8 })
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

// A house with a shop, cafe, flat or office below and `floors` of windows above it.
function ordinary({ id, spot: [x, z], size: [w, d], floors, tones: [wall, trim, accent], roof, tiles, kit, v, sign, giant, east, door = 0.7, prop, style }) {
  const upper = FLOOR + TALL + 0.06, high = 1.12, top = upper + floors * high, side = Math.sign(door) // the end of the front that the door is on
  house({
    id, x, z, w, d, east, door, style,
    inside: (p, k) => kits[kit](p, k, v),
    outside(p, k) {
      p.box([w, upper + floors * high, d], [0, 0, 0], wall, { b: 0.1, rough: 0.7 })
      p.box([w + 0.12, 0.34, d + 0.12], [0, 0, 0], trim, { b: 0.06, rough: 0.7 })
      band(p, w, d, upper - 0.09, trim)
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
        bricks(p, long, 0.5, top - 0.3, trim)
      })
      storeys(p, w, d, k.far, upper, floors, { frame: trim, boxes: 0.35 })
      for (let f = 1; f < floors; f++) band(p, w, d, upper + f * high - 0.05, trim, { h: 0.09, out: 0.04 })
      roof(p, { w, d, top, wall, trim, tiles, far: k.far })
      if (giant) giants[giant](p, -k.far * w * 0.05, top + 0.18, d * 0.02)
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

const looks = {
  gable: (tones, dormer = 0) => (p, { w, d, top, wall, trim, far }) => (gable(p, w, d, top, 1.25, tones, { wall, trim, dormer }), roofs.chimney(p, far * w * 0.24, top + 1.0, -d * 0.2)),
  steps: (tones) => (p, { w, d, top, far }) => (steps(p, w, d, top, 1.15, tones), roofs.skylight(p, 0, top + 1.19, 0, 0.5, 0.6)),
  tank: (p, { w, d, top, wall, trim, far }) => (flatRoof(p, w, d, top, { wall, trim }), roofs.tank(p, far * w * 0.2, top + 0.18, -d * 0.18), roofs.garden(p, -far * w * 0.16, top + 0.18, d * 0.22, 1.7, 0.6), roofs.cat(p, -far * (w / 2 - 0.05), top + 0.5, -d * 0.1)),
  terrace: (p, { w, d, top, wall, trim }) => (flatRoof(p, w, d, top, { wall, trim }), roofs.terrace(p, w, d, top + 0.18)),
  washing: (p, { w, d, top, wall, trim, far }) => (flatRoof(p, w, d, top, { wall, trim }), roofs.washing(p, 0, top + 0.18, d * 0.08), roofs.vents(p, far * w * 0.22, top + 0.18, -d * 0.28), roofs.garden(p, 0, top + 0.18, d * 0.33, w - 0.9, 0.42)),
  vents: (p, { w, d, top, wall, trim, far }) => (flatRoof(p, w, d, top, { wall, trim }), roofs.skylight(p, -far * w * 0.14, top + 0.18, d * 0.14), roofs.vents(p, far * w * 0.18, top + 0.18, -d * 0.22), roofs.garden(p, 0, top + 0.18, d * 0.36, w - 0.8, 0.4)),
  giant: (deck) => (p, { w, d, top, wall, trim }) => flatRoof(p, w, d, top, { wall, trim, deck }),
}
const warmRoom = { wall: '#f6dfb4', dado: '#c07f50' }, rose = { wall: '#f3cfc0', dado: '#a8604f', floor: ['#c98a5a', '#bd7d4e'] }, mint = { wall: '#cfe4d2', dado: '#5f9080', floor: ['#d6a36c', '#ca945c'] }, sky = { wall: '#cddcec', dado: '#5f80a8', floor: ['#cf9c68', '#c38f5a'] }

// [middle], [width of the front, depth], floors above the room, colours: wall, trim, accent.
export const others = [
  { id: 'cafe', spot: [-12.1, -2.4], size: [3.9, 5.4], floors: 1, tones: ['#f0dcc0', cream, '#4f8f80'], roof: looks.giant('#a4ccb8'), giant: 'cup', kit: 'cafe', v: 0, prop: 'cakes', sign: 'cup', door: 1.0, style: { ...mint, floor: ['#f0e4d0', '#8fb0a4'], tiles: 0.5 } },
  { id: 'toys', spot: [-27.5, 12.3], size: [3.5, 4.4], floors: 1, tones: ['#e8b850', cream, '#d8503f'], roof: looks.giant('#a8c8dc'), giant: 'bear', kit: 'shop', v: 1, prop: 'toys', sign: 'bear', door: 0.85, style: sky },
  { id: 'noodles', spot: [-20.15, 7.45], size: [3.4, 3.7], east: true, floors: 0, tones: ['#c8604a', cream, '#c2452f'], roof: looks.giant('#f0d49a'), giant: 'bowl', kit: 'cafe', v: 1, prop: 'bowls', sign: 'bowl', door: -0.85, style: { wall: '#f6d8b0', dado: '#a8402f', floor: ['#8a5a3e', '#7f5036'] } },
  { id: 'rowhouse', spot: [-3.0, 12.3], size: [3.5, 4.4], floors: 1, tones: ['#7fa8b8', cream, '#d8703f'], roof: looks.gable(['#d8704a', '#c8603f', '#e08058'], 1), kit: 'flat', v: 1, door: 0.8, style: rose },
  { id: 'studio', spot: [23.05, 7.5], size: [3.3, 3.7], east: true, floors: 1, tones: ['#d89a7a', cream, '#5f86a8'], roof: looks.vents, kit: 'office', v: 1, door: -0.8, style: warmRoom },
  { id: 'flowers', spot: [9.25, -1.4], size: [3.5, 4.4], floors: 1, tones: ['#f0b8a8', cream, '#5f9a72'], roof: looks.giant('#bcd8a0'), giant: 'flower', kit: 'shop', v: 0, prop: 'flowers', sign: 'flower', door: 0.85, style: { ...mint, floor: ['#e8dcc8', '#c8b49a'], tiles: 0.45 } },
  { id: 'flat', spot: [23.2, -1.4], size: [3.5, 4.4], floors: 2, tones: ['#b8a0c8', cream, '#e8a04a'], roof: looks.steps(['#e8a45c', '#dc964c']), kit: 'flat', v: 2, door: 0.8, style: { wall: '#e6d8ec', dado: '#8a70a0', floor: ['#cf9c68', '#c38f5a'] } },
  { id: 'tower', spot: [-26.3, -15.4], size: [4.8, 5.0], floors: 4, tones: ['#d87f5f', cream, '#4f86a8'], roof: looks.tank, kit: 'flat', v: 0, door: 1.2, style: warmRoom },
  { id: 'office', spot: [23.65, -15.4], size: [3.1, 5.0], floors: 3, tones: ['#8fb0a0', cream, '#d8703f'], roof: looks.terrace, kit: 'office', v: 0, door: 0.55, style: mint },
]
export const raiseOthers = () => others.forEach(ordinary)
