// People: wooden peg dolls that hop, and plastic figures with joints. All of them have a key in the back, and all of them came alive.
// Each outfit is one shape drawn many times. The graphics chip moves arms, legs, heads and keys.
import { BufferAttribute, Color, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshDepthMaterial, Quaternion, Vector3 } from 'three'
import { cream, glow, gold, ink } from './kit.js'
import { racket } from './landmarks.js'
import { paint, wind } from './look.js'
import { Parts, random } from './shapes.js'
import { button, windKey } from './things.js'
import { disc, floorAt } from './world.js'

const PI = Math.PI
const r = random(77)
const pick = (list) => list[Math.floor(r() * list.length)]

// What moves with what, and which of the person's own colours a part wears.
const BODY = 0, HEAD = 1, LEGS = [2, 3], ARMS = [4, 5], KEY = 6
const OWN = 0, CLOTH = 1, PALE = 2, PANTS = 3, SKIN = 4, HAIR = 5, TRIM = 6
const HIP = 0.3, BACK = 0.46 // how high the legs and the key are fixed

// Half of each body, from the bottom up: [how wide, how high].
const pegged = [[0.335, 0.085], [0.324, 0.2], [0.297, 0.34], [0.256, 0.48], [0.205, 0.61], [0.145, 0.71], [0.08, 0.765], [0, 0.78]]
const pear = [[0, 0.25], [0.18, 0.25], [0.24, 0.3], [0.25, 0.4], [0.22, 0.54], [0.17, 0.68], [0.08, 0.76], [0, 0.77]]
const bell = [[0, 0.17], [0.29, 0.17], [0.315, 0.21], [0.25, 0.42], [0.205, 0.55], [0.16, 0.68], [0.08, 0.76], [0, 0.77]]

// `peg` is a doll without legs: one piece of turned wood.
function figure(o, peg) {
  const p = new Parts(), role = [], white = '#ffffff', wood = !o.plastic
  const paintwork = wood ? { of: 'painted', rough: 0.4 } : { rough: 0.32 }
  const outline = peg ? pegged : o.skirt ? bell : pear, hand = peg ? 0.375 : 0.29
  const wide = (y) => {
    const i = Math.max(1, outline.findIndex(([, h]) => h > y)), [[a, b], [c, d]] = [outline[i - 1], outline[i]]
    return a + ((c - a) * (y - b)) / (d - b)
  }
  const part = (bone, dye, fn) => {
    const from = p.p.length / 3
    fn()
    for (let i = from; i < p.p.length / 3; i++) role.push(bone, dye)
  }
  const both = (fn) => [-1, 1].forEach((s, i) => fn(s, i))

  if (peg) {
    // Painted pants or a skirt, a painted shirt, and a foot that stays bare.
    part(BODY, OWN, () => p.lathe([[0, 0], [0.31, 0], [0.335, 0.03], [0.335, 0.09]], [0, 0, 0], '#e2b67c', { seg: 24, of: 'wood', rough: 0.6 }))
    part(BODY, o.skirt ? CLOTH : PANTS, () => p.lathe(pegged.slice(0, 3), [0, 0, 0], white, { seg: 24, ...paintwork }))
    part(BODY, CLOTH, () => p.lathe(pegged.slice(2), [0, 0, 0], white, { seg: 24, ...paintwork }))
    part(BODY, PALE, () => p.ring([wide(o.skirt ? 0.12 : 0.34) + 0.002, 0.016], [0, o.skirt ? 0.12 : 0.34, 0], white, { seg: 24, sides: 6, ...paintwork }))
  } else {
    both((s, i) => {
      part(LEGS[i], o.skirt ? SKIN : PANTS, () => {
        p.lathe(wood ? [[0.078, 0.04], [0.078, 0.33]] : [[0.092, 0.06], [0.1, 0.16], [0.092, 0.18], [0.104, 0.2], [0.108, 0.33]], [s * 0.105, 0, 0], white, { seg: 12, ...paintwork })
        if (!wood) p.ball(0.1, [s * 0.112, HIP, 0], white, { seg: 12, ...paintwork })
      })
      part(LEGS[i], OWN, () => {
        p.box([0.19, 0.14, 0.29], [s * 0.105, 0, 0.04], o.shoes ?? '#6a4a3e', { b: 0.06, ...paintwork })
        if (!wood) p.box([0.2, 0.045, 0.3], [s * 0.105, 0, 0.04], '#fff6e6', { b: 0.02 }), p.cyl([0.042, 0.042, 0.03], [s * 0.21 + 0.015, HIP, 0], '#8f96ac', { seg: 10, rot: [0, 0, PI / 2], b: 0.01, rough: 0.3 })
      })
    })
    part(BODY, CLOTH, () => p.lathe(outline, [0, 0, 0], white, { seg: 20, ...paintwork }))
    part(BODY, PALE, () => p.ring(o.skirt ? [0.302, 0.02] : [0.238, 0.022], [0, o.skirt ? 0.205 : 0.3, 0], white, { seg: 20, sides: 6, ...paintwork }))
  }
  part(BODY, PALE, () => {
    if (o.stripes) for (const y of [0.43, 0.53]) p.ring([wide(y) + 0.002, 0.017], [0, y, 0], white, { seg: 22, sides: 5, ...paintwork })
    if (o.pocket) p.box([0.25, 0.13, 0.045], [0, 0.34, 0.222], white, { b: 0.02 })
    if (o.buttons) for (const y of [0.4, 0.5, 0.6]) p.ball([0.028, 0.028, 0.014], [0, y, wide(y)], white, { seg: 8 })
  })
  if (o.hood) part(BODY, PALE, () => (p.ring([0.175, 0.072], [0, 0.745, -0.02], white, { seg: 20, sides: 8, rough: 0.36 }), p.ball([0.19, 0.13, 0.1], [0, 0.7, -0.2], white, { seg: 12, rough: 0.36 })))
  if (o.scarf) part(BODY, TRIM, () => (p.ring([0.165, 0.07], [0, 0.74, 0], white, { seg: 20, sides: 8, rough: 1 }), p.box([0.11, 0.26, 0.05], [0.1, 0.46, wide(0.5) + 0.02], white, { b: 0.022, rot: [-0.3, 0, 0], rough: 1 })))
  if (!o.hood && !o.scarf) part(BODY, PALE, () => p.ring([0.115, 0.032], [0, 0.735, 0], white, { seg: 16, sides: 6, ...paintwork }))

  // Arms turn on a pin. They hang down, or hold something in front.
  both((s, i) => {
    const holds = i && (o.phone || o.light)
    part(ARMS[i], CLOTH, () => {
      p.rod([[s * 0.18, 0.655, 0], [s * (hand - 0.06), 0.53, holds ? 0.06 : 0.005], holds ? [s * 0.21, 0.49, 0.24] : [s * (hand - 0.01), 0.42, 0.02]], wood ? 0.06 : 0.068, white, { sides: 9, ...paintwork })
      if (!wood) p.ball(0.088, [s * 0.195, 0.655, 0], white, { seg: 12, ...paintwork })
    })
    part(ARMS[i], OWN, () => p.cyl([0.045, 0.045, 0.04], [s * (wood ? 0.245 : 0.285) + 0.02, 0.655, 0], wood ? '#c08a4e' : '#8f96ac', { seg: 10, rot: [0, 0, PI / 2], b: 0.012, rough: 0.35 }))
    part(ARMS[i], SKIN, () => p.ball(0.073, holds ? [s * 0.19, 0.5, 0.31] : [s * hand, 0.37, 0.03], white, { seg: 10, of: wood ? 'up' : 'plastic', rough: 0.45 }))
  })

  // A painted face, big enough to read from far above.
  part(HEAD, SKIN, () => {
    if (wood) return p.ball([0.35, 0.335, 0.35], [0, 1.05, 0], white, { seg: 22, of: 'up', rough: 0.45 })
    p.ball([0.36, 0.33, 0.34], [0, 1.04, 0], white, { seg: 20, rough: 0.4 })
    both((s) => p.ball([0.05, 0.07, 0.045], [s * 0.355, 1.02, 0], white, { seg: 9, rough: 0.4 }))
  })
  part(HEAD, OWN, () => {
    both((s) => {
      if (wood) return p.ball([0.043, 0.056, 0.014], [s * 0.125, 1.075, 0.328], '#1d1620', { seg: 10, rough: 0.3 }), p.ball([0.062, 0.042, 0.01], [s * 0.215, 0.965, 0.264], '#ee6a5a', { seg: 10, rot: [0, s * 0.69, 0] })
      p.ball([0.043, 0.068, 0.02], [s * 0.13, 1.06, 0.318], '#1d1620', { seg: 10, rough: 0.15 })
      p.ball(0.016, [s * 0.13 + 0.013, 1.09, 0.334], '#ffffff', { seg: 6 })
      p.ball([0.054, 0.033, 0.014], [s * 0.215, 0.965, 0.268], '#f08a78', { seg: 9, rot: [0, s * 0.65, 0] })
    })
    p.rod(wood ? [[-0.062, 0.968, 0.334], [0, 0.938, 0.334], [0.062, 0.968, 0.334]] : [[-0.045, 0.957, 0.322], [0, 0.938, 0.328], [0.045, 0.957, 0.322]], 0.013, '#7a2c22', { sides: 5 })
  })

  // Hair with a window cut out for the face, and what makes each head different.
  const wave = o.wave ?? 1, cap = wood ? { of: 'painted', rough: 0.42 } : { rough: 0.3 }
  const cut = (x, y, z) => 1 - Math.max(0, Math.min(1, Math.min((0.56 + Math.sin(x * 9 + wave) * 0.06 - y) * 7, (z - 0.12) * 7))) * 0.25
  part(HEAD, HAIR, () => {
    p.ball(wood ? [0.376, 0.358, 0.372] : [0.392, 0.367, 0.378], [0, 1.07, -0.03], white, { seg: 28, grow: cut, ...cap })
    if (o.tuft) {
      // A wave over the forehead, and one lock that never stays down.
      for (const [x, y, z, a, s] of [[0.13, 1.33, 0.2, -0.55, 1], [-0.1, 1.36, 0.18, 0.4, 1.1], [0.02, 1.41, 0.03, -0.1, 1.15]]) p.ball([0.17 * s, 0.085 * s, 0.14 * s], [x, y, z], white, { seg: 14, rot: [0.35, 0, a], ...cap })
      if (!wood) p.rod([[-0.02, 1.4, -0.08], [0.02, 1.52, -0.1], [0.1, 1.57, -0.07]], 0.034, white, { sides: 7, ...cap })
    }
    if (o.bob || o.long) p.ball(o.long ? [0.36, 0.43, 0.23] : [0.385, 0.29, 0.29], [0, o.long ? 0.87 : 0.97, o.long ? -0.17 : -0.1], white, { seg: 18, ...cap })
    if (o.bun) p.ball([0.15, 0.14, 0.15], [0, 1.47, -0.1], white, { seg: 14, ...cap })
    if (o.pony) p.ball([0.1, 0.22, 0.11], [0, 1.08, -0.47], white, { seg: 12, rot: [0.35, 0, 0], ...cap })
    // Curls are a ball of wool.
    if (o.curly) p.pompom(0.4, [0, 1.17, -0.16], white, { n: 210, long: 0.2 }), both((s) => p.pompom(0.2, [s * 0.3, 1.12, 0.02], white, { n: 80, long: 0.25 }))
  })
  if (o.bun || o.pony) part(HEAD, TRIM, () => (o.bun ? p.ring([0.1, 0.032], [0, 1.39, -0.08], white, { seg: 14, sides: 6 }) : p.ring([0.075, 0.032], [0, 1.2, -0.42], white, { seg: 14, sides: 6, rot: [1.1, 0, 0] })))
  if (o.glasses) part(HEAD, OWN, () => {
    both((s) => (p.ring([0.09, 0.016], [s * 0.13, 1.065, 0.356], '#3a2a3a', { seg: 18, sides: 5, rot: [PI / 2, 0, 0] }), p.rod([[s * 0.21, 1.08, 0.345], [s * 0.36, 1.09, 0.1]], 0.012, '#3a2a3a', { sides: 4 })))
    p.rod([[-0.045, 1.08, 0.36], [0.045, 1.08, 0.36]], 0.012, '#3a2a3a', { sides: 4 })
  })

  // Hats: a bottle top, a knitted one, the cup of an acorn, a button.
  const knit = { rough: 1 }
  if (o.hat === 'cap') part(HEAD, OWN, () => {
    const cup = { rot: [-0.16, 0, 0], of: 'wood', rough: 0.7 }
    p.lathe([[0.36, -0.02], [0.43, 0.02], [0.43, 0.1], [0.36, 0.23], [0.2, 0.33], [0, 0.36]], [0, 1.17, -0.04], '#8a5a30', { seg: 20, ...cup })
    p.at([0, 1.17, -0.04], [-0.16, 0, 0], () => {
      for (let i = 0; i < 40; i++) {
        const t = i / 40, a = i * 2.39996, out = 0.44 * Math.sin(0.25 + t * 1.32)
        p.ball([0.052, 0.03, 0.052], [Math.cos(a) * out, 0.37 - t * t * 0.34, Math.sin(a) * out], i % 2 ? '#a06c3a' : '#7a4c28', { seg: 6, rough: 0.7 })
      }
      p.rod([[0, 0.34, 0], [0.02, 0.44, 0.01], [0.06, 0.5, 0.02]], 0.028, '#5f3a20', { sides: 6, rough: 0.8 })
    })
  })
  if (o.hat === 'beanie') {
    part(HEAD, TRIM, () => (p.lathe([[0.4, 0], [0.4, 0.06], [0.36, 0.16], [0.25, 0.28], [0.12, 0.32], [0, 0.33]], [0, 1.16, -0.04], white, { seg: 20, rot: [-0.16, 0, 0], ...knit }), p.pompom(0.14, [0, 1.55, -0.11], white, { n: 60, long: 0.3 })))
    part(HEAD, PALE, () => p.ring([0.385, 0.06], [0, 1.17, -0.035], white, { seg: 24, sides: 8, rot: [-0.16, 0, 0], ...knit }))
  }
  if (o.hat === 'cook') part(HEAD, OWN, () => (p.lathe([[0.39, 0], [0.4, 0.03], [0.385, 0.14], [0.44, 0.2], [0.45, 0.28], [0.36, 0.37], [0.16, 0.42], [0, 0.43]], [0, 1.17, -0.04], '#fff8ec', { seg: 22, rot: [-0.16, 0, 0], ...paintwork }), p.ring([0.395, 0.022], [0, 1.23, -0.045], '#e2604c', { seg: 24, sides: 5, rot: [-0.16, 0, 0] })))
  if (o.hat === 'sun') part(HEAD, TRIM, () => p.at([0, 1.33, -0.06], [-0.2, 0.3, 0], () => button(p, [0, 0, 0], white, { r: 0.52 })))
  if (o.hat === 'helmet') part(HEAD, OWN, () => (p.lathe([[0.45, 0], [0.45, 0.04], [0.4, 0.06], [0.37, 0.2], [0.23, 0.32], [0, 0.35]], [0, 1.16, -0.03], gold, { seg: 24, rot: [-0.12, 0, 0], rough: 0.28 }), p.box([0.1, 0.09, 0.6], [0, 1.45, -0.05], gold, { b: 0.045, rot: [-0.12, 0, 0], rough: 0.28 })))
  if (o.headphones) part(HEAD, OWN, () => {
    p.ring([0.41, 0.035], [0, 1.05, -0.02], ink, { seg: 16, sides: 7, arc: PI, rot: [-PI / 2, 0, 0] })
    both((s) => p.cyl([0.12, 0.12, 0.1], [s * 0.4 + 0.05, 1.03, 0], '#e2604c', { seg: 16, rot: [0, 0, PI / 2], b: 0.035 }))
  })

  // What people wear on top and carry around.
  if (o.apron) part(BODY, OWN, () => (p.box([0.38, 0.36, 0.07], [0, 0.22, wide(0.36) - 0.035], cream, { b: 0.03, rot: [peg ? -0.2 : -0.05, 0, 0] }), p.box([0.2, 0.1, 0.03], [0, 0.32, wide(0.36) - 0.005], '#e2604c', { b: 0.014, rot: [peg ? -0.2 : 0, 0, 0] })))
  if (o.vest) part(BODY, OWN, () => {
    p.ring([wide(0.44) - 0.004, 0.034], [0, 0.44, 0], '#ff9a3c', { seg: 22, sides: 6 })
    p.ring([wide(0.44) + 0.022, 0.012], [0, 0.44, 0], '#fff0a0', { seg: 22, sides: 5, ...glow(0.4) })
    both((s) => p.box([0.06, 0.3, 0.03], [s * 0.11, 0.42, 0.21], '#ff9a3c', { b: 0.013, rot: [-0.18, 0, 0] }))
  })
  if (o.pack) part(BODY, OWN, () => {
    p.box([0.38, 0.42, 0.22], [0, 0.32, -0.33], o.pack, { b: 0.09 })
    p.box([0.28, 0.18, 0.08], [0, 0.35, -0.45], cream, { b: 0.035 })
    both((s) => p.rod([[s * 0.13, 0.72, -0.12], [s * 0.15, 0.7, 0.1], [s * 0.17, 0.5, 0.2], [s * 0.19, 0.36, 0.1]], 0.024, o.pack, { sides: 6 }))
  })
  if (o.strings) part(BODY, OWN, () => both((s) => p.rod([[s * 0.06, 0.7, 0.215], [s * 0.065, 0.58, 0.225], [s * 0.06, 0.5, 0.245]], 0.013, '#ffffff', { sides: 5 })))
  if (o.bag) part(ARMS[0], OWN, () => p.at([0.29 - hand, 0, 0], 0, () => (p.box([0.28, 0.26, 0.15], [-0.31, 0.07, 0.03], o.bag, { b: 0.04, of: 'card', rough: 0.8 }), p.rod([[-0.38, 0.3, 0.03], [-0.31, 0.38, 0.03], [-0.23, 0.3, 0.03]], 0.014, '#8a5a3e', { sides: 5 }))))
  if (o.phone) part(ARMS[1], OWN, () => (p.box([0.11, 0.18, 0.03], [0.19, 0.52, 0.38], ink, { b: 0.012, rot: [-0.7, 0, 0] }), p.box([0.09, 0.15, 0.01], [0.19, 0.54, 0.37], '#a8dcff', { b: 0, rot: [-0.7, 0, 0], ...glow(1.4) })))
  if (o.racket) part(ARMS[1], OWN, () => p.at([hand + 0.01, 0.36, 0.03], 0, () => racket(p, '#e2503f', -1)))
  if (o.balloon) part(BODY, OWN, () => (p.rod([[-hand, 0.4, 0.05], [-0.4, 1.2, 0], [-0.38, 1.85, -0.05]], 0.009, '#ffffff', { sides: 4 }), p.ball([0.24, 0.28, 0.24], [-0.38, 2.12, -0.05], o.balloon, { seg: 16, rough: 0.25 }), p.lathe([[0.04, 0], [0, 0.05]], [-0.38, 1.82, -0.05], o.balloon, { seg: 7 })))
  if (o.light) part(ARMS[1], OWN, () => {
    p.rod([[0.19, 0.42, 0.28], [0.21, 1.0, 0.52]], 0.018, '#8a5a3e', { sides: 6 })
    p.lathe([[0.06, -0.16], [0.14, -0.1], [0.165, 0], [0.14, 0.1], [0.06, 0.16]], [0.21, 0.8, 0.54], '#ffb347', { seg: 14, ...glow(1.5) })
    for (const y of [0.62, 0.94]) p.cyl([0.07, 0.07, 0.04], [0.21, y, 0.54], gold, { seg: 12, b: 0.015 })
  })
  part(KEY, OWN, () => p.at([0, BACK, 0.03 - (o.pack ? 0.46 : wide(BACK))], [-PI / 2, 0, 0], () => windKey(p, o.key ?? 0.74)))

  const g = p.geometry()
  g.setAttribute('role', new BufferAttribute(new Float32Array(role), 2))
  return g
}

const outfits = {
  hero: { plastic: true, hood: true, pocket: true, strings: true, tuft: true, shoes: '#e8503a', key: 1 },
  plain: { buttons: true, tuft: true },
  stripes: { stripes: true, wave: 3 },
  hoodie: { plastic: true, hood: true, pocket: true, tuft: true, wave: 5 },
  long: { long: true, skirt: true },
  bob: { bob: true, skirt: true, scarf: true, wave: 4 },
  bun: { bun: true, skirt: true, buttons: true },
  curly: { curly: true, stripes: true },
  pony: { pony: true, stripes: true },
  glasses: { glasses: true, buttons: true, wave: 2 },
  beanie: { hat: 'beanie', scarf: true, bag: cream },
  cap: { hat: 'cap', stripes: true },
  sun: { hat: 'sun', skirt: true, bob: true },
  pack: { plastic: true, pack: '#5fb0a8', tuft: true, scarf: true },
  phone: { plastic: true, phone: true, long: true, hood: true },
  headphones: { plastic: true, headphones: true, hood: true, pocket: true },
  helmet: { plastic: true, hat: 'helmet', vest: true },
  racket: { plastic: true, racket: true, stripes: true, tuft: true, shoes: '#f4f0f8' },
  seller: { hat: 'cook', apron: true },
  balloon: { balloon: '#f0645a', bob: true, skirt: true },
  light: { light: true, bun: true, skirt: true },
}

// act: how far into a step, how fast, how much the legs point forward (sitting), and what the arms do:
// 0 to 1 is talking with one hand, 1.5 swings a racket, 2 climbs a wall.
const joint = `float bend = 0.0, joint = 0.0, stride = sin(act.x) * act.y;
  float climb = step(1.75, act.w), swing = step(1.25, act.w) - climb, chat = act.w * (1.0 - climb - swing), reach = sin(wind * 1.7 + act.x);
  bool key = role.x > 5.5;
  if (key) bend = wind * 1.5 + act.x * 1.2;
  else if (role.x > 4.5) joint = 0.66, bend = stride * 0.75 - act.z * 0.5 - chat * (0.95 + 0.4 * sin(wind * 4.0 + act.x)) - swing * (1.9 + 0.85 * sin(wind * 2.6 + act.x)) - climb * (2.5 + 0.3 * reach);
  else if (role.x > 3.5) joint = 0.66, bend = -stride * 0.75 - act.z * 0.5 - swing * 0.6 - climb * (2.4 - 0.3 * reach);
  else if (role.x > 2.5) joint = ${HIP}, bend = -stride * 0.85 - act.z * 1.45 + swing * 0.3 - climb * (0.5 - 0.35 * reach);
  else if (role.x > 1.5) joint = ${HIP}, bend = stride * 0.85 - act.z * 1.45 - swing * 0.35 - climb * (0.5 + 0.35 * reach);
  else if (role.x > 0.5) joint = 0.76, bend = sin(wind * 1.3 + act.x) * 0.05 + chat * 0.09 * sin(wind * 5.0 + act.x) - climb * 0.25;
  float co = cos(bend), si = sin(bend);`
const turned = (v, a, b) => `${v}.${a}${b} = vec2(${v}.${a} * co - ${v}.${b} * si, ${v}.${a} * si + ${v}.${b} * co);`
// Then the whole toy rocks from one side of its foot to the other, and hops in between.
const move = (rock, hop) => `if (key) { transformed.y -= ${BACK}; ${turned('transformed', 'x', 'y')} transformed.y += ${BACK}; }
  else { transformed.y -= joint; ${turned('transformed', 'y', 'z')} transformed.y += joint; }
  float tilt = stride * ${rock.toFixed(3)} + sin(wind * 1.9 + act.x * 2.0) * 0.012 + chat * 0.03 * sin(wind * 4.4 + act.x);
  transformed.xy = vec2(transformed.x * cos(tilt) - transformed.y * sin(tilt), transformed.x * sin(tilt) + transformed.y * cos(tilt));
  transformed.y += abs(cos(act.x)) * act.y * ${hop.toFixed(3)} + abs(sin(tilt)) * 0.28;`
const dyes = ['cloth', 'pants', 'skin', 'hair', 'trim']
const pose = (name, ...how) => ({
  name,
  lit: 0.62,
  pars: `attribute vec2 role;\nattribute vec4 act;\nattribute vec3 ${dyes};`,
  color: 'vColor.rgb *= role.y < 0.5 ? vec3(1.0) : role.y < 1.5 ? cloth : role.y < 2.5 ? mix(cloth, vec3(1.0), 0.4) : role.y < 3.5 ? pants : role.y < 4.5 ? skin : role.y < 5.5 ? hair : trim;',
  normal: `${joint}\nif (key) { ${turned('objectNormal', 'x', 'y')} } else { ${turned('objectNormal', 'y', 'z')} }`,
  vertex: move(...how),
})
const poses = { peg: pose('peg', 0.17, 0.17), legs: pose('legs', 0.07, 0.07) }

const colours = {
  cloth: ['#e2503f', '#3f7fd0', '#f0b43c', '#4fa868', '#f08aa8', '#3fa8a8', '#8a62c8', '#f07f3a', '#f4e6cc', '#4f62c0'],
  pants: ['#3f4a6e', '#6a5058', '#5a6696', '#3f6a5a', '#8a5a3a'],
  skin: ['#f8d0ac', '#f0c096', '#dfa478', '#c08455', '#96603c', '#f6c8a4'],
  wood: ['#f4d3a2', '#eec084', '#d8a468', '#b98049', '#8f5c36', '#f0c894'], // maple, beech, oak, cherry, walnut
  hair: ['#5a382c', '#7a4a34', '#3a2c38', '#94623a', '#d09450', '#a49caa', '#4a3040'],
  trim: ['#fff1dc', '#f0b43c', '#e2604c', '#4f86c8', '#6fb07a', '#f09ab0'],
}
const anyone = ['plain', 'stripes', 'hoodie', 'long', 'bob', 'bun', 'curly', 'pony', 'glasses', 'beanie', 'cap', 'sun', 'pack', 'phone']

const shown = (p) => !p.room || p.room.always || p.room.gone > 0

export class Crowd {
  people = []

  // {x, z, turn} and maybe: outfit, size, sit (how high the seat is), talk, track + gone (walks along it), behind (keeps up with somebody), say, room (is only there while it is open).
  add(who) {
    const outfit = who.outfit ?? anyone[this.people.length % anyone.length]
    const person = {
      outfit, turn: 0, size: who.kid ? 0.78 : 0.98 + r() * 0.1, talk: 0, phase: r() * 6.28, pace: 0, stay: 0, v: 0.85, side: 0, way: 1,
      ...Object.fromEntries(dyes.map((dye) => [dye, pick(colours[dye === 'skin' && !outfits[outfit].plastic ? 'wood' : dye])])), ...who,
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
    for (const p of this.people) {
      // A wooden doll that sits, climbs or plays needs legs. The others stand on one wide foot.
      p.peg = !outfits[p.outfit].plastic && p.sit === undefined && p.talk <= 1
      ;(groups[p.outfit + p.peg] ??= []).push(p)
    }
    this.groups = Object.values(groups).map((all) => {
      const [{ outfit, peg }] = all, g = figure(outfits[outfit], peg), pose = poses[peg ? 'peg' : 'legs']
      for (const [key, size] of [...dyes.map((dye) => [dye, 3]), ['act', 4]]) g.setAttribute(key, new InstancedBufferAttribute(new Float32Array(all.length * size), size))
      const mesh = new InstancedMesh(g, paint({ pose }), all.length)
      const depth = (mesh.customDepthMaterial = new MeshDepthMaterial())
      depth.onBeforeCompile = (s) => {
        s.uniforms.wind = wind
        s.vertexShader = `uniform float wind;\nattribute vec2 role;\nattribute vec4 act;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\n${joint}\n${pose.vertex}`)
      }
      depth.customProgramCacheKey = () => pose.name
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
