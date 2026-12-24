// Street life: trees, lamps, traffic lights, benches, parked cars, and the cars that drive around the blocks.
// Each thing is one shape drawn many times.
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three'
import { lamp as shineAt } from './lamps.js'
import { paint } from './look.js'
import { places } from './places.js'
import { ball, Parts, random } from './shapes.js'
import { block, body, curb, disc, half, inMarket, lane, plan, river, streets, toSolid } from './world.js'

const PI = Math.PI
const r = random(42)
const up = new Vector3(0, 1, 0)
const pick = (list) => list[Math.floor(r() * list.length)]
const make = (fn) => {
  const p = new Parts()
  fn(p)
  return p.geometry()
}

const m = new Matrix4(), q = new Quaternion(), at = new Vector3(), size = new Vector3(), tone = new Color()
const put = (mesh, i, { x, y = 0, z, turn = 0, s = 1 }) => mesh.setMatrixAt(i, m.compose(at.set(x, y, z), q.setFromAxisAngle(up, turn), size.setScalar(s)))

// items: {x, z, s: size, turn, tint}
function many(scene, geometry, items, material = paint()) {
  const mesh = new InstancedMesh(geometry, material, items.length)
  items.forEach((item, i) => (put(mesh, i, item), mesh.setColorAt(i, tone.set(item.tint ?? '#fff'))))
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  return mesh
}

// Model trees: lumps of green foam on a stick.
const foam = (k) => (x, y, z) => 0.94 + 0.13 * Math.sin(x * 5 + k) * Math.sin(y * 4 + k * 2) * Math.cos(z * 5 - k) + 0.05 * Math.sin(x * 11 + z * 9 + k)
const crown = (p, size, spot, k, dark, light) => p.add(ball(size, size * 0.92, size, size > 0.4 ? 12 : 10, foam(k)), spot, dark, { tip: light, low: 0.75, rough: 1 })
const roundTree = make((p) => {
  p.cyl([0.1, 0.07, 1.1], [0, 0, 0], '#5b3d25', { seg: 7 })
  crown(p, 0.72, [0, 1.55, 0], 1, '#54753a', '#94ad52')
  crown(p, 0.5, [0.3, 1.95, 0.12], 2, '#5a7c3e', '#a3b95c')
  crown(p, 0.46, [-0.34, 1.85, -0.1], 3, '#517238', '#98b155')
})
const tallTree = make((p) => {
  p.cyl([0.09, 0.07, 0.8], [0, 0, 0], '#5b3d25', { seg: 7 })
  p.add(ball(0.55, 1.15, 0.55, 14, foam(4)), [0, 1.75, 0], '#42663a', { tip: '#7f9d54', low: 0.75, rough: 1 })
})
const bush = make((p) => (crown(p, 0.36, [0, 0.24, 0], 5, '#54753a', '#94ad52'), crown(p, 0.26, [0.3, 0.17, 0.08], 6, '#54753a', '#94ad52')))

// The arm of a lamp points along +z, towards the road.
const lamp = make((p) => {
  const iron = '#34414a'
  p.cyl([0.13, 0.1, 0.24], [0, 0, 0], iron, { seg: 8 })
  p.cyl([0.05, 0.04, 2.3], [0, 0.1, 0], iron, { seg: 6 })
  p.rod([[0, 2.35, 0], [0, 2.6, 0.12], [0, 2.62, 0.5]], 0.04, iron, { sides: 5 })
  p.cyl([0.17, 0.1, 0.13], [0, 2.5, 0.52], iron, { seg: 8 })
  p.ball(0.12, [0, 2.49, 0.52], '#fff2c4', { seg: 7, rough: 4 })
})
const signal = make((p) => {
  p.cyl([0.05, 0.05, 1.7], [0, 0, 0], '#34414a', { seg: 8 })
  p.box([0.26, 0.66, 0.22], [0, 1.55, 0], '#e6b52c', { b: 0.04 })
  for (const [y, c] of [[2.06, '#d8402e'], [1.88, '#e8b437'], [1.7, '#4fae55']]) p.ball(0.07, [0, y, 0.11], c, { seg: 8 })
})
const bench = make((p) => {
  for (const x of [-0.5, 0.5]) p.box([0.07, 0.28, 0.36], [x, 0, 0], '#34414a', { b: 0.02 })
  for (const z of [-0.12, 0.04, 0.2]) p.box([1.3, 0.05, 0.13], [0, 0.28, z - 0.04], '#b5753d', { b: 0.015 })
  for (const y of [0.44, 0.6]) p.box([1.3, 0.12, 0.05], [0, y, -0.2], '#b5753d', { b: 0.015 })
})
const hydrant = make((p) => {
  p.cyl([0.1, 0.09, 0.34], [0, 0, 0], '#c93a28', { seg: 10 })
  p.ball(0.1, [0, 0.35, 0], '#c93a28', { seg: 10 })
  p.rod([[-0.13, 0.24, 0], [0.13, 0.24, 0]], 0.045, '#e6b52c', { sides: 7 })
})

// Cars face +z. White parts take the colour of each car.
function wheels(p, z) {
  for (const x of [-0.42, 0.42]) for (const s of [-1, 1]) p.cyl([0.19, 0.19, 0.14], [x + 0.07, 0.19, s * z], '#22242a', { seg: 10, rot: [0, 0, PI / 2] })
}
const lampsOn = (p, z) => {
  for (const x of [-0.3, 0.3]) p.box([0.18, 0.1, 0.06], [x, 0.34, z], '#fff3cf', { b: 0.02, rough: 3 }), p.box([0.18, 0.09, 0.06], [x, 0.36, -z], '#8d1f16', { b: 0.02, rough: 3 })
}
const along = { rot: [0, -PI / 2, 0] }
const car = make((p) => {
  wheels(p, 0.6)
  p.box([0.94, 0.36, 2], [0, 0.15, 0], '#ffffff', { b: 0.1 })
  p.prism([[-0.78, 0], [0.42, 0], [0.12, 0.34], [-0.58, 0.34]], 0.8, [0, 0.49, 0], '#27313d', { ...along, b: 0.04, rough: 0.05 })
  p.prism([[-0.56, 0], [0.12, 0], [0.06, 0.07], [-0.5, 0.07]], 0.78, [0, 0.81, 0], '#ffffff', { ...along, b: 0.02 })
  lampsOn(p, 0.99)
})
const van = make((p) => {
  wheels(p, 0.78)
  p.box([0.98, 0.94, 1.75], [0, 0.18, -0.32], '#ffffff', { b: 0.07 })
  p.prism([[0, 0], [0.7, 0], [0.62, 0.42], [0.25, 0.8], [0, 0.8]], 0.94, [0, 0.18, 0.52], '#ffffff', { ...along, b: 0.06 })
  p.prism([[0.24, 0], [0.62, 0], [0.32, 0.32], [0.24, 0.32]], 0.96, [0, 0.62, 0.55], '#27313d', { ...along, b: 0.02, rough: 0.05 })
  lampsOn(p, 1.2)
})
const paintJobs = ['#d8432e', '#f2b52f', '#2f7f9c', '#f3ead8', '#5f9a57', '#e07a35', '#3b5f95', '#e9c8b0']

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

export function street(scene) {
  const round = [], tall = [], low = [], lamps = [], signals = [], benches = [], hydrants = []
  const tree = (x, z, s = 0.95 + r() * 0.2, free = !inMarket(x, z)) => {
    // Never between you and a door.
    if (!free || toSolid(x, z) < 0.5 || places.some(({ door: [u, v] }) => Math.abs(x - u) < 1.3 && z > v && z < v + 4)) return
    disc(x, z, 0.15)
    ;(r() < 0.3 ? tall : round).push({ x, z, s, turn: r() * 6, tint: pick(['#fff', '#fff', '#f0ffd8', '#ffe3a6', '#e2f2c8']) })
  }
  const light = (x, z, turn) => {
    if (inMarket(x, z)) return
    disc(x, z, 0.12)
    lamps.push({ x, z, turn })
    shineAt(x + Math.sin(turn) * 0.52, 2.45, z + Math.cos(turn) * 0.52, { power: 1.2, reach: 4.6, size: 0.16 })
  }
  if (plan.market) for (const [x, z] of [[-8.9, 9.2], [-3.2, 7.75], [-11.9, 9.5]]) tree(x, z, 0.95, true)

  // Trees and lamps take turns along the curbs, and stay away from doors, crossings and the river.
  const side = lane + 0.3
  const open = (x, z) =>
    Math.abs(x - river.x) > 3.4 && !places.some(({ door }) => Math.hypot(door[0] - x, door[1] - z) < 1.9) && Math.abs(x) < half.x - 0.6 && Math.abs(z) < half.z - 0.6
  const clear = (v, list) => list.every((c) => Math.abs(v - c) > 3.6)
  for (const z of streets.across)
    for (let i = 0, x = -28.6; x < 25; x += 2.6, i++) {
      if (!clear(x, streets.down)) continue
      if (open(x, z - side)) i % 2 ? light(x, z - side, 0) : tree(x, z - side)
      // Only low things stand between you and the front street.
      if (z > 17) (i % 3 === 1 ? benches : low).push({ x, z: z + side + 0.45, turn: i % 3 === 1 ? PI : r() * 6 }), disc(x, z + side + 0.45, 0.4)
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
    disc(u, v, 0.12)
    signals.push({ x: u, z: v })
    if (x < 20 && z < 17) disc(x + side, z + side, 0.12), signals.push({ x: x + side, z: z + side })
  }

  // Trees and bushes in yards, on the quad and in the river park: [west, east, north, south, trees, bushes].
  for (const [x0, x1, z0, z1, trees, bushes] of [
    [3.2, 5.8, 6.6, 14.2, 7, 3], [7.8, 10.6, 6.6, 14.2, 7, 3], [-13.2, -1.8, 6.4, 9.2, 8, 6], [-29, -18.4, 6.4, 9, 7, 5], [17.5, 24.8, 6.4, 8.6, 5, 4],
    [3.2, 10.6, -7.3, -4.4, 5, 4], [17.5, 24.8, -7.3, -4, 5, 4], [-29.1, -28.5, -7, -0.4, 3, 0], [-18.8, -18.2, -7, -0.4, 3, 0], [-29, -18.4, -1.8, 0.5, 3, 4],
    [3.2, 10.6, -20.3, -18.6, 4, 2], [17.5, 24.8, -20.3, -18.8, 4, 2], [-13.2, -1.8, -7.6, -5.9, 6, 4],
  ])
    for (let i = 0; i < trees + bushes; i++)
      for (let k = 0; k < 12; k++) {
        const [x, z] = [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)]
        if (toSolid(x, z) < 0.95 || places.some(({ door }) => Math.hypot(door[0] - x, door[1] - z) < 1.7)) continue
        if (i < trees) tree(x, z)
        else disc(x, z, 0.35), low.push({ x, z, turn: r() * 6, s: 0.8 + r() * 0.5 })
        break
      }
  for (const [x, z, turn] of [[6.75, 8.4, PI / 2], [6.75, 11.4, PI / 2], [10.9, 9.6, PI / 2], [-25.2, -1.2, 0], [-22, -1.2, 0]]) disc(x, z, 0.45), benches.push({ x, z, turn })
  for (const [x, z] of [[-3.2, 15.8], [-18.4, 2.1], [9.6, 2.1], [23, -11.6], [-10.6, -11.6], [23.6, 15.8]]) disc(x, z, 0.14), hydrants.push({ x, z })

  many(scene, roundTree, round, paint({ sway: 0.006 }))
  many(scene, tallTree, tall, paint({ sway: 0.006 }))
  for (const [shape, list] of [[bush, low], [lamp, lamps], [signal, signals], [bench, benches], [hydrant, hydrants]]) many(scene, shape, list)

  // Traffic: a few cars on each lap, plus some parked where the roads leave the model.
  const { across: [north, middle, south], down: [west, mid, east] } = streets
  // No car drives through the market.
  const laps = (plan.market ? [[west, mid, north, south], [mid, east, north, south]] : [[west, mid, north, middle], [west, mid, middle, south], [mid, east, north, middle], [mid, east, middle, south]]).map(lap)
  // Where each car starts on its lap: never in a turn or on a crosswalk. When the opening ends, all of them drive straight.
  const starts = plan.market ? [[6, 17, 33, 50, 62], [11, 27, 46, 63, 74]] : [[29.6, 35.4, 45.4], [45.4, 19.75, 33], [7, 16, 42, 60], [9, 29.7, 54, 66]]
  const cars = laps.flatMap((lap, k) =>
    starts[k].map((gone, i) => ({ lap, gone, v: 2.6, x: 0, z: 0, turn: 0, tint: paintJobs[(k * 3 + i) % 8], big: (k + i) % 4 === 3 })),
  )
  const parked = [[-28, north - 0.8, -1], [-25.2, north - 0.8, -1], [-20.6, north + 0.8, 1], [-27.4, middle + 0.8, 1], [-21.4, middle + 0.8, 1], [-27.2, south - 0.8, -1], [-19.8, south + 0.8, 1]].map(([x, z, way], i) => {
    block(x, z, 2.2, 1.05)
    return { x, y: -curb, z, turn: (way * PI) / 2, tint: paintJobs[(i * 5 + 2) % 8], big: i % 3 === 1 }
  })
  const fleets = [car, van].map((shape, big) => {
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
      const axle = c.big ? 0.78 : 0.6
      const [u, v] = c.lap.spot(c.gone + axle), [a, b] = c.lap.spot(c.gone - axle)
      Object.assign(c, { x: (u + a) / 2, y: -curb, z: (v + b) / 2, turn: Math.atan2(u - a, v - b) })
    }
    for (const { mesh, list } of fleets) {
      list.forEach((c, i) => put(mesh, i, c))
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  drive(0, { x: 0, z: 99 })

  // Keeps the walker out of the cars. A moving car holds you at its side until it has passed, and you slip around one that stands still.
  const dodge = (p) => {
    for (const c of cars) {
      const [sin, cos] = [Math.sin(c.turn), Math.cos(c.turn)]
      const [dx, dz] = [p.x - c.x, p.z - c.z]
      let along = dx * sin + dz * cos, beside = dx * cos - dz * sin
      const [end, side] = [(c.big ? 1.24 : 1.03) + body - Math.abs(along), 0.49 + body - Math.abs(beside)]
      if (end <= 0 || side <= 0) continue
      const slip = c.v < 0.5 ? 0.8 : 0
      const bumper = end < side && (slip || side > 0.3)
      along += (bumper ? end : side * slip) * (along < 0 ? -1 : 1)
      beside += (bumper ? end * slip : side) * (beside < 0 ? -1 : 1)
      p.x = c.x + along * sin + beside * cos
      p.z = c.z + along * cos - beside * sin
    }
    old = { x: p.x, z: p.z }
  }
  return { drive, dodge }
}
