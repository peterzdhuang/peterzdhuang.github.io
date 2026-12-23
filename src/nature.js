// Everything that grows, plus fences, stones and pavers.
// Small things are drawn many times from one shape, split into chunks so only the ones near you cost anything.
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three'
import { leaf, plastic } from './look.js'
import { ball, band, blade, Parts, random } from './shapes.js'
import { bank, bare, bridges, disc, half, paths, river, shades, toBare, toPath, toSolid, toWater, wander } from './world.js'

const TAU = Math.PI * 2
const r = random(42)
const up = new Vector3(0, 1, 0)
const pick = (list) => list[Math.floor(r() * list.length)]

const make = (fn) => {
  const p = new Parts()
  fn(p)
  return p.geometry()
}

// items: {x, z, s: size, turn, tint}. Heavy shapes get small chunks, so less of them is drawn off screen.
function many(scene, geometry, material, items, { cast = false, chunk = 31 } = {}) {
  const chunks = new Map()
  for (const i of items) {
    const key = `${Math.floor(i.x / chunk)},${Math.floor(i.z / (chunk * 0.75))}`
    if (!chunks.has(key)) chunks.set(key, [])
    chunks.get(key).push(i)
  }
  const m = new Matrix4(), q = new Quaternion(), at = new Vector3(), size = new Vector3(), c = new Color()
  for (const list of chunks.values()) {
    const mesh = new InstancedMesh(geometry, material, list.length)
    list.forEach(({ x, z, s, turn, tint = '#fff' }, i) => {
      mesh.setMatrixAt(i, m.compose(at.set(x, 0, z), q.setFromAxisAngle(up, turn), size.setScalar(s)))
      mesh.setColorAt(i, c.set(tint))
    })
    mesh.castShadow = cast
    mesh.receiveShadow = true
    scene.add(mesh)
  }
}

// A clump of blades. `lean` tips every blade over (0 stands, 1.5 lies flat), `fan` is how far round they spread.
const tuft = (count, w, h, bend, foot, tip, { spread = 0.17, low = 1, lean = 0, fan = TAU, rough = 0.4, lift = 0, wide } = {}) =>
  make((p) => {
    for (let i = 0; i < count; i++) {
      const a = Math.PI / 2 + ((i + 0.5) / count - 0.5) * fan + (r() - 0.5) * 0.5
      const d = spread * (0.35 + r() * 0.65)
      p.add(blade(w * (0.85 + r() * 0.3), h * (0.74 + r() * 0.42), bend * (0.6 + r() * 0.9), 0.35, wide), [Math.cos(a) * d, lean ? 0 : -0.09, Math.sin(a) * d], foot, {
        rot: [lean, 0, 0], turn: Math.PI / 2 - a, tip, low, rough, lift,
      })
    }
  })

const flower = make((p) => {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU
    p.add(ball(0.088, 0.024, 0.122, 7), [Math.cos(a) * 0.125, 0.085, Math.sin(a) * 0.125], '#efe6d6', { rot: [-0.2, 0, 0], turn: Math.PI / 2 - a, tip: '#fffaf0', rough: 0.45 })
  }
  p.add(ball(0.07, 0.045, 0.07, 8), [0, 0.105, 0], '#e3b71f', { rough: 0.35 })
  for (const a of [0.3, 1.6, 2.8, 4.1, 5.3])
    p.add(blade(0.19, 0.36, 0.05, 0.35, [0.8, 0.84]), [Math.cos(a) * 0.08, 0.02, Math.sin(a) * 0.08], '#0f4d22', { rot: [1.32, 0, 0], turn: Math.PI / 2 - a, tip: '#3f9c36', rough: 0.26 })
})

const bark = { low: 0.45, tip: '#8c5a20', rough: 0.8 }
const post = make((p) => {
  p.cyl([0.168, 0.155, 0.9], [0, -0.04, 0], '#4a2a0c', { ...bark, seg: 14, groove: 0.18 })
  // The sawn top, with its year rings.
  for (const [R, r, tone] of [[0.142, 0.1, '#ecca8f'], [0.1, 0.082, '#b07d42'], [0.082, 0.045, '#ecca8f'], [0.045, 0.028, '#b07d42'], [0.028, 0, '#dcb478']])
    p.add(band(R, r), [0, 0.864, 0], tone, { rough: 0.55 })
})

// A toy tree top: a dark ball covered in rows of short fat leaves that overlap like scales.
function crown(p, [x, y, z], R, rows, size) {
  p.ball([R * 0.97, R * 0.9, R * 0.97], [x, y, z], '#062a10', { seg: 12, tip: '#1b6a2a', rough: 0.7 })
  rows.forEach(([deg, count], k) => {
    const t = (deg * Math.PI) / 180
    for (let i = 0; i < count; i++) {
      const a = ((i + (k % 2) / 2) / count) * TAU
      const open = 0.3 + r() * 0.14
      const h = size * (0.9 + r() * 0.25)
      p.at([x, y, z], Math.PI / 2 - a, () =>
        p.add(blade(size * 1.05, h, h * 0.2, 0.42, [0.8, 0.84]), [0, R * 0.9 * Math.cos(t), R * 0.96 * Math.sin(t)], '#0a3a17', {
          rot: [Math.PI / 2 + t - open, Math.PI, 0], tip: ['#2f843e', '#277636', '#3a9449'][i % 3], rough: 0.34,
        }),
      )
    }
  })
}

const roundTree = make((p) => {
  p.cyl([0.3, 0.2, 1.05], [0, -0.05, 0], '#4f3014', { ...bark, seg: 10 })
  crown(p, [0, 1.5, 0], 1.02, [[112, 16], [90, 18], [68, 17], [47, 14], [27, 9], [8, 5]], 0.44)
  crown(p, [0.03, 2.3, 0], 0.62, [[96, 13], [70, 12], [44, 9], [16, 5]], 0.32)
})

const pine = make((p) => {
  p.cyl([0.2, 0.16, 0.7], [0, -0.05, 0], '#4f3014', { ...bark, seg: 9 })
  for (const [y, w, h, count] of [[0.72, 0.86, 1.0, 13], [1.28, 0.68, 0.92, 11], [1.8, 0.48, 0.86, 9]]) {
    p.cyl([w * 0.8, 0.04, h], [0, y - 0.1, 0], '#04210c', { seg: 12, tip: '#14603a', rough: 0.8 })
    for (const [k, t] of [[0, 0.02], [1, 0.42]])
      for (let i = 0; i < count - k * 3; i++) {
        const a = ((i + k / 2) / (count - k * 3)) * TAU
        p.at([0, y + h * t + 0.14, 0], Math.PI / 2 - a, () =>
          p.add(blade(0.36, 0.56 - k * 0.1, 0.16, 0.5, [0.8, 0.84]), [0, 0, w * 0.576 * (1 - t)], '#06381f', { rot: [Math.PI * 0.76, Math.PI, 0], tip: i % 2 ? '#2b8f58' : '#227d4b', rough: 0.36 }),
        )
      }
  }
})

const bush = make((p) => crown(p, [0, 0.32, 0], 0.54, [[92, 13], [68, 12], [44, 9], [16, 5]], 0.29))

const lump = (x, y, z) => 0.86 + 0.24 * Math.sin(x * 5 + z * 3) * Math.cos(y * 4 + x * 2)
const rock = make((p) => p.ball([0.5, 0.36, 0.42], [0, 0.16, 0], '#867c62', { seg: 12, grow: lump, tip: '#c8c1a6', low: 0.6, rough: 0.8 }))

const free = (x, z, path, solid, water) =>
  Math.abs(x) < half.x - 0.6 && Math.abs(z) < half.z - 0.6 && toPath(x, z) > path && toWater(x, z) > water && toSolid(x, z) > solid && toBare(x, z) > 0.3

// Fences as lines of posts, tall grass as boxes {x, z, w, d}, trees by hand near places and by chance at the edge of town.
const fences = [
  [[0.9, 1.9], [0.7, -4.4], [1.7, -5.4], [8.4, -5.4], [9.4, -4.4], [9.4, 1.9]],
  [[1.6, 1.95], [3.5, 1.9]],
  [[7.4, 1.95], [9.4, 1.9]],
  [[-12.9, 1.9], [-12.3, -4.4], [-10.8, -5.4]],
  [[-21.8, 8.7], [-10.2, 8.7], [-10.2, 13]],
  [[-21.8, 9.4], [-21.8, 14.6]],
  [[-17.4, -11.3], [-17.4, -16.4]],
  [[14.6, -11.5], [16, -11.5]],
  [[24.4, -11.5], [26.6, -11.5], [26.6, -16.5]],
  [[17.6, 1.9], [17.6, -3.8]],
  [[24.6, 1.9], [24.6, -4.4], [18.6, -5.4]],
]
const meadows = [
  [1.9, -1.8, 1.3, 5.6], [8.5, -2, 1.2, 5.6], [5, -4.8, 5, 0.6],
  [-11.5, -1.8, 1.3, 5.6], [-25.8, -2, 1.6, 5.4],
  [-9.8, 6.4, 3.4, 1.9], [4.4, 6.8, 4.2, 1.6], [20.6, 7, 4.6, 1.7], [-18.6, 6.4, 4.4, 1.5],
  [-16, -14, 1.7, 4.2], [-1, -14, 2.4, 4.4], [14.3, -14.6, 1.6, 4], [25.4, -14, 1.3, 4],
  [23.7, -2, 1, 5.4], [18.4, -2.6, 0.8, 3.4],
  [6.7, 13, 1.7, 4], [-3.6, 10.6, 1.7, 3], [-11.5, 20, 5, 1.5], [5, 19.6, 4.4, 1.5], [23.4, 11, 1.5, 3.6], [20, 19.6, 6, 1.5],
]
const trees = [
  [11.6, -20], [0.2, -18], [-15.4, -18], [14.6, -18], [-2.6, 6.8], [-12.6, 6.6], [7.9, 8.6], [16.9, 7.6], [24.6, 7.4], [-24, 7.2],
  [-3.6, 13.4], [6.4, 10], [-28, 0.4], [-28, -6], [27.6, -1.4], [27.4, 6.8], [-27.4, 12], [27.4, 12.4], [-16.4, -5], [16.8, -5.8, 'pine'], [-3, -5.6, 'pine'],
  [8.4, -17.8, 'pine'], [-26, -14, 'pine'], [-26.4, -10.9, 'pine'], [13.3, -11.4, 'pine'], [23.9, 17.9, 'pine'], [-3.4, 20, 'pine'], [13, 20.4, 'pine'],
]

const walk = (points, step, fn) => {
  for (let k = 1; k < points.length; k++) {
    const [[ax, az], [bx, bz]] = [points[k - 1], points[k]]
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / step))
    for (let i = k === 1 ? 0 : 1; i <= n; i++) fn(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n)
  }
}

export function plant(scene) {
  const posts = []
  for (const f of fences)
    walk(f, 0.68, (x, z) => {
      if (!free(x, z, 0.25, 0.1, 0.3)) return
      posts.push({ x, z, turn: r() * 6, s: 0.93 + r() * 0.14 })
      disc(x, z, 0.17)
    })
  many(scene, post, plastic(), posts, { cast: true, chunk: 20 })

  const round = [], tall = [], low = [], stones = []
  const tree = (x, z, kind, s) => {
    disc(x, z, 0.42)
    ;(kind === 'pine' ? tall : round).push({ x, z, s, turn: r() * 6, tint: pick(['#fff', '#eef8e4', '#dff0d4']) })
  }
  for (const [x, z, kind] of trees) if (free(x, z, 0.5, 0.5, 0.5)) tree(x, z, kind, 0.95 + r() * 0.25)
  for (let i = 0; i < 900; i++) {
    const x = (r() * 2 - 1) * (half.x + 9)
    const z = (r() * 2 - 1) * (half.z + 9)
    const out = Math.max(Math.abs(x) - half.x, Math.abs(z) - half.z)
    if (out < -2.6 || Math.abs(x - river(z)) < bank + 1.2 || toSolid(x, z) < 1.15 || toPath(x, z) < 1) continue
    tree(x, z, r() < 0.4 ? 'pine' : 'round', 0.95 + r() * 0.45)
  }
  for (let i = 0; i < 260; i++) {
    const x = (r() * 2 - 1) * half.x
    const z = (r() * 2 - 1) * half.z
    if (!free(x, z, 0.7, 0.75, 0.5)) continue
    if (i % 3 === 0) stones.push({ x, z, s: 0.5 + r() * 0.7, turn: r() * 6 })
    else if (toSolid(x, z) < 2.4) low.push({ x, z, s: 0.8 + r() * 0.4, turn: r() * 6 })
    else continue
    disc(x, z, 0.4)
  }
  many(scene, roundTree, leaf(0.006), round, { cast: true, chunk: 15.5 })
  many(scene, pine, leaf(0.006), tall, { cast: true, chunk: 20 })
  many(scene, bush, leaf(0.012), low, { cast: true })
  many(scene, rock, plastic(), stones, { cast: true })

  const high = [], fringe = [], flowers = []
  for (const [x0, z0, w, d] of meadows)
    for (let z = z0 - d / 2; z <= z0 + d / 2; z += 0.44)
      for (let x = x0 - w / 2; x <= x0 + w / 2; x += 0.46) {
        const [px, pz] = [x + (r() - 0.5) * 0.24, z + (r() - 0.5) * 0.2]
        if (!free(px, pz, 0.24, 0.08, 0.3)) continue
        // The wind mostly blows one way, so the blades bend to the right.
        high.push({ x: px, z: pz, s: 0.88 + r() * 0.3, turn: 0.8 + (r() - 0.5) * 1.8, tint: pick(['#fff', '#eef9e6', '#e2f3da']) })
        shades.push({ x: px - 0.08, z: pz + 0.06, r: 0.5, dark: 0.42 })
      }
  const clump = tuft(6, 0.165, 0.86, 0.42, '#06401a', '#36cc52', { low: 0.28, rough: 0.3, lift: 0.6, fan: 3.4, spread: 0.21, wide: [0.62, 0.92, 1, 0.84, 0.5] })
  many(scene, clump, leaf(0.05, true), high, { chunk: 20 })

  // Pointed leaves hang over the edge of every path and bank.
  const edge = (x, z, turn) => fringe.push({ x, z, turn: turn + (r() - 0.5) * 1.2, s: 0.7 + r() ** 2 * 0.6 })
  for (const { width, points } of paths) {
    // Round the two ends first, then along both sides.
    for (const [[ax, az], [bx, bz]] of [[points[0], points[1]], [points.at(-1), points.at(-2)]])
      for (let t = 0; t < Math.PI; t += 0.22 / width) {
        const a = Math.atan2(az - bz, ax - bx) - Math.PI / 2 + t
        const o = width + 0.02 + r() * 0.2 - wander(ax, az)
        const [x, z] = [ax + Math.cos(a) * o, az + Math.sin(a) * o]
        if (toPath(x, z) > -0.05 && toWater(x, z) > 0.1 && toBare(x, z) > 0.1) edge(x, z, Math.atan2(-Math.cos(a), -Math.sin(a)))
      }
    for (let k = 1; k < points.length; k++) {
      const [[ax, az], [bx, bz]] = [points[k - 1], points[k]]
      const l = Math.hypot(bx - ax, bz - az)
      const [nx, nz] = [-(bz - az) / l, (bx - ax) / l]
      for (const side of [-1, 1])
        for (let t = r() * 0.17; t < l; t += 0.17) {
          if (r() < 0.12) continue
          const o = side * (width + 0.02 + r() * 0.2 - wander(ax, az))
          const [x, z] = [ax + ((bx - ax) * t) / l + nx * o, az + ((bz - az) * t) / l + nz * o]
          if (toPath(x, z) > -0.05 && toWater(x, z) > 0.1 && toBare(x, z) > 0.1) edge(x, z, Math.atan2(-nx * side, -nz * side))
        }
    }
  }
  for (let z = -half.z; z < half.z; z += 0.17)
    for (const side of [-1, 1])
      if (!bridges.some((b) => Math.abs(z - b.z) < b.half + 0.1)) edge(river(z) + side * (bank + 0.16 + r() * 0.1), z, -side * (Math.PI / 2))
  const spikes = tuft(5, 0.115, 0.32, 0.1, '#6fae1c', '#a2d938', { spread: 0.05, lean: 0.95, fan: 2.4, rough: 0.6, lift: 0.8, wide: [0.8, 0.8] })
  many(scene, spikes, leaf(0.04, true), fringe, { chunk: 20 })

  for (let i = 0; i < 330; i++) {
    const x = (r() * 2 - 1) * half.x
    const z = (r() * 2 - 1) * half.z
    if (!free(x, z, 0.45, 0.45, 0.6) || high.some((h) => Math.hypot(h.x - x, h.z - z) < 0.5) || flowers.some((f) => Math.hypot(f.x - x, f.z - z) < 1.1)) continue
    const a = r() * 6
    flowers.push({ x, z, turn: a, s: 1 + r() * 0.25 })
    const [u, v] = [x + 0.46 + r() * 0.12, z - 0.24 - r() * 0.1]
    if (free(u, v, 0.35, 0.3, 0.5)) flowers.push({ x: u, z: v, turn: a + 1, s: 0.95 + r() * 0.25 })
  }
  many(scene, flower, leaf(0), flowers, { cast: true, chunk: 20 })
}

// Rows of stone tiles set into the grass, from the step at z towards the path.
export function pavers(p, z0, w, rows) {
  const tones = ['#929561', '#8a8d5c', '#a19f6c', '#7c7a4e', '#b5a865']
  const [tw, td] = [0.92, 0.56]
  bare.push({ x: p.m.elements[12], z: p.m.elements[14] + z0 + (rows * td) / 2, w: w / 2 + 0.2, d: (rows * td) / 2 })
  for (let j = 0; j < rows; j++)
    for (let i = -1; i * tw < w; i++) {
      const x = -w / 2 + (i + (j % 2 ? 0.5 : 0) + 0.5) * tw
      const z = z0 + (j + 0.5) * td
      if (x - tw / 2 < -w / 2 - 0.3 || x + tw / 2 > w / 2 + 0.3 || r() < 0.07) continue
      p.box([tw - 0.1, 0.12, td - 0.1], [x, -0.07 + r() * 0.02, z], pick(tones), { b: 0.035, rough: 0.72, rot: [(r() - 0.5) * 0.03, (r() - 0.5) * 0.04, 0] })
    }
}
