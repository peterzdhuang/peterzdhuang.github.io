// Low-poly kit. Everything in town is made from these few shapes.
// A shape is plain numbers: p = points, n = normals, i = triangles.
import { BufferAttribute, BufferGeometry, Color, Euler, Matrix4, Quaternion, ShapeUtils, Vector2, Vector3 } from 'three'

const TAU = Math.PI * 2
// Phones show the city smaller and draw it with less power, so round things get fewer sides there.
export const phone = !!globalThis.screen && Math.min(screen.width, screen.height) < 600
const few = (n) => (phone && n > 8 ? Math.max(8, Math.round(n * 0.62)) : n)

// What a thing is made of. paint() in look.js draws each of them its own way.
const stuff = { plastic: 0, painted: 1, wood: 2, felt: 3, card: 4, tin: 5, mat: 6, bricks: 7, blocks: 8, up: 9, deep: 10, puzzle: 11 }

// Same numbers on every visit, so the town never changes between loads.
export function random(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shape() {
  const s = { p: [], n: [], i: [] }
  s.put = (x, y, z, nx, ny, nz) => (s.p.push(x, y, z), s.n.push(nx, ny, nz), s.p.length / 3 - 1)
  s.tri = (a, b, c) => s.i.push(a, b, c)
  s.quad = (a, b, c, d) => s.i.push(a, b, c, a, c, d)
  return s
}

// A convex outline (counter-clockwise) pushed along z with every edge cut by b.
// Each face keeps its own normal, so the thin cut shades like a rounded edge. With b = 0 there is no cut, for parts too small to see it.
export function prism(points, depth, b = 0.05) {
  const s = shape()
  const n = points.length
  const edges = points.map(([x, y], i) => {
    const [u, v] = points[(i + 1) % n]
    const l = Math.hypot(u - x, v - y)
    return [(u - x) / l, (v - y) / l]
  })
  const cut = points.map((_, i) => {
    const [ax, ay] = edges[(i + n - 1) % n]
    const [bx, by] = edges[i]
    const k = 1 + ax * bx + ay * by
    return { t: (b * (ax * by - ay * bx)) / k, mx: (-(ay + by) * b) / k, my: ((ax + bx) * b) / k }
  })
  const cap = [1, -1].map((z) => points.map(([x, y], i) => s.put(x + cut[i].mx, y + cut[i].my, (z * depth) / 2, 0, 0, z)))
  const side = [1, -1].map((z) =>
    points.map(([x, y], i) => {
      const j = (i + 1) % n
      const [dx, dy] = edges[i]
      const [u, v] = points[j]
      const zz = z * (depth / 2 - b)
      return [
        s.put(x + dx * cut[i].t, y + dy * cut[i].t, zz, dy, -dx, 0),
        s.put(u - dx * cut[j].t, v - dy * cut[j].t, zz, dy, -dx, 0),
      ]
    }),
  )
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    s.quad(side[0][i][0], side[0][i][1], side[1][i][1], side[1][i][0])
    if (b) s.quad(side[0][i][1], side[0][j][0], side[1][j][0], side[1][i][1])
    for (const k of [0, 1]) {
      if (b) {
        s.quad(cap[k][i], cap[k][j], side[k][i][1], side[k][i][0])
        s.tri(cap[k][j], side[k][i][1], side[k][j][0])
      }
      if (i > 0 && i < n - 1) s.tri(cap[k][0], cap[k][i], cap[k][i + 1])
    }
  }
  return s
}

// The toy block: every edge and corner is part of a ball with radius b. The rounder it is, the more steps it gets. With b = 0 it stays sharp.
export function box(w, h, d, b = 0.05) {
  b = Math.min(b, w / 2, h / 2, d / 2)
  if (!b) return prism([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], d, 0)
  const s = shape()
  const seg = Math.max(1, (b > 0.2 ? 4 : b > 0.11 ? 3 : b > 0.055 ? 2 : 1) - phone)
  const n = 4 * (seg + 1), rows = []
  for (const up of [-1, 1])
    for (let k = 0; k <= seg; k++) {
      const t = ((up < 0 ? k / seg - 1 : k / seg) * TAU) / 4
      rows.push(Array.from({ length: n }, (_, i) => {
        const corner = Math.floor(i / (seg + 1)), a = ((corner + (i % (seg + 1)) / seg) * TAU) / 4
        const [x, y, z] = [Math.cos(a) * Math.cos(t), Math.sin(t), Math.sin(a) * Math.cos(t)]
        return s.put((corner % 3 ? -1 : 1) * (w / 2 - b) + x * b, h / 2 + up * (h / 2 - b) + y * b, (corner < 2 ? 1 : -1) * (d / 2 - b) + z * b, x, y, z)
      }))
    }
  for (let k = 0; k < rows.length - 1; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, curve = i % (seg + 1) !== seg
      // At the very bottom and top the points of a corner fall together.
      if (curve && k === 0) s.tri(rows[0][i], rows[1][i], rows[1][j])
      else if (curve && k === rows.length - 2) s.tri(rows[k][i], rows[k][j], rows[k + 1][i])
      else s.quad(rows[k][i], rows[k][j], rows[k + 1][j], rows[k + 1][i])
    }
  for (const row of [rows[0], rows.at(-1)]) s.quad(...[0, 1, 2, 3].map((k) => row[k * (seg + 1)]))
  return s
}

// Round post, cone or disc: r0 at the bottom, r1 at the top, with rims as round as b.
export function cyl(r0, r1, h, seg = 16, b = 0.04) {
  const s = shape()
  seg = few(seg)
  b = Math.min(b, h * 0.45)
  const slope = (r0 - r1) / h
  const l = Math.hypot(1, slope)
  const ring = (r, y, out, up) =>
    Array.from({ length: seg }, (_, i) => {
      const a = (i / seg) * TAU
      return s.put(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a) * out, up, Math.sin(a) * out)
    })
  const soft = b > 0.05, k = Math.SQRT1_2
  const rows = [
    ring(Math.max(r0 - b, 0), 0, 0, -1),
    ...(soft ? [ring(Math.max(r0 - b * (1 - k), 0), b * (1 - k), k, -k)] : []),
    ring(r0, b, 1 / l, slope / l),
    ring(r1, h - b, 1 / l, slope / l),
    ...(soft ? [ring(Math.max(r1 - b * (1 - k), 0), h - b * (1 - k), k, k)] : []),
    ring(Math.max(r1 - b, 0), h, 0, 1),
  ]
  const ends = [s.put(0, 0, 0, 0, -1, 0), s.put(0, h, 0, 0, 1, 0)], last = rows.length - 1
  for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg
    for (let r = 0; r < last; r++) s.quad(rows[r][i], rows[r][j], rows[r + 1][j], rows[r + 1][i])
    s.tri(ends[0], rows[0][i], rows[0][j])
    s.tri(ends[1], rows[last][i], rows[last][j])
  }
  return s
}

// A round shape from its outline: [radius, height] from the bottom up. Vases, lanterns, bells and small people.
export function lathe(outline, seg = 8) {
  const s = shape()
  seg = few(seg)
  const last = outline.length - 1
  const rows = outline.map(([r, y], k) => {
    const [a, b] = [outline[Math.max(k - 1, 0)], outline[Math.min(k + 1, last)]]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const [out, up] = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]
    return Array.from({ length: seg }, (_, i) => {
      const t = (i / seg) * TAU
      return s.put(Math.cos(t) * r, y, Math.sin(t) * r, Math.cos(t) * out, up, Math.sin(t) * out)
    })
  })
  for (let k = 0; k < last; k++) for (let i = 0; i < seg; i++) s.quad(rows[k][i], rows[k][(i + 1) % seg], rows[k + 1][(i + 1) % seg], rows[k + 1][i])
  return s
}

// A sheet over a grid of points: rows of [x, y, z]. `up` is the side you see.
export function sheet(rows, up = [0, 1, 0]) {
  const s = shape()
  const at = rows.map((row, k) =>
    row.map((q, i) => {
      const [l, r, d, u] = [row[Math.max(i - 1, 0)], row[Math.min(i + 1, row.length - 1)], rows[Math.max(k - 1, 0)][i], rows[Math.min(k + 1, rows.length - 1)][i]]
      const [a, b] = [r.map((v, n) => v - l[n]), u.map((v, n) => v - d[n])]
      const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
      const long = (Math.hypot(...n) || 1) * (n[0] * up[0] + n[1] * up[1] + n[2] * up[2] < 0 ? -1 : 1)
      return s.put(...q, ...n.map((v) => v / long))
    }),
  )
  for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < rows[k].length - 1; i++) s.quad(at[k][i], at[k][i + 1], at[k + 1][i + 1], at[k + 1][i])
  return s
}

// Ball around the origin. `grow(x, y, z)` can push each point in or out for lumpy things.
export function ball(rx, ry = rx, rz = rx, seg = 14, grow) {
  const s = shape()
  seg = few(seg)
  const rows = Math.max(4, Math.round(seg / 2))
  const put = (x, y, z) => {
    const g = grow ? grow(x, y, z) : 1
    const l = Math.hypot(x / rx, y / ry, z / rz)
    return s.put(x * rx * g, y * ry * g, z * rz * g, x / rx / l, y / ry / l, z / rz / l)
  }
  const top = put(0, 1, 0)
  const grid = []
  for (let r = 1; r < rows; r++) {
    const a = (r / rows) * Math.PI
    grid.push(Array.from({ length: seg }, (_, i) => {
      const t = ((i + (r % 2) / 2) / seg) * TAU
      return put(Math.sin(a) * Math.cos(t), Math.cos(a), Math.sin(a) * Math.sin(t))
    }))
  }
  const low = put(0, -1, 0)
  const last = grid.length - 1
  for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg
    s.tri(top, grid[0][i], grid[0][j])
    s.tri(low, grid[last][i], grid[last][j])
    for (let r = 0; r < last; r++) s.quad(grid[r][i], grid[r][j], grid[r + 1][j], grid[r + 1][i])
  }
  return grow ? smooth(s) : s
}

// Rebuilds normals from the triangles, for shapes whose points were moved.
function smooth(s) {
  const n = new Float64Array(s.p.length)
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  for (let t = 0; t < s.i.length; t += 3) {
    const [i, j, k] = [s.i[t] * 3, s.i[t + 1] * 3, s.i[t + 2] * 3]
    a.fromArray(s.p, i)
    b.fromArray(s.p, j).sub(a)
    c.fromArray(s.p, k).sub(a)
    b.cross(c)
    const old = b.x * s.n[i] + b.y * s.n[i + 1] + b.z * s.n[i + 2]
    if (old < 0) b.negate()
    for (const q of [i, j, k]) (n[q] += b.x), (n[q + 1] += b.y), (n[q + 2] += b.z)
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1
    s.n[i] = n[i] / l
    s.n[i + 1] = n[i + 1] / l
    s.n[i + 2] = n[i + 2] / l
  }
  return s
}

// Flat-lying ring. `arc` below a full turn leaves it open.
export function ring(R, r, seg = 28, sides = 8, arc = TAU) {
  const s = shape()
  seg = few(seg)
  const full = arc >= TAU
  const count = full ? seg : seg + 1
  const rows = Array.from({ length: count }, (_, i) => {
    const a = (i / seg) * arc
    return Array.from({ length: sides }, (_, j) => {
      const t = (j / sides) * TAU
      const o = R + Math.cos(t) * r
      return s.put(Math.cos(a) * o, Math.sin(t) * r, Math.sin(a) * o, Math.cos(a) * Math.cos(t), Math.sin(t), Math.sin(a) * Math.cos(t))
    })
  })
  for (let i = 0; i < seg; i++)
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides
      const next = rows[(i + 1) % count]
      s.quad(rows[i][j], rows[i][k], next[k], next[j])
    }
  return s
}

// One flat sheet facing up, for paint on the road.
export function plate(w, d) {
  const s = shape()
  s.quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => s.put((x * w) / 2, 0, (z * d) / 2, 0, 1, 0)))
  return s
}

// A flat block with round corners, such as a city block or a lawn.
export function slab(w, h, d, r, b = 0.03) {
  const corner = (x, z, from) => Array.from({ length: 6 }, (_, i) => [x + Math.cos(from + (i / 5) * (TAU / 4)) * r, z + Math.sin(from + (i / 5) * (TAU / 4)) * r])
  const [x, z] = [w / 2 - r, d / 2 - r]
  const s = prism([...corner(x, z, 0), ...corner(-x, z, TAU / 4), ...corner(-x, -z, TAU / 2), ...corner(x, -z, (TAU * 3) / 4)], h, b)
  // Lays it down: what was pushed along z now points up.
  for (const list of [s.p, s.n]) for (let i = 0; i < list.length; i += 3) [list[i + 1], list[i + 2]] = [list[i + 2] + (list === s.p ? h / 2 : 0), -list[i + 1]]
  return s
}

// Round rod through a list of points, with round ends.
export function rod(points, r, sides = 7) {
  const s = shape()
  const pts = points.map((q) => new Vector3(...q))
  const dir = pts.map((q, i) => {
    const d = new Vector3()
    if (i > 0) d.add(q.clone().sub(pts[i - 1]).normalize())
    if (i < pts.length - 1) d.add(pts[i + 1].clone().sub(q).normalize())
    return d.normalize()
  })
  let u = new Vector3(0, 0, 1)
  if (Math.abs(dir[0].z) > 0.9) u.set(1, 0, 0)
  const row = (c, d, radius, lean) => {
    u = u.clone().addScaledVector(d, -u.dot(d)).normalize()
    const v = d.clone().cross(u)
    return Array.from({ length: sides }, (_, j) => {
      const t = (j / sides) * TAU
      const o = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t))
      const q = c.clone().addScaledVector(o, radius)
      const m = o.multiplyScalar(Math.sqrt(1 - lean * lean)).addScaledVector(d, lean)
      return s.put(q.x, q.y, q.z, m.x, m.y, m.z)
    })
  }
  const last = pts.length - 1
  const rows = [
    row(pts[0].clone().addScaledVector(dir[0], -r * 0.7), dir[0], r * 0.7, -0.7),
    ...pts.map((q, i) => row(q, dir[i], r, 0)),
    row(pts[last].clone().addScaledVector(dir[last], r * 0.7), dir[last], r * 0.7, 0.7),
  ]
  const a = pts[0].clone().addScaledVector(dir[0], -r)
  const b = pts[last].clone().addScaledVector(dir[last], r)
  const ends = [s.put(a.x, a.y, a.z, -dir[0].x, -dir[0].y, -dir[0].z), s.put(b.x, b.y, b.z, dir[last].x, dir[last].y, dir[last].z)]
  for (let j = 0; j < sides; j++) {
    const k = (j + 1) % sides
    for (let i = 0; i < rows.length - 1; i++) s.quad(rows[i][j], rows[i][k], rows[i + 1][k], rows[i + 1][j])
    s.tri(ends[0], rows[0][j], rows[0][k])
    s.tri(ends[1], rows[rows.length - 1][j], rows[rows.length - 1][k])
  }
  return s
}

// A roof tile like a small cushion. Its shading bends outward from the middle, so each one catches its own glint.
export function tile(w, h, d, cut = 0.07) {
  const s = shape()
  const row = (inset, y, out, up) => {
    const [x, z] = [w / 2 - inset, d / 2 - inset]
    return [[x, cut - z], [x, z - cut], [x - cut, z], [cut - x, z], [-x, z - cut], [-x, cut - z], [cut - x, -z], [x - cut, -z]].map(([u, v]) =>
      s.put(u, y, v, (u / x) * out, up, (v / z) * out),
    )
  }
  const rows = [row(cut, h, 0.34, 1), row(0, h - cut, 1, 0.45), row(0, 0, 1, 0)]
  const top = s.put(0, h, 0, 0, 1, 0)
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8
    s.tri(top, rows[0][i], rows[0][j])
    for (const k of [0, 1]) s.quad(rows[k][i], rows[k][j], rows[k + 1][j], rows[k + 1][i])
  }
  // Closed below, or it would only cast the outline of a shadow.
  const under = row(0, 0, 0, -1)
  for (let i = 1; i < 7; i++) s.tri(under[0], under[i], under[i + 1])
  return s
}

// Flat pieces of paper or card with sharp folds, seen from both sides. A face is a list of points.
export function folds(faces, thick = 0.02) {
  const s = shape()
  for (const face of faces) {
    const [a, b, c] = face.map((q) => new Vector3(...q))
    const n = b.sub(a).cross(c.sub(a)).normalize()
    for (const k of [0.5, -0.5]) {
      const at = face.map(([x, y, z]) => s.put(x + n.x * k * thick, y + n.y * k * thick, z + n.z * k * thick, n.x * k * 2, n.y * k * 2, n.z * k * 2))
      for (let i = 1; i < at.length - 1; i++) s.tri(at[0], at[i], at[i + 1])
    }
  }
  return s
}

// Any flat outline (counter-clockwise), sawn out of a board. The faces and the edge are two shapes, so the edge can stay bare.
export function sawn(points, depth, b = 0.02) {
  const faces = shape(), edge = shape(), n = points.length
  const out = points.map((_, i) => {
    const [a, c] = [points[(i + n - 1) % n], points[(i + 1) % n]], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1
    return [(c[1] - a[1]) / l, (a[0] - c[0]) / l]
  })
  const cuts = ShapeUtils.triangulateShape(points.map((q) => new Vector2(...q)), [])
  const rims = [1, -1].map((z) => {
    const cap = points.map(([x, y], i) => faces.put(x - out[i][0] * b, y - out[i][1] * b, (z * depth) / 2, 0, 0, z))
    for (const t of cuts) faces.tri(...t.map((i) => cap[i]))
    const rim = (s) => points.map(([x, y], i) => s.put(x, y, z * (depth / 2 - b), ...out[i], 0)), soft = rim(faces)
    for (let i = 0; i < n; i++) faces.quad(cap[i], cap[(i + 1) % n], soft[(i + 1) % n], soft[i])
    return rim(edge)
  })
  for (let i = 0; i < n; i++) edge.quad(rims[0][i], rims[0][(i + 1) % n], rims[1][(i + 1) % n], rims[1][i])
  return { faces, edge }
}

// A pom-pom: a ball full of short threads that stick out on all sides, dark inside and pale at the tips.
export function pompom(r, n = 150, long = 0.16, seed = 1) {
  const s = ball(r * 0.88, r * 0.86, r * 0.88, 10), g = random(seed)
  s.shade = Array(s.p.length / 3).fill(0.62)
  if (phone) n = Math.round(n * 0.6)
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * i + 1) / n, a = i * 2.39996, o = Math.sqrt(1 - y * y)
    const d = new Vector3(Math.cos(a) * o + (g() - 0.5) * 0.3, y + (g() - 0.5) * 0.3, Math.sin(a) * o + (g() - 0.5) * 0.3).normalize()
    const u = new Vector3(d.y, -d.x, 0.01).normalize(), v = d.clone().cross(u), wide = (r * 1.9) / Math.sqrt(n), tone = 0.86 + g() * 0.3
    const foot = [0, 1, 2].map((k) => {
      const q = d.clone().multiplyScalar(r * 0.8).addScaledVector(u, Math.cos(k * 2.0944 + a) * wide).addScaledVector(v, Math.sin(k * 2.0944 + a) * wide)
      return s.shade.push(tone * 0.72), s.put(q.x, q.y, q.z, d.x, d.y, d.z)
    })
    const q = d.clone().multiplyScalar(r * (1 + long * (0.4 + g())))
    s.shade.push(tone * 1.16)
    const tip = s.put(q.x, q.y, q.z, d.x, d.y, d.z)
    for (const k of [0, 1, 2]) s.tri(foot[k], foot[(k + 1) % 3], tip)
  }
  return s
}

// A long strip with the same outline all the way: train tracks, tape, a seam. `outline` holds [sideways, up] points.
export function strip(way, outline) {
  const s = shape()
  const rows = way.map((q, i) => {
    const [a, b] = [way[Math.max(i - 1, 0)], way[Math.min(i + 1, way.length - 1)]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1
    const [x, z] = [(b[2] - a[2]) / l, -(b[0] - a[0]) / l]
    return outline.slice(1).map(([o, y], k) => {
      const [p, h] = outline[k], w = Math.hypot(o - p, y - h) || 1, [nx, ny] = [(h - y) / w, (o - p) / w]
      return [[p, h], [o, y]].map(([o, y]) => s.put(q[0] + x * o, q[1] + y, q[2] + z * o, x * nx, ny, z * nx))
    })
  })
  for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < rows[i].length; k++) s.quad(rows[i][k][0], rows[i][k][1], rows[i + 1][k][1], rows[i + 1][k][0])
  return s
}

// The round knob on top of a building brick.
export function stud(r = 0.13, h = 0.1, seg = 10) {
  const s = shape(), cut = r * 0.22
  seg = few(seg)
  const ring = (r, y, out, up) => Array.from({ length: seg }, (_, i) => ((i = (i / seg) * TAU), s.put(Math.cos(i) * r, y, Math.sin(i) * r, Math.cos(i) * out, up, Math.sin(i) * out)))
  const rows = [ring(r, 0, 1, 0), ring(r, h - cut, 1, 0), ring(r - cut, h, 0, 1)], top = s.put(0, h, 0, 0, 1, 0)
  for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg
    for (const k of [0, 1]) s.quad(rows[k][i], rows[k][j], rows[k + 1][j], rows[k + 1][i])
    s.tri(top, rows[2][i], rows[2][j])
  }
  return s
}

// Letters as strokes on a 1 x 1.4 grid, drawn with the rod shape like toy plastic letters.
const arc = (cx, cy, rx, ry, from, to, steps = 8) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
  })
const bowl = [[0, 1.4], ...arc(0.42, 1.04, 0.4, 0.36, 90, -90), [0, 0.68]]
const letters = {
  A: [1, [[0, 0], [0.5, 1.4], [1, 0]], [[0.2, 0.45], [0.8, 0.45]]],
  B: [0.86, [[0, 0], ...bowl, ...arc(0.42, 0.34, 0.44, 0.34, 90, -90), [0, 0]]],
  C: [0.95, arc(0.55, 0.7, 0.55, 0.7, 48, 312, 12)],
  D: [0.95, [[0, 0], [0, 1.4], ...arc(0.35, 0.7, 0.6, 0.7, 90, -90, 10), [0, 0]]],
  E: [0.8, [[0.8, 1.4], [0, 1.4], [0, 0], [0.8, 0]], [[0, 0.72], [0.65, 0.72]]],
  F: [0.8, [[0.8, 1.4], [0, 1.4], [0, 0]], [[0, 0.72], [0.65, 0.72]]],
  G: [1, [...arc(0.55, 0.7, 0.55, 0.7, 48, 330, 12), [1.02, 0.66], [0.6, 0.66]]],
  H: [0.95, [[0, 0], [0, 1.4]], [[0.95, 0], [0.95, 1.4]], [[0, 0.72], [0.95, 0.72]]],
  I: [0, [[0, 0], [0, 1.4]]],
  J: [0.65, [[0.65, 1.4], ...arc(0.32, 0.34, 0.33, 0.34, 0, -170)]],
  K: [0.85, [[0, 0], [0, 1.4]], [[0.82, 1.4], [0, 0.6]], [[0.28, 0.86], [0.85, 0]]],
  L: [0.75, [[0, 1.4], [0, 0], [0.75, 0]]],
  M: [1.2, [[0, 0], [0, 1.4], [0.6, 0.5], [1.2, 1.4], [1.2, 0]]],
  N: [0.95, [[0, 0], [0, 1.4], [0.95, 0], [0.95, 1.4]]],
  O: [1.1, arc(0.55, 0.7, 0.55, 0.7, 0, 360, 16)],
  P: [0.82, [[0, 0], ...bowl]],
  R: [0.85, [[0, 0], ...bowl], [[0.4, 0.68], [0.85, 0]]],
  S: [0.85, [...arc(0.43, 1.05, 0.38, 0.35, 35, 270), ...arc(0.43, 0.35, 0.42, 0.35, 90, -145)]],
  T: [0.95, [[0, 1.4], [0.95, 1.4]], [[0.475, 1.4], [0.475, 0]]],
  U: [0.95, [[0, 1.4], ...arc(0.475, 0.475, 0.475, 0.475, 180, 360), [0.95, 1.4]]],
  V: [0.95, [[0, 1.4], [0.475, 0], [0.95, 1.4]]],
  W: [1.35, [[0, 1.4], [0.34, 0], [0.675, 1], [1.01, 0], [1.35, 1.4]]],
  Y: [0.95, [[0, 1.4], [0.475, 0.7], [0.95, 1.4]], [[0.475, 0.7], [0.475, 0]]],
  Z: [0.85, [[0, 1.4], [0.85, 1.4], [0, 0], [0.85, 0]]],
  0: [0.85, arc(0.42, 0.7, 0.42, 0.7, 0, 360, 14)],
  1: [0.4, [[0, 1.1], [0.35, 1.4], [0.35, 0]]],
  2: [0.8, [...arc(0.4, 1.02, 0.4, 0.38, 165, -20), [0, 0], [0.82, 0]]],
  3: [0.8, [...arc(0.38, 1.05, 0.36, 0.35, 150, -90), ...arc(0.38, 0.35, 0.42, 0.35, 90, -150)]],
  6: [0.8, [[0.66, 1.4], [0.1, 0.62], ...arc(0.4, 0.4, 0.4, 0.4, 150, 510, 12)]],
  7: [0.8, [[0, 1.4], [0.8, 1.4], [0.28, 0]]],
  8: [0.8, arc(0.4, 1.05, 0.35, 0.35, -90, 270, 12), arc(0.4, 0.35, 0.4, 0.35, 90, 450, 12)],
}

const M = new Matrix4(), T = new Matrix4(), Q = new Quaternion(), Spin = new Quaternion(), E = new Euler()
const Up = new Vector3(0, 1, 0), One = new Vector3(1, 1, 1), P = new Vector3()
const foot = new Color(), top = new Color()

// Collects many coloured shapes into one mesh. The colour's fourth number is ten times what it is made of, plus how rough it is.
export class Parts {
  p = []
  n = []
  c = []
  i = []
  m = new Matrix4()
  items = [] // furniture that is shared between rooms, see furniture.js
  made = 'plastic'

  // Everything added inside `fn` is made of this, apart from glass and things that glow.
  of(made, fn) {
    const old = this.made
    this.made = made
    fn()
    this.made = old
    return this
  }

  // Everything added inside `fn` sits relative to this spot, `size` times as big. `turn` spins it around y, or is three angles for things that lie or lean.
  at([x, y, z], turn, fn, size = 1) {
    const old = this.m
    this.m = old.clone().multiply((turn.length ? M.makeRotationFromEuler(E.set(...turn)) : M.makeRotationY(turn)).scale(P.setScalar(size)).setPosition(x, y, z))
    fn()
    this.m = old
  }

  // rot turns the shape, then turn spins it around y. rough says what the surface is made of (see paint in look.js).
  // low darkens its foot and tip is the colour it fades to at the top. tint: each copy of the mesh gives this part its own colour.
  add(s, [x, y, z], color, { rot, turn = 0, rough = 0.45, low = 1, tip = color, tint = false, of = this.made } = {}) {
    Q.setFromEuler(rot ? E.set(...rot) : E.set(0, 0, 0))
    if (turn) Q.premultiply(Spin.setFromAxisAngle(Up, turn))
    const e = T.compose(P.set(x, y, z), Q, One).premultiply(this.m).elements
    const big = Math.hypot(e[0], e[1], e[2])
    const { p, n, c, i } = this, from = p.length, base = from / 3
    // Anything as dull as cloth is felt.
    const kind = (rough <= 0.1 || rough > 1.03 ? rough : 10 * stuff[of === 'plastic' && rough > 0.96 ? 'felt' : of] + rough) * (tint ? -1 : 1)
    foot.set(color).multiplyScalar(low)
    top.set(tip)
    let min = Infinity, max = -Infinity
    for (let v = 1; v < s.p.length; v += 3) (min = Math.min(min, s.p[v])), (max = Math.max(max, s.p[v]))
    for (let v = 0; v < s.p.length; v += 3) {
      const [a, b, d, u, w, o] = [s.p[v], s.p[v + 1], s.p[v + 2], s.n[v] / big, s.n[v + 1] / big, s.n[v + 2] / big]
      const k = (b - min) / (max - min || 1), l = s.shade ? s.shade[v / 3] : 1
      p.push(e[0] * a + e[4] * b + e[8] * d + e[12], e[1] * a + e[5] * b + e[9] * d + e[13], e[2] * a + e[6] * b + e[10] * d + e[14])
      n.push(e[0] * u + e[4] * w + e[8] * o, e[1] * u + e[5] * w + e[9] * o, e[2] * u + e[6] * w + e[10] * o)
      c.push((foot.r + (top.r - foot.r) * k) * l, (foot.g + (top.g - foot.g) * k) * l, (foot.b + (top.b - foot.b) * k) * l, kind)
    }
    if (of === 'wood' && Math.abs(kind) > 10) {
      // The grain runs along the longest side.
      const long = [0, 1, 2].map((j) => {
        let [a, b] = [Infinity, -Infinity]
        for (let v = from + j; v < p.length; v += 3) (a = Math.min(a, p[v])), (b = Math.max(b, p[v]))
        return b - a
      })
      const way = long[1] > Math.max(long[0], long[2]) ? stuff.up : long[2] > long[0] ? stuff.deep : stuff.wood
      for (let v = base * 4 + 3; v < c.length; v += 4) c[v] += Math.sign(c[v]) * (way - stuff.wood) * 10
    }
    for (let t = 0; t < s.i.length; t += 3) {
      const [q, r, l] = [(s.i[t] + base) * 3, (s.i[t + 1] + base) * 3, (s.i[t + 2] + base) * 3]
      const [ax, ay, az] = [p[r] - p[q], p[r + 1] - p[q + 1], p[r + 2] - p[q + 2]], [bx, by, bz] = [p[l] - p[q], p[l + 1] - p[q + 1], p[l + 2] - p[q + 2]]
      // Turned so that it faces the way its normals point.
      const out = (ay * bz - az * by) * (n[q] + n[r] + n[l]) + (az * bx - ax * bz) * (n[q + 1] + n[r + 1] + n[l + 1]) + (ax * by - ay * bx) * (n[q + 2] + n[r + 2] + n[l + 2])
      if (out < 0) i.push(q / 3, l / 3, r / 3)
      else i.push(q / 3, r / 3, l / 3)
    }
    return this
  }

  // A piece of furniture from the shared stock.
  put(kind, [x, y, z], { turn = 0, tone = '#ffffff', size = 1 } = {}) {
    const spot = this.m.clone().multiply(M.makeRotationY(turn).scale(P.setScalar(size)).setPosition(x, y, z))
    this.items.push({ kind, spot, tone: new Color(tone) })
    return this
  }

  slab([w, h, d, r], at, color, o = {}) {
    return this.add(slab(w, h, d, r, o.b), at, color, o)
  }

  // Paint on the road.
  mark(w, d, at, color, o) {
    return this.add(plate(w, d), at, color, o)
  }

  box([w, h, d], at, color, o = {}) {
    return this.add(box(w, h, d, o.b), at, color, o)
  }

  cyl([r0, r1, h], at, color, o = {}) {
    return this.add(cyl(r0, r1, h, o.seg, o.b), at, color, o)
  }

  ball(r, at, color, o = {}) {
    return this.add(ball(...[].concat(r, r, r).slice(0, 3), o.seg, o.grow), at, color, o)
  }

  prism(points, depth, at, color, o = {}) {
    return this.add(prism(points, depth, o.b), at, color, o)
  }

  lathe(outline, at, color, o = {}) {
    return this.add(lathe(outline, o.seg), at, color, o)
  }

  ring([R, r], at, color, o = {}) {
    return this.add(ring(R, r, o.seg, o.sides, o.arc), at, color, o)
  }

  rod(points, r, color, o = {}) {
    return this.add(rod(points, r, o.sides), o.at ?? [0, 0, 0], color, o)
  }

  folds(faces, at, color, o = {}) {
    return this.add(folds(faces, o.thick), at, color, o)
  }

  // Painted on both faces, with an edge of its own.
  sawn(points, depth, at, color, { edge, ...o } = {}) {
    const board = sawn(points, depth, o.b)
    return this.add(board.faces, at, color, o).add(board.edge, at, edge ?? color, edge ? { ...o, of: 'wood', rough: 0.7, tint: false } : o)
  }

  pompom(r, at, color, o = {}) {
    return this.add(pompom(r, o.n, o.long, o.seed), at, color, { rough: 1, ...o })
  }

  strip(way, outline, color, o = {}) {
    return this.add(strip(way, outline), o.at ?? [0, 0, 0], color, o)
  }

  // Rows of knobs that fill w by d.
  studs(w, d, [x, y, z], color, { step = 0.4, ...o } = {}) {
    const one = stud(step * 0.31, step * 0.24, o.seg), [n, m] = [Math.max(1, Math.round(w / step)), Math.max(1, Math.round(d / step))]
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) this.add(one, [x - w / 2 + ((i + 0.5) * w) / n, y, z - d / 2 + ((k + 0.5) * d) / m], color, o)
    return this
  }

  // Writes a word centred on `at`; `size` is the letter height. With a list of colours, the letters take turns.
  text(word, size, [x, y, z], color, { fat = 0.14, gap = 0.42, ...o } = {}) {
    const k = size / 1.4, tones = [].concat(color)
    const glyphs = [...word].map((ch) => letters[ch] ?? [0.3])
    const width = glyphs.reduce((sum, g) => sum + g[0] + gap, -gap)
    let left = -width / 2
    for (const [i, [w, ...strokes]] of glyphs.entries()) {
      for (const line of strokes) {
        const s = rod(line.map(([u, v]) => [(left + u) * k, v * k, 0]), fat * k * 1.4, 6)
        this.add(s, [x, y, z], tones[i % tones.length], { rough: 0.3, ...o })
      }
      left += w + gap
    }
    return this
  }

  geometry() {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3))
    g.setAttribute('normal', new BufferAttribute(new Float32Array(this.n), 3))
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.c), 4))
    g.setIndex(this.i)
    return g
  }
}
