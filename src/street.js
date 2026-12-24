// Street life: trees, lamps, traffic lights, benches, small props, parked cars, and the cars that drive around the blocks.
// Each thing is one shape drawn many times.
import { BufferAttribute, InstancedBufferAttribute, Mesh } from 'three'
import { make, many, put } from './copies.js'
import { cream, fairy, glow, ink, steel, wire } from './kit.js'
import { lamp as shineAt } from './lamps.js'
import { paint } from './look.js'
import { rooms } from './rooms.js'
import { Parts, random, sheet } from './shapes.js'
import { button, cap, pawn, pencil, pin, reel, stick, thimble, windKey } from './things.js'
import { block, curb, disc, fromCar, half, inMarket, lane, river, streets, toSolid } from './world.js'

const PI = Math.PI
const r = random(42)
const pick = (list) => list[Math.floor(r() * list.length)]
const bare = '#e2b67c', tint = { tint: true }

// Toy trees: pom-poms on sticks, cones of felt, and flat trees sawn out of a board. They stand on round wooden feet, and each has its own green.
const foot = (p, stem = 1.1) => {
  p.lathe([[0, 0], [0.3, 0], [0.33, 0.03], [0.33, 0.09], [0.27, 0.13], [0.08, 0.15]], [0, 0, 0], bare, { seg: 20, of: 'wood', rough: 0.6 })
  p.cyl([0.062, 0.062, stem], [0, 0.1, 0], bare, { seg: 9, of: 'wood', b: 0 })
}
const wool = { ...tint, tip: '#fffbe0', low: 0.6 }
const pomTree = make((p) => (foot(p), p.pompom(0.66, [0, 1.62, 0], '#eef4e6', { n: 240, long: 0.2, ...wool })))
const twinTree = make((p) => (foot(p, 1.8), p.pompom(0.54, [0, 1.16, 0], '#eef4e6', { n: 190, long: 0.2, ...wool }), p.pompom(0.36, [0, 1.98, 0], '#eef4e6', { n: 120, long: 0.22, seed: 5, ...wool })))
// Four skirts of felt with a wavy edge, one over the other, and a button on top.
const skirt = (r0, y0, r1, y1, n) => sheet([0, 0.55, 0.9, 1].map((t) => Array.from({ length: n * 4 + 1 }, (_, i) => {
  const a = (i / (n * 4)) * PI * 2, out = r0 + (r1 - r0) * t + (t === 1 ? Math.abs(Math.sin((a * n) / 2)) * 0.09 : 0)
  return [Math.cos(a) * out, y0 + (y1 - y0) * t ** 1.3, Math.sin(a) * out]
})))
const feltTree = make((p) => {
  foot(p, 0.5)
  for (const [i, [w, y]] of [[0.68, 0.42], [0.56, 0.86], [0.43, 1.28], [0.29, 1.66]].entries()) p.add(skirt(0.05, y + 0.62, w, y, 11 - i * 2), [0, 0, 0], i % 2 ? '#fff' : '#d6e2d0', { rough: 1, ...tint })
  p.ball(0.11, [0, 2.3, 0], '#ffd24a', { seg: 12, rough: 0.25 })
})
const crown = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * PI * 2, k = 0.6 + 0.09 * Math.abs(Math.sin(a * 3.5)); return [Math.cos(a) * k, Math.sin(a) * k * 1.12] })
const boardTree = make((p) => {
  foot(p, 1.0)
  p.sawn(crown, 0.22, [0, 1.58, 0], '#fff', { edge: bare, b: 0.03, of: 'painted', rough: 0.4, ...tint })
  for (const [x, y] of [[0.24, 0.2], [-0.26, 0.05], [0.08, -0.3]]) p.cyl([0.085, 0.085, 0.26], [x, 1.58 + y, -0.13], '#f0503f', { seg: 14, rot: [PI / 2, 0, 0], b: 0.02, rough: 0.25 })
})
const bush = make((p) => {
  for (const [x, y, z, s, n] of [[0, 0.28, 0, 0.32, 120], [0.36, 0.2, 0.06, 0.22, 80], [-0.3, 0.2, 0.14, 0.22, 80]]) p.pompom(s, [x, y, z], '#eef4e6', { n, long: 0.24, seed: n + x * 10, ...wool })
  for (const [x, z, c, h] of [[0.12, 0.2, '#f49ab8', 0.62], [-0.2, 0.28, '#fff1dc', 0.5], [0.4, 0.16, '#f7cf52', 0.42]]) pin(p, [x, 0.1, z], c, h, 0.075)
})

// A pencil in a reel of thread holds the fairy lights. Its own lamp hangs on the side of the road, along +z.
const LIT = 2.75
const lamp = make((p) => {
  reel(p, '#fff', { r: 0.27, h: 0.44, ...tint })
  p.at([0, 0.1, 0], 0, () => pencil(p, '#fff', { long: 3.1, r: 0.11, ...tint }))
  for (const y of [0, 0.05]) p.ring([0.128, 0.024], [0, LIT + y, 0], '#2f6a4c', { seg: 12, sides: 5 })
  p.rod([[0, LIT, 0.12], [0, LIT + 0.07, 0.24], [0, LIT - 0.02, 0.34]], 0.022, '#2f6a4c', { sides: 5 })
  p.cyl([0.09, 0.07, 0.12], [0, LIT - 0.14, 0.34], '#2f6a4c', { seg: 10, b: 0.02, rough: 0.35 })
  p.lathe([[0, -0.36], [0.08, -0.33], [0.14, -0.21], [0.13, -0.1], [0.08, 0]], [0, LIT - 0.12, 0.34], '#ffe6ac', { seg: 14, ...glow(2.4) })
})
// A wooden traffic light. It shows its colours on both sides you can see.
const signal = make((p) => {
  p.lathe([[0, 0], [0.24, 0], [0.26, 0.03], [0.26, 0.09], [0.2, 0.13], [0.07, 0.14]], [0, 0, 0], '#e2503f', { seg: 18, of: 'painted', rough: 0.4 })
  p.cyl([0.055, 0.055, 1.35], [0, 0.1, 0], bare, { seg: 9, of: 'wood', b: 0 })
  p.box([0.44, 0.96, 0.44], [0, 1.3, 0], '#f2b83c', { b: 0.05, of: 'painted', rough: 0.4 })
  for (const turn of [0, PI / 2]) p.at([0, 0, 0], turn, () => {
    for (const [y, c, k] of [[2.06, '#e2503f', 0.1], [1.78, '#fff0a0', 0.1], [1.5, '#6fe08a', 1.5]]) p.cyl([0.115, 0.115, 0.05], [0, y, 0.21], c, { seg: 16, rot: [PI / 2, 0, 0], b: 0.02, ...glow(k) })
  })
})
// Craft sticks on two wooden blocks.
const bench = make((p) => {
  for (const [x, c] of [[-0.48, '#e2503f'], [0.48, '#3f86d0']]) p.box([0.3, 0.28, 0.4], [x, 0, 0], c, { b: 0.03, of: 'painted', rough: 0.45 })
  for (const z of [-0.13, 0.13]) stick(p, [0, 0.28, z], 1.6, { wide: 0.25 })
  stick(p, [0, 0.52, -0.24], 1.6, { wide: 0.27, rot: [PI / 2 - 0.18, 0, 0] })
  for (const x of [-0.5, 0.5]) stick(p, [x, 0.4, -0.23], 0.62, { wide: 0.16, rot: [0, PI / 2, PI / 2] })
})
const hydrant = make((p) => pawn(p, '#e2503f'))
const mailbox = make((p) => {
  p.box([0.46, 0.72, 0.42], [0, 0, 0], '#fff', { b: 0.1, rough: 0.4, of: 'painted', ...tint })
  p.box([0.5, 0.1, 0.46], [0, 0, 0], bare, { b: 0.03, of: 'wood' })
  p.box([0.3, 0.05, 0.03], [0, 0.5, 0.2], ink, { b: 0.015 })
  p.box([0.26, 0.17, 0.02], [0, 0.22, 0.205], cream, { b: 0.008 })
  p.prism([[-0.09, 0.05], [0, -0.02], [0.09, 0.05]], 0.012, [0, 0.31, 0.22], '#c8503f', { b: 0 })
})
const bin = make((p) => thimble(p, '#d3d8e2'))
// A bottle cap full of moss, with pins for flowers.
const tub = make((p) => {
  cap(p, 0.4, 0.27, '#ffffff', tint)
  p.pompom(0.33, [0, 0.2, 0], '#7fb45a', { n: 130, long: 0.12, tip: '#b4d878' })
  for (let i = 0; i < 9; i++) pin(p, [Math.cos(i * 2.4) * (0.05 + i * 0.028), 0.3, Math.sin(i * 2.4) * (0.05 + i * 0.028)], ['#f0503f', '#f7cf52', '#f49ab8', '#fff1dc'][i % 4], 0.3 - i * 0.015, 0.07)
})
const daisy = make((p) => button(p, [0, 0, 0], '#fff', { r: 0.17, ...tint }))

// Tin cars face +z. The white parts take the colour of each car, and their edges are worn to bare metal.
const tin = { of: 'tin', rough: 0.28 }
function wheels(p, z, wide) {
  for (const x of [-1, 1]) for (const s of [-1, 1]) {
    p.cyl([0.25, 0.25, 0.2], [x * wide + 0.1, 0.25, s * z], ink, { seg: 20, rot: [0, 0, PI / 2], b: 0.05, rough: 0.7 })
    p.cyl([0.16, 0.16, 0.05], [x * (wide + 0.105) + 0.025, 0.25, s * z], steel, { seg: 16, rot: [0, 0, PI / 2], b: 0.015, ...tin })
    p.ball(0.05, [x * (wide + 0.13), 0.25, s * z], '#e2503f', { seg: 8, rough: 0.3 })
  }
}
function lampsOn(p, z, y) {
  for (const x of [-0.3, 0.3]) p.ball([0.1, 0.1, 0.05], [x, y, z], '#fff0c4', { seg: 12, ...glow(1.9) }), p.ball([0.08, 0.07, 0.04], [x, y + 0.03, -z], '#ff5a46', { seg: 10, ...glow(0.9) })
}
// A tin toy with a key on its back, at height y and depth z. The key turns while the toy rolls: `hub` marks its parts, `wound` says how far it has turned.
const windUp = (fn, y, z) => {
  const p = new Parts()
  fn(p)
  const from = p.p.length / 3
  p.at([0, y, z], 0, () => windKey(p, 0.95))
  const g = p.geometry()
  g.setAttribute('hub', new BufferAttribute(Float32Array.from({ length: p.p.length / 3 }, (_, i) => (i < from ? 0 : z)), 1))
  return g
}
const spin = (v, at) => `if (hub != 0.0) { float c = cos(wound), s = sin(wound); vec2 o = ${v} - ${at}; ${v} = vec2(o.x * c - o.y * s, o.x * s + o.y * c) + ${at}; }`
const winding = { name: 'winds', pars: 'attribute float hub, wound;', normal: spin('objectNormal.xz', 'vec2(0.0)'), vertex: spin('transformed.xz', 'vec2(0.0, hub)') }
const car = windUp((p) => {
  wheels(p, 0.55, 0.42)
  p.box([0.98, 0.4, 1.84], [0, 0.17, 0], '#fff', { b: 0.13, ...tin, ...tint })
  p.box([1.02, 0.1, 1.9], [0, 0.19, 0], steel, { b: 0.045, ...tin })
  // Two printed stripes, and a round field on each door.
  for (const x of [-0.13, 0.13]) p.box([0.13, 0.012, 1.62], [x, 0.566, 0], cream, { b: 0 })
  for (const s of [-1, 1]) p.cyl([0.13, 0.13, 0.012], [s * 0.492 + 0.006, 0.4, 0.02], cream, { seg: 16, rot: [0, 0, PI / 2], b: 0 })
  p.box([0.8, 0.38, 1.0], [0, 0.48, -0.02], '#6f9ad0', { b: 0.13, rough: 0.1, tip: '#a8c8ee' })
  for (const s of [-1, 1]) p.box([0.83, 0.34, 0.1], [0, 0.48, -0.02 + s * 0.05], '#fff', { b: 0.03, ...tin, ...tint })
  p.box([0.8, 0.13, 0.86], [0, 0.79, -0.02], '#fff', { b: 0.055, ...tin, ...tint })
  p.box([0.24, 0.06, 0.05], [0, 0.32, 0.92], steel, { b: 0.02, rough: 0.3 })
  lampsOn(p, 0.91, 0.4)
}, 0.54, -0.74)
const bus = windUp((p) => {
  wheels(p, 0.76, 0.44)
  p.box([1.04, 0.98, 2.36], [0, 0.18, 0], '#fff', { b: 0.15, ...tin, ...tint })
  p.box([1.08, 0.11, 2.4], [0, 0.34, 0], cream, { b: 0.05, ...tin })
  p.box([0.94, 0.1, 2.16], [0, 1.12, 0], cream, { b: 0.045, ...tin })
  for (const x of [-1, 1]) for (let i = 0; i < 4; i++) p.box([0.03, 0.3, 0.38], [x * 0.52, 0.64, -0.78 + i * 0.48], '#ffd58a', { b: 0.013, ...glow(0.55) })
  p.box([0.74, 0.34, 0.03], [0, 0.62, 1.18], '#a8c8ee', { b: 0.013, rough: 0.1 })
  p.box([0.6, 0.12, 0.03], [0, 1.0, 1.17], '#ffe2a0', { b: 0.012, ...glow(0.8) })
  lampsOn(p, 1.17, 0.46)
}, 1.18, -0.6)
const paintJobs = ['#e2503f', '#f2b83c', '#2f8fc0', '#f07fa8', '#4fa860', '#ee7a35', '#4f6fd8', '#a070d0']
const pencils = ['#e2503f', '#f2b83c', '#3f86d0', '#4f9f66', '#8a5fc0', '#ee7a35', '#f07fa8', '#2f9f9a']

// One lap around a city block, clockwise from above, so every car keeps right and only ever turns right.
// A lap never crosses the middle line of a road, so cars on two laps never touch.
function lap([x0, x1, z0, z1]) {
  const side = 0.8, R = 1.6
  const [w, e, n, s] = [x0 + side, x1 - side, z0 + side, z1 - side]
  const points = [[e - R, n + R, -1], [e - R, s - R, 0], [w + R, s - R, 1], [w + R, n + R, 2]].flatMap(([x, z, k]) =>
    Array.from({ length: 9 }, (_, i) => [x + Math.cos(((k + i / 8) * PI) / 2) * R, z + Math.sin(((k + i / 8) * PI) / 2) * R]),
  )
  points.push(points[0])
  const far = [0]
  for (let i = 1; i < points.length; i++) far.push(far[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
  const long = far.at(-1)
  const spot = (s) => {
    s = ((s % long) + long) % long
    let i = 1
    while (far[i] < s) i++
    const t = (s - far[i - 1]) / (far[i] - far[i - 1])
    return [0, 1].map((k) => points[i - 1][k] + (points[i][k] - points[i - 1][k]) * t)
  }
  // The corner a car is in or drives to, the crossing it lies on, and how far away the turn starts. Below zero: turning now.
  const crossings = [[x1, z0], [x1, z1], [x0, z1], [x0, z0]].map(String)
  const ahead = (s) => {
    s %= long
    const k = [0, 1, 2, 3].find((k) => s < far[k * 9 + 8])
    return { corner: k ?? 0, crossing: crossings[k ?? 0], to: (k === undefined ? long : far[k * 9]) - s }
  }
  return { long, spot, ahead }
}

const greens = ['#86bd62', '#9cc864', '#74b070', '#b4cf68', '#5fa884', '#86bd62', '#9cc864']

export function street(scene) {
  const trees = [[], [], [], []], low = [], lamps = [], signals = [], benches = [], hydrants = [], boxes = [], bins = [], tubs = [], daisies = []
  const inHouse = (x, z) => rooms.some(({ rect: [w, e, n, s] }) => x > w - 0.7 && x < e + 0.7 && z > n - 0.7 && z < s + 0.7)
  const tree = (x, z, s = 0.92 + r() * 0.2) => {
    // Never between you and a door: you look from the south-east.
    if (toSolid(x, z) < 0.6 || inHouse(x, z) || rooms.some(({ front: f }) => Math.abs(x - f.x - z + f.z) < 1.9 && x + z > f.x + f.z - 0.5 && x + z < f.x + f.z + 4.6)) return
    disc(x, z, 0.17)
    const kind = [0, 0, 0, 1, 2, 2, 3, 3][Math.floor(r() * 8)]
    // Flat trees show you their broad side. Now and then a pom-pom tree is in blossom.
    trees[kind].push({ x, z, s, turn: kind === 3 ? PI / 4 + (r() - 0.5) * 0.7 : r() * 6, tint: kind < 2 && r() < 0.18 ? '#f2a0bc' : pick(greens) })
  }
  // Pencils in a row share a string of fairy lights.
  const strings = new Parts(), last = {}
  const light = (x, z, turn) => {
    // Leaves room to walk between a lamp and a house.
    if (inMarket(x, z) || toSolid(x, z) < 0.75) return
    disc(x, z, 0.14)
    const row = Math.abs(Math.sin(turn)) > 0.5 ? `x${x}` : `z${z}`, before = last[row]
    const far = before ? Math.hypot(before[0] - x, before[1] - z) : 99
    if (far < 8.5) wire(strings, [before[0], LIT, before[1]], [x, LIT, z], { n: Math.round(far / 0.72), sag: 0.12 + far * 0.055 })
    last[row] = [x, z]
    lamps.push({ x, z, turn, tint: pencils[lamps.length % 8] })
    shineAt(x + Math.sin(turn) * 0.34, LIT - 0.3, z + Math.cos(turn) * 0.34, { power: 1.15, reach: 4.6, size: 0.18 })
  }

  // Trees and lamps take turns along the curbs, and stay away from doors, crossings and the river.
  const side = lane + 0.32
  const open = (x, z) => Math.abs(x - river.x) > 3.4 && !inMarket(x, z) && !rooms.some(({ front: f }) => Math.hypot(f.x - x, f.z - z) < 1.7) && Math.abs(x) < half.x - 0.6 && Math.abs(z) < half.z - 0.6
  const clear = (v, list) => list.every((c) => Math.abs(v - c) > 3.6)
  for (const z of streets.across)
    for (let i = 0, x = -28.6; x < 25; x += 2.6, i++) {
      if (!clear(x, streets.down)) continue
      if (open(x, z - side)) i % 2 ? light(x, z - side, 0) : tree(x, z - side)
      // Only low things stand between you and the front street.
      if (z > 17) (i % 3 === 1 ? benches : low).push({ x, z: z + side + 0.45, turn: i % 3 === 1 ? PI : r() * 6, tint: pick(greens) }), disc(x, z + side + 0.45, 0.4)
      else if (i % 3 === 0 && open(x, z + side)) light(x, z + side, PI)
    }
  for (const x of streets.down)
    for (let i = 0, z = -19.6; z < 15; z += 2.5, i++) {
      if (!clear(z, streets.across)) continue
      if (open(x - side, z)) i % 2 ? light(x - side, z, PI / 2) : tree(x - side, z)
      if (open(x + side, z)) i % 2 ? tree(x + side, z) : light(x + side, z, -PI / 2)
    }
  for (const x of streets.down) for (const z of streets.across) {
    const [u, v] = [x - side, z - side]
    disc(u, v, 0.14)
    signals.push({ x: u, z: v })
    if (x < 20 && z < 17) disc(x + side, z + side, 0.14), signals.push({ x: x + side, z: z + side })
  }

  // Trees, bushes and buttons in gardens, on the quad and in the river park: [west, east, north, south, trees, bushes].
  const luck = random(12)
  for (const [x0, x1, z0, z1, trees, bushes] of [
    [3.3, 5.6, 6.4, 8.8, 3, 1], [3.3, 5.6, 12, 14.4, 3, 1], [7.9, 10.6, 6.4, 8.8, 3, 1], [7.9, 10.6, 12, 14.4, 2, 2], [-29, -23, 6.4, 8.8, 5, 3], [17.4, 20.3, 6.4, 8.6, 3, 2],
    [3.2, 10.6, -7.4, -4.8, 6, 3], [17.5, 24.8, -7.4, -4.8, 6, 3], [-29, -28.5, -7, -3, 2, 0], [-18.7, -18.2, -7, -3, 2, 0], [-29, -26.2, -1.8, 0.5, 1, 2], [-21, -18.3, -1.8, 0.5, 1, 2],
    [3.2, 4.6, -20, -13.4, 4, 3], [5.6, 10.6, -20.2, -18.6, 3, 1], [17.5, 24.8, -20.2, -18.6, 4, 1], [-29, -18.4, -20.2, -18.6, 5, 2],
  ]) {
    for (let i = 0; i < (x1 - x0) * (z1 - z0) * 0.55; i++) {
      const [x, z] = [x0 + luck() * (x1 - x0), z0 + luck() * (z1 - z0)]
      if (toSolid(x, z) > 0.2 && !inHouse(x, z)) daisies.push({ x, y: 0.065, z, turn: luck() * 6, s: 0.7 + luck() * 0.6, tint: ['#fff6e6', '#f7cb4c', '#f28fb0', '#ff8a5c', '#9fd0ff'][Math.floor(luck() * 5)] })
    }
    for (let i = 0; i < trees + bushes; i++)
      for (let k = 0; k < 14; k++) {
        const [x, z] = [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)]
        if (toSolid(x, z) < (i < trees ? 1.05 : 0.7) || inHouse(x, z)) continue
        if (i < trees) tree(x, z)
        else disc(x, z, 0.35), low.push({ x, z, turn: r() * 6, s: 0.85 + r() * 0.4, tint: pick(greens) })
        break
      }
  }
  const place = (list, spots, size) => {
    for (const [x, z, turn = 0, tint] of spots) disc(x, z, size), list.push({ x, z, turn, tint })
  }
  // Benches look at the fountain, at the river and at the campus.
  place(benches, [[4.55, 10.4, PI / 2], [8.95, 10.4, -PI / 2], [10.95, 5.75, PI / 2], [-25.3, -1.6, 0.5], [-21.9, -1.6, -0.5], [11.1, -12.6, PI / 2]], 0.45)
  place(hydrants, [[-3.2, 15.75], [-18.2, 2.05], [9.8, 2.05], [22.6, -11.7], [-6.2, -11.75], [18.6, 15.75]], 0.16)
  place(boxes, [[-22.95, 15.1, 0, '#4f86d0'], [3.1, 1.75, 0, '#e2503f'], [11.1, 15.4, 0, '#e2503f']], 0.26)
  place(bins, [[-17.75, 13.4, 0, '#5fa884'], [2.75, 9.3, 0, '#5fa884'], [-24.6, -11.95, 0, '#ee8a45'], [11.05, 9.4, 0, '#ee8a45'], [22.0, 1.75, 0, '#5f7fd0'], [4.6, -12.2, 0, '#5fa884']], 0.23)
  place(tubs, [[6.75, 5.75, 0, '#e08a5a'], [6.75, 15.2, 0, '#e08a5a'], [-25.65, 0.95, 0, '#c8b8d8'], [-21.55, 0.95, 0, '#c8b8d8'], [-28.9, 15.3, 0, '#e2604c'], [-4.9, 15.4, 0, '#5f86c8'], [18.2, 15.4, 0, '#ee8a45'], [6.0, -12.2, 0, '#5f86c8'], [22.0, -12.3, 0, '#ee8a45'], [-22.6, -12.3, 0, '#b48ad8']], 0.42)

  for (const [kind, shape] of [pomTree, twinTree, feltTree, boardTree].entries()) many(scene, shape, trees[kind], { sway: 0.006, veil: 0.6 })
  for (const [shape, list] of [[bush, low], [lamp, lamps], [signal, signals], [bench, benches], [hydrant, hydrants], [mailbox, boxes], [bin, bins], [tub, tubs], [daisy, daisies]]) many(scene, shape, list)
  const lights = new Mesh(strings.geometry(), paint())
  lights.castShadow = lights.receiveShadow = true
  scene.add(lights)

  // Traffic: a few cars on each lap, plus some parked where the roads leave the model. No car drives through the market.
  const { across: [north, middle, south], down: [west, mid, east] } = streets
  const laps = [[west, mid, north, south], [mid, east, north, south]].map(lap)
  // Where each car starts on its lap: never in a turn or on a crosswalk. When the opening ends, all of them drive straight.
  const starts = [[6, 17, 33, 50, 62], [11, 27, 46, 63, 74]]
  const cars = laps.flatMap((lap, k) =>
    starts[k].map((gone, i) => ({ lap, gone, v: 2.6, x: 0, z: 0, turn: 0, tint: paintJobs[(k * 3 + i) % 8], big: (k + i) % 4 === 3 })),
  )
  const parked = [[-28, north - 0.8, -1], [-25.2, north - 0.8, -1], [-20.6, north + 0.8, 1], [-27.4, middle + 0.8, 1], [-21.4, middle + 0.8, 1], [-27.2, south - 0.8, -1], [-19.8, south + 0.8, 1]].map(([x, z, way], i) => {
    block(x, z, 2.2, 1.05)
    return { x, y: -curb, z, turn: (way * PI) / 2, tint: paintJobs[(i * 5 + 2) % 8], big: i % 3 === 1 }
  })
  const fleets = [car, bus].map((shape, big) => {
    const list = [...cars, ...parked].filter((c) => c.big === !!big)
    shape.setAttribute('wound', new InstancedBufferAttribute(Float32Array.from(list, (_, i) => i), 1))
    const mesh = many(scene, shape, list, { pose: winding })
    mesh.frustumCulled = false
    return { mesh, list: list.filter((c) => c.lap) }
  })

  let old
  const drive = (dt, walker) => {
    // Says if a spot on the road is free of you when a car gets there in t seconds, as long as you keep going like now.
    const [u, v] = ['x', 'z'].map((k) => (old && dt ? Math.max(-6, Math.min(6, (walker[k] - old[k]) / dt)) : 0))
    const clear = ([x, z], t) => {
      const [dx, dz] = [x - walker.x, z - walker.z]
      const meet = t && Math.max(t - 0.85, 0, Math.min(t + 0.85, (dx * u + dz * v) / (u * u + v * v || 1)))
      return Math.hypot(dx - u * meet, dz - v * meet) > 0.9
    }
    for (const c of cars) {
      Object.assign(c, c.lap.ahead(c.gone))
      // At the line before a turn a car looks around the corner, and waits there for you and for cars that turn from the side.
      const line = c.to > 0 && c.to < 2.2
      let free = !cars.some((o) => o !== c && o.lap === c.lap && (((o.gone - c.gone) % c.lap.long) + c.lap.long) % c.lap.long < 3.8)
      if (line) free &&= !cars.some((o) => o.go && o.crossing === c.crossing && (o.corner + c.corner) % 2 && o.to < 2.2)
      // Too close to stop for somebody who runs across: then it drives on, out of the way.
      const nose = c.big ? 2 : 1.8
      for (let d = nose; free && d <= (line ? c.to + 4.5 : nose + 1.8); d += 0.9) free = clear(c.lap.spot(c.gone + d), d > nose ? d / 2.6 + (2.6 - c.v) / 3.9 : 0)
      c.go = free ? 2.6 : 0
      c.v += (c.go - c.v) * Math.min(1, dt * (c.go ? 1.5 : 7))
      c.gone += c.v * dt
      // Both axles stay on the lane, like a train on its track.
      const axle = c.big ? 0.76 : 0.55
      const [u, v] = c.lap.spot(c.gone + axle), [a, b] = c.lap.spot(c.gone - axle)
      // Clockwork rattles a little.
      Object.assign(c, { x: (u + a) / 2, y: -curb + Math.abs(Math.sin(c.gone * 5)) * 0.012 * c.v, z: (v + b) / 2, turn: Math.atan2(u - a, v - b) + Math.sin(c.gone * 7) * 0.006 * c.v })
    }
    for (const { mesh, list } of fleets) {
      const { wound } = mesh.geometry.attributes
      list.forEach((c, i) => (put(mesh, i, c), wound.setX(i, c.gone * 1.8)))
      mesh.instanceMatrix.needsUpdate = wound.needsUpdate = true
    }
  }
  drive(0, { x: 0, z: 99 })

  // Keeps the walker out of the cars. A moving car holds you at its side until it has passed. You slip around its back, and around one that stands still.
  const dodge = (p) => {
    for (const c of cars) {
      const [sin, cos] = [Math.sin(c.turn), Math.cos(c.turn)]
      let [along, beside, end, side] = fromCar(c, p)
      if (end <= 0 || side <= 0) continue
      const stands = c.v < 0.5, slip = stands || along < 0 ? 0.8 : 0
      const bumper = end < side && (slip || side > 0.3)
      // Along one that stands still you slip the way you are walking, so it never pins you to a wall.
      const step = old ? (p.x - old.x) * sin + (p.z - old.z) * cos : 0
      along += (bumper ? end : side * slip) * Math.sign(!bumper && stands && Math.abs(step) > 0.01 ? step : along || 1)
      beside += (bumper ? end * slip : side) * (beside < 0 ? -1 : 1)
      p.x = c.x + along * sin + beside * cos
      p.z = c.z + along * cos - beside * sin
    }
    old = { x: p.x, z: p.z }
  }
  return { drive, dodge, cars: [...cars, ...parked] }
}
