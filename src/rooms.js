// Every house in the city can be entered. A house is two things: the room, and a lid on top of it.
// The lid is the roof, the upper floors and the walls on your side. It melts away from the top down while you are inside.
import { Color, InstancedBufferAttribute, InstancedMesh, MathUtils, Matrix4, Mesh, Quaternion, Vector3 } from 'three'
import { make, Shades } from './copies.js'
import { doors, FLOOR, TALL } from './facade.js'
import { Stock } from './furniture.js'
import { cream, glow, gold, ink, lampAt, spotOf, wall } from './kit.js'
import { dimmer, lamps } from './lamps.js'
import { paint } from './look.js'
import { Parts } from './shapes.js'
import { decks } from './world.js'

const PI = Math.PI
const { clamp, lerp, smootherstep } = MathUtils
const THICK = 0.18

// The floor and the walls of a room. style: wall, dado (the lower half), floor (two tones), cap, sill.
function shell(p, { w, d, far, door, gap, style }) {
  const { wall: paper = '#f3dfb8', dado = '#b9754a', floor = ['#d29a63', '#c78c56'], cap = '#6b4636', sill = cap, tiles = 0, rail = cream } = style
  const back = -d / 2 + THICK / 2, side = far * (w / 2 - THICK / 2)
  p.box([w - 0.1, 0.04, d - 0.1], [0, FLOOR - 0.03, 0], floor[1], { b: 0 })
  if (tiles) {
    // Square tiles in two tones.
    const [nx, nz] = [Math.round((w - 0.3) / tiles), Math.round((d - 0.3) / tiles)], [a, b] = [(w - 0.3) / nx, (d - 0.3) / nz]
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) p.box([a - 0.015, 0.03, b - 0.015], [-w / 2 + 0.15 + (i + 0.5) * a, FLOOR - 0.015, -d / 2 + 0.15 + (k + 0.5) * b], floor[(i + k) % 2], { b: 0.01, rough: 0.35 })
  } else {
    const n = Math.round((d - 0.3) / 0.3), deep = (d - 0.3) / n
    for (let k = 0; k < n; k++) {
      // Boards, each row cut somewhere else.
      const z = -d / 2 + 0.15 + (k + 0.5) * deep, cut = (((k * 7) % 5) / 5 - 0.4) * (w - 0.8)
      for (const [x0, x1, t] of [[-w / 2 + 0.15, cut, k % 2], [cut, w / 2 - 0.15, (k + 1) % 2]]) p.box([x1 - x0 - 0.015, 0.03, deep - 0.015], [(x0 + x1) / 2, FLOOR - 0.015, z], floor[t], { b: 0.01, rough: 0.45 })
    }
  }
  p.box([w, TALL, THICK], [0, FLOOR, back], paper, { b: 0.03, rough: 0.8 })
  p.box([THICK, TALL, d], [side, FLOOR, 0], paper, { b: 0.03, rough: 0.8 })
  // Panels, a rail and a skirting board, all the way along both far walls.
  const along = (long, at, turn) => p.at(at, turn, () => {
    if (dado) {
      p.box([long, 0.62, 0.04], [0, FLOOR, 0], dado, { b: 0 })
      const n = Math.round(long / 0.42)
      for (let i = 0; i < n; i++) p.box([long / n - 0.09, 0.4, 0.03], [-long / 2 + ((i + 0.5) * long) / n, FLOOR + 0.14, 0.02], dado, { b: 0.013, low: 1.1 })
      p.box([long, 0.07, 0.1], [0, FLOOR + 0.6, 0.02], rail, { b: 0.03 })
    }
    p.box([long, 0.1, 0.07], [0, FLOOR, 0.02], rail, { b: 0.028 })
  })
  along(w - THICK * 2, [0, 0, back + THICK / 2 + 0.01], 0)
  along(d - THICK * 2, [side - far * (THICK / 2 + 0.01), 0, 0], (-far * PI) / 2)
  p.box([w + 0.08, 0.13, THICK + 0.12], [0, FLOOR + TALL - 0.03, back], cap, { b: 0.055 })
  p.box([THICK + 0.12, 0.13, d + 0.08], [side, FLOOR + TALL - 0.03, 0], cap, { b: 0.055 })
  // Low sills on your side, with a gap for the door.
  const front = d / 2 - THICK / 2, near = -side
  p.box([THICK + 0.05, 0.28, d + 0.04], [near, FLOOR - 0.02, 0], sill, { b: 0.07 })
  wall(p, 0, back, w, THICK)
  wall(p, side, 0, THICK, d)
  wall(p, near, 0, THICK, d)
  for (const [a, b] of [[-w / 2, door - gap / 2], [door + gap / 2, w / 2]]) {
    p.box([b - a + 0.02, 0.28, THICK + 0.05], [(a + b) / 2, FLOOR - 0.02, front], sill, { b: 0.07 })
    wall(p, (a + b) / 2, front, b - a, THICK)
  }
}

export const rooms = []

// x, z: the middle. w: how wide its front is, d: how deep it is. east: the front looks east instead of south.
// door: where on the front the door is, gap: how wide. porch: how wide and deep the step in front of it is.
// Then `inside`, `outside` and maybe `street` draw it.
export function house({ east = false, door = 0, gap = 1.26, porch: [broad, reach] = [1.5, 0.55], style = {}, light = 1, ...o }) {
  const far = east ? 1 : -1
  const room = { ...o, east, door, gap, style, light, far, gone: 0, melt: { value: 99 }, people: [], items: [] }
  const { x, z, w, d } = room
  room.wide = east ? [d, w] : [w, d]
  const [a, b] = room.wide
  room.rect = [x - a / 2, x + a / 2, z - b / 2, z + b / 2]
  // From the city to the house: how far along its front, and how far out.
  room.local = (u, v) => (east ? [z - v, u - x] : [u - x, v - z])
  const out = (along, ahead) => (east ? { x: x + ahead, z: z - along } : { x: x + along, z: z + ahead })
  room.entry = out(door, d / 2 - 0.9)
  room.front = out(door, d / 2 + 0.95)
  room.holds = ({ x: u, z: v }) => {
    const [along, ahead] = room.local(u, v)
    if (Math.abs(along) < w / 2 && Math.abs(ahead) < d / 2) return true
    return Math.abs(along - door) < gap / 2 && ahead > 0 && ahead < d / 2 + (room.gone ? 0.7 : 0.4)
  }
  decks.push((u, v) => {
    if (u < room.rect[0] - reach || u > room.rect[1] + reach || v < room.rect[2] - reach || v > room.rect[3] + reach) return
    const [along, ahead] = room.local(u, v)
    if (Math.abs(along) < w / 2 && Math.abs(ahead) < d / 2) return FLOOR
    if (Math.abs(along - door) < broad / 2 && ahead > 0 && ahead < d / 2 + reach) return FLOOR * Math.min(1, (d / 2 + reach - ahead) / 0.5)
  })
  rooms.push(room)
  return room
}

// Draws every house. `power` is how strong lamps are: in the street and in a room.
export function raise(scene, power) {
  const bases = new Parts()
  const add = (p, options, shadow = true) => {
    const mesh = new Mesh(p.geometry(), paint(options))
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  for (const room of rooms) {
    const { x, z, w, d, far, door, east } = room
    const place = (p, y, fn) => p.at([x, 0, z], east ? PI / 2 : 0, () => p.at([0, y, 0], 0, fn))
    // Distances for furniture: `u` away from the far side wall, `v` away from the back wall. `turn` looks away from the side wall.
    const k = {
      ...room, room, u: (t) => far * (w / 2 - THICK - t), v: (t) => -d / 2 + THICK + t, deep: d - THICK * 2, long: w - THICK * 2, turn: (-far * PI) / 2,
      // Somebody who lives or works here.
      guest: (p, gx, gz, turn, who) => {
        const at = spotOf(p, gx, 0, gz)
        room.people.push({ x: at.x, y: at.y, z: at.z, turn: turn + (east ? PI / 2 : 0), room, ...who })
      },
    }
    const inner = new Parts()
    if (room.bare) (dimmer.value = power.room), place(inner, 0, () => room.inside(inner, k))
    else {
      // The plinth and the step at the door always show.
      dimmer.value = power.street
      place(bases, 0, () => {
        bases.box([w + 0.22, FLOOR, d + 0.22], [0, 0, 0], '#d9ab72', { b: 0.045, rough: 0.75, of: 'wood' })
        bases.box([room.gap + 0.36, 0.06, 0.62], [door, 0, d / 2 + 0.3], '#ecc48e', { b: 0.028, rough: 0.75, of: 'wood' })
        room.street?.(bases, k)
      })
      dimmer.value = power.room
      place(inner, 0, () => shell(inner, room))
      place(inner, FLOOR, () => {
        // Soft light from above. Its lamps hang from the roof, so you never see them.
        for (const [a, b] of [[-0.24, -0.2], [0.24, 0.2]]) lampAt(inner, w * a, 1.75, d * b, { tone: room.style.glow ?? '#ffbf78', power: 0.85 * room.light, reach: Math.max(3.6, w * 0.7), size: 0 })
        room.inside(inner, k)
      })
      dimmer.value = power.street
    }
    room.items = inner.items
    room.inner = add(inner, room.bare ? { veil: 0.75, clear: room.clear } : {}, !!room.bare)
    const lid = new Parts(), from = lamps.length, first = doors.length
    place(lid, 0, () => room.outside(lid, k))
    room.lamps = lamps.slice(from)
    for (const door of doors.slice(first)) door.room = room
    room.lid = add(lid, { melt: room.melt, veil: 1 })
    room.lid.geometry.computeBoundingBox()
    room.top = room.lid.geometry.boundingBox.max.y
  }
  add(bases, { veil: 0.5 })
  return new Doors(scene)
}

// One door leaf, hinged at x = 0. It looks the same from both sides.
const leaf = () => make((p) => {
  const tint = { tint: true, of: 'painted' }
  p.box([0.98, 1.5, 0.07], [0.49, 0, 0], '#fff', { b: 0.03, ...tint })
  for (const s of [-1, 1]) {
    p.box([0.66, 0.5, 0.03], [0.49, 0.13, s * 0.035], '#dddddd', { b: 0.013, ...tint })
    p.cyl([0.24, 0.24, 0.03], [0.49, 1.06, s * 0.035 - 0.015], cream, { seg: 22, rot: [PI / 2, 0, 0], b: 0.012 })
    p.cyl([0.18, 0.18, 0.02], [0.49, 1.06, s * 0.055 - 0.01], '#ffd58a', { seg: 20, rot: [PI / 2, 0, 0], b: 0, ...glow(0.7) })
    p.box([0.03, 0.38, 0.015], [0.49, 0.87, s * 0.066], cream, { b: 0 })
    p.box([0.38, 0.03, 0.015], [0.49, 1.045, s * 0.066], cream, { b: 0 })
    p.ball(0.05, [0.85, 0.72, s * 0.085], gold, { seg: 10, rough: 0.3 })
    p.box([0.11, 0.035, 0.03], [0.49, 0.72, s * 0.045], ink, { b: 0.012 })
  }
})

// All doors of the city. They open inwards when you come close.
class Doors {
  constructor(scene) {
    const g = leaf()
    g.setAttribute('tint', new InstancedBufferAttribute(new Float32Array(doors.flatMap(({ tone }) => new Color(tone).toArray())), 3))
    this.mesh = new InstancedMesh(g, paint({ tinted: true, veil: 1, hinged: true }), doors.length)
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.frustumCulled = false
    scene.add(this.mesh)
    for (const door of doors) door.open = 1
    this.update(9, { x: 0, z: 99 })
  }

  update(dt, you) {
    let moved = false
    doors.forEach((door, i) => {
      const goal = Math.hypot(door.x - you.x, door.z - you.z) < 1.9 ? 1 : 0
      // A leaf that would stand in front of you sinks away with the wall.
      const high = door.hides ? 1 - door.room.gone : 1
      if (door.open === goal && door.high === high) return
      moved = true
      door.high = high
      door.open = clamp(door.open + clamp(goal - door.open, -dt * 3.4, dt * 3.4), 0, 1)
      const { x, y, z, w, h, turn, way } = door
      this.mesh.setMatrixAt(i, m.compose(at.set(x, y, z), q.setFromAxisAngle(up, turn + way * smootherstep(door.open, 0, 1) * 1.75), size.set(w, (h / 1.5) * Math.max(high, 0.001), 1)))
    })
    if (moved) this.mesh.instanceMatrix.needsUpdate = true
  }
}
const m = new Matrix4(), q = new Quaternion(), at = new Vector3(), size = new Vector3(), up = new Vector3(0, 1, 0)

// Opens and closes the houses while you walk around.
export class Homes {
  constructor(scene) {
    this.stock = new Stock(scene, rooms)
    this.shades = new Shades(scene, 90, 0.42)
    this.open = ''
  }

  // Which room you are in, if any.
  update(dt, you) {
    let here = null
    for (const room of rooms) {
      const now = room.holds(you)
      if (now) here = room
      room.gone = clamp(room.gone + (now ? dt : -dt) / 0.55, 0, 1)
      room.melt.value = room.gone ? lerp(room.top, room.low ?? FLOOR - 0.2, smootherstep(room.gone, 0, 1)) : 99
      // Out of sight, the roof still keeps the moon out.
      room.lid.layers.set(room.gone === 1 ? 1 : 0)
      room.inner.visible = room.always || room.gone > 0
    }
    const open = rooms.filter((room) => room.gone || room.always), key = open.map((room) => room.id).join()
    if (key !== this.open) (this.open = key), this.stock.show(open, this.shades)
    return here
  }
}
