// People: small toy figures with big heads. Each outfit is one shape drawn many times. The graphics chip moves arms, legs and heads.
import { BufferAttribute, Color, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshDepthMaterial, Quaternion, Vector3 } from 'three'
import { cream, glow, gold, ink } from './kit.js'
import { racket } from './landmarks.js'
import { paint, wind } from './look.js'
import { Parts, random } from './shapes.js'
import { disc, floorAt } from './world.js'

const PI = Math.PI
const r = random(77)
const pick = (list) => list[Math.floor(r() * list.length)]

// What moves with what, and which of the person's own colours a part wears.
const BODY = 0, HEAD = 1, LEGS = [2, 3], ARMS = [4, 5]
const OWN = 0, CLOTH = 1, PALE = 2, PANTS = 3, SKIN = 4, HAIR = 5, TRIM = 6
const HIP = 0.3

function figure(o) {
  const p = new Parts(), role = [], white = '#ffffff'
  const part = (bone, dye, fn) => {
    const from = p.p.length / 3
    fn()
    for (let i = from; i < p.p.length / 3; i++) role.push(bone, dye)
  }

  for (const [i, s] of [-1, 1].entries()) {
    part(LEGS[i], o.skirt ? SKIN : PANTS, () => p.lathe([[0.085, 0.06], [0.1, 0.2], [0.105, 0.33]], [s * 0.105, 0, 0], white, { seg: 10 }))
    part(LEGS[i], OWN, () => {
      p.box([0.18, 0.13, 0.28], [s * 0.105, 0, 0.04], o.shoes ?? '#6a4a3e', { b: 0.06, rough: 0.4 })
      p.box([0.19, 0.045, 0.29], [s * 0.105, 0, 0.04], '#fff6e6', { b: 0.02 })
    })
  }

  // The body is a pear, or a bell for a skirt.
  part(BODY, CLOTH, () => p.lathe(o.skirt ? [[0, 0.17], [0.29, 0.17], [0.315, 0.21], [0.25, 0.42], [0.205, 0.55], [0.16, 0.68], [0.08, 0.76], [0, 0.77]] : [[0, 0.25], [0.18, 0.25], [0.24, 0.3], [0.25, 0.4], [0.22, 0.54], [0.17, 0.68], [0.08, 0.76], [0, 0.77]], [0, 0, 0], white, { seg: 18, low: 0.84 }))
  part(BODY, PALE, () => {
    p.ring(o.skirt ? [0.302, 0.02] : [0.238, 0.022], [0, o.skirt ? 0.205 : 0.3, 0], white, { seg: 20, sides: 6 })
    if (o.stripes) for (const [y, w] of [[0.42, 0.243], [0.52, 0.223]]) p.ring([w, 0.018], [0, y, 0], white, { seg: 20, sides: 5 })
    if (o.pocket) p.box([0.25, 0.13, 0.045], [0, 0.34, 0.222], white, { b: 0.02 })
    if (o.buttons) for (const [y, z] of [[0.36, 0.25], [0.46, 0.242], [0.56, 0.216]]) p.ball([0.022, 0.022, 0.012], [0, y, z], white, { seg: 8 })
  })
  if (o.hood) part(BODY, PALE, () => (p.ring([0.175, 0.072], [0, 0.745, -0.02], white, { seg: 20, sides: 8 }), p.ball([0.19, 0.13, 0.1], [0, 0.7, -0.2], white, { seg: 12 })))
  if (o.scarf) part(BODY, TRIM, () => (p.ring([0.165, 0.07], [0, 0.74, 0], white, { seg: 20, sides: 8 }), p.box([0.11, 0.24, 0.055], [0.1, 0.48, 0.215], white, { b: 0.025, rot: [-0.12, 0, 0] })))
  if (!o.hood && !o.scarf) part(BODY, PALE, () => p.ring([0.115, 0.032], [0, 0.735, 0], white, { seg: 16, sides: 6 }))

  // Arms hang down, or hold something in front.
  for (const [i, s] of [-1, 1].entries()) {
    const holds = i && (o.phone || o.light), hand = holds ? [s * 0.19, 0.5, 0.31] : [s * 0.29, 0.37, 0.03]
    part(ARMS[i], CLOTH, () => p.rod([[s * 0.165, 0.655, 0], [s * 0.24, 0.53, holds ? 0.06 : 0.005], holds ? [s * 0.21, 0.49, 0.24] : [s * 0.28, 0.42, 0.02]], 0.07, white, { sides: 9 }))
    part(ARMS[i], SKIN, () => p.ball(0.073, hand, white, { seg: 10 }))
  }

  // A face big enough to read from far above.
  part(HEAD, SKIN, () => {
    p.ball([0.36, 0.33, 0.34], [0, 1.04, 0], white, { seg: 20, rough: 0.5 })
    for (const s of [-1, 1]) p.ball([0.05, 0.07, 0.045], [s * 0.355, 1.02, 0], white, { seg: 9 })
  })
  part(HEAD, OWN, () => {
    for (const s of [-1, 1]) {
      p.ball([0.043, 0.068, 0.02], [s * 0.13, 1.06, 0.318], '#1d1620', { seg: 10, rough: 0.15 })
      p.ball(0.016, [s * 0.13 + 0.013, 1.09, 0.334], '#ffffff', { seg: 6 })
      p.ball([0.054, 0.033, 0.014], [s * 0.215, 0.965, 0.268], '#f08a78', { seg: 9, rot: [0, s * 0.65, 0] })
    }
    p.rod([[-0.045, 0.957, 0.322], [0, 0.938, 0.328], [0.045, 0.957, 0.322]], 0.012, '#7a3528', { sides: 5 })
  })

  // Hair with a window cut out for the face, and what makes each head different.
  const wave = o.wave ?? 1
  const cut = (x, y, z) => 1 - Math.max(0, Math.min(1, Math.min((0.56 + Math.sin(x * 9 + wave) * 0.06 - y) * 7, (z - 0.12) * 7))) * 0.25
  part(HEAD, HAIR, () => {
    p.ball([0.392, 0.367, 0.378], [0, 1.07, -0.03], white, { seg: 28, rough: 0.6, grow: cut })
    if (o.tuft) {
      // A wave over the forehead, and one lock that never stays down.
      for (const [x, y, z, a, s] of [[0.13, 1.33, 0.2, -0.55, 1], [-0.1, 1.36, 0.18, 0.4, 1.1], [0.02, 1.41, 0.03, -0.1, 1.15]]) p.ball([0.17 * s, 0.085 * s, 0.14 * s], [x, y, z], white, { seg: 14, rot: [0.35, 0, a], rough: 0.6 })
      p.rod([[-0.02, 1.4, -0.08], [0.02, 1.52, -0.1], [0.1, 1.57, -0.07]], 0.034, white, { sides: 7, rough: 0.6 })
    }
    if (o.bob || o.long) p.ball(o.long ? [0.37, 0.43, 0.23] : [0.395, 0.29, 0.29], [0, o.long ? 0.87 : 0.97, o.long ? -0.17 : -0.1], white, { seg: 18, rough: 0.6 })
    if (o.bun) p.ball([0.15, 0.14, 0.15], [0, 1.47, -0.1], white, { seg: 14, rough: 0.6 })
    if (o.pony) p.ball([0.1, 0.22, 0.11], [0, 1.08, -0.47], white, { seg: 12, rot: [0.35, 0, 0], rough: 0.6 })
    if (o.curly) for (let i = 0; i < 15; i++) {
      const a = i * 2.4, up = 0.95 - i * 0.075, out = Math.sqrt(1 - Math.min(up, 1) ** 2)
      const [x, z] = [Math.cos(a) * out, Math.sin(a) * out]
      if (z < 0.45 || up > 0.6) p.ball(0.135, [x * 0.36, 1.07 + up * 0.33, z * 0.34 - 0.04], white, { seg: 10, rough: 0.7 })
    }
  })
  if (o.bun || o.pony) part(HEAD, TRIM, () => (o.bun ? p.ring([0.1, 0.032], [0, 1.39, -0.08], white, { seg: 14, sides: 6 }) : p.ring([0.075, 0.032], [0, 1.2, -0.42], white, { seg: 14, sides: 6, rot: [1.1, 0, 0] })))
  if (o.glasses) part(HEAD, OWN, () => {
    for (const s of [-1, 1]) p.ring([0.088, 0.015], [s * 0.13, 1.055, 0.348], '#3a2a3a', { seg: 18, sides: 5, rot: [PI / 2, 0, 0] }), p.rod([[s * 0.21, 1.07, 0.335], [s * 0.35, 1.08, 0.1]], 0.012, '#3a2a3a', { sides: 4 })
    p.rod([[-0.045, 1.07, 0.352], [0.045, 1.07, 0.352]], 0.012, '#3a2a3a', { sides: 4 })
  })

  // Hats.
  const dome = (h, w = 0.4) => p.lathe([[w, 0], [w, 0.06], [w * 0.9, 0.16], [w * 0.62, h * 0.86], [w * 0.3, h * 0.98], [0, h]], [0, 1.16, -0.04], white, { seg: 20, rot: [-0.16, 0, 0] })
  if (o.hat === 'cap') part(HEAD, TRIM, () => (dome(0.31), p.box([0.42, 0.05, 0.3], [0, 1.2, 0.36], white, { b: 0.023, rot: [0.1, 0, 0] }), p.ball(0.035, [0, 1.475, -0.09], white, { seg: 8 })))
  if (o.hat === 'beanie') {
    part(HEAD, TRIM, () => (dome(0.33), p.ball(0.1, [0, 1.53, -0.11], white, { seg: 12, rough: 1 })))
    part(HEAD, PALE, () => p.ring([0.385, 0.055], [0, 1.17, -0.035], white, { seg: 24, sides: 8, rot: [-0.16, 0, 0] }))
  }
  if (o.hat === 'cook') part(HEAD, OWN, () => (p.lathe([[0.39, 0], [0.4, 0.03], [0.385, 0.14], [0.44, 0.2], [0.45, 0.28], [0.36, 0.37], [0.16, 0.42], [0, 0.43]], [0, 1.17, -0.04], '#fff8ec', { seg: 22, rot: [-0.16, 0, 0], rough: 0.8 }), p.ring([0.395, 0.022], [0, 1.23, -0.045], '#e2604c', { seg: 24, sides: 5, rot: [-0.16, 0, 0] })))
  if (o.hat === 'sun') part(HEAD, OWN, () => (p.lathe([[0, 0.02], [0.58, 0], [0.6, 0.03], [0.4, 0.07], [0.35, 0.24], [0.2, 0.31], [0, 0.32]], [0, 1.2, -0.05], '#f0d08a', { seg: 24, rot: [-0.2, 0, 0] }), p.ring([0.385, 0.03], [0, 1.27, -0.06], '#e2604c', { seg: 24, sides: 6, rot: [-0.2, 0, 0] })))
  if (o.hat === 'helmet') part(HEAD, OWN, () => (p.lathe([[0.45, 0], [0.45, 0.04], [0.4, 0.06], [0.37, 0.2], [0.23, 0.32], [0, 0.35]], [0, 1.16, -0.03], gold, { seg: 24, rot: [-0.12, 0, 0], rough: 0.35 }), p.box([0.1, 0.09, 0.6], [0, 1.45, -0.05], gold, { b: 0.045, rot: [-0.12, 0, 0], rough: 0.35 })))
  if (o.headphones) part(HEAD, OWN, () => {
    p.ring([0.41, 0.035], [0, 1.05, -0.02], ink, { seg: 16, sides: 7, arc: PI, rot: [-PI / 2, 0, 0] })
    for (const s of [-1, 1]) p.cyl([0.12, 0.12, 0.1], [s * 0.4 + 0.05, 1.03, 0], '#e2604c', { seg: 16, rot: [0, 0, PI / 2], b: 0.035 })
  })

  // What people wear on top and carry around.
  if (o.apron) part(BODY, OWN, () => (p.box([0.36, 0.36, 0.06], [0, 0.23, 0.222], cream, { b: 0.028, rot: [-0.05, 0, 0] }), p.box([0.2, 0.1, 0.03], [0, 0.3, 0.25], '#e2604c', { b: 0.014 })))
  if (o.vest) part(BODY, OWN, () => {
    p.ring([0.236, 0.034], [0, 0.44, 0], '#ff9a3c', { seg: 22, sides: 6 })
    p.ring([0.262, 0.012], [0, 0.44, 0], '#fff0a0', { seg: 22, sides: 5, ...glow(0.4) })
    for (const s of [-1, 1]) p.box([0.06, 0.3, 0.03], [s * 0.11, 0.42, 0.21], '#ff9a3c', { b: 0.013, rot: [-0.18, 0, 0] })
  })
  if (o.pack) part(BODY, OWN, () => {
    p.box([0.38, 0.42, 0.22], [0, 0.32, -0.33], o.pack, { b: 0.09 })
    p.box([0.28, 0.18, 0.08], [0, 0.35, -0.45], cream, { b: 0.035 })
    for (const s of [-1, 1]) p.rod([[s * 0.13, 0.72, -0.12], [s * 0.15, 0.7, 0.1], [s * 0.17, 0.5, 0.2], [s * 0.19, 0.36, 0.1]], 0.024, o.pack, { sides: 6 })
  })
  if (o.strings) part(BODY, OWN, () => { for (const s of [-1, 1]) p.rod([[s * 0.06, 0.7, 0.215], [s * 0.065, 0.58, 0.225], [s * 0.06, 0.5, 0.245]], 0.013, '#ffffff', { sides: 5 }) })
  if (o.bag) part(ARMS[0], OWN, () => (p.box([0.28, 0.26, 0.15], [-0.31, 0.07, 0.03], o.bag, { b: 0.04 }), p.rod([[-0.38, 0.3, 0.03], [-0.31, 0.38, 0.03], [-0.23, 0.3, 0.03]], 0.014, '#8a5a3e', { sides: 5 })))
  if (o.phone) part(ARMS[1], OWN, () => (p.box([0.11, 0.18, 0.03], [0.19, 0.52, 0.38], ink, { b: 0.012, rot: [-0.7, 0, 0] }), p.box([0.09, 0.15, 0.01], [0.19, 0.54, 0.37], '#a8dcff', { b: 0, rot: [-0.7, 0, 0], ...glow(1.4) })))
  if (o.racket) part(ARMS[1], OWN, () => p.at([0.3, 0.36, 0.03], 0, () => racket(p, '#e2503f', -1)))
  if (o.balloon) part(BODY, OWN, () => (p.rod([[-0.3, 0.4, 0.05], [-0.4, 1.2, 0], [-0.38, 1.85, -0.05]], 0.009, '#ffffff', { sides: 4 }), p.ball([0.24, 0.28, 0.24], [-0.38, 2.12, -0.05], o.balloon, { seg: 16, rough: 0.25 }), p.lathe([[0.04, 0], [0, 0.05]], [-0.38, 1.82, -0.05], o.balloon, { seg: 7 })))
  if (o.light) part(ARMS[1], OWN, () => {
    p.rod([[0.19, 0.42, 0.28], [0.21, 1.0, 0.52]], 0.018, '#8a5a3e', { sides: 6 })
    p.lathe([[0.06, -0.16], [0.14, -0.1], [0.165, 0], [0.14, 0.1], [0.06, 0.16]], [0.21, 0.8, 0.54], '#ffb347', { seg: 14, ...glow(1.5) })
    for (const y of [0.62, 0.94]) p.cyl([0.07, 0.07, 0.04], [0.21, y, 0.54], gold, { seg: 12, b: 0.015 })
  })

  const g = p.geometry()
  g.setAttribute('role', new BufferAttribute(new Float32Array(role), 2))
  return g
}

const outfits = {
  hero: { hood: true, pocket: true, strings: true, tuft: true, pack: '#ffc23a', shoes: '#e8503a' },
  plain: { buttons: true, tuft: true },
  stripes: { stripes: true, wave: 3 },
  hoodie: { hood: true, pocket: true, tuft: true, wave: 5 },
  long: { long: true, skirt: true },
  bob: { bob: true, skirt: true, scarf: true, wave: 4 },
  bun: { bun: true, skirt: true, buttons: true },
  curly: { curly: true, stripes: true },
  pony: { pony: true, stripes: true },
  glasses: { glasses: true, buttons: true, wave: 2 },
  beanie: { hat: 'beanie', scarf: true, bag: cream },
  cap: { hat: 'cap', stripes: true },
  sun: { hat: 'sun', skirt: true, bob: true },
  pack: { pack: '#5fb0a8', tuft: true, scarf: true },
  phone: { phone: true, long: true, hood: true },
  headphones: { headphones: true, hood: true, pocket: true },
  helmet: { hat: 'helmet', vest: true },
  racket: { racket: true, stripes: true, tuft: true, shoes: '#f4f0f8' },
  seller: { hat: 'cook', apron: true },
  balloon: { balloon: '#f0645a', bob: true, skirt: true },
  light: { light: true, bun: true, skirt: true },
}

// act: how far into a step, how fast, how much the legs point forward (sitting), and what the arms do:
// 0 to 1 is talking with one hand, 1.5 swings a racket, 2 climbs a wall.
const joint = `float bend = 0.0, joint = 0.0, stride = sin(act.x) * act.y;
  float climb = step(1.75, act.w), swing = step(1.25, act.w) - climb, chat = act.w * (1.0 - climb - swing), reach = sin(wind * 1.7 + act.x);
  if (role.x > 4.5) joint = 0.66, bend = stride * 0.75 - act.z * 0.5 - chat * (0.95 + 0.4 * sin(wind * 4.0 + act.x)) - swing * (1.9 + 0.85 * sin(wind * 2.6 + act.x)) - climb * (2.5 + 0.3 * reach);
  else if (role.x > 3.5) joint = 0.66, bend = -stride * 0.75 - act.z * 0.5 - swing * 0.6 - climb * (2.4 - 0.3 * reach);
  else if (role.x > 2.5) joint = ${HIP}, bend = -stride * 0.85 - act.z * 1.45 + swing * 0.3 - climb * (0.5 - 0.35 * reach);
  else if (role.x > 1.5) joint = ${HIP}, bend = stride * 0.85 - act.z * 1.45 - swing * 0.35 - climb * (0.5 + 0.35 * reach);
  else if (role.x > 0.5) joint = 0.76, bend = sin(wind * 1.3 + act.x) * 0.05 + chat * 0.09 * sin(wind * 5.0 + act.x) - climb * 0.25;
  float co = cos(bend), si = sin(bend);`
const move = `transformed.y -= joint;
  transformed.yz = vec2(transformed.y * co - transformed.z * si, transformed.y * si + transformed.z * co);
  transformed.y += joint + abs(cos(act.x)) * act.y * 0.05;`
const dyes = ['cloth', 'pants', 'skin', 'hair', 'trim']
const pose = {
  pars: `attribute vec2 role;\nattribute vec4 act;\nattribute vec3 ${dyes};`,
  color: 'vColor.rgb *= role.y < 0.5 ? vec3(1.0) : role.y < 1.5 ? cloth : role.y < 2.5 ? mix(cloth, vec3(1.0), 0.4) : role.y < 3.5 ? pants : role.y < 4.5 ? skin : role.y < 5.5 ? hair : trim;',
  normal: `${joint}\nobjectNormal.yz = vec2(objectNormal.y * co - objectNormal.z * si, objectNormal.y * si + objectNormal.z * co);`,
  vertex: move,
}

const colours = {
  cloth: ['#e2604c', '#4f86c8', '#f0b43c', '#6fb07a', '#f09ab0', '#5fb0b0', '#9a7ac8', '#f08a4a', '#f4e6cc', '#5f70c0'],
  pants: ['#3f4a6e', '#6a5058', '#6a7296', '#4a6058', '#8a6a5a'],
  skin: ['#f8d0ac', '#f0c096', '#dfa478', '#c08455', '#96603c', '#f6c8a4'],
  hair: ['#5a382c', '#7a4a34', '#3a2c38', '#94623a', '#d09450', '#a49caa', '#4a3040'],
  trim: ['#fff1dc', '#f0b43c', '#e2604c', '#4f86c8', '#6fb07a', '#f09ab0'],
}
const anyone = ['plain', 'stripes', 'hoodie', 'long', 'bob', 'bun', 'curly', 'pony', 'glasses', 'beanie', 'cap', 'sun', 'pack', 'phone']

const shown = (p) => !p.room || p.room.always || p.room.gone > 0

export class Crowd {
  people = []

  // {x, z, turn} and maybe: outfit, size, sit (how high the seat is), talk, track + gone (walks along it), behind (keeps up with somebody), say, room (is only there while it is open).
  add(who) {
    const person = {
      outfit: anyone[this.people.length % anyone.length], turn: 0, size: who.kid ? 0.78 : 0.98 + r() * 0.1, talk: 0, phase: r() * 6.28, pace: 0, stay: 0, v: 0.85, side: 0, way: 1,
      ...Object.fromEntries(dyes.map((dye) => [dye, pick(colours[dye])])), ...who,
    }
    person.home = [person.x, person.z, person.turn]
    if (person.track) [person.x, person.z] = person.track.spot(person.gone)
    // Only who sits is in your way. Everybody else steps aside.
    else if (person.sit !== undefined && !person.room) disc(person.x, person.z, 0.2)
    this.people.push(person)
    return person
  }

  build(scene) {
    const groups = {}
    for (const p of this.people) (groups[p.outfit] ??= []).push(p)
    this.groups = Object.entries(groups).map(([name, all]) => {
      const g = figure(outfits[name])
      for (const [key, size] of [...dyes.map((dye) => [dye, 3]), ['act', 4]]) g.setAttribute(key, new InstancedBufferAttribute(new Float32Array(all.length * size), size))
      const mesh = new InstancedMesh(g, paint({ pose }), all.length)
      mesh.customDepthMaterial = new MeshDepthMaterial()
      mesh.customDepthMaterial.onBeforeCompile = (s) => {
        s.uniforms.wind = wind
        s.vertexShader = `uniform float wind;\nattribute vec2 role;\nattribute vec4 act;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\n${joint}\n${move}`)
      }
      mesh.castShadow = mesh.receiveShadow = true
      mesh.frustumCulled = false
      scene.add(mesh)
      return { mesh, all, list: [] }
    })
    this.show()
  }

  // Brings in the people of the rooms that are open, and takes out the others.
  show() {
    for (const group of this.groups) {
      const { mesh, all } = group, list = (group.list = all.filter(shown))
      for (const dye of dyes) {
        const attribute = mesh.geometry.attributes[dye]
        list.forEach((p, i) => ((tone.set(p[dye])), attribute.setXYZ(i, tone.r, tone.g, tone.b)))
        attribute.needsUpdate = true
      }
      mesh.count = list.length
      mesh.visible = list.length > 0
    }
  }

  // Walkers follow their track, keep apart, and step aside for you. `you` is one of the crowd too, but moved by the keys.
  update(dt, you, shades) {
    for (const p of this.people) {
      if (p === you || !shown(p)) continue
      p.stay = Math.max(0, p.stay - dt)
      let goal = p.home[2]
      if (p.behind) p.gone = p.behind.gone, p.stay = Math.max(p.stay, p.behind.stay)
      if (p.track && !p.stay) {
        const [a, b] = p.track.spot(p.gone), [c, d] = p.track.spot(p.gone + 0.2 * p.way)
        const l = Math.hypot(c - a, d - b) || 1
        const [dx, dz] = [a - ((d - b) / l) * p.side - p.x, b + ((c - a) / l) * p.side - p.z]
        const far = Math.hypot(dx, dz)
        if (far < 0.6) p.gone += p.v * p.way * dt
        let [u, v] = far > 0.02 ? [(dx / far) * Math.min(p.v * 1.5, far * 4), (dz / far) * Math.min(p.v * 1.5, far * 4)] : [0, 0]
        for (const o of this.people) {
          if (o === p || !shown(o)) continue
          const [ex, ez] = [p.x - o.x, p.z - o.z], room = o === you ? 1.1 : 0.55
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
        p.phase += Math.min(go, most) * dt * 6
        goal = go > 0.15 ? Math.atan2(u, v) : p.turn
      } else {
        p.pace *= Math.exp(-dt * 10)
        if (!p.track && p.sit === undefined && !p.soft) {
          // Takes one step back while you pass, then returns.
          const [ex, ez] = [p.home[0] - you.x, p.home[1] - you.z], far = Math.hypot(ex, ez) || 0.01
          const [k, off] = [Math.min(1, dt * 9), Math.max(0, 0.7 - far) / far]
          p.x += (p.home[0] + ex * off - p.x) * k
          p.z += (p.home[1] + ez * off - p.z) * k
        }
      }
      if (p.stay && p.look) goal = Math.atan2(you.x - p.x, you.z - p.z)
      p.turn += Math.atan2(Math.sin(goal - p.turn), Math.cos(goal - p.turn)) * Math.min(1, dt * 7)
    }
    for (const { mesh, list } of this.groups) {
      const { act } = mesh.geometry.attributes
      list.forEach((p, i) => {
        // Whoever sits has the hips on the seat.
        const floor = p.y ?? floorAt(p.x, p.z), seat = p.sit === undefined ? 0 : p.sit - (HIP - 0.02) * p.size
        mesh.setMatrixAt(i, m.compose(at.set(p.x, floor + seat, p.z), q.setFromAxisAngle(up, p.turn), size.setScalar(p.size)))
        act.setXYZW(i, p.phase, p.pace, p.sit === undefined ? 0 : 1, p.stay && p.talk <= 1 ? 1 : p.talk)
        if (p.sit === undefined) shades.add(p.x, floor, p.z, 0.95 * p.size)
      })
      mesh.instanceMatrix.needsUpdate = act.needsUpdate = true
    }
  }

  // Who somebody means with a click. `far` says how far off the click is from a person.
  tapped(far, most) {
    let best = null
    for (const p of this.people) if (p.say && shown(p) && far(p) < most) (most = far(p)), (best = p)
    return best
  }

  // Who stands closest to you, if anyone is close. Passers-by come second, and whoever it was a moment ago comes first.
  near(you, far, last) {
    let best = null
    for (const p of this.people) {
      if (!p.say || !shown(p)) continue
      const d = Math.hypot(p.x - you.x, p.z - you.z) + (p.track ? 0.3 : 0) - (p === last ? 0.3 : 0)
      if (d < far) (far = d), (best = p)
    }
    return best
  }
}
const m = new Matrix4(), q = new Quaternion(), at = new Vector3(), size = new Vector3(), up = new Vector3(0, 1, 0), tone = new Color()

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
