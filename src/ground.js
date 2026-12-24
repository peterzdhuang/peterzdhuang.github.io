// What the city stands on: roads, sidewalks, lawns and the river, all on a thick wooden board on a table.
import { Mesh } from 'three'
import { cream, glow, lampAt, post } from './kit.js'
import { mood, paint } from './look.js'
import { Parts, random } from './shapes.js'
import { blocks, curb, edges, half, inMarket, lane, river, streets, walk } from './world.js'

const PI = Math.PI
const line = '#b9b2d2', grass = '#6f9a55', stone = '#b3a8b8', pale = '#d6cbd6'
const paving = { rough: 0.9, b: 0.05 }
const flock = { rough: 1, b: 0.05 }
const [quayWest, quayEast] = [river.x - river.half, river.x + river.half]
const table = -2.4 // how far below the sidewalks it is

// A lawn, a square or a building plot, by its west, east, north and south side.
const plot = (p, [x0, x1, z0, z1], color, o = flock, high = 0.07) => p.slab([x1 - x0, high, z1 - z0, 0.45], [(x0 + x1) / 2, 0, (z0 + z1) / 2], color, o)

function roads(p) {
  const y = -curb + 0.002
  const dash = (w, d, x, z) => inMarket(x, z) || p.slab([w, 0.012, d, Math.min(w, d) * 0.45], [x, y, z], line, { b: 0, rough: 0.7 })
  const clear = (v, list) => list.every((c) => Math.abs(v - c) > lane + 1.9)
  for (const z of streets.across) for (let x = -half.x + 0.7; x < 25; x += 1.7) if (clear(x, streets.down)) dash(0.8, 0.12, x, z)
  for (const x of streets.down) for (let z = -half.z + 0.7; z < 15; z += 1.7) if (clear(z, streets.across)) dash(0.12, 0.8, x, z)
  // Crosswalks on every arm of every crossing.
  for (const x of streets.down)
    for (const z of streets.across)
      for (const s of [-1, 1])
        for (let i = -2; i <= 2; i++) {
          if (x + s * 2 < 28) dash(1.1, 0.3, x + s * (lane + 0.85), z + i * 0.56)
          if (z + s * 2 < 19) dash(0.3, 1.1, x + i * 0.56, z + s * (lane + 0.85))
        }
}

function land(p) {
  const { asphalt, concrete } = mood
  // The soil you see along the cut edge of the model, the road on top of it, and the city blocks on the road.
  for (const [x0, x1] of [[-half.x, quayWest], [quayEast, half.x]]) {
    const [x, w] = [(x0 + x1) / 2, x1 - x0]
    p.box([w, 0.9, half.z * 2], [x, -1.2, 0], '#7a5238', { b: 0.06, rough: 1 })
    p.box([w, 0.26, half.z * 2], [x, -curb - 0.26, 0], asphalt, { b: 0.08, rough: 0.8 })
  }
  for (const [x0, x1, z0, z1] of [...blocks, ...edges]) p.slab([x1 - x0, 0.2, z1 - z0, Math.min(1.1, (x1 - x0) / 3, (z1 - z0) / 3)], [(x0 + x1) / 2, -0.2, (z0 + z1) / 2], concrete, paving)
  roads(p)

  const lawns = [
    // The campus quad, on both sides of the steps.
    [-29.4, -25.8, -2.2, 0.9], [-21.4, -17.9, -2.2, 0.9], [-29.4, -28.1, -7.8, -2.5], [-19.1, -17.9, -7.8, -2.5],
    // The river park: four lawns around a round square.
    [2.9, 6.1, 6.0, 9.1], [2.9, 6.1, 11.7, 14.9], [7.4, 10.95, 6.0, 9.1], [7.4, 10.95, 11.7, 14.9],
    // Gardens beside and behind the houses.
    [2.8, 4.9, -20.5, -12.9], [5.3, 11, -20.5, -18.2], [17.1, 25.1, -20.5, -18.2], [2.8, 11, -7.8, -4.4], [17.1, 25.1, -7.8, -4.4],
    [-29.4, -17.9, -20.5, -18.2], [-29.4, -22.5, 5.95, 9.2], [17.1, 20.7, 5.95, 9.0],
    // Low green strips along the front of the board.
    ...[[-29.4, -20], [-18.6, -10], [-5, 3.4], [5, 11], [17, 23], [24.6, 29.4]].map((x) => [...x, 19.9, 20.7]),
  ]
  for (const lawn of lawns) plot(p, lawn, grass)
  // The building site.
  plot(p, [-13.8, -1.2, -20.5, -12.65], '#b08a62')
  // The round square in the park, in two rings.
  p.cyl([1.75, 1.75, 0.05], [6.75, 0, 10.4], pale, { seg: 40, b: 0.02, rough: 0.8 })
  p.cyl([1.3, 1.3, 0.05], [6.75, 0.018, 10.4], stone, { seg: 40, b: 0.02, rough: 0.8 })

  // Stone walls along the river, and the three bridges.
  for (const s of [-1, 1]) {
    p.box([0.45, 1, half.z * 2], [river.x + s * (river.half - 0.18), -1.2, 0], stone, { b: 0.08, rough: 0.8 })
    let from = -half.z
    for (const z of [...streets.across, 99]) {
      const to = Math.min(z - lane - walk, half.z)
      if (to > from) p.box([0.36, 0.62, to - from], [river.x + s * (river.half - 0.1), -0.26, (from + to) / 2], pale, { b: 0.12, rough: 0.8 })
      from = z + lane + walk
    }
  }
  for (const z of streets.across) {
    const long = river.half * 2 + 0.2
    p.box([long, 0.3, lane * 2], [river.x, -curb - 0.3, z], asphalt, { b: 0.02, rough: 0.8 })
    for (const s of [-1, 1]) {
      const side = z + s * (lane + walk / 2)
      if (side > half.z) continue
      p.box([long, 0.36, walk], [river.x, -0.36, side], concrete, paving)
      const rail = z + s * (lane + walk - 0.1)
      p.box([long + 0.2, 0.14, 0.27], [river.x, 0.42, rail], pale, { b: 0.06, rough: 0.8 })
      p.box([long, 0.5, 0.13], [river.x, -0.05, rail], stone, { b: 0.04, rough: 0.8 })
      for (const x of [-2.5, 0, 2.5]) p.box([0.34, 0.74, 0.34], [river.x + x, -0.05, rail], pale, { b: 0.09, rough: 0.8 })
      // A round light on the posts at both ends.
      for (const x of [-2.5, 2.5]) p.ball(0.15, [river.x + x, 0.82, rail], '#ffe2a0', { seg: 14, ...glow(1.7) }), lampAt(p, river.x + x, 0.82, rail, { power: 0.9, reach: 3.2, size: 0.16 })
    }
    for (const x of [-0.9, 0.9]) p.box([0.4, 0.9, lane * 2 + walk], [river.x + x, -1.2, z], stone, { b: 0.08, rough: 0.8 })
  }
}

// The fountain in the park. The water glows a little, like a lamp under a blue sheet.
function fountain(p, x, z) {
  p.lathe([[1.02, 0], [1.05, 0.08], [0.98, 0.3], [1.02, 0.36], [0.98, 0.42], [0.86, 0.42], [0.82, 0.34], [0, 0.3]], [x, 0.04, z], pale, { seg: 36, rough: 0.7 })
  p.cyl([0.84, 0.84, 0.02], [x, 0.36, z], '#5fc0e8', { seg: 32, b: 0, ...glow(0.18) })
  for (const r of [0.34, 0.6]) p.ring([r, 0.016], [x, 0.385, z], '#c8f0ff', { seg: 30, sides: 4, ...glow(0.3) })
  p.lathe([[0.2, 0], [0.11, 0.14], [0.1, 0.42], [0.4, 0.58], [0.44, 0.66], [0.36, 0.66], [0, 0.6]], [x, 0.36, z], pale, { seg: 24, rough: 0.7 })
  p.cyl([0.35, 0.35, 0.02], [x, 0.99, z], '#5fc0e8', { seg: 22, b: 0, ...glow(0.2) })
  p.ball([0.08, 0.12, 0.08], [x, 1.1, z], '#c8f0ff', { seg: 10, ...glow(0.5) })
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4, at = (r, y) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r]
    p.rod([at(0.04, 1.14), at(0.2, 1.36), at(0.42, 1.2), at(0.56, 0.72), at(0.6, 0.4)], 0.028, '#a8e4ff', { sides: 6, ...glow(0.45) })
  }
  lampAt(p, x, 0.7, z, { tone: '#8fdcff', power: 0.7, reach: 3.4, size: 0.2 })
  post(p, x, z, 1.05)
}

function water(p) {
  p.box([river.half * 2 - 0.5, 0.55, half.z * 2 - 0.02], [river.x, -1.25, 0], '#2f8296', { rough: 0.05, b: 0.03 })
  const r = random(3)
  // Pale ripples, painted on.
  for (let i = 0; i < 40; i++) {
    const w = 0.07 + r() * 0.05
    p.slab([w, 0.008, 0.5 + r() * 1.3, w * 0.49], [river.x + (r() - 0.5) * 3.9, -0.702, (r() - 0.5) * 40], '#8accd8', { rough: 0.08, b: 0 })
  }
  // Two round little boats with a lamp.
  for (const [x, z, turn, tone, roof] of [[13.3, -5.2, 0.15, '#e2604c', '#3f86b0'], [14.7, 10.9, 3.3, '#f2b83c', '#e2604c']])
    p.at([x, -0.8, z], turn, () => {
      p.box([1.05, 0.46, 1.9], [0, 0, 0], tone, { b: 0.22, rough: 0.35 })
      p.box([1.12, 0.12, 1.98], [0, 0.36, 0], cream, { b: 0.055, rough: 0.35 })
      p.box([0.84, 0.05, 1.62], [0, 0.44, 0], '#c98d55', { b: 0.02 })
      p.box([0.64, 0.44, 0.66], [0, 0.46, -0.3], cream, { b: 0.1, rough: 0.35 })
      p.box([0.46, 0.2, 0.03], [0, 0.6, 0.035], '#ffd58a', { b: 0.012, ...glow(0.9) })
      p.box([0.03, 0.2, 0.4], [0.32, 0.6, -0.3], '#ffd58a', { b: 0.012, ...glow(0.9) })
      p.box([0.78, 0.11, 0.8], [0, 0.88, -0.3], roof, { b: 0.05, rough: 0.35 })
      p.cyl([0.1, 0.09, 0.3], [0, 0.96, -0.42], tone, { seg: 14, b: 0.03 })
      p.ring([0.15, 0.05], [0.33, 0.62, 0.3], '#e2604c', { seg: 16, sides: 7, rot: [PI / 2, 0, 0] })
      p.ball(0.07, [0, 0.6, 0.88], '#ffe2a0', { seg: 9, ...glow(2) })
      lampAt(p, 0, 0.7, 0.7, { power: 0.5, reach: 2.4, size: 0.1 })
    })
}

// Things left on the table by whoever paints the model. They show how small the city is.
function tools(p) {
  const lying = (x, z, turn, fn) => p.at([x, table, z], turn, fn)
  lying(-13.5, 25.7, 0.06, () => {
    const along = { rot: [0, 0, -PI / 2], seg: 6, b: 0.05 }
    p.cyl([0.62, 0.62, 13], [0, 0.6, 0], '#f0b43c', along)
    p.cyl([0.62, 0.17, 1.7], [13, 0.6, 0], '#efd2a4', { ...along, seg: 18 })
    p.cyl([0.18, 0.02, 0.5], [14.65, 0.6, 0], '#33312f', { ...along, seg: 12 })
    p.cyl([0.66, 0.66, 1], [-1, 0.6, 0], '#b9bcc0', { ...along, seg: 20 })
    p.cyl([0.6, 0.55, 1.1], [-2.1, 0.6, 0], '#e8807a', { ...along, seg: 20, b: 0.25 })
  })
  const pot = (x, z, tone) =>
    lying(x, z, 0, () => {
      p.cyl([1.9, 1.9, 2.5], [0, 0, 0], '#efe6d6', { seg: 36, b: 0.24 })
      p.cyl([1.93, 1.93, 1.2], [0, 0.6, 0], tone, { seg: 36, b: 0.05 })
      p.cyl([1.65, 1.65, 0.1], [0, 2.46, 0], tone, { seg: 36, b: 0.03 })
    })
  pot(9, 26.6, '#e2503f')
  pot(13.6, 25.4, '#3f9ab0')
  pot(-34.6, 6, '#f0b43c')
  pot(-35.4, 1.4, '#7fb050')
  pot(35.2, -4, '#e2503f')
  lying(34.6, 5, 1.2, () => {
    const along = { rot: [0, 0, -PI / 2], seg: 18, b: 0.08 }
    p.cyl([0.2, 0.42, 9], [0, 0.45, 0], '#3f86b0', along)
    p.cyl([0.42, 0.42, 1.6], [9, 0.45, 0], '#c7cbd0', along)
    p.cyl([0.42, 0.06, 1.9], [10.6, 0.45, 0], '#6b3f22', along)
  })
}

export function ground(scene) {
  const add = (fn, material) => {
    const p = new Parts()
    fn(p)
    const mesh = new Mesh(p.geometry(), material)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
  add((p) => (land(p), fountain(p, 6.75, 10.4), water(p), tools(p)), paint())
  const wide = [half.x * 2 + 1.4, half.z * 2 + 1.4]
  add((p) => p.slab([wide[0], -1.2 - table, wide[1], 0.9], [0, table, 0], '#6a4530', { b: 0.22, rough: 0.5 }), paint({ wood: 1.3 }))
  add((p) => p.mark(260, 260, [0, table, 0], mood.table, { rough: 0.5 }), paint({ wood: 7 }))
}
