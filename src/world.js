// The map: where the paths, the water and the solid things are, and how to walk between them.
// x runs west to east, z runs north to south, one unit is about one step.
import { CatmullRomCurve3, DataTexture, LinearFilter, RGBAFormat, Vector3 } from 'three'

export const half = { x: 31, z: 23 }

const curve = (points, step = 0.5) => {
  const c = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)))
  return c.getSpacedPoints(Math.ceil(c.getLength() / step)).map((p) => [p.x, p.z])
}

// Dirt paths, each with half its width. Their edges wander a little, like a path worn by feet.
export const wander = (x, z) => 0.09 * Math.sin(x * 2.3 + Math.sin(z * 1.7) * 1.6) + 0.07 * Math.sin(z * 2.9 + Math.sin(x * 1.3) * 1.9)
export const paths = [
  [0.66, [[-26, -9.3], [-21.5, -8.9], [-15, -8.1], [-8.5, -8.8], [-2, -8.2], [5, -8.9], [11.5, -8.3], [20, -8.9], [26, -8.3]]],
  [0.66, [[-26, 3.8], [-20, 3], [-13.5, 3.9], [-7, 3.1], [-1, 3.9], [5, 3.1], [12.6, 3.7], [21, 3.1], [26, 3.9]]],
  [0.64, [[-23.5, 14], [-22.5, 17.2], [-16, 17.7], [-8, 17.9], [1, 16.5], [9.6, 17.5], [18.5, 16.8], [25, 15.4]]],
  [0.55, [[-14.6, -8.2], [-13.7, -3], [-14.3, 3.8]]],
  [0.55, [[-1.4, -8.3], [-0.9, -3], [-1.6, 3.8]]],
  [0.55, [[15.8, -8.7], [16.4, -3], [15.4, 3.4], [13.9, 9.5], [13.8, 17]]],
  [0.55, [[-6.4, 3.2], [-5.6, 8.6], [-7.2, 13], [-6.6, 17.9]]],
  [0.5, [[-24.8, 3.6], [-25.4, 9], [-23.4, 14.2]]],
  // Short ways up to the two doors without paving.
  [0.5, [[5, 3.1], [4.9, 0.2]]],
  [0.5, [[21, 3.1], [21, -0.4]]],
  // The building site is one wide patch of dirt.
  [0.7, [[-8.5, -8.8], [-8.5, -12]]],
  [1.65, [[-11.5, -15.6], [-5.5, -15.6]]],
  [1.65, [[-11.5, -13.2], [-5.5, -13.2]]],
].map(([width, points]) => ({ width, points: curve(points) }))

// The river runs north to south, so its middle is one x for every z.
const bends = [[-30, 10.8], [-22, 10.8], [-15, 10.1], [-8.5, 11.5], [-2, 12.8], [4, 12.5], [11, 10.2], [17.5, 9.6], [23, 10.4], [30, 10.4]]
export const bank = 1.9
export function river(z) {
  let i = 0
  while (i < bends.length - 2 && z > bends[i + 1][0]) i++
  const [a, b] = [bends[i], bends[i + 1]]
  const t = Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0])))
  return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t)
}
export const bridges = [-8.35, 3.65, 17.45].map((z) => ({ z, half: 1.15 }))

// Things you cannot walk through: boxes {x, z, w, d} and discs {x, z, r}.
export const solids = []
export const block = (x, z, w, d, shade = true) => solids.push({ x, z, w: w / 2, d: d / 2, shade })
export const disc = (x, z, r) => solids.push({ x, z, r })

// Soft dark spots painted on the ground under things you can walk through, like tall grass.
export const shades = []

// Boxes you can walk on but where nothing grows: paving and the badminton court.
export const bare = []

// How far a point is from a solid. Below zero is inside.
const gap = (s, x, z) => {
  if (s.r) return Math.hypot(x - s.x, z - s.z) - s.r
  const dx = Math.abs(x - s.x) - s.w
  const dz = Math.abs(z - s.z) - s.d
  return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0)
}

const line = (points, x, z) => {
  let best = Infinity
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1]
    const [bx, bz] = points[i]
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2 || 1)))
    best = Math.min(best, Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t))
  }
  return best
}
export const toPath = (x, z) => paths.reduce((d, p) => Math.min(d, line(p.points, x, z) - p.width), Infinity) + wander(x, z)
export const toWater = (x, z) => Math.abs(x - river(z)) - bank
export const toSolid = (x, z) => solids.reduce((d, s) => Math.min(d, gap(s, x, z)), Infinity)
export const toBare = (x, z) => bare.reduce((d, s) => Math.min(d, gap(s, x, z)), Infinity)

// Moves a walker of radius r out of anything solid, so it slides along walls.
export const body = 0.34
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
  if (toWater(p.x, p.z) < r) {
    const b = bridges.find((b) => Math.abs(p.z - b.z) < b.half)
    if (b) p.z = Math.max(b.z - b.half + r, Math.min(b.z + b.half - r, p.z))
    else p.x = river(p.z) + Math.sign(p.x - river(p.z) || 1) * (bank + r)
  }
  p.x = Math.max(-half.x + 1.4, Math.min(half.x - 1.4, p.x))
  p.z = Math.max(-half.z + 1.4, Math.min(half.z - 1.4, p.z))
  return p
}

// A coarse grid of free spots, used to find a way around things.
const cell = 0.5
const cols = Math.round((half.x * 2) / cell)
const rows = Math.round((half.z * 2) / cell)
const spot = (i) => ({ x: ((i % cols) + 0.5) * cell - half.x, z: (Math.floor(i / cols) + 0.5) * cell - half.z })
const index = (x, z) =>
  Math.max(0, Math.min(rows - 1, Math.floor((z + half.z) / cell))) * cols + Math.max(0, Math.min(cols - 1, Math.floor((x + half.x) / cell)))
let free
export function survey() {
  free = Uint8Array.from({ length: cols * rows }, (_, i) => {
    const { x, z } = spot(i)
    const inside = Math.abs(x) < half.x - 1.4 && Math.abs(z) < half.z - 1.4
    return inside && (toWater(x, z) > body || bridges.some((b) => Math.abs(z - b.z) < b.half - body)) ? 1 : 0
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
}

const clear = (a, b) => {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.2)
  for (let i = 1; i < n; i++) if (!free[index(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)]) return false
  return true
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

// Spreads out from the goal until it meets the start, then walks back downhill.
export function route(from, to) {
  const goalFree = free[index(to.x, to.z)]
  const goal = goalFree ? index(to.x, to.z) : nearestFree(to)
  const start = free[index(from.x, from.z)] ? index(from.x, from.z) : nearestFree(from)
  const cost = new Float32Array(cols * rows).fill(Infinity)
  const next = new Int32Array(cols * rows).fill(-1)
  const lanes = [[goal]]
  cost[goal] = 0
  for (let lane = 0; lane < lanes.length && cost[start] === Infinity; lane++)
    for (const i of lanes[lane] ?? []) {
      if (Math.floor(cost[i] * 2) < lane) continue
      const x = i % cols
      for (let dz = -1; dz <= 1; dz++)
        for (let dx = -1; dx <= 1; dx++) {
          const j = i + dz * cols + dx
          if ((!dx && !dz) || x + dx < 0 || x + dx >= cols || !free[j]) continue
          if (dx && dz && (!free[i + dx] || !free[i + dz * cols])) continue
          const c = cost[i] + (dx && dz ? 1.414 : 1)
          if (c >= cost[j]) continue
          cost[j] = c
          next[j] = i
          ;(lanes[Math.floor(c * 2)] ??= []).push(j)
        }
    }
  if (cost[start] === Infinity) return []
  const steps = []
  for (let i = start; i !== -1; i = next[i]) steps.push(spot(i))
  if (goalFree) steps[steps.length - 1] = { x: to.x, z: to.z }
  const way = []
  let at = { x: from.x, z: from.z }
  for (let i = 0; i < steps.length; ) {
    let k = steps.length - 1
    while (k > i && !clear(at, steps[k])) k--
    way.push((at = steps[k]))
    i = k + 1
  }
  return way
}

// One small picture of the whole map for the ground shader:
// red = distance to a path, green = soft shade near things, blue = big patches of tone, alpha = distance to the water.
export function mapTexture(texels = 8) {
  const w = half.x * 2 * texels
  const h = half.z * 2 * texels
  const red = new Float32Array(w * h).fill(1)
  const shade = new Float32Array(w * h).fill(1)
  const near = (x0, x1, z0, z1, fn) => {
    const [i0, i1] = [Math.max(0, Math.floor((x0 + half.x) * texels)), Math.min(w - 1, Math.ceil((x1 + half.x) * texels))]
    const [j0, j1] = [Math.max(0, Math.floor((z0 + half.z) * texels)), Math.min(h - 1, Math.ceil((z1 + half.z) * texels))]
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) fn(j * w + i, (i + 0.5) / texels - half.x, (j + 0.5) / texels - half.z)
  }
  for (const { width, points } of paths)
    for (let k = 1; k < points.length; k++) {
      const [a, b] = [points[k - 1], points[k]]
      const m = width + 1.2
      near(Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, (i, x, z) => {
        red[i] = Math.min(red[i], line([a, b], x, z) - width)
      })
    }
  for (const s of solids) {
    if (s.shade === false) continue
    const reach = Math.max(0.3, Math.min(1.5, (s.r ?? Math.min(s.w, s.d)) * 1.1))
    const [sw, sd] = [s.r ?? s.w, s.r ?? s.d]
    near(s.x - sw - reach, s.x + sw + reach, s.z - sd - reach, s.z + sd + reach, (i, x, z) => {
      const t = Math.min(1, Math.max(0, 1 - gap(s, x, z) / reach))
      shade[i] *= 1 - 0.62 * t * t
    })
  }
  for (const s of shades)
    near(s.x - s.r, s.x + s.r, s.z - s.r, s.z + s.r, (i, x, z) => {
      const t = Math.max(0, 1 - Math.hypot(x - s.x, z - s.z) / s.r)
      shade[i] *= 1 - s.dark * t
    })
  const data = new Uint8Array(w * h * 4)
  for (let j = 0; j < h; j++) {
    const z = (j + 0.5) / texels - half.z
    for (let i = 0; i < w; i++) {
      const k = j * w + i
      const x = (i + 0.5) / texels - half.x
      const tone = Math.sin(x * 0.42 + Math.sin(z * 0.31) * 1.7) + Math.sin(z * 0.53 + Math.sin(x * 0.27) * 1.9)
      data[k * 4] = 127.5 + 127.5 * Math.max(-1, Math.min(1, red[k] + wander(x, z)))
      data[k * 4 + 1] = 255 * shade[k]
      data[k * 4 + 2] = 127.5 + 63 * tone
      data[k * 4 + 3] = 127.5 + 127.5 * Math.max(-1, Math.min(1, toWater(x, z)))
    }
  }
  const t = new DataTexture(data, w, h, RGBAFormat)
  t.magFilter = t.minFilter = LinearFilter
  t.needsUpdate = true
  return t
}
