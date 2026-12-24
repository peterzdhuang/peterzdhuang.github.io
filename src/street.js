// Street life: trees, lamps, traffic lights, benches, small props, parked cars, and the cars that drive around the blocks.
// Each thing is one shape drawn many times.
import { make, many, put } from './copies.js'
import { cream, fresh, glow, gold, ink, leaf, steel } from './kit.js'
import { lamp as shineAt } from './lamps.js'
import { rooms } from './rooms.js'
import { random } from './shapes.js'
import { block, body, curb, disc, half, inMarket, lane, river, streets, toSolid } from './world.js'

const PI = Math.PI
const r = random(42)
const pick = (list) => list[Math.floor(r() * list.length)]
const iron = '#3d4a6e', trunk = '#8a5a3e'
const tint = { tint: true }

// Toy trees: round puffs of leaves on a fat trunk. Every tree has its own green.
const puffs = (p, list) => {
  for (const [x, y, z, s] of list) p.ball([s, s * 0.93, s], [x, y, z], '#dfeee6', { seg: s > 0.5 ? 20 : 16, low: 0.5, tip: '#fffbe0', rough: 1, ...tint })
}
const roundTree = make((p) => {
  p.lathe([[0.2, 0], [0.12, 0.12], [0.095, 0.5], [0.12, 1.0], [0, 1.05]], [0, 0, 0], trunk, { seg: 12 })
  puffs(p, [[0, 1.6, 0, 0.64], [0.44, 1.34, 0.16, 0.42], [-0.42, 1.38, 0.18, 0.43], [0.04, 1.34, -0.44, 0.4], [-0.06, 1.3, 0.5, 0.37], [0.16, 2.04, 0.04, 0.42]])
})
const stackTree = make((p) => {
  p.lathe([[0.17, 0], [0.1, 0.12], [0.085, 0.8], [0, 0.85]], [0, 0, 0], trunk, { seg: 12 })
  puffs(p, [[0, 1.12, 0, 0.56], [0, 1.72, 0, 0.44], [0, 2.2, 0, 0.3]])
})
const bush = make((p) => {
  puffs(p, [[0, 0.26, 0, 0.36], [0.33, 0.18, 0.06, 0.25], [-0.28, 0.17, 0.14, 0.24]])
  for (const [x, y, z, c] of [[0.1, 0.55, 0.16, '#f49ab8'], [-0.16, 0.46, 0.26, '#fff1dc'], [0.3, 0.38, 0.2, '#f7cf52'], [0.02, 0.4, 0.34, '#f49ab8'], [-0.32, 0.36, 0.24, '#f7cf52'], [0.24, 0.5, -0.08, '#fff1dc']]) p.ball(0.055, [x, y, z], c, { seg: 8 })
})

// The arm of a lamp points along +z, towards the road.
const lamp = make((p) => {
  p.lathe([[0.2, 0], [0.2, 0.06], [0.12, 0.16], [0.062, 0.32], [0.05, 2.2], [0, 2.25]], [0, 0, 0], iron, { seg: 12, rough: 0.4 })
  p.ring([0.075, 0.025], [0, 1.5, 0], gold, { seg: 14, sides: 6, rough: 0.35 })
  p.rod([[0, 2.18, 0], [0, 2.5, 0.05], [0, 2.63, 0.26], [0, 2.56, 0.5]], 0.045, iron, { sides: 8, rough: 0.4 })
  p.lathe([[0.22, 0], [0.21, 0.05], [0.11, 0.18], [0, 0.21]], [0, 2.38, 0.52], iron, { seg: 16, rough: 0.4 })
  p.ball([0.16, 0.13, 0.16], [0, 2.37, 0.52], '#ffe9b8', { seg: 14, ...glow(2.4) })
})
const signal = make((p) => {
  p.lathe([[0.15, 0], [0.15, 0.05], [0.07, 0.13], [0.05, 1.5], [0, 1.52]], [0, 0, 0], iron, { seg: 10, rough: 0.4 })
  p.box([0.32, 0.74, 0.26], [0, 1.42, 0], '#eab243', { b: 0.1, rough: 0.4 })
  for (const [y, c, k] of [[1.99, '#e2503f', 0.1], [1.79, '#f2b83c', 0.1], [1.59, '#6fe08a', 1.4]]) p.ball([0.075, 0.075, 0.04], [0, y, 0.13], c, { seg: 12, ...glow(k) }), p.box([0.17, 0.035, 0.1], [0, y + 0.075, 0.16], ink, { b: 0.015 })
})
const bench = make((p) => {
  for (const x of [-0.5, 0.5]) p.box([0.1, 0.28, 0.4], [x, 0, 0], iron, { b: 0.035, rough: 0.4 }), p.rod([[x, 0.3, -0.17], [x, 0.68, -0.25]], 0.035, iron, { sides: 7 })
  for (const z of [-0.12, 0.03, 0.18]) p.box([1.35, 0.07, 0.135], [0, 0.27, z], '#d6955a', { b: 0.03 })
  for (const y of [0.42, 0.58]) p.box([1.35, 0.13, 0.06], [0, y, -0.2 - (y - 0.42) * 0.25], '#d6955a', { b: 0.027 })
})
const hydrant = make((p) => {
  p.lathe([[0.15, 0], [0.15, 0.05], [0.11, 0.08], [0.11, 0.3], [0.14, 0.33], [0.13, 0.38], [0.07, 0.46], [0, 0.48]], [0, 0, 0], '#e2503f', { seg: 14, rough: 0.35 })
  p.rod([[-0.16, 0.24, 0], [0.16, 0.24, 0]], 0.055, gold, { sides: 9, rough: 0.35 })
  p.ball(0.04, [0, 0.49, 0], gold, { seg: 8 })
})
const mailbox = make((p) => {
  for (const x of [-0.13, 0.13]) p.box([0.06, 0.14, 0.26], [x, 0, 0], ink, { b: 0.02 })
  p.box([0.44, 0.68, 0.4], [0, 0.1, 0], '#fff', { b: 0.13, rough: 0.4, ...tint })
  p.box([0.3, 0.05, 0.03], [0, 0.55, 0.19], ink, { b: 0.015 })
  p.box([0.26, 0.17, 0.02], [0, 0.28, 0.195], cream, { b: 0.008 })
  p.prism([[-0.09, 0.05], [0, -0.02], [0.09, 0.05]], 0.012, [0, 0.37, 0.21], '#c8503f', { b: 0 })
})
const bin = make((p) => {
  p.lathe([[0, 0], [0.16, 0], [0.2, 0.46], [0.17, 0.46], [0, 0.44]], [0, 0, 0], '#fff', { seg: 16, rough: 0.5, ...tint })
  p.lathe([[0.23, 0], [0.23, 0.05], [0.14, 0.14], [0, 0.16]], [0, 0.45, 0], ink, { seg: 16 })
  for (const y of [0.14, 0.3]) p.ring([0.18 + y * 0.05, 0.014], [0, y, 0], cream, { seg: 18, sides: 5 })
})
const tub = make((p) => {
  p.lathe([[0, 0], [0.3, 0], [0.4, 0.26], [0.42, 0.32], [0.35, 0.32], [0, 0.28]], [0, 0, 0], '#fff', { seg: 20, ...tint })
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, out = 0.06 + i * 0.026
    p.ball([0.13, 0.12, 0.13], [Math.cos(a) * out, 0.37 + (i % 3) * 0.03, Math.sin(a) * out], leaf, { seg: 10, tip: fresh, rough: 1 })
    p.ball(0.06, [Math.cos(a) * out * 1.15, 0.5 + (i % 3) * 0.03, Math.sin(a) * out * 1.15], ['#f0645a', '#f7cf52', '#f49ab8', '#fff1dc'][i % 4], { seg: 9 })
  }
})

// Toy cars face +z. The white parts take the colour of each car.
function wheels(p, z, wide) {
  for (const x of [-1, 1]) for (const s of [-1, 1]) {
    p.cyl([0.25, 0.25, 0.2], [x * wide + 0.1, 0.25, s * z], ink, { seg: 20, rot: [0, 0, PI / 2], b: 0.07, rough: 0.7 })
    p.cyl([0.13, 0.13, 0.04], [x * (wide + 0.105) + 0.02, 0.25, s * z], cream, { seg: 16, rot: [0, 0, PI / 2], b: 0.015 })
    p.ball(0.045, [x * (wide + 0.13), 0.25, s * z], gold, { seg: 8, rough: 0.35 })
  }
}
function lampsOn(p, z, y) {
  for (const x of [-0.3, 0.3]) p.ball([0.1, 0.1, 0.05], [x, y, z], '#fff0c4', { seg: 12, ...glow(1.9) }), p.ball([0.08, 0.07, 0.04], [x, y + 0.03, -z], '#ff5a46', { seg: 10, ...glow(0.9) })
}
// A key to wind it up.
const key = (p, y, z) => {
  p.rod([[0, y, z], [0, y, z - 0.16]], 0.028, gold, { sides: 7, rough: 0.3 })
  for (const s of [-1, 1]) p.ring([0.065, 0.026], [s * 0.075, y, z - 0.19], gold, { seg: 14, sides: 6, rot: [PI / 2, 0, 0], rough: 0.3 })
}
const car = make((p) => {
  wheels(p, 0.55, 0.42)
  p.box([0.98, 0.4, 1.84], [0, 0.17, 0], '#fff', { b: 0.17, rough: 0.35, ...tint })
  p.box([1.02, 0.1, 1.9], [0, 0.19, 0], cream, { b: 0.045, rough: 0.4 })
  p.box([0.8, 0.38, 1.0], [0, 0.48, -0.1], '#6f9ad0', { b: 0.15, rough: 0.12, tip: '#a8c8ee' })
  for (const s of [-1, 1]) p.box([0.82, 0.34, 0.1], [0, 0.48, -0.1 + s * 0.05], '#fff', { b: 0.04, rough: 0.35, ...tint })
  p.box([0.78, 0.13, 0.84], [0, 0.79, -0.1], cream, { b: 0.06, rough: 0.35 })
  p.box([0.24, 0.06, 0.05], [0, 0.32, 0.92], steel, { b: 0.02, rough: 0.3 })
  lampsOn(p, 0.91, 0.4)
  key(p, 0.52, -0.86)
})
const bus = make((p) => {
  wheels(p, 0.76, 0.44)
  p.box([1.04, 0.98, 2.36], [0, 0.18, 0], '#fff', { b: 0.2, rough: 0.35, ...tint })
  p.box([1.08, 0.11, 2.4], [0, 0.34, 0], cream, { b: 0.05, rough: 0.4 })
  p.box([0.94, 0.12, 2.16], [0, 1.1, 0], cream, { b: 0.055, rough: 0.35 })
  for (const x of [-1, 1]) for (let i = 0; i < 4; i++) p.box([0.03, 0.3, 0.38], [x * 0.52, 0.64, -0.78 + i * 0.48], '#ffd58a', { b: 0.013, ...glow(0.55) })
  p.box([0.74, 0.34, 0.03], [0, 0.62, 1.18], '#a8c8ee', { b: 0.013, rough: 0.1 })
  p.box([0.6, 0.12, 0.03], [0, 1.0, 1.17], '#ffe2a0', { b: 0.012, ...glow(0.8) })
  lampsOn(p, 1.17, 0.46)
})
const paintJobs = ['#e2503f', '#f2b83c', '#3f9ab0', '#f49ab8', '#6fb060', '#ee8a45', '#5f7fd0', '#b48ad8']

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

const greens = ['#86bd62', '#9cc864', '#74b070', '#b4cf68', '#6aa884', '#86bd62', '#9cc864']

export function street(scene) {
  const round = [], stack = [], low = [], lamps = [], signals = [], benches = [], hydrants = [], boxes = [], bins = [], tubs = []
  const inHouse = (x, z) => rooms.some(({ rect: [w, e, n, s] }) => x > w - 0.7 && x < e + 0.7 && z > n - 0.7 && z < s + 0.7)
  const tree = (x, z, s = 0.92 + r() * 0.2) => {
    // Never between you and a door: you look from the south-east.
    if (toSolid(x, z) < 0.6 || inHouse(x, z) || rooms.some(({ front: f }) => Math.abs(x - f.x - z + f.z) < 1.9 && x + z > f.x + f.z - 0.5 && x + z < f.x + f.z + 4.6)) return
    disc(x, z, 0.17)
    // Now and then one of them is in blossom.
    ;(r() < 0.28 ? stack : round).push({ x, z, s, turn: r() * 6, tint: r() < 0.1 ? '#f2a0bc' : pick(greens) })
  }
  const light = (x, z, turn) => {
    // Leaves room to walk between a lamp and a house.
    if (inMarket(x, z) || toSolid(x, z) < 0.75) return
    disc(x, z, 0.14)
    lamps.push({ x, z, turn })
    shineAt(x + Math.sin(turn) * 0.52, 2.35, z + Math.cos(turn) * 0.52, { power: 1.2, reach: 4.6, size: 0.19 })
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

  // Trees and bushes in gardens, on the quad and in the river park: [west, east, north, south, trees, bushes].
  for (const [x0, x1, z0, z1, trees, bushes] of [
    [3.3, 5.6, 6.4, 8.8, 3, 1], [3.3, 5.6, 12, 14.4, 3, 1], [7.9, 10.6, 6.4, 8.8, 3, 1], [7.9, 10.6, 12, 14.4, 2, 2], [-29, -23, 6.4, 8.8, 5, 3], [17.4, 20.3, 6.4, 8.6, 3, 2],
    [3.2, 10.6, -7.4, -4.8, 6, 3], [17.5, 24.8, -7.4, -4.8, 6, 3], [-29, -28.5, -7, -3, 2, 0], [-18.7, -18.2, -7, -3, 2, 0], [-29, -26.2, -1.8, 0.5, 1, 2], [-21, -18.3, -1.8, 0.5, 1, 2],
    [3.2, 4.6, -20, -13.4, 4, 3], [5.6, 10.6, -20.2, -18.6, 3, 1], [17.5, 24.8, -20.2, -18.6, 4, 1], [-29, -18.4, -20.2, -18.6, 5, 2],
  ])
    for (let i = 0; i < trees + bushes; i++)
      for (let k = 0; k < 14; k++) {
        const [x, z] = [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)]
        if (toSolid(x, z) < (i < trees ? 1.05 : 0.7) || inHouse(x, z)) continue
        if (i < trees) tree(x, z)
        else disc(x, z, 0.35), low.push({ x, z, turn: r() * 6, s: 0.85 + r() * 0.4, tint: pick(greens) })
        break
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

  for (const [shape, list] of [[roundTree, round], [stackTree, stack]]) many(scene, shape, list, { sway: 0.006, veil: 0.6 })
  for (const [shape, list] of [[bush, low], [lamp, lamps], [signal, signals], [bench, benches], [hydrant, hydrants], [mailbox, boxes], [bin, bins], [tub, tubs]]) many(scene, shape, list)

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
    const mesh = many(scene, shape, list)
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
      Object.assign(c, { x: (u + a) / 2, y: -curb, z: (v + b) / 2, turn: Math.atan2(u - a, v - b) })
    }
    for (const { mesh, list } of fleets) {
      list.forEach((c, i) => put(mesh, i, c))
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  drive(0, { x: 0, z: 99 })

  // Keeps the walker out of the cars. A moving car holds you at its side until it has passed. You slip around its back, and around one that stands still.
  const dodge = (p) => {
    for (const c of cars) {
      const [sin, cos] = [Math.sin(c.turn), Math.cos(c.turn)]
      const [dx, dz] = [p.x - c.x, p.z - c.z]
      let along = dx * sin + dz * cos, beside = dx * cos - dz * sin
      const [end, side] = [(c.big ? 1.24 : 1.03) + body - Math.abs(along), 0.53 + body - Math.abs(beside)]
      if (end <= 0 || side <= 0) continue
      const slip = c.v < 0.5 || along < 0 ? 0.8 : 0
      const bumper = end < side && (slip || side > 0.3)
      along += (bumper ? end : side * slip) * (along < 0 ? -1 : 1)
      beside += (bumper ? end * slip : side) * (beside < 0 ? -1 : 1)
      p.x = c.x + along * sin + beside * cos
      p.z = c.z + along * cos - beside * sin
    }
    old = { x: p.x, z: p.z }
  }
  return { drive, dodge, cars: [...cars, ...parked] }
}
