// Every lamp in town, painted into two small maps of the ground: how much light there is, and where it comes from.
import { Color, DataTexture, DataUtils, HalfFloatType, LinearFilter } from 'three'
import { lampLight } from './look.js'
import { half } from './world.js'

const fine = 8 // dots per step
export const lamps = []
// How strong the lamps are that come next. Streets, stalls and rooms each get their own.
export const dimmer = { value: 1 }
// reach: how far the light gets. size: how big its glow looks, 0 for light that comes from nothing you can see.
export const lamp = (x, y, z, { tone = '#ffb45e', power = 1, reach = 4, size = 0.16 } = {}) => lamps.push({ x, y, z, tone, power: power * dimmer.value, reach, size })
// Walls that stop lamp light: {x, z, w, d}, with half the width and depth.
export const screens = []

// Does the way from a to b pass through this wall?
function cuts({ x, z, w, d }, ax, az, bx, bz) {
  let from = 0, to = 1
  for (const [a, b, mid, side] of [[ax, bx, x, w], [az, bz, z, d]]) {
    const [near, far] = [mid - side - a, mid + side - a]
    if (Math.abs(b - a) < 1e-9) {
      if (near > 0 || far < 0) return false
      continue
    }
    const [u, v] = [near / (b - a), far / (b - a)]
    from = Math.max(from, Math.min(u, v))
    to = Math.min(to, Math.max(u, v))
    if (from >= to) return false
  }
  return true
}

export function lightUp() {
  const [w, h] = [half.x * 2 * fine, half.z * 2 * fine]
  const light = new Float32Array(w * h * 4), aim = new Float32Array(w * h * 4)
  for (const { x, y, z, tone, power, reach } of lamps) {
    // What a lamp lights looks paler than the lamp itself.
    const c = new Color(tone).lerp(new Color('#fff'), 0.2)
    const walls = screens.filter((s) => Math.abs(s.x - x) < s.w + reach && Math.abs(s.z - z) < s.d + reach)
    const [u, v] = [(x + half.x) * fine, (z + half.z) * fine]
    for (let j = Math.max(0, Math.floor(v - reach * fine)); j < Math.min(h, v + reach * fine); j++)
      for (let i = Math.max(0, Math.floor(u - reach * fine)); i < Math.min(w, u + reach * fine); i++) {
        const [dx, dz] = [x - ((i + 0.5) / fine - half.x), z - ((j + 0.5) / fine - half.z)]
        const far = Math.hypot(dx, dz)
        if (far >= reach) continue
        // A wall is lit on the side of the lamp, so the last bit of the way does not count.
        const stop = Math.max(0, 1 - 0.18 / (far || 1))
        if (walls.some((s) => cuts(s, x, z, x - dx * stop, z - dz * stop))) continue
        const f = power * (1 - (far / reach) ** 2) ** 2
        const k = (j * w + i) * 4
        light[k] += c.r * f
        light[k + 1] += c.g * f
        light[k + 2] += c.b * f
        aim[k] += dx * f
        aim[k + 1] += y * f
        aim[k + 2] += dz * f
        aim[k + 3] += f
      }
  }
  for (let k = 0; k < aim.length; k += 4) {
    // Many lamps close together get brighter, but never glaring.
    const most = Math.max(light[k], light[k + 1], light[k + 2])
    for (let n = 0; n < 3; n++) (aim[k + n] /= aim[k + 3] || 1), (light[k + n] /= 1 + 0.45 * most)
  }
  for (const [name, data] of [['map', light], ['aim', aim]]) {
    const t = new DataTexture(Uint16Array.from(data, DataUtils.toHalfFloat), w, h, undefined, HalfFloatType)
    t.magFilter = t.minFilter = LinearFilter
    t.needsUpdate = true
    lampLight[name].value = t
  }
}
