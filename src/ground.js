// What the city stands on: roads, sidewalks, lawns and the river, all on a thick wooden board on a table.
import { Mesh } from 'three'
import { mood, paint } from './look.js'
import { Parts, random } from './shapes.js'
import { blocks, curb, edges, half, lane, plan, river, streets, walk } from './world.js'

const line = '#fbf3df', grass = '#86a04a', stone = '#c4b79f'
const paving = { rough: 0.9, b: 0.03 }
const flock = { rough: 1, b: 0.03 }
const [quayWest, quayEast] = [river.x - river.half, river.x + river.half]
const table = -2.4 // how far below the sidewalks it is

// A lawn, a square or a building plot, by its west, east, north and south side.
const plot = (p, [x0, x1, z0, z1], color, o = flock, high = 0.06) => p.slab([x1 - x0, high, z1 - z0, 0.35], [(x0 + x1) / 2, 0, (z0 + z1) / 2], color, o)

function roads(p) {
  const y = -curb + 0.006
  const clear = (v, list) => list.every((c) => Math.abs(v - c) > lane + 1.9)
  for (const z of streets.across) for (let x = -half.x + 0.7; x < 25; x += 1.7) if (clear(x, streets.down)) p.mark(0.85, 0.1, [x, y, z], line)
  for (const x of streets.down) for (let z = -half.z + 0.7; z < 15; z += 1.7) if (clear(z, streets.across)) p.mark(0.1, 0.85, [x, y, z], line)
  // Crosswalks on every arm of every crossing.
  for (const x of streets.down)
    for (const z of streets.across)
      for (const s of [-1, 1])
        for (let i = -2; i <= 2; i++) {
          if (x + s * 2 < 28) p.mark(1.15, 0.32, [x + s * (lane + 0.85), y, z + i * 0.58], line)
          if (z + s * 2 < 19) p.mark(0.32, 1.15, [x + i * 0.58, y, z + s * (lane + 0.85)], line)
        }
}

function land(p) {
  const { asphalt, concrete } = mood
  // The soil you see along the cut edge of the model, the road on top of it, and the city blocks on the road.
  for (const [x0, x1] of [[-half.x, quayWest], [quayEast, half.x]]) {
    const [x, w] = [(x0 + x1) / 2, x1 - x0]
    p.box([w, 0.9, half.z * 2], [x, -1.2, 0], '#6d4a31', { b: 0.03, rough: 1 })
    p.box([w, 0.24, half.z * 2], [x, -curb - 0.24, 0], asphalt, { b: 0.03, rough: 0.7 })
  }
  for (const [x0, x1, z0, z1] of [...blocks, ...edges]) p.slab([x1 - x0, 0.2, z1 - z0, Math.min(0.9, (x1 - x0) / 3, (z1 - z0) / 3)], [(x0 + x1) / 2, -0.2, (z0 + z1) / 2], concrete, paving)
  roads(p)

  // The campus quad: a lawn with paths that meet in the middle.
  for (const s of [-1, 1]) {
    plot(p, s < 0 ? [-29.4, -24.3, -2.2, 0.9] : [-22.9, -17.9, -2.2, 0.9], grass)
    plot(p, s < 0 ? [-29.4, -28.2, -7.6, -2.6] : [-19.1, -17.9, -7.6, -2.6], grass)
  }
  // The building site.
  plot(p, [-13.6, -1.4, -20.6, -12.7], '#b98d5c')
  // The river park, and back yards behind the street fronts.
  plot(p, [2.9, 6.1, 6.1, 14.7], grass)
  plot(p, [7.4, 11, 6.1, 14.7], grass)
  plot(p, [2.8, 11, -20.6, -18.2], grass)
  plot(p, [17.1, 25.1, -20.6, -18.4], grass)
  if (!plan.market) plot(p, [-13.6, -1.4, 6, 9.6], grass)
  plot(p, [-29.4, -17.9, 6, 9.4], grass)
  plot(p, [17.1, 25.1, 6, 8.8], grass)
  plot(p, [2.8, 11, -7.7, -4.2], grass)
  plot(p, [17.1, 25.1, -7.7, -3.8], grass)
  plot(p, [-29.4, -17.9, -20.6, -18], grass)
  // Low green strips along the front of the board.
  for (const [x0, x1] of [[-29.4, -20], [-18.6, -10], [-5, 3.4], [5, 11], [17, 23], [24.6, 29.4]]) plot(p, [x0, x1, 19.95, 20.7], grass)

  // Stone walls along the river, and the three bridges.
  for (const s of [-1, 1]) {
    p.box([0.45, 1, half.z * 2], [river.x + s * (river.half - 0.18), -1.2, 0], stone, { b: 0.05, rough: 0.8 })
    let from = -half.z
    for (const z of [...streets.across, 99]) {
      const to = Math.min(z - lane - walk, half.z)
      if (to > from) p.box([0.34, 0.6, to - from], [river.x + s * (river.half - 0.1), -0.26, (from + to) / 2], '#e3d9c4', { b: 0.06, rough: 0.8 })
      from = z + lane + walk
    }
  }
  for (const z of streets.across) {
    const long = river.half * 2 + 0.2
    p.box([long, 0.3, lane * 2], [river.x, -curb - 0.3, z], asphalt, { b: 0.02, rough: 0.7 })
    for (const s of [-1, 1]) {
      const side = z + s * (lane + walk / 2)
      if (side > half.z) continue
      p.box([long, 0.36, walk], [river.x, -0.36, side], concrete, paving)
      const rail = z + s * (lane + walk - 0.1)
      p.box([long + 0.2, 0.12, 0.24], [river.x, 0.42, rail], '#e3d9c4', { b: 0.04, rough: 0.8 })
      p.box([long, 0.5, 0.12], [river.x, -0.05, rail], stone, { b: 0.03, rough: 0.8 })
      for (const x of [-2.5, 0, 2.5]) p.box([0.3, 0.72, 0.3], [river.x + x, -0.05, rail], '#e3d9c4', { b: 0.05, rough: 0.8 })
    }
    for (const x of [-0.9, 0.9]) p.box([0.4, 0.9, lane * 2 + walk], [river.x + x, -1.2, z], stone, { b: 0.05, rough: 0.8 })
  }
}

function water(p) {
  p.box([river.half * 2 - 0.5, 0.55, half.z * 2 - 0.02], [river.x, -1.25, 0], '#2f8794', { rough: 0.02, b: 0.03 })
  const r = random(3)
  // Pale ripples, painted on.
  for (let i = 0; i < 46; i++) p.mark(0.05 + r() * 0.07, 0.6 + r() * 1.5, [river.x + (r() - 0.5) * 3.9, -0.695, (r() - 0.5) * 40], '#7fc3c4', { rough: 0.02 })
  // Two little boats.
  for (const [x, z, turn, tone] of [[13.3, -5.4, 0.15, '#d8512f'], [14.7, 10.6, 3.3, '#f1e6cf']])
    p.at([x, -0.72, z], turn, () => {
      p.prism([[-0.52, 0.42], [-0.36, 0], [0.36, 0], [0.52, 0.42]], 1.7, [0, 0, -0.2], tone, { b: 0.05 })
      p.prism([[-0.5, 0.42], [-0.5, 0.36], [0.5, 0.36], [0, 0.8]], 0.05, [0, 0, 0.7], tone, { b: 0.02 })
      p.cyl([0.5, 0.06, 0.8], [0, 0.18, 0.62], tone, { seg: 12, rot: [Math.PI / 2, 0, 0] })
      p.box([0.76, 0.06, 1.4], [0, 0.4, -0.2], '#b9854e', { b: 0.02 })
      p.box([0.6, 0.42, 0.6], [0, 0.44, -0.35], '#fbf3df', { b: 0.05 })
      p.box([0.68, 0.08, 0.72], [0, 0.86, -0.35], tone === '#d8512f' ? '#2f6f8f' : '#d8512f', { b: 0.03 })
    })
}

// Things left on the table by whoever paints the model. They show how small the city is.
function tools(p) {
  const lying = (x, z, turn, fn) => p.at([x, table, z], turn, fn)
  lying(-13.5, 25.7, 0.06, () => {
    const along = { rot: [0, 0, -Math.PI / 2], seg: 6, b: 0.02 }
    p.cyl([0.62, 0.62, 13], [0, 0.6, 0], '#e8a81f', along)
    p.cyl([0.62, 0.17, 1.7], [13, 0.6, 0], '#e9c99a', { ...along, seg: 18 })
    p.cyl([0.18, 0.02, 0.5], [14.65, 0.6, 0], '#33312f', { ...along, seg: 12 })
    p.cyl([0.66, 0.66, 1], [-1, 0.6, 0], '#b9bcc0', { ...along, seg: 20 })
    p.cyl([0.6, 0.55, 1.1], [-2.1, 0.6, 0], '#d9706a', { ...along, seg: 20 })
  })
  const pot = (x, z, tone) =>
    lying(x, z, 0, () => {
      p.cyl([1.9, 1.9, 2.5], [0, 0, 0], '#efe6d6', { seg: 32, b: 0.12 })
      p.cyl([1.93, 1.93, 1.2], [0, 0.6, 0], tone, { seg: 32, b: 0.03 })
      p.cyl([1.65, 1.65, 0.1], [0, 2.46, 0], tone, { seg: 32, b: 0.03 })
    })
  pot(9, 26.6, '#c8452c')
  pot(13.6, 25.4, '#2f7f8c')
  pot(-34.6, 6, '#e0a52a')
  pot(-35.4, 1.4, '#6f9a3a')
  pot(35.2, -4, '#c8452c')
  lying(34.6, 5, 1.2, () => {
    const along = { rot: [0, 0, -Math.PI / 2], seg: 16, b: 0.04 }
    p.cyl([0.2, 0.42, 9], [0, 0.45, 0], '#2f6f8f', along)
    p.cyl([0.42, 0.42, 1.6], [9, 0.45, 0], '#c7cbd0', along)
    p.cyl([0.42, 0.06, 1.9], [10.6, 0.45, 0], '#6b3f22', along)
  })
}

export function ground(scene) {
  const add = (fn, material) => {
    const p = new Parts()
    fn(p)
    const mesh = new Mesh(p.geometry(), material)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
  add((p) => (land(p), water(p), tools(p)), paint())
  const wide = [half.x * 2 + 1.4, half.z * 2 + 1.4]
  add((p) => p.slab([wide[0], -1.2 - table, wide[1], 0.6], [0, table, 0], '#4a2f1f', { b: 0.16, rough: 0.5 }), paint({ wood: 1.3 }))
  add((p) => p.mark(260, 260, [0, table, 0], mood.table, { rough: 0.5 }), paint({ wood: 7 }))
}
