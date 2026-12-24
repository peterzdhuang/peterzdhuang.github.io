// The market street between the home and the row houses: paving, stalls, a food truck, tables, light strings, and all the people.
import { cafe } from './cafe.js'
import { home } from './home.js'
import { cream, darkWood, glow, gold, lantern, leaf, parasol, plant, pole, post, solid, spotOf, stall, wire, wood } from './kit.js'
import { lamp } from './lamps.js'
import { facing, pick, r, track } from './people.js'
import { toSolid } from './world.js'

const PI = Math.PI

export function market(p, { paving, strip, lanterns }) {
  const seats = []
  // Paving over the old road and the yard behind it.
  p.slab([13.5, 0.14, 8.0, 0.5], [-7.5, -0.125, 5.75], paving, { rough: 0.9, b: 0.02 })
  for (const z of [2.45, 4.75]) p.box([13.1, 0.012, 0.16], [-7.5, 0.012, z], strip, { b: 0, rough: 0.7 })
  for (let i = 0; i < 16; i++) p.box([0.12, 0.012, 2.2], [-13.4 + i * 0.79, 0.011, 3.6], strip, { b: 0, rough: 0.7 })
  for (const x of [-14.0, -1.0]) for (let i = 0; i < 4; i++) p.cyl([0.09, 0.08, 0.46], [x, 0, 2.35 + i * 1.0], '#4a4f55', { seg: 8 }), p.cyl([0.085, 0.085, 0.07], [x, 0.36, 2.35 + i * 1.0], cream, { seg: 8, b: 0 }), post(p, x, 2.35 + i * 1.0, 0.1)

  // Stalls. All of them open towards the camera.
  stall(p, -8.7, 1.5, 0, { sells: 'flowers', tones: ['#4f8a5a', cream], w: 1.7 })
  stall(p, -2.15, 1.5, 0, { sells: 'lights', tones: ['#c8432f', '#e8b04a'], w: 1.8 })
  stall(p, -10.6, 5.05, 0, { sells: 'buns', tones: ['#2f6f8a', cream] })
  stall(p, -8.2, 5.05, 0, { sells: 'fruit', tones: ['#d98a2f', cream] })
  stall(p, -3.5, 5.05, 0, { sells: 'books', tones: ['#7a4a86', cream] })
  stall(p, -1.95, 6.9, PI / 2, { sells: 'pots', tones: ['#3f7f7a', cream], w: 1.7 })
  // Steam baskets, crates and barrels around them.
  for (const [x, z, t] of [[-9.35, 5.3, 0.3], [-9.3, 5.0, 0.1], [-2.35, 5.2, 0.5], [-1.0, 1.5, 0.2], [-7.55, 1.35, 0.4]]) {
    p.box([0.42, 0.3, 0.36], [x, 0, z], '#a9713f', { b: 0.02, turn: t })
    for (let k = 0; k < 5; k++) p.ball(0.08, [x + Math.cos(k * 1.3) * 0.1, 0.32, z + Math.sin(k * 1.3) * 0.09], ['#e0632c', '#7f9f3f', '#e8b437'][k % 3], { seg: 5 })
    post(p, x, z, 0.22)
  }
  for (const [x, z] of [[-11.8, 5.15], [-6.95, 5.35]]) p.cyl([0.2, 0.2, 0.5], [x, 0, z], wood, { seg: 10 }), p.cyl([0.21, 0.21, 0.05], [x, 0.36, z], '#4a4f55', { seg: 10, b: 0 }), post(p, x, z, 0.21)

  // Food truck with its hatch open to the east.
  p.at([-13.0, 0, 7.5], PI / 2, () => {
    for (const x of [-0.95, 0.85]) for (const s of [-1, 1]) p.cyl([0.24, 0.24, 0.16], [x, 0.24, s * 0.62 - 0.08], '#22242a', { seg: 12, rot: [PI / 2, 0, 0] })
    p.box([2.9, 1.25, 1.35], [-0.05, 0.26, 0], '#e9b23c', { b: 0.08 })
    p.box([2.94, 0.3, 1.39], [-0.05, 0.26, 0], cream, { b: 0.05 })
    p.box([0.5, 0.75, 1.2], [1.55, 0.26, 0], '#e9b23c', { b: 0.1 })
    p.box([0.04, 0.36, 1.0], [1.44, 1.05, 0], '#27313d', { b: 0, rough: 0.05 })
    p.box([1.5, 0.62, 0.05], [-0.35, 0.82, 0.68], '#ffdc9a', { b: 0, ...glow(0.9) })
    p.box([1.6, 0.05, 0.3], [-0.35, 0.78, 0.82], '#d8d2c6', { b: 0.01 })
    for (let i = 0; i < 6; i++) p.box([0.28, 0.03, 0.62], [-1.05 + i * 0.28, 1.6, 0.95], i % 2 ? cream : '#c8432f', { b: 0, rot: [0.3, 0, 0] })
    for (let i = 0; i < 3; i++) p.cyl([0.05, 0.06, 0.12], [-0.8 + i * 0.4, 0.83, 0.84], [cream, '#c8432f', gold][i], { seg: 7, b: 0 })
    p.cyl([0.14, 0.14, 0.2], [-0.9, 1.5, -0.2], '#b9b4aa', { seg: 9 })
    p.box([0.7, 0.42, 0.05], [0.95, 0.85, 0.69], '#26302c', { b: 0.01 })
    for (let i = 0; i < 3; i++) p.box([0.45 - (i % 2) * 0.12, 0.04, 0.02], [0.92, 1.14 - i * 0.11, 0.72], i ? cream : gold, { b: 0 })
    const at = spotOf(p, -0.35, 1.35, 1.2)
    lamp(at.x, at.y, at.z, { power: 1.25, reach: 3.2, size: 0.1 })
    solid(p, 0, 0, 3.2, 1.5)
  })

  // Tables: in front of the cafe, and along the row houses.
  for (const [x, z, tone, n, t] of [[-13.05, 1.45, '#c8432f', 3, 0.4], [-10.3, 8.4, '#e0952a', 4, 0.2], [-7.7, 8.7, '#c8432f', 3, 0.9], [-4.7, 8.5, '#2f7f8a', 4, 0.5]]) seats.push(...parasol(p, x, z, tone, { n, turn: t }))
  // A long bench around a planter in the middle.
  p.box([2.3, 0.34, 0.9], [-5.6, 0, 6.6], '#b9ac94', { b: 0.04 })
  p.box([1.7, 0.12, 0.4], [-5.6, 0.34, 6.6], '#5b3d25', { b: 0, rough: 1 })
  for (const x of [-0.6, -0.2, 0.2, 0.6]) p.ball([0.26, 0.24, 0.22], [-5.6 + x, 0.52, 6.6], leaf, { seg: 8, tip: '#94ad52', rough: 1 })
  solid(p, -5.6, 6.6, 2.3, 0.9)
  for (const [x, s, w] of [[-6.4, 1, 0], [-5.9, 1, 0.1], [-4.9, 1, -0.1], [-6.0, -1, 0], [-5.0, -1, 0.2]]) seats.push([x, 6.6 + s * 0.36, (s > 0 ? 0 : PI) + w])

  // Poles with strings of lights and lanterns, zigzag over the street.
  const north = [-10.05, -6.95, -3.85, -0.95].map((x) => [x, 2.95, 2.35]), south = [-11.95, -8.95, -6.0, -2.9].map((x) => [x, 3.1, 7.35])
  for (const [x, , z] of [...north, ...south]) pole(p, x, z, 2.95)
  const zig = [south[0], north[0], south[1], north[1], south[2], north[2], south[3], north[3]]
  for (let i = 0; i < zig.length - 1; i++) wire(p, zig[i], zig[i + 1], lanterns && i % 2 ? { kind: 'lantern', n: 5, tones: ['#e2341f', '#f0952a'], sag: 0.35 } : { n: 9 })
  wire(p, north[0], [-13.9, 2.7, 0.6], { n: 7 })
  wire(p, [-6.95, 2.95, 2.35], [-3.85, 2.95, 2.35], lanterns ? { kind: 'lantern', n: 5, tones: ['#e2341f'], sag: 0.3 } : { n: 7 })

  // The big lamp of the street: a paper shuttlecock on a pole.
  p.at([-5.6, 0, 6.6], 0, () => {
    p.cyl([0.07, 0.05, 1.5], [0, 0.3, 0], darkWood, { seg: 8 })
    p.ball([0.21, 0.19, 0.21], [0, 1.86, 0], cream, { seg: 12 })
    p.cyl([0.2, 0.2, 0.08], [0, 1.92, 0], '#c8432f', { seg: 12, b: 0.01 })
    p.lathe([[0.16, 2.0], [0.5, 2.72], [0, 2.74]], [0, 0, 0], '#ffc46a', { seg: 14, ...glow(0.9) })
    for (let i = 0; i < 14; i++) p.at([0, 1.98, 0], (i / 14) * PI * 2, () => p.prism([[-0.045, 0], [0.045, 0], [0.12, 0.74], [0.08, 0.92], [0, 0.98], [-0.08, 0.92], [-0.12, 0.74]], 0.014, [0, 0, 0.18], '#ffe2b0', { rot: [0.44, 0, 0], b: 0, ...glow(0.5) }))
    for (const [y, w] of [[2.24, 0.33], [2.5, 0.46]]) p.ring([w, 0.02], [0, y, 0], '#c8432f', { seg: 20, sides: 4 })
  })
  lamp(-5.6, 2.5, 6.6, { power: 1.3, reach: 4.2, size: 0.32 })

  // Tall posts with three lanterns under each other, for the big night.
  if (lanterns)
    for (const [x, z] of [[-12.3, 2.25], [-1.35, 5.75], [-9.1, 6.35], [-4.0, 9.35], [-11.6, 9.0]]) {
      pole(p, x, z, 3.3)
      p.box([0.62, 0.05, 0.05], [x, 3.2, z], darkWood, { b: 0.01 })
      for (const s of [-0.29, 0.29]) for (let k = 0; k < 3; k++) lantern(p, x + s, 2.92 - k * 0.46, z, { r: 0.2, tone: ['#e2341f', '#f0952a'][(k + (s > 0)) % 2], cord: 0.06, power: 0.2, reach: 3 })
    }

  // Boards, bikes and pots.
  for (const [x, z, t] of [[-10.15, 1.15, 0.4], [-11.95, 7.05, 1.2], [-4.45, 5.5, 0.2]])
    p.at([x, 0, z], t, () => {
      for (const s of [-1, 1]) p.box([0.42, 0.62, 0.03], [0, 0, s * 0.1], darkWood, { b: 0, rot: [-s * 0.16, 0, 0] })
      for (let k = 0; k < 3; k++) p.box([0.26 - (k % 2) * 0.08, 0.035, 0.012], [0, 0.46 - k * 0.11, 0.075 + k * 0.018], k ? cream : gold, { b: 0 })
    })
  const bike = (x, z, t, c) =>
    p.at([x, 0, z], t, () => {
      for (const s of [-0.33, 0.33]) p.ring([0.2, 0.022], [s, 0.22, 0], '#22242a', { seg: 14, sides: 4, rot: [PI / 2, 0, 0] })
      for (const line of [[[-0.33, 0.22, 0], [-0.08, 0.25, 0], [0.24, 0.52, 0], [-0.14, 0.5, 0], [-0.33, 0.22, 0]], [[0.33, 0.22, 0], [0.22, 0.62, 0]], [[-0.08, 0.25, 0], [-0.17, 0.62, 0]]]) p.rod(line, 0.018, c, { sides: 4 })
      p.rod([[0.2, 0.62, -0.14], [0.22, 0.64, 0], [0.2, 0.62, 0.14]], 0.016, '#22242a', { sides: 4 })
      p.box([0.2, 0.04, 0.09], [-0.18, 0.62, 0], '#22242a', { b: 0.01 })
      p.box([0.2, 0.15, 0.2], [0.34, 0.46, 0], '#b98b58', { b: 0 })
    })
  bike(-9.95, 0.75, 1.4, '#c8432f')
  bike(-9.7, 0.75, 1.35, '#2f7f8a')
  bike(-1.35, 8.9, 0.2, '#4f8a5a')
  for (const [x, z, s] of [[-6.95, 1.95, 1.2], [-3.85, 1.95, 1.2], [-13.7, 5.6, 1.5], [-1.2, 9.2, 1.5], [-13.5, 9.3, 1.6], [-6.2, 9.3, 1.4]]) plant(p, x, 0, z, { size: s, pot: s > 1.3 ? '#8d8372' : '#b4552f' })
  return seats
}

// Lines for people on the street. Small talk, and hints about where to go.
const talk = {
  home: ['Peter lives behind the red gate. Go on in, the roof does not mind.', 'Up the steps and through the yard. The tea is always warm.'],
  market: [
    'Try the buns. I came for one and stayed for five.',
    'First time at the market? Follow the lanterns, you cannot get lost.',
    'The big blue tower is Confluent. Somebody breaks things there on purpose.',
    'See the crane? That is PCL. They build big things.',
    'The library made of giant books is down the front street.',
    'That mast on the brick roof is Audio Jev. Say one word and it guesses.',
    'I only came to look at the lamps. That was an hour ago.',
    'The watch shop is just across the road. Bring small screws.',
    'My feet hurt. Best market in weeks.',
    'See the big shuttlecock lamp? Somebody here really likes badminton.',
  ],
  sell: ['Fresh today! Well, freshly painted.', 'Everything here is handmade. Look closely, you can see the brush.', 'Take your time. I am glued down anyway.'],
  cafe: ['One flat white for the person in the hoodie?'],
}
const greeter = { x: -5.2, z: 2.25, turn: 0.2, outfit: 'light', say: talk.home[0], cloth: '#c8432f' }

// density: 1 is a full market. roof: the room under the cafe's roof.
export function people(crowd, seats, { density, roof }) {
  const some = (k = density) => r() < k
  const stand = (x, z, turn, o = {}) => toSolid(x, z) > 0.2 && crowd.people.every((p) => Math.hypot(p.x - x, p.z - z) > 0.42) && crowd.add({ x, z, turn, say: pick(talk.market), ...o })
  crowd.add(greeter)

  // Sellers behind their stalls, and buyers in front.
  for (const [x, z, t] of [[-8.7, 1.5, 0], [-2.15, 1.5, 0], [-10.6, 5.05, 0], [-8.2, 5.05, 0], [-3.5, 5.05, 0], [-1.95, 6.9, PI / 2]]) {
    const [s, c] = [Math.sin(t), Math.cos(t)]
    crowd.add({ x: x - s * 0.5, z: z - c * 0.5, turn: t, outfit: 'seller', say: pick(talk.sell), soft: true, talk: 0.5 })
    for (const k of [-0.62, 0.02, 0.6]) if (some(0.35 + density * 0.6)) stand(x + s * (0.95 + r() * 0.2) + c * k, z + c * (0.95 + r() * 0.2) - s * k, t + PI + (r() - 0.5) * 0.5, { talk: r() < 0.4 ? 1 : 0, kid: r() < 0.15 })
  }
  crowd.add({ x: -12.95, z: 7.85, y: 0.3, turn: PI / 2, outfit: 'seller', say: 'One portion, extra crispy. Careful, the blur makes it look hotter.', soft: true })
  for (const z of [7.3, 7.85, 8.35]) if (some()) stand(-11.55 + r() * 0.2, z, -PI / 2, {})

  // Friends in small circles.
  for (const [x, z, n] of [[-12.6, 3.3, 3], [-9.5, 3.55, 3], [-8.2, 2.7, 2], [-3.0, 3.1, 3], [-1.7, 4.2, 2], [-4.9, 3.9, 2], [-6.9, 6.35, 3], [-4.0, 7.0, 2], [-9.4, 7.3, 3], [-12.7, 5.0, 2], [-2.9, 8.9, 3], [-10.9, 2.3, 2]]) {
    if (!some(density + 0.1)) continue
    const a = r() * 6
    for (let i = 0; i < n; i++) {
      const b = a + (i / n) * PI * 2, spot = [x + Math.sin(b) * 0.42, z + Math.cos(b) * 0.42]
      stand(...spot, facing(spot, [x, z]), { talk: i ? 0 : 1, kid: n > 2 && i === 2 && r() < 0.5, ...(n > 2 && i === 1 && r() < 0.4 ? { outfit: 'balloon' } : {}) })
    }
  }
  // At the tables.
  for (const [x, z, turn] of seats) if (some(0.25 + density * 0.6)) crowd.add({ x, z, turn, sit: 0.38, talk: r() < 0.35 ? 1 : 0, say: pick(talk.market) })
  // Tea at home, and on the cafe's roof.
  const X = home.x
  for (const [x, z, t, s] of [[X - 0.15, -5.55, PI / 2, home.hall], [X + 2.15, -5.55, -PI / 2, home.hall], [X + 1.75, -1.05, PI / 2, home.yard], [X + 3.45, -1.05, -PI / 2, home.yard]])
    crowd.add({ x, z, y: s, turn: t, sit: 0.39, talk: t > 0 ? 1 : 0, say: s === home.hall ? 'Tea? Sit down. The roof is only off so people can look in.' : 'The blossom never falls. It is glued on very well.', outfit: pick(['plain', 'bun', 'long']) })
  crowd.add({ x: cafe.x - 0.35, z: -4.85, turn: 0, outfit: 'seller', say: talk.cafe[0], soft: true, y: 0.12 })
  for (const [x, z, t] of [[1.45, -0.15, 0.3], [0.7, -0.1, -0.2], [0.2, -2.6, 1.8], [0.85, -2.3, -1.4], [1.5, -3.6, 1.5]]) crowd.add({ x: cafe.x + x, z, y: cafe.roof + 0.12, turn: t, soft: true, roof, talk: r() < 0.5 ? 1 : 0 })

  // Strollers. They go around the stalls, up and down the street, and along the next blocks.
  const loop = (points, n, o = {}) => {
    const way = track(points)
    for (let i = 0; i < n; i++) crowd.add({ track: way, gone: ((i + r() * 0.6) / n) * way.long, way: r() < 0.5 ? 1 : -1, say: pick(talk.market), ...o })
  }
  loop([[-13.5, 2.85], [-1.5, 2.85], [-1.5, 4.0], [-13.5, 4.0]], Math.round(16 * density))
  loop([[-13.3, 3.9], [-6.0, 3.9], [-6.0, 5.9], [-11.9, 6.2], [-12.4, 5.9]], Math.round(8 * density))
  loop([[-6.1, 3.7], [-1.4, 3.7], [-1.0, 5.9], [-3.4, 6.35], [-7.2, 7.5], [-7.2, 5.8]], Math.round(9 * density))
  for (const [w, e, n, s] of [[3.0, 10.7, -7.5, 1.45], [-29, -18.2, -7.5, 1.45], [3.0, 10.7, 6.2, 15.2], [-13.4, -1.6, 10.2, 15.2], [-29, -18.2, 6.2, 15.2], [17.4, 24.9, -7.5, 1.45]])
    loop([[w, n], [e, n], [e, s], [w, s]], Math.round(9 * density), { side: (r() - 0.5) * 0.4 })
}
