// The city map: streets, blocks, the river and the solid things, and how to walk between them.
// x runs west to east, z runs north to south, one unit is about one step.
export const half = { x: 30, z: 21 }

// Streets by the middle of the road. Each has a lane each way and a sidewalk on both sides.
export const lane = 1.5
export const walk = 1.25
export const curb = 0.1
export const streets = { across: [-9.85, 3.85, 17.55], down: [-15.75, 0.75, 27.25] }
export const river = { x: 14, half: 2.5 }

// The blocks between the roads: [west, east, north, south].
const columns = [[-30, -17.25], [-14.25, -0.75], [2.25, 11.5], [16.5, 25.75]]
const rows = [[-21, -11.35], [-8.35, 2.35], [5.35, 16.05]]
export const blocks = rows.flatMap((r) => columns.map((c) => [...c, ...r]))
export const edges = [[28.75, 30, -21, 19.05], [-30, 11.5, 19.05, 21], [16.5, 30, 19.05, 21]]

// One stretch of the middle street, with the yard behind it, is a market without cars: [west, east, north, south].
export const market = [-14.3, -0.7, -8.4, 9]
export const inMarket = (x, z) => x > market[0] && x < market[1] && z > market[2] && z < market[3]

// Raised floors and stairs: each says how high the ground is at x, z, or nothing.
export const decks = [(x, z) => (x > -14.2 && x < -0.8 && z > 1.7 && z < 8.95 ? 0.015 : undefined)]

// Roads lie a little lower than the sidewalks.
export function floorAt(x, z) {
  for (const deck of decks) {
    const y = deck(x, z)
    if (y !== undefined) return y
  }
  const road = Math.min(...streets.across.map((c) => Math.abs(z - c)), z < 19 ? Math.min(...streets.down.map((c) => Math.abs(x - c))) : 9)
  return -curb * Math.min(1, Math.max(0, (lane - road) / 0.2 + 0.5))
}

// Things you cannot walk through: boxes {x, z, w, d} and discs {x, z, r}.
const solids = []
export const block = (x, z, w, d) => solids.push({ x, z, w: w / 2, d: d / 2 })
export const disc = (x, z, r) => solids.push({ x, z, r })

// How far a point is from a solid. Below zero is inside.
const gap = (s, x, z) => {
  if (s.r) return Math.hypot(x - s.x, z - s.z) - s.r
  const dx = Math.abs(x - s.x) - s.w
  const dz = Math.abs(z - s.z) - s.d
  return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0)
}
export const toSolid = (x, z) => solids.reduce((d, s) => Math.min(d, gap(s, x, z)), Infinity)
const toWater = (x) => Math.abs(x - river.x) - river.half
const bridge = (z, r) => streets.across.find((c) => Math.abs(z - c) < lane + walk - 0.2 - r)

// Moves a walker of radius r out of anything solid, so it slides along walls.
export const body = 0.29
const rim = 0.5
export function slide(p, r = body) {
  for (let pass = 0; pass < 3; pass++)
    for (const s of solids) {
      const d = r - gap(s, p.x, p.z)
      if (d <= 0) continue
      let nx = p.x - s.x
      let nz = p.z - s.z
      if (!s.r) {
        const dx = Math.abs(nx) - s.w
        const dz = Math.abs(nz) - s.d
        if (dx > 0 && dz > 0) (nx = Math.sign(nx) * dx), (nz = Math.sign(nz) * dz)
        else if (dx > dz) (nx = Math.sign(nx) || 1), (nz = 0)
        else (nz = Math.sign(nz) || 1), (nx = 0)
      }
      const l = Math.hypot(nx, nz) || 1
      p.x += (nx / l) * d
      p.z += (nz / l) * d
    }
  if (toWater(p.x) < r && bridge(p.z, 0) === undefined) p.x = river.x + Math.sign(p.x - river.x || 1) * (river.half + r)
  else if (toWater(p.x) < r) {
    const wide = lane + walk - 0.2 - r
    const c = bridge(p.z, 0)
    p.z = Math.max(c - wide, Math.min(c + wide, p.z))
  }
  p.x = Math.max(-half.x + rim, Math.min(half.x - rim, p.x))
  p.z = Math.max(-half.z + rim, Math.min(half.z - rim, p.z))
  return p
}

// On the model, and not in the river.
const dry = (x, z, r) => Math.abs(x) <= half.x - rim && Math.abs(z) <= half.z - rim && (toWater(x) > r || bridge(z, r) !== undefined)
// Is there room for a walker to stand here? With a hair to spare, so touching a wall is fine.
export const fits = (x, z) => dry(x, z, body - 0.01) && toSolid(x, z) > body - 0.01

// A coarse grid of free spots, used to find a way around things.
const cell = 0.5
const cols = Math.round((half.x * 2) / cell)
const lines = Math.round((half.z * 2) / cell)
const spot = (i) => ({ x: ((i % cols) + 0.5) * cell - half.x, z: (Math.floor(i / cols) + 0.5) * cell - half.z })
const index = (x, z) =>
  Math.max(0, Math.min(lines - 1, Math.floor((z + half.z) / cell))) * cols + Math.max(0, Math.min(cols - 1, Math.floor((x + half.x) / cell)))
let free
// What a step on each spot costs. Ways keep to the sidewalks, a little away from the curb, and cross a road straight, out of the lanes of the cars.
const onRoad = (x, z) => !inMarket(x, z) && (streets.across.some((c) => Math.abs(z - c) < lane + 0.12) || (z < 19 && streets.down.some((c) => Math.abs(x - c) < lane + 0.12)))
const toll = Float32Array.from({ length: cols * lines }, (_, i) => (onRoad(spot(i).x, spot(i).z) ? 3 : 1))
// home: a spot on the street. Only spots you can reach from there count as free, not corners closed off by trees.
export function survey(home) {
  free = Uint8Array.from({ length: cols * lines }, (_, i) => {
    const { x, z } = spot(i)
    return dry(x, z, body) ? 1 : 0
  })
  for (const s of solids) {
    const [w, d] = [(s.r ?? s.w) + body, (s.r ?? s.d) + body]
    for (let z = s.z - d; z <= s.z + d + cell; z += cell)
      for (let x = s.x - w; x <= s.x + w + cell; x += cell) {
        const i = index(x, z)
        const p = spot(i)
        if (gap(s, p.x, p.z) < body) free[i] = 0
      }
  }
  const reached = new Uint8Array(free.length)
  const todo = [index(home.x, home.z)]
  reached[todo[0]] = 1
  for (const i of todo)
    for (const j of [i - cols, i + cols, i % cols ? i - 1 : i, (i + 1) % cols ? i + 1 : i]) if (free[j] && !reached[j]) (reached[j] = 1), todo.push(j)
  free = reached
}

// What it costs to walk straight from a to b: endless if something stands in the way.
const fare = (a, b) => {
  const long = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(long / 0.2)
  let sum = 0
  for (let i = 1; i < n; i++) {
    const j = index(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)
    if (!free[j]) return Infinity
    sum += toll[j]
  }
  return (sum * long) / cell / Math.max(n - 1, 1)
}

const nearestFree = (p) => {
  let best = -1, far = Infinity
  for (let i = 0; i < free.length; i++) {
    if (!free[i]) continue
    const q = spot(i)
    const d = Math.hypot(p.x - q.x, p.z - q.z)
    if (d < far) (far = d), (best = i)
  }
  return best
}

// Where a walker at p is, seen from a car: how far ahead of its middle and how far to its side,
// then how deep the walker is in its front or back, and in its side. Below zero is outside.
export function fromCar({ x, z, turn, big }, p) {
  const [dx, dz, sin, cos] = [p.x - x, p.z - z, Math.sin(turn), Math.cos(turn)]
  const along = dx * sin + dz * cos, beside = dx * cos - dz * sin
  return [along, beside, (big ? 1.24 : 1.03) + body - Math.abs(along), 0.53 + body - Math.abs(beside)]
}

// The way from here to there, around these cars as they are right now.
export function route(from, to, cars = []) {
  const map = free
  free = map.map((ok, i) => ok && !cars.some((c) => fromCar(c, spot(i)).slice(2).every((deep) => deep > 0)))
  const way = find(from, to)
  free = map
  return way
}

// Spreads out from the goal until it meets the start, then walks back downhill.
function find(from, to) {
  const goalFree = free[index(to.x, to.z)]
  const goal = goalFree ? index(to.x, to.z) : nearestFree(to)
  const start = free[index(from.x, from.z)] ? index(from.x, from.z) : nearestFree(from)
  const cost = new Float32Array(cols * lines).fill(Infinity)
  const next = new Int32Array(cols * lines).fill(-1)
  const lanes = [[goal]]
  cost[goal] = 0
  for (let lane = 0; lane < lanes.length && lane <= cost[start] * 2; lane++)
    for (const i of lanes[lane] ?? []) {
      if (Math.floor(cost[i] * 2) < lane) continue
      const x = i % cols
      for (let dz = -1; dz <= 1; dz++)
        for (let dx = -1; dx <= 1; dx++) {
          const j = i + dz * cols + dx
          if ((!dx && !dz) || x + dx < 0 || x + dx >= cols || !free[j]) continue
          if (dx && dz && (!free[i + dx] || !free[i + dz * cols])) continue
          const c = cost[i] + (dx && dz ? 1.414 : 1) * toll[j]
          if (c >= cost[j]) continue
          cost[j] = c
          next[j] = i
          ;(lanes[Math.floor(c * 2)] ??= []).push(j)
        }
    }
  if (cost[start] === Infinity) return []
  const steps = []
  for (let i = start; i !== -1; i = next[i]) steps.push({ ...spot(i), left: cost[i] })
  if (goalFree) Object.assign(steps.at(-1), { x: to.x, z: to.z })
  // Cuts corners where that costs no more.
  const way = []
  let at = { x: from.x, z: from.z, left: cost[start] }
  for (let i = 0; i < steps.length; ) {
    let k = steps.length - 1
    while (k > i && fare(at, steps[k]) > at.left - steps[k].left + 1) k--
    way.push((at = steps[k]))
    i = k + 1
  }
  return way
}
