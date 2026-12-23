// The little toy figure you walk around as.
import { Group, Mesh } from 'three'
import { paint } from './look.js'
import { Parts } from './shapes.js'
import { fits, floorAt, route, slide } from './world.js'

const SPEED = 5.6
const cloth = '#4a3fe0', dark = '#3128b0', skin = '#f3bd92', hair = '#3a2218', denim = '#27365f'

const make = (material, fn) => {
  const p = new Parts()
  fn(p)
  const mesh = new Mesh(p.geometry(), material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function figure() {
  const m = paint()
  const body = make(m, (p) => {
    p.cyl([0.29, 0.25, 0.5], [0, 0.4, 0], cloth, { seg: 18, b: 0.12, low: 0.8 })
    p.cyl([0.27, 0.27, 0.1], [0, 0.36, 0], dark, { seg: 18, b: 0.04 })
    p.box([0.3, 0.17, 0.08], [0, 0.47, 0.245], dark, { b: 0.035, rot: [-0.08, 0, 0] })
    p.ring([0.2, 0.09], [0, 0.9, -0.02], cloth, { seg: 18, rot: [0.12, 0, 0] })
    p.ball([0.23, 0.15, 0.13], [0, 0.9, -0.22], dark, { seg: 12 })
    for (const x of [-0.07, 0.07]) p.rod([[x, 0.88, 0.25], [x * 1.1, 0.76, 0.275], [x, 0.68, 0.27]], 0.014, '#ffffff', { sides: 5 })
    p.box([0.36, 0.42, 0.2], [0, 0.42, -0.33], '#ffbe2e', { b: 0.08 })
    p.box([0.26, 0.18, 0.08], [0, 0.45, -0.45], '#f59a1b', { b: 0.035 })
  })
  const head = make(m, (p) => {
    p.ball([0.375, 0.345, 0.35], [0, 0.32, 0], skin, { seg: 22, rough: 0.5 })
    // Hair with a window cut out for the face. It stops high enough to keep the eyes clear from above.
    p.ball([0.4, 0.37, 0.385], [0, 0.35, -0.03], hair, {
      seg: 34, rough: 0.36,
      grow: (x, y, z) => {
        const face = Math.max(0, Math.min(1, Math.min((0.6 + Math.sin(x * 9 + 0.8) * 0.07 - y) * 7, (z - 0.2) * 7)))
        return 1.04 - face * 0.25 + Math.max(0, y) * 0.05
      },
    })
    for (const x of [-1, 1]) {
      p.ball([0.06, 0.08, 0.05], [x * 0.37, 0.29, 0.02], skin, { seg: 9 })
      p.ball([0.046, 0.074, 0.022], [x * 0.135, 0.315, 0.333], '#17121a', { seg: 12, rough: 0.12 })
      p.ball([0.015, 0.018, 0.01], [x * 0.135 + 0.014, 0.35, 0.352], '#ffffff', { seg: 6, rough: 0.2 })
      p.ball([0.055, 0.032, 0.014], [x * 0.225, 0.215, 0.296], '#f58f7c', { seg: 8, rot: [0, x * 0.6, 0] })
    }
    p.rod([[-0.05, 0.2, 0.343], [0, 0.182, 0.35], [0.05, 0.2, 0.343]], 0.013, '#8a3b2c', { sides: 5 })
  })
  head.position.y = 0.88
  const limb = (x, y, fn) => {
    const mesh = make(m, fn)
    mesh.position.set(x, y, 0)
    return mesh
  }
  const legs = [-1, 1].map((x) => limb(x * 0.13, 0.44, (p) => {
    p.cyl([0.105, 0.12, 0.34], [0, -0.36, 0], denim, { seg: 12 })
    p.box([0.2, 0.14, 0.32], [0, -0.44, 0.05], '#ffffff', { b: 0.055, rough: 0.35 })
    p.box([0.21, 0.05, 0.33], [0, -0.445, 0.05], '#e8503a', { b: 0.02 })
  }))
  const arms = [-1, 1].map((x) => limb(x * 0.27, 0.8, (p) => {
    p.rod([[0, 0, 0], [x * 0.09, -0.16, 0.01], [x * 0.11, -0.29, 0.03]], 0.085, cloth, { sides: 10 })
    p.ball(0.078, [x * 0.115, -0.38, 0.04], skin, { seg: 10 })
  }))
  const g = new Group()
  g.add(body, head, ...legs, ...arms)
  return { g, body, head, legs, arms }
}

export class Walker {
  constructor(x, z) {
    this.toy = figure()
    this.at = this.toy.g.position.set(x, 0, z)
    this.way = []
    this.turn = 0
    this.stride = 0
    this.pace = 0
  }

  goTo(spot) {
    this.way = route(this.at, spot)
  }

  // push: {x, z} from the keys, or nothing to follow the clicked route.
  update(dt, push) {
    let dx = push.x, dz = push.z
    let room = Infinity
    if (dx || dz) this.way = []
    else if (this.way.length) {
      dx = this.way[0].x - this.at.x
      dz = this.way[0].z - this.at.z
      room = Math.hypot(dx, dz)
      if (room < 0.05) this.way.shift()
    }
    const l = Math.hypot(dx, dz)
    const from = { x: this.at.x, z: this.at.z }
    if (l > 0.001) {
      const go = Math.min(SPEED * dt, room)
      const [u, v] = [dx / l, dz / l]
      this.at.x += u * go
      this.at.z += v * go
      slide(this.at)
      if (room === Infinity && (this.at.x - from.x) * u + (this.at.z - from.z) * v < go * 0.2) this.aside(from, u, v, go)
      const want = Math.atan2(dx, dz)
      const off = Math.atan2(Math.sin(want - this.turn), Math.cos(want - this.turn))
      this.turn += off * Math.min(1, dt * 12)
    }
    this.at.y = floorAt(this.at.x, this.at.z)
    const moved = Math.hypot(this.at.x - from.x, this.at.z - from.z)
    // A route that no longer gets anywhere is over.
    if (l > 0.001 && this.way.length && moved < SPEED * dt * 0.02 && room > 0.05) this.way = []
    this.pace += ((moved > 0.0001 ? 1 : 0) - this.pace) * Math.min(1, dt * 14)
    this.stride += moved * 2.7
    this.pose()
  }

  // The keys push straight into a wall, towards u, v: step to its nearest end and around it, if that is close.
  aside({ x, z }, u, v, go) {
    const [right, left] = [1, -1].map((side) => {
      for (let d = 0.1; d < 1.6; d += 0.1) {
        const [a, b] = [x - v * d * side, z + u * d * side]
        if (!fits(a, b)) break
        if (fits(a + u * 0.3, b + v * 0.3)) return d
      }
      return Infinity
    })
    const d = Math.min(right, left)
    if (d === Infinity) return
    const step = Math.min(go, d) * (right === d ? 1 : -1)
    this.at.x = x - v * step
    this.at.z = z + u * step
  }

  get moving() {
    return this.pace > 0.02 || this.way.length > 0
  }

  pose() {
    const { g, body, head, legs, arms } = this.toy
    const s = Math.sin(this.stride) * this.pace
    const hop = Math.abs(Math.cos(this.stride)) * this.pace
    g.rotation.y = this.turn
    legs[0].rotation.x = s * 0.85
    legs[1].rotation.x = -s * 0.85
    arms[0].rotation.x = -s * 0.8
    arms[1].rotation.x = s * 0.8
    body.position.y = hop * 0.045
    head.position.y = 0.88 + hop * 0.06
    body.rotation.x = head.rotation.x = this.pace * 0.09
    head.rotation.z = s * 0.05
  }
}
