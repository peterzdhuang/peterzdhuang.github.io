// Things from around the house, at their real size next to the toys: one step in the city is about four centimetres.
// Each one stands at the middle of the Parts it gets, unless it says otherwise.
const PI = Math.PI
const ink = '#2a2b38', bare = '#e2b67c', paper = '#fbf4e4', silver = '#c9ced8'
export const thread = '#f7efdc'
// Turned like this, a thing that stands up lies along x instead.
export const lying = [0, 0, -PI / 2]

// Stitches on height y along the four sides of a patch, a little inside its edge.
export function sew(p, [x0, x1, z0, z1], y, { tone = thread, step = 0.36, gap = 0.12, round = 0.45 } = {}) {
  for (const [from, to, side, along] of [[x0, x1, z0 + gap, 1], [x0, x1, z1 - gap, 1], [z0, z1, x0 + gap, 0], [z0, z1, x1 - gap, 0]]) {
    const n = Math.max(1, Math.round((to - from - round * 2) / step))
    for (let i = 0; i < n; i++) {
      const v = from + round + ((i + 0.5) * (to - from - round * 2)) / n
      p.box(along ? [step * 0.55, 0.022, 0.045] : [0.045, 0.022, step * 0.55], along ? [v, y, side] : [side, y, v], tone, { b: 0, rough: 1 })
    }
  }
}

// A wax crayon in its paper sleeve.
export function crayon(p, tone, { long = 2.4, r = 0.24 } = {}) {
  p.cyl([r, r, long], [0, 0, 0], tone, { seg: 16, b: 0.03, rough: 0.6 })
  p.cyl([r * 1.06, r * 1.06, long - 0.36], [0, 0.18, 0], tone, { seg: 16, b: 0.01, rough: 0.9 })
  for (const y of [0.3, 0.44, long - 0.42]) p.cyl([r * 1.09, r * 1.09, 0.06], [0, y, 0], ink, { seg: 16, b: 0, rough: 0.9 })
  p.cyl([r * 0.97, r * 0.36, r * 2.3], [0, long, 0], tone, { seg: 16, b: 0.03, rough: 0.6 })
}

// A pencil, sharpened at the top. With `rubber` it has a pink one at the other end.
export function pencil(p, tone, { long = 4.4, r = 0.15, rubber = false } = {}) {
  const six = Array.from({ length: 6 }, (_, i) => [Math.cos((i * PI) / 3) * r, Math.sin((i * PI) / 3) * r])
  p.prism(six, long, [0, long / 2, 0], tone, { rot: [PI / 2, 0, 0], b: 0.02, rough: 0.35 })
  p.cyl([r * 0.98, r * 0.34, r * 3.2], [0, long, 0], bare, { seg: 12, b: 0.01, of: 'wood', rough: 0.8 })
  p.cyl([r * 0.36, r * 0.06, r * 1.1], [0, long + r * 3.1, 0], rubber ? ink : tone, { seg: 8, b: 0.005 })
  if (!rubber) return
  p.cyl([r * 1.1, r * 1.1, 0.34], [0, -0.3, 0], silver, { seg: 14, b: 0.02, rough: 0.25, of: 'tin' })
  p.cyl([r, r * 1.02, 0.34], [0, -0.6, 0], '#f08a92', { seg: 14, b: 0.05, rough: 0.8 })
}

// A wooden stick from an ice lolly. It lies along x.
export const stick = (p, [x, y, z], long, { turn = 0, wide = 0.42, tone = bare, thick = 0.06, ...o } = {}) =>
  p.slab([long, thick, wide, wide * 0.49], [x, y, z], tone, { b: 0.015, turn, rough: 0.7, of: 'wood', ...o })

export const marble = (p, at, tone, r = 0.21) => p.ball(r, at, tone, { seg: 16, rough: 0.06 })

export function button(p, [x, y, z], tone, { r = 0.3, turn = 0.4 } = {}) {
  p.lathe([[0, 0], [r * 0.86, 0], [r, r * 0.1], [r, r * 0.24], [r * 0.88, r * 0.32], [r * 0.72, r * 0.22], [0, r * 0.2]], [x, y, z], tone, { seg: 22, rough: 0.25 })
  for (let i = 0; i < 4; i++) {
    const a = turn + (i * PI) / 2
    p.cyl([r * 0.12, r * 0.12, 0.012], [x + Math.cos(a) * r * 0.32, y + r * 0.2, z + Math.sin(a) * r * 0.32], ink, { seg: 8, b: 0 })
  }
}

// A wooden reel full of thread.
export function reel(p, tone, { r = 0.4, h = 0.6 } = {}) {
  for (const y of [0, h - 0.09]) p.cyl([r, r, 0.09], [0, y, 0], bare, { seg: 22, b: 0.03, of: 'wood' })
  const rows = 7, low = 0.09, high = h - 0.09
  p.lathe(Array.from({ length: rows * 2 + 1 }, (_, i) => [r * (i % 2 ? 0.86 : 0.8), low + ((high - low) * i) / (rows * 2)]), [0, 0, 0], tone, { seg: 20, rough: 1 })
}

const dots = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [-1, 1], [1, -1], [1, 1]], 5: [[-1, -1], [-1, 1], [1, -1], [1, 1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] }
export function die(p, size = 0.5, tone = paper) {
  const s = size / 2, k = size * 0.25, dot = [size * 0.085, size * 0.085, 0.012]
  p.box([size, size, size], [0, 0, 0], tone, { b: size * 0.14, rough: 0.25 })
  for (const [u, v] of dots[5]) p.cyl(dot, [u * k, size, v * k], ink, { seg: 8, b: 0 })
  for (const [u, v] of dots[3]) p.cyl(dot, [u * k, s + v * k, s], ink, { seg: 8, b: 0, rot: [PI / 2, 0, 0] })
  for (const [u, v] of dots[6]) p.cyl(dot, [s, s + u * k, v * k], ink, { seg: 8, b: 0, rot: [0, 0, -PI / 2] })
}

// It stands on its short side and faces +z.
export function domino(p, [a, b], { size = 1, tone = paper } = {}) {
  p.box([1.15 * size, 2.3 * size, 0.34 * size], [0, 0, 0], tone, { b: 0.08 * size, rough: 0.3 })
  p.box([0.9 * size, 0.05 * size, 0.02], [0, 1.12 * size, 0.17 * size], ink, { b: 0 })
  for (const [n, y] of [[a, 0.58], [b, 1.72]]) for (const [u, v] of dots[n]) p.cyl([0.1 * size, 0.1 * size, 0.02], [u * 0.3 * size, (y + v * 0.32) * size, 0.16 * size], ink, { seg: 10, b: 0, rot: [PI / 2, 0, 0] })
}

// A wooden block with a painted letter on its front and its right side, inside a painted frame.
export function letterBlock(p, size, letter, tone, side = letter) {
  const s = size / 2, w = size * 0.07
  p.box([size, size, size], [0, 0, 0], bare, { b: size * 0.07, of: 'wood', rough: 0.55 })
  for (const [turn, ch] of [[0, letter], [PI / 2, side]])
    p.at([0, 0, 0], turn, () => {
      for (const y of [0.1, 0.83]) p.box([size * 0.8, w, 0.05], [0, y * size, s - 0.01], tone, { b: 0.01, of: 'painted' })
      for (const x of [-1, 1]) p.box([w, size * 0.8, 0.05], [x * size * 0.365, 0.1 * size, s - 0.01], tone, { b: 0.01, of: 'painted' })
      p.text(ch, size * 0.46, [0, size * 0.27, s], tone, { fat: 0.17, rough: 0.45 })
    })
  p.box([size * 0.8, 0.05, size * 0.8], [0, size - 0.02, 0], tone, { b: 0.01, of: 'painted' })
  p.box([size * 0.66, 0.05, size * 0.66], [0, size - 0.005, 0], bare, { b: 0.01, of: 'wood' })
}

// A bottle cap with ridges all around, open at the top.
export function cap(p, r, h, tone) {
  const n = Math.round(r * 34)
  p.lathe([[0, 0], [r * 0.94, 0], [r, 0.06], [r, h], [r * 0.9, h], [r * 0.88, 0.07], [0, 0.07]], [0, 0, 0], tone, { seg: 36, rough: 0.35 })
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2
    p.box([0.05, h - 0.12, 0.06], [Math.cos(a) * r, 0.06, Math.sin(a) * r], tone, { b: 0.02, rough: 0.35, turn: -a })
  }
}

// A flat star that faces +z, for folds().
export const star = (r, k = 0.45) => [[[0, 0, 0], ...Array.from({ length: 11 }, (_, i) => [-Math.sin((i * PI) / 5) * r * (i % 2 ? k : 1), Math.cos((i * PI) / 5) * r * (i % 2 ? k : 1), 0])]]

// A plastic building brick, two knobs deep and `long` knobs wide.
export function toyBrick(p, [x, y, z], tone, { long = 4, turn = 0 } = {}) {
  p.at([x, y, z], turn, () => {
    p.box([long * 0.42 - 0.02, 0.48, 0.82], [0, 0, 0], tone, { b: 0.03, rough: 0.26 })
    p.studs(long * 0.42 - 0.02, 0.82, [0, 0.48, 0], tone, { step: 0.42, rough: 0.26, seg: 9 })
  })
}

// A striped paper straw.
export function straw(p, long, tone, r = 0.1) {
  const n = Math.round(long * 7)
  p.cyl([r, r, long], [0, 0, 0], paper, { seg: 12, b: 0.01, rough: 0.8 })
  p.rod(Array.from({ length: n + 1 }, (_, i) => [Math.cos(i * 0.9) * r * 0.9, 0.04 + (i * (long - 0.08)) / n, Math.sin(i * 0.9) * r * 0.9]), r * 0.3, tone, { sides: 4, rough: 0.8 })
}

// Reading glasses, folded open, with the lenses towards +z.
export function glasses(p, tone = '#8a3f2c') {
  for (const s of [-1, 1]) {
    p.ring([0.66, 0.07], [s * 0.82, 0.66, 0], tone, { seg: 26, sides: 7, rot: [PI / 2, 0, 0], rough: 0.25 })
    p.rod([[s * 1.46, 0.86, 0], [s * 1.52, 0.86, -0.2], [s * 1.46, 0.8, -2.5], [s * 1.4, 0.4, -3.1]], 0.06, tone, { sides: 7, rough: 0.25 })
  }
  p.rod([[-0.2, 0.78, 0], [0, 0.92, 0], [0.2, 0.78, 0]], 0.06, tone, { sides: 7, rough: 0.25 })
}

// A boat folded from one sheet of paper. It points to +z.
export function paperBoat(p, tone = paper, trim = '#e2604c') {
  const [bow, stern, k1, k2, top] = [[0, 0.62, 1.15], [0, 0.62, -1.15], [0, 0, 0.5], [0, 0, -0.5], [0, 1.2, 0]]
  for (const s of [-1, 1]) {
    const mid = [s * 0.48, 0.46, 0]
    p.folds([[k1, bow, mid], [k2, k1, mid], [stern, k2, mid]], [0, 0, 0], tone, { thick: 0.03, rough: 0.85 })
    p.folds([[top, [s * 0.16, 0.2, 0.62], [s * 0.16, 0.2, -0.62]]], [0, 0, 0], tone, { thick: 0.03, rough: 0.85 })
    // A painted line along the rim.
    p.rod([bow, mid, stern], 0.03, trim, { sides: 4, rough: 0.85 })
  }
}

export function duck(p) {
  const yellow = '#ffc62e', shiny = { rough: 0.3 }
  p.ball([0.82, 0.56, 1.05], [0, 0.42, 0], yellow, { seg: 24, ...shiny })
  p.ball([0.34, 0.3, 0.5], [0, 0.78, -0.86], yellow, { seg: 14, rot: [0.7, 0, 0], ...shiny })
  p.ball(0.56, [0, 1.32, 0.52], yellow, { seg: 22, ...shiny })
  for (const s of [-1, 1]) {
    p.ball([0.16, 0.34, 0.55], [s * 0.74, 0.56, -0.12], yellow, { seg: 14, rot: [0.25, 0, s * 0.25], ...shiny })
    p.ball([0.08, 0.11, 0.05], [s * 0.22, 1.46, 1.0], ink, { seg: 10, rot: [0, s * 0.4, 0], rough: 0.15 })
    p.ball(0.03, [s * 0.2, 1.5, 1.05], '#ffffff', { seg: 6 })
  }
  p.ball([0.26, 0.07, 0.24], [0, 1.27, 1.08], '#f07a2c', { seg: 12, ...shiny })
  p.ball([0.2, 0.06, 0.18], [0, 1.19, 1.04], '#e2652a', { seg: 12, ...shiny })
}
