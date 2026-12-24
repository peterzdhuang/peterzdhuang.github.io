// The furniture of every room, made of things from around the house. Each piece is one shape, and the copies you see are only those in the room you are in.
// A piece stands on the floor around its own middle and faces +z. Parts with `tint` take the colour a room asks for.
import { InstancedBufferAttribute, InstancedMesh, Vector3 } from 'three'
import { make } from './copies.js'
import { paint } from './look.js'
import { random } from './shapes.js'
import { button, cap, die, domino, marble, matchbox, reel, ruler, star, stick, straw, thimble, thread } from './things.js'
import { block, disc } from './world.js'

const PI = Math.PI
const bare = '#e2b67c', oak = '#c98d55', walnut = '#8a5233', cream = '#f6ead2', steel = '#c9ced8', ink = '#2a2b38', gold = '#eab243', leaf = '#5f9a52', fresh = '#a5cc6a'
const tint = { tint: true }
const wooden = { of: 'wood', rough: 0.65 }, painted = { of: 'painted', rough: 0.4 }, paper = { of: 'card', rough: 0.85, b: 0.012 }, felt = { rough: 1, ...tint }
const glow = (k) => ({ rough: 1.03 + k, b: 0 })
const r = random(8)
const pick = (list) => list[Math.floor(r() * list.length)]
const covers = ['#c8503f', '#3f78a8', '#eab243', '#5f9a62', '#f0e0bf', '#8a5f9c', '#e08a4a']

const bead = (p, x, y, z, size = 0.026, tone = gold) => p.ball(size, [x, y, z], tone, { seg: 9, rough: 0.2 })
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
// Stitches along x.
const seam = (p, x0, x1, y, z) => { for (let x = x0 + 0.03; x < x1; x += 0.1) p.box([0.055, 0.02, 0.02], [x + 0.02, y, z], thread, { b: 0, rough: 1 }) }
// A matchbox as a drawer: its sleeve, the end of its tray, and a bead to pull.
const drawer = (p, x, y, [w, h, d]) => {
  p.box([w, h - 0.008, d], [x, y, 0], '#fff', { ...paper, ...tint })
  p.box([w - 0.05, h - 0.06, 0.02], [x, y + 0.026, d / 2], '#f3dfb4', { ...paper, b: 0.005 })
  bead(p, x, y + h / 2, d / 2 + 0.035, 0.036, '#e2503f')
}
// Two wooden blocks side by side, each with a painted frame and a shape in it, and a board on top.
const blocks = (p) => {
  for (const s of [-1, 1]) {
    p.box([0.49, 0.62, 0.52], [s * 0.25, 0.01, 0], bare, { b: 0.03, ...wooden })
    for (const y of [0.07, 0.52]) p.box([0.4, 0.05, 0.03], [s * 0.25, y, 0.257], '#fff', { b: 0.01, ...painted, ...tint })
    for (const e of [-1, 1]) p.box([0.05, 0.5, 0.03], [s * 0.25 + e * 0.175, 0.07, 0.257], '#fff', { b: 0.01, ...painted, ...tint })
    if (s < 0) p.cyl([0.1, 0.1, 0.02], [-0.25, 0.32, 0.255], '#fff', { seg: 20, b: 0.005, rot: [PI / 2, 0, 0], ...painted, ...tint })
    else p.folds(star(0.13), [0.25, 0.315, 0.266], '#fff', { thick: 0.02, ...painted, ...tint })
  }
  p.box([1.02, 0.075, 0.62], [0, 0.63, 0], cream, { b: 0.03, ...painted })
}
// A paper baking cup, upside down, with light in it. It is r wide at its foot.
const shade = (p, y, r, h) => {
  p.lathe([[r, 0], [r * 0.66, h], [0, h + 0.01]], [0, y, 0], '#ffdf9e', { seg: 22, ...glow(1) })
  p.cyl([r * 0.85, r * 0.85, 0.012], [0, y, 0], '#fff3d0', { seg: 14, ...glow(2) })
  for (let i = 0; i < 18; i++) {
    const [c, s] = [Math.cos((i * PI) / 9) * r, Math.sin((i * PI) / 9) * r]
    p.rod([[c * 1.03, y, s * 1.03], [c * 0.69, y + h, s * 0.69]], r * 0.06, '#fff0c8', { sides: 4, ...glow(1.3) })
  }
}

// Each piece: its width and depth on the floor (one number for round things), and how to draw it.
const pieces = {
  // A button on a reel of thread, with a lolly stick to lean on.
  chair: [0.4, 0.4, (p) => {
    reel(p, '#fff', { r: 0.17, h: 0.32, ...tint })
    button(p, [0, 0.32, 0], '#fff', { r: 0.25, ...tint })
    stick(p, [0, 0.56, -0.24], 0.7, { wide: 0.36, rot: [0, PI / 2, PI / 2] })
  }],
  stool: [0.36, 0, (p) => {
    reel(p, '#fff', { r: 0.16, h: 0.3, ...tint })
    button(p, [0, 0.3, 0], '#fff', { r: 0.2, ...tint })
  }],
  // A golf tee in a slice of cork.
  high: [0.34, 0, (p) => {
    p.cyl([0.17, 0.17, 0.07], [0, 0, 0], '#c99a66', { seg: 18, ...paper })
    p.lathe([[0.02, 0.05], [0.04, 0.14], [0.045, 0.36], [0.075, 0.45], [0.16, 0.53], [0.175, 0.57], [0.15, 0.59], [0.1, 0.56], [0, 0.55]], [0, 0, 0], '#fff', { seg: 18, rough: 0.22, ...tint })
  }],
  // Sewn from felt, on four beads, with buttons on the back.
  sofa: [1.7, 0.72, (p) => {
    for (const s of [-1, 1]) for (const t of [-1, 1]) bead(p, s * 0.7, 0.05, t * 0.24, 0.06, bare)
    p.box([1.66, 0.2, 0.7], [0, 0.08, 0], '#dcdcdc', { b: 0.07, ...felt })
    p.box([1.6, 0.5, 0.2], [0, 0.2, -0.26], '#ececec', { b: 0.09, ...felt })
    for (const s of [-1, 1]) {
      p.box([0.2, 0.36, 0.7], [s * 0.75, 0.13, 0], '#ececec', { b: 0.09, ...felt }), p.box([0.63, 0.15, 0.5], [s * 0.325, 0.25, 0.07], '#fff', { b: 0.065, ...felt })
      seam(p, s * 0.325 - 0.27, s * 0.325 + 0.27, 0.32, 0.315)
      p.at([s * 0.33, 0.6, -0.16], [PI / 2, 0, 0], () => button(p, [0, 0, 0], gold, { r: 0.06 }))
    }
    seam(p, -0.78, 0.78, 0.17, 0.345)
    p.box([0.32, 0.29, 0.13], [-0.47, 0.37, -0.08], cream, { b: 0.06, rough: 1, rot: [-0.32, 0, 0.12] })
    p.box([0.3, 0.27, 0.12], [0.5, 0.37, -0.08], gold, { b: 0.06, rough: 1, rot: [-0.32, 0, -0.16] })
  }],
  armchair: [0.82, 0.7, (p) => {
    for (const s of [-1, 1]) for (const t of [-1, 1]) bead(p, s * 0.28, 0.05, t * 0.24, 0.06, bare)
    p.box([0.8, 0.2, 0.68], [0, 0.08, 0], '#dcdcdc', { b: 0.07, ...felt })
    p.box([0.72, 0.56, 0.2], [0, 0.2, -0.25], '#ececec', { b: 0.09, ...felt })
    for (const s of [-1, 1]) p.box([0.18, 0.34, 0.66], [s * 0.32, 0.13, 0], '#ececec', { b: 0.085, ...felt })
    p.box([0.5, 0.15, 0.5], [0, 0.25, 0.06], '#fff', { b: 0.065, ...felt })
    seam(p, -0.2, 0.22, 0.32, 0.305)
    seam(p, -0.35, 0.36, 0.17, 0.335)
    p.at([0, 0.62, -0.15], [PI / 2, 0, 0], () => button(p, [0, 0, 0], gold, { r: 0.07 }))
  }],
  // The tray of a big matchbox, with a patchwork quilt, and a domino at the head.
  bed: [1.2, 1.95, (p) => {
    p.box([1.22, 0.05, 1.96], [0, 0, 0], '#e9cfa0', paper)
    for (const s of [-1, 1]) p.box([0.05, 0.34, 1.96], [s * 0.585, 0, 0], '#fff', { ...paper, ...tint }), p.box([1.22, 0.34, 0.05], [0, 0, s * 0.955], '#fff', { ...paper, ...tint })
    p.box([1.1, 0.24, 1.84], [0, 0.04, 0], cream, { b: 0.08, rough: 1 })
    p.at([-0.62, 0.42, -0.9], [0, 0, -PI / 2], () => domino(p, [5, 3], { size: 0.54 }))
    p.box([0.8, 0.17, 0.38], [0, 0.27, -0.62], '#fffaf0', { b: 0.08, rough: 1 })
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
      const mine = (i + k) % 2
      p.box([0.285, 0.09, 0.335], [-0.417 + i * 0.278, 0.25, -0.2 + k * 0.325], mine ? '#fff' : [cream, '#ffd166', '#f49ab8'][(i * 2 + k) % 3], { b: 0.042, rough: 1, tint: !!mine })
    }
  }],
  // Three lolly sticks over two reels.
  table: [1.25, 0.74, (p) => {
    for (const s of [-1, 1]) p.at([s * 0.4, 0, 0], 0, () => reel(p, '#fff', { r: 0.18, h: 0.505, ...tint }))
    for (const z of [-0.25, 0, 0.25]) stick(p, [0, 0.505, z], 1.3, { wide: 0.25 })
  }],
  // A big button on a reel.
  round: [0.8, 0, (p) => {
    reel(p, '#fff', { r: 0.2, h: 0.47, ...tint })
    button(p, [0, 0.47, 0], '#fff', { r: 0.44, ...tint })
  }],
  low: [0.95, 0.55, (p) => matchbox(p, [0.86, 0.31, 0.56], '#fff', { open: 0.1, ...tint })],
  // A ruler on drawers and two crayons.
  desk: [1.3, 0.6, (p) => {
    for (const y of [0, 0.245]) drawer(p, -0.42, y, [0.4, 0.245, 0.54])
    for (const [z, tone] of [[-0.2, '#e2503f'], [0.2, '#3f86d0']]) p.cyl([0.022, 0.05, 0.1], [0.56, 0, z], tone, { seg: 12, b: 0.005 }), p.cyl([0.055, 0.055, 0.4], [0.56, 0.09, z], tone, { seg: 12, b: 0.01, rough: 0.8 })
    p.at([0, 0.488, 0], 0, () => ruler(p, 1.34, 0.64, 0.077))
  }],
  // Two screens, keyboard and mouse, for the top of a desk.
  screens: [0, 0, (p) => {
    for (const [x, a] of [[-0.3, 0.22], [0.3, -0.22]]) p.at([x, 0, -0.1], a, () => (p.cyl([0.1, 0.08, 0.025], [0, 0, 0], ink, { seg: 12, b: 0.01 }), p.cyl([0.022, 0.022, 0.16], [0, 0, 0], ink, { seg: 6, b: 0 }), screen(p, 0, 0.12, 0, 0.54, 0.35, x < 0 ? '#8fe0b0' : '#7fc8f0')))
    p.box([0.42, 0.028, 0.14], [0, 0, 0.16], cream, { b: 0.012 })
    for (let i = 0; i < 12; i++) bead(p, -0.165 + (i % 6) * 0.066, 0.03, 0.13 + Math.floor(i / 6) * 0.06, 0.02, ['#e2503f', '#3f86d0', '#5fae5a'][i % 3])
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
  // Two painted lolly sticks hold the boards.
  shelf: [1.0, 0.32, (p) => {
    p.box([0.94, 1.5, 0.03], [0, 0.04, -0.13], '#c9a06a', { ...paper, b: 0 })
    for (const x of [-0.45, 0.51]) stick(p, [x, 0.85, 0], 1.7, { wide: 0.34, rot: [0, 0, PI / 2], tone: '#fff', of: 'painted', ...tint })
    for (const y of [0.06, 0.46, 0.86, 1.24, 1.54]) p.box([0.92, 0.05, 0.3], [0, y, 0], bare, { b: 0.02, ...wooden })
    row(p, -0.12, 0.11, 0.02, 0.62, 0.3)
    row(p, 0.1, 0.51, 0.02, 0.66, 0.3)
    row(p, -0.16, 0.91, 0.02, 0.54, 0.28)
    row(p, 0.2, 1.29, 0.02, 0.4, 0.22)
    p.at([0.3, 0.91, 0.02], 0, () => reel(p, '#fff', { r: 0.09, h: 0.16, ...tint }))
    marble(p, [-0.32, 0.59, 0.03], '#3f8fe0', 0.08)
    p.at([0.32, 0.11, 0.02], 0.4, () => die(p, 0.17))
    marble(p, [-0.24, 1.36, 0.02], '#e2503f', 0.07)
  }],
  // Six small matchboxes under a board.
  sideboard: [1.15, 0.42, (p) => {
    for (const s of [-1, 1]) for (const t of [-1, 1]) bead(p, s * 0.5, 0.05, t * 0.13, 0.055, bare)
    for (const s of [-1, 0, 1]) for (const y of [0.09, 0.32]) drawer(p, s * 0.383, y, [0.375, 0.23, 0.42])
    p.box([1.18, 0.035, 0.44], [0, 0.55, 0], bare, { b: 0.015, ...wooden })
  }],
  // Fifteen drawers in a wooden frame.
  cabinet: [1.6, 0.4, (p) => {
    for (const s of [-1, 0, 1]) for (let k = 0; k < 5; k++) drawer(p, s * 0.5, 0.02 + k * 0.28, [0.49, 0.28, 0.36])
    for (const s of [-1, 1]) p.box([0.045, 1.42, 0.4], [s * 0.772, 0, 0], bare, { b: 0.015, ...wooden })
    p.box([1.64, 0.045, 0.42], [0, 1.42, 0], bare, { b: 0.015, ...wooden })
  }],
  // Felt leaves in a thimble.
  plant: [0.34, 0, (p) => {
    thimble(p, '#fff', { r: 0.19, h: 0.3, ...tint })
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, up = 0.42 + (i % 3) * 0.17, out = 0.2 - (i % 3) * 0.05
      const [x, z] = [Math.cos(a) * out, Math.sin(a) * out]
      p.rod([[0, 0.1, 0], [x * 0.5, up - 0.08, z * 0.5], [x, up, z]], 0.014, leaf, { sides: 4, rough: 1 })
      p.add(leafShape(), [x * 1.25, up + 0.02, z * 1.25], i % 2 ? '#6aa858' : '#4f8f55', { turn: PI / 2 - a, rot: [0.5 - (i % 3) * 0.35, 0, 0], tip: fresh, rough: 1 })
    }
  }],
  // A pom-pom on a stick, in a bottle cap.
  shrub: [0.34, 0, (p) => {
    cap(p, 0.2, 0.16, '#fff', tint)
    p.cyl([0.17, 0.17, 0.05], [0, 0.07, 0], leaf, { seg: 16, b: 0.02, rough: 1 })
    p.cyl([0.028, 0.028, 0.5], [0, 0.08, 0], bare, { seg: 8, b: 0, ...wooden })
    p.pompom(0.25, [0, 0.68, 0], leaf, { n: 120, long: 0.2, tip: fresh, low: 0.75 })
  }],
  // A paper straw on a button, with a baking cup.
  lamp: [0.3, 0, (p) => {
    button(p, [0, 0, 0], '#e2503f', { r: 0.17 })
    p.at([0, 0.03, 0], 0, () => straw(p, 1.05, '#e2503f', 0.03))
    shade(p, 1.0, 0.24, 0.3)
  }],
  tablelamp: [0, 0, (p) => {
    p.ball([0.085, 0.075, 0.085], [0, 0.072, 0], '#fff', { seg: 14, rough: 0.15, ...tint })
    p.cyl([0.018, 0.018, 0.08], [0, 0.13, 0], gold, { seg: 7, b: 0 })
    shade(p, 0.18, 0.145, 0.16)
  }],
  // Kitchen and shop counters come in pieces of one step, so they can stand in a row.
  counter: [1.0, 0.56, blocks],
  // The sink is a bottle cap.
  sink: [1.0, 0.56, (p) => {
    blocks(p)
    p.at([0.05, 0.69, 0.03], 0, () => cap(p, 0.2, 0.1, steel, { of: 'tin', rough: 0.25 }))
    p.cyl([0.17, 0.17, 0.01], [0.05, 0.765, 0.03], '#7cc8f4', { seg: 18, b: 0, rough: 0.06 })
    p.rod([[0.05, 0.7, -0.22], [0.05, 0.98, -0.22], [0.05, 1.03, -0.13], [0.05, 0.96, -0.06]], 0.022, steel, { sides: 7, rough: 0.3 })
    for (const [x, c] of [[-0.36, '#e08a4a'], [-0.27, '#3f78a8']]) p.cyl([0.05, 0.05, 0.13], [x, 0.7, -0.14], c, { seg: 10 })
  }],
  // A painted block with four buttons to cook on, and a thimble for a pot.
  stove: [0.62, 0.56, (p) => {
    p.box([0.62, 0.705, 0.54], [0, 0, 0], '#fff', { b: 0.04, ...painted, ...tint })
    p.box([0.46, 0.28, 0.03], [0, 0.14, 0.262], ink, { b: 0.014, rough: 0.2 })
    p.box([0.36, 0.17, 0.02], [0, 0.19, 0.275], '#ff9a4a', glow(0.8))
    p.rod([[-0.19, 0.47, 0.31], [0.19, 0.47, 0.31]], 0.016, steel, { sides: 6, rough: 0.3 })
    for (let i = 0; i < 4; i++) bead(p, -0.2 + i * 0.133, 0.585, 0.275, 0.03, i % 2 ? '#3f86d0' : '#e2503f')
    for (const x of [-1, 1]) for (const z of [-1, 1]) button(p, [x * 0.145, 0.7, z * 0.125], x * z > 0 ? '#4a4c60' : '#e2503f', { r: 0.11 })
    p.at([-0.145, 0.73, 0.125], 0, () => thimble(p, '#fff', { r: 0.1, h: 0.17, tint: false }))
    p.ball([0.075, 0.06, 0.075], [-0.145, 0.9, 0.125], '#ffffff', { seg: 9, rough: 1 })
  }],
  fridge: [0.64, 0.56, (p) => {
    p.box([0.64, 1.36, 0.56], [0, 0.03, 0], '#fff', { b: 0.12, rough: 0.35, ...tint })
    p.box([0.62, 0.025, 0.03], [0, 0.88, 0.272], ink, { b: 0 })
    for (const [y, h] of [[0.96, 0.22], [0.52, 0.28]]) p.rod([[-0.22, y, 0.31], [-0.22, y + h, 0.31]], 0.02, steel, { sides: 7, rough: 0.3 })
    p.text('ABC', 0.13, [0.08, 0.66, 0.29], ['#e2483f', '#ffc62e', '#3fa8e0'], { fat: 0.2 })
  }],
  till: [0, 0, (p) => {
    p.box([0.36, 0.1, 0.3], [0, 0, 0], '#fff', { b: 0.03, ...tint })
    p.box([0.32, 0.16, 0.18], [0, 0.08, -0.05], '#fff', { b: 0.05, ...tint })
    p.box([0.24, 0.1, 0.02], [0, 0.24, -0.09], ink, { b: 0.009 })
    p.box([0.18, 0.05, 0.012], [0, 0.265, -0.078], '#8fe0b0', glow(1.2))
    for (let i = 0; i < 6; i++) bead(p, -0.08 + (i % 3) * 0.08, 0.11, 0.065 + Math.floor(i / 3) * 0.055, 0.024, ['#e2503f', '#ffc62e', '#3fa8e0'][i % 3])
  }],
  coffee: [0, 0, (p) => {
    p.box([0.62, 0.38, 0.36], [0, 0.03, 0], '#fff', { b: 0.07, rough: 0.3, of: 'tin', ...tint })
    p.box([0.5, 0.05, 0.16], [0, 0.03, 0.2], ink, { b: 0.015 })
    p.box([0.5, 0.12, 0.03], [0, 0.24, 0.175], steel, { b: 0.014, rough: 0.3 })
    for (const x of [-0.13, 0.13]) p.cyl([0.035, 0.045, 0.07], [x, 0.2, 0.2], ink, { seg: 9, b: 0.01 }), p.lathe([[0, 0], [0.03, 0], [0.045, 0.06], [0.035, 0.06], [0, 0.015]], [x, 0.08, 0.2], cream, { seg: 10 })
    for (let i = 0; i < 6; i++) p.lathe([[0, 0], [0.035, 0], [0.05, 0.07], [0.04, 0.07], [0, 0.015]], [-0.2 + (i % 3) * 0.13, 0.41 + (i > 2 ? 0.05 : 0), 0.04], i % 2 ? '#c8503f' : cream, { seg: 9 })
    p.ball(0.022, [0.2, 0.3, 0.195], '#c8503f', { seg: 7 })
  }],
  // A glass case with cakes. Some are buttons.
  cakes: [0, 0, (p) => {
    p.box([0.95, 0.05, 0.42], [0, 0, 0], bare, { b: 0.02, ...wooden })
    p.box([0.9, 0.34, 0.02], [0, 0.05, -0.18], '#ffe2a6', glow(0.8))
    for (const s of [-1, 1]) p.box([0.035, 0.36, 0.4], [s * 0.45, 0.04, 0], steel, { b: 0.015 })
    p.box([0.94, 0.035, 0.42], [0, 0.39, 0], steel, { b: 0.015, rough: 0.3 })
    p.box([0.88, 0.02, 0.3], [0, 0.21, -0.02], cream, { b: 0 })
    for (let i = 0; i < 5; i++) {
      const [x, c] = [-0.34 + i * 0.17, ['#c8503f', '#f0a0ae', '#8a5233', '#f6ead2', '#eab243'][i]]
      p.cyl([0.065, 0.055, 0.07], [x, 0.05, 0.06], c, { seg: 10, b: 0.02 })
      button(p, [x, 0.23, 0.04], ['#8a5233', '#f6ead2', '#e08a4a', '#c8503f', '#a5cc6a'][i], { r: 0.07 })
      bead(p, x, 0.13, 0.06, 0.02, '#c8323a')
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
  // Painted lolly sticks on two dice.
  bench: [1.4, 0.42, (p) => {
    for (const s of [-1, 1]) p.at([s * 0.5, 0, 0], 0, () => die(p, 0.3))
    for (const z of [-0.14, 0, 0.14]) stick(p, [0, 0.3, z], 1.46, { wide: 0.135, tone: '#fff', of: 'painted', ...tint })
  }],
  parcel: [0.42, 0.36, (p) => {
    p.box([0.44, 0.32, 0.36], [0, 0, 0], '#d9a066', { ...paper, b: 0.02 })
    p.box([0.085, 0.326, 0.366], [0, 0, 0], '#fff', { b: 0.02, ...tint })
    p.box([0.13, 0.09, 0.012], [0.13, 0.17, 0.178], cream, { b: 0 })
  }],
  // A stack of building bricks that blinks.
  server: [0.62, 0.56, (p) => {
    p.box([0.64, 1.36, 0.56], [0, 0, 0], '#fff', { b: 0.03, of: 'bricks', rough: 0.26, ...tint })
    p.studs(0.64, 0.56, [0, 1.36, 0], '#fff', { step: 0.2, seg: 9, rough: 0.26, ...tint })
    p.box([0.52, 1.24, 0.02], [0, 0.06, 0.275], ink, { b: 0.008 })
    for (let i = 0; i < 6; i++) {
      p.box([0.46, 0.14, 0.035], [0, 0.1 + i * 0.195, 0.285], '#4a4c60', { b: 0.014, rough: 0.4 })
      for (let k = 0; k < 4; k++) p.ball(0.022, [-0.17 + k * 0.08, 0.17 + i * 0.195, 0.306], (i * 3 + k) % 5 ? '#8fe0b0' : '#ffb054', { seg: 7, ...glow((i + k) % 3 ? 1.4 : 0.4) })
      p.box([0.1, 0.02, 0.012], [0.15, 0.16 + i * 0.195, 0.304], steel, { b: 0 })
    }
  }],
  // A sheet of paper in a frame of lolly sticks, with a plan drawn in crayon.
  whiteboard: [0, 0, (p) => {
    p.box([1.3, 0.8, 0.02], [0, 0, 0], '#fbf8ef', { ...paper, b: 0 })
    for (const y of [0.02, 0.8]) stick(p, [0, y, 0.02], 1.52, { wide: 0.12, rot: [PI / 2, 0, 0] })
    for (const x of [-0.66, 0.66]) stick(p, [x, 0.4, 0.05], 1.02, { wide: 0.12, rot: [0, PI / 2, PI / 2] })
    for (const [x, y, w, h, c] of [[-0.42, 0.52, 0.24, 0.15, '#3f78a8'], [0.02, 0.52, 0.24, 0.15, '#5f9a62'], [0.42, 0.52, 0.2, 0.15, '#c8503f'], [-0.2, 0.18, 0.26, 0.15, '#eab243'], [0.3, 0.18, 0.26, 0.15, '#8a5f9c']]) p.box([w, h, 0.012], [x, y, 0.022], c, { b: 0, rough: 0.9 })
    for (const line of [[[-0.3, 0.59], [-0.1, 0.59]], [[0.14, 0.59], [0.32, 0.59]], [[-0.4, 0.51], [-0.24, 0.34]], [[0.04, 0.51], [0.24, 0.34]]]) p.rod(line.map(([x, y]) => [x, y, 0.03]), 0.012, ink, { sides: 4, rough: 0.9 })
  }],
  // A block with a big marble on top.
  cooler: [0.36, 0.36, (p) => {
    p.box([0.36, 0.72, 0.36], [0, 0, 0], cream, { b: 0.04, ...painted })
    p.box([0.22, 0.2, 0.02], [0, 0.44, 0.178], ink, { b: 0.008 })
    for (const [x, c] of [[-0.05, '#3f78a8'], [0.05, '#c8503f']]) bead(p, x, 0.58, 0.19, 0.026, c)
    p.cyl([0.12, 0.1, 0.07], [0, 0.71, 0], '#3f86d0', { seg: 16, b: 0.02 })
    marble(p, [0, 0.95, 0], '#8fd4f4', 0.2)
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
  // Flowers in a thimble.
  bucket: [0.34, 0, (p) => bouquet(p, 0, 0, 0, 0, 1.5, true)],
}

const rack = (p) => {
  for (const x of [-0.57, 0.63]) stick(p, [x, 0.74, 0], 1.48, { wide: 0.36, rot: [0, 0, PI / 2], tone: '#fff', of: 'painted', ...tint })
  for (const y of [0.05, 0.45, 0.85, 1.25]) p.box([1.18, 0.065, 0.34], [0, y, 0], bare, { b: 0.025, ...wooden })
  p.box([1.18, 1.3, 0.03], [0, 0.05, -0.165], '#c9a06a', { ...paper, b: 0 })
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
    if (tinted) thimble(p, '#fff', { r: 0.1, h: 0.2, ...tint })
    else p.lathe([[0, 0], [0.085, 0], [0.11, 0.2], [0.09, 0.2], [0, 0.17]], [0, 0, 0], ['#7fb0c0', '#d9d2c2', '#c98060'][kind % 3], { seg: 12 })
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
