// People: a small toy figure in a few outfits, each outfit drawn many times. The graphics chip moves their arms and legs.
import { BufferAttribute, Color, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshDepthMaterial, Quaternion, Vector3 } from 'three'
import { paint, wind } from './look.js'
import { lathe, Parts, random } from './shapes.js'
import { disc, floorAt } from './world.js'

const PI = Math.PI
const r = random(77)
const pick = (list) => list[Math.floor(r() * list.length)]

// What moves with what, and which of the person's own colours a part wears.
const BODY = 0, HEAD = 1, LEGS = [2, 3], ARMS = [4, 5]
const OWN = 0, CLOTH = 1, PANTS = 2, SKIN = 3, HAIR = 4, HAT = 5

function figure({ skirt, long, bun, hat, pack, apron, bag, phone, balloon, light }) {
  const p = new Parts(), role = []
  const part = (bone, colour, fn) => {
    const from = p.p.length / 3
    fn()
    for (let i = from; i < p.p.length / 3; i++) role.push(bone, colour)
  }
  for (const [i, x] of [-0.1, 0.1].entries()) {
    part(LEGS[i], skirt ? SKIN : PANTS, () => p.lathe([[0.075, 0.05], [0.1, 0.42]], [x, 0, 0], '#fff', { seg: 6 }))
    part(LEGS[i], OWN, () => p.box([0.16, 0.1, 0.27], [x, 0, 0.04], '#4a3830', { b: 0 }))
  }
  part(BODY, CLOTH, () => p.lathe(skirt ? [[0, 0.2], [0.29, 0.2], [0.2, 0.52], [0.2, 0.72], [0.08, 0.9]] : [[0, 0.36], [0.17, 0.36], [0.22, 0.44], [0.2, 0.68], [0.16, 0.82], [0.07, 0.9]], [0, 0, 0], '#fff', { seg: 9, low: 0.8 }))
  for (const [i, x] of [-1, 1].entries()) {
    part(ARMS[i], CLOTH, () => p.add(lathe([[0.058, -0.27], [0.075, -0.03], [0.03, 0.05]], 6), [x * 0.21, 0.8, 0], '#fff', { rot: [0, 0, x * 0.3] }))
    part(ARMS[i], SKIN, () => p.ball(0.062, [x * 0.3, 0.5, 0], '#fff', { seg: 5 }))
  }
  part(HEAD, SKIN, () => p.ball([0.265, 0.25, 0.25], [0, 1.13, 0], '#fff', { seg: 12 }))
  part(HEAD, OWN, () => {
    for (const x of [-0.095, 0.095]) p.box([0.04, 0.06, 0.02], [x, 1.1, 0.232], '#17121a', { b: 0 })
  })
  // Under a hat only the lower rim of the hair is left.
  part(HEAD, HAIR, () => p.lathe(hat ? [[0.275, -0.05], [0.285, 0.05], [0.2, 0.1]] : [[0.275, -0.05], [0.29, 0.06], [0.24, 0.19], [0.13, 0.26], [0, 0.28]], [0, 1.14, -0.02], '#fff', { seg: 10, rot: [-0.42, 0, 0] }))
  if (long) part(HEAD, HAIR, () => p.lathe([[0.1, -0.3], [0.21, -0.24], [0.25, 0], [0.2, 0.1]], [0, 1.1, -0.09], '#fff', { seg: 8 }))
  if (bun) part(HEAD, HAIR, () => p.ball(0.11, [0, 1.41, -0.12], '#fff', { seg: 7 }))
  if (hat === 'sun') part(HEAD, OWN, () => p.lathe([[0, 0.02], [0.44, 0], [0.43, 0.03], [0.25, 0.06], [0.21, 0.2], [0, 0.24]], [0, 1.24, -0.03], '#e3c27c', { seg: 12, rot: [-0.14, 0, 0] }))
  if (hat === 'beanie') part(HEAD, HAT, () => (p.lathe([[0.3, 0], [0.3, 0.08], [0.24, 0.2], [0, 0.29]], [0, 1.18, -0.03], '#fff', { seg: 10, rot: [-0.25, 0, 0] }), p.ball(0.06, [0, 1.48, -0.12], '#fff', { seg: 6 })))
  if (hat === 'cap') part(HEAD, HAT, () => (p.lathe([[0.29, 0], [0.28, 0.1], [0.18, 0.21], [0, 0.25]], [0, 1.18, -0.02], '#fff', { seg: 10, rot: [-0.12, 0, 0] }), p.box([0.34, 0.03, 0.24], [0, 1.23, 0.3], '#ccc', { b: 0 })))
  if (pack) part(BODY, OWN, () => p.box([0.32, 0.36, 0.17], [0, 0.45, -0.26], pack, { b: 0.05 }))
  if (apron) part(BODY, OWN, () => p.box([0.3, 0.4, 0.05], [0, 0.34, 0.19], apron, { b: 0.015, rot: [-0.06, 0, 0] }))
  if (bag) part(ARMS[0], OWN, () => (p.box([0.24, 0.26, 0.13], [-0.32, 0.2, 0], bag, { b: 0.02 }), p.rod([[-0.4, 0.45, 0], [-0.32, 0.52, 0], [-0.24, 0.45, 0]], 0.013, '#6b4a30', { sides: 3 })))
  if (phone) part(ARMS[1], OWN, () => p.box([0.1, 0.03, 0.17], [0.3, 0.42, 0.05], '#cfe6ff', { b: 0, rough: 2.6 }))
  if (balloon) part(BODY, OWN, () => (p.rod([[0.3, 0.52, 0.05], [0.42, 1.3, 0], [0.4, 1.95, -0.05]], 0.008, '#fff', { sides: 3 }), p.ball([0.21, 0.25, 0.21], [0.4, 2.18, -0.05], balloon, { seg: 10, rough: 0.2 })))
  if (light)
    part(BODY, OWN, () => {
      p.rod([[0.3, 0.45, 0.02], [0.34, 1.05, 0.3]], 0.014, '#7a4a22', { sides: 4 })
      p.lathe([[0.05, -0.13], [0.13, -0.06], [0.13, 0.06], [0.05, 0.13]], [0.34, 0.9, 0.32], light, { seg: 8, rough: 2.8 })
    })
  const g = p.geometry()
  g.setAttribute('role', new BufferAttribute(new Float32Array(role), 2))
  return g
}

const outfits = {
  plain: {}, long: { long: true }, skirt: { skirt: true, long: true }, bun: { skirt: true, bun: true }, sun: { hat: 'sun', skirt: true }, beanie: { hat: 'beanie', bag: '#e9dcc2' },
  cap: { hat: 'cap', pack: '#3f6f8a' }, pack: { pack: '#d98f35' }, phone: { phone: true, long: true }, seller: { apron: '#f3e8d2', hat: 'cap' }, balloon: { balloon: '#e2574a' }, light: { light: '#ffb347', bun: true },
}

// act: how far into a step, how fast, how much the legs point forward (sitting), how much the right hand talks.
const joint = `float bend = 0.0, joint = 0.0, stride = sin(act.x) * act.y;
  if (role.x > 4.5) joint = 0.8, bend = stride * 0.7 - act.z * 0.5 - act.w * (0.95 + 0.4 * sin(wind * 4.0 + act.x));
  else if (role.x > 3.5) joint = 0.8, bend = -stride * 0.7 - act.z * 0.5;
  else if (role.x > 2.5) joint = 0.42, bend = -stride * 0.75 - act.z * 1.4;
  else if (role.x > 1.5) joint = 0.42, bend = stride * 0.75 - act.z * 1.4;
  else if (role.x > 0.5) joint = 0.9, bend = sin(wind * 1.3 + act.x) * 0.05 + act.w * 0.09 * sin(wind * 5.0 + act.x);
  float co = cos(bend), si = sin(bend);`
const move = `transformed.y -= joint;
  transformed.yz = vec2(transformed.y * co - transformed.z * si, transformed.y * si + transformed.z * co);
  transformed.y += joint + abs(cos(act.x)) * act.y * 0.05;`
const pose = {
  pars: 'attribute vec2 role;\nattribute vec4 act;\nattribute vec3 cloth, pants, skin, hair;',
  // A hat is as cool as the coat is warm, and the other way round.
  color: 'vColor.rgb *= role.y < 0.5 ? vec3(1.0) : role.y < 1.5 ? cloth : role.y < 2.5 ? pants : role.y < 3.5 ? skin : role.y < 4.5 ? hair : cloth.bgr;',
  normal: `${joint}\nobjectNormal.yz = vec2(objectNormal.y * co - objectNormal.z * si, objectNormal.y * si + objectNormal.z * co);`,
  vertex: move,
}

const skins = ['#f6cda6', '#eab88c', '#d99b6c', '#b87647', '#8a5532', '#f3c39c']
const hairs = ['#2a1c18', '#3a2218', '#17131a', '#5b3823', '#8a5a2e', '#8f8a86', '#c79a52']
const trousers = ['#2f3b55', '#4a4038', '#5b5f66', '#27303c', '#7a6248', '#38483c']

export class Crowd {
  people = []
  // cloths: the colours of this crowd's clothes.
  constructor(cloths) {
    this.cloths = cloths
  }

  // {x, z, turn} and maybe: outfit, size, sit (how high the seat is), talk, track + gone (walks along it), say, roof (the room underneath).
  add(who) {
    const kid = who.kid
    const person = {
      outfit: pick(['plain', 'plain', 'plain', 'long', 'long', 'skirt', 'skirt', 'bun', 'sun', 'beanie', 'cap', 'pack', 'phone']),
      turn: r() * 6.28, size: kid ? 0.72 : 1 + r() * 0.14, talk: 0, phase: r() * 6.28, pace: 0, stay: 0, v: 0.75 + r() * 0.5, side: (r() - 0.5) * 0.9, way: 1,
      cloth: pick(this.cloths), pants: pick(trousers), skin: pick(skins), hair: pick(hairs), ...who,
    }
    person.home = [person.x, person.z, person.turn]
    if (person.track) [person.x, person.z] = person.track.spot(person.gone)
    // Only who sits is in your way. Everybody else steps aside.
    else if (person.sit !== undefined) disc(person.x, person.z, 0.2)
    this.people.push(person)
    return person
  }

  build(scene) {
    const groups = Object.groupBy(this.people, (p) => p.outfit)
    this.groups = Object.entries(groups).map(([name, list]) => {
      const g = figure(outfits[name])
      const each = (size, fn) => new InstancedBufferAttribute(new Float32Array(list.flatMap(fn)), size)
      for (const key of ['cloth', 'pants', 'skin', 'hair']) g.setAttribute(key, each(3, (p) => new Color(p[key]).toArray()))
      const act = each(4, () => [0, 0, 0, 0])
      g.setAttribute('act', act)
      const mesh = new InstancedMesh(g, paint({ pose }), list.length)
      mesh.customDepthMaterial = new MeshDepthMaterial()
      mesh.customDepthMaterial.onBeforeCompile = (s) => {
        s.uniforms.wind = wind
        s.vertexShader = `uniform float wind;\nattribute vec2 role;\nattribute vec4 act;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\n${joint}\n${move}`)
      }
      mesh.castShadow = mesh.receiveShadow = true
      mesh.frustumCulled = false
      scene.add(mesh)
      return { mesh, act, list }
    })
    this.update(0, { x: 0, z: 99 })
  }

  // Walkers follow their track, keep apart, and step aside for you.
  update(dt, you) {
    for (const p of this.people) {
      p.stay = Math.max(0, p.stay - dt)
      let goal = p.home[2]
      if (p.track && !p.stay) {
        const [a, b] = p.track.spot(p.gone), [c, d] = p.track.spot(p.gone + 0.2 * p.way)
        const l = Math.hypot(c - a, d - b) || 1
        const [dx, dz] = [a - ((d - b) / l) * p.side - p.x, b + ((c - a) / l) * p.side - p.z]
        const far = Math.hypot(dx, dz)
        if (far < 0.6) p.gone += p.v * p.way * dt
        let [u, v] = far > 0.02 ? [(dx / far) * p.v * 1.2, (dz / far) * p.v * 1.2] : [0, 0]
        for (const o of [you, ...this.people]) {
          if (o === p) continue
          const [ex, ez] = [p.x - o.x, p.z - o.z], room = o === you ? 1.1 : 0.52
          if (Math.abs(ex) > room || Math.abs(ez) > room) continue
          const near = Math.hypot(ex, ez) || 0.01
          if (near >= room) continue
          const k = ((room - near) / room) * (o === you ? 5 : 2.6)
          // A bit to the right as well, so two who meet head on pass each other.
          u += ((ex + ez * 0.6) / near) * k
          v += ((ez - ex * 0.6) / near) * k
        }
        const go = Math.hypot(u, v), most = 1.9
        if (go > most) (u *= most / go), (v *= most / go)
        p.x += u * dt
        p.z += v * dt
        p.pace += (Math.min(1, go / 0.7) - p.pace) * Math.min(1, dt * 8)
        p.phase += Math.min(go, most) * dt * 5.2
        goal = go > 0.15 ? Math.atan2(u, v) : p.turn
      } else {
        p.pace *= Math.exp(-dt * 10)
        if (!p.track && p.sit === undefined && !p.soft) {
          // Takes one step back while you pass, then returns.
          const [ex, ez] = [p.home[0] - you.x, p.home[1] - you.z], far = Math.hypot(ex, ez) || 0.01
          const [k, off] = [Math.min(1, dt * 9), Math.max(0, 0.66 - far) / far]
          p.x += (p.home[0] + ex * off - p.x) * k
          p.z += (p.home[1] + ez * off - p.z) * k
        }
      }
      if (p.stay && p.look) goal = Math.atan2(you.x - p.x, you.z - p.z)
      p.turn += Math.atan2(Math.sin(goal - p.turn), Math.cos(goal - p.turn)) * Math.min(1, dt * 7)
    }
    for (const { mesh, act, list } of this.groups) {
      list.forEach((p, i) => {
        const seat = p.sit === undefined ? 0 : p.sit - 0.36 * p.size
        // Whoever stands on a roof is gone together with it.
        mesh.setMatrixAt(i, m.compose(at.set(p.x, (p.y ?? floorAt(p.x, p.z)) + seat, p.z), q.setFromAxisAngle(up, p.turn), size.setScalar(p.roof?.gone > 0.1 ? 0 : p.size)))
        act.setXYZW(i, p.phase, p.pace, p.sit === undefined ? 0 : 1, p.stay ? 1 : p.talk)
      })
      mesh.instanceMatrix.needsUpdate = act.needsUpdate = true
    }
  }

  // Who stands closest to you, if anyone is close. Passers-by come second, and whoever it was a moment ago comes first.
  near(you, far = 1.35, last) {
    let best = null
    for (const p of this.people) {
      const d = Math.hypot(p.x - you.x, p.z - you.z) + (p.track ? 0.4 : 0) - (p === last ? 0.3 : 0)
      if (p.say && d < far) (far = d), (best = p)
    }
    return best
  }
}
const m = new Matrix4(), q = new Quaternion(), at = new Vector3(), size = new Vector3(), up = new Vector3(0, 1, 0)

// A closed way through these points for walkers.
export function track(points) {
  const all = [...points, points[0]], far = [0]
  for (let i = 1; i < all.length; i++) far.push(far[i - 1] + Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]))
  const long = far.at(-1)
  return {
    long,
    spot(s) {
      s = ((s % long) + long) % long
      let i = 1
      while (far[i] < s) i++
      const t = (s - far[i - 1]) / (far[i] - far[i - 1])
      return [0, 1].map((k) => all[i - 1][k] + (all[i][k] - all[i - 1][k]) * t)
    },
  }
}

export const facing = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1])
export { pick, PI, r }
