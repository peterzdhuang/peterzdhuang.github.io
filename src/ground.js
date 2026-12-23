// Grass, dirt paths and the river. One mesh and one shader; every texture is painted here in code.
import { BufferAttribute, BufferGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, RepeatWrapping, RGBAFormat } from 'three'
import { random } from './shapes.js'
import { bank, half, mapTexture, river } from './world.js'

const size = 512

const paint = (fn) => {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d', { willReadFrequently: true })
  fn(g)
  return g.getImageData(0, 0, size, size).data
}

// Draws a mark again on the far side when it crosses an edge, so the picture repeats without a seam.
const wrapped = (g, x, y, reach, draw) => {
  for (const dx of [0, x < reach ? size : x > size - reach ? -size : null])
    for (const dy of [0, y < reach ? size : y > size - reach ? -size : null]) {
      if (dx === null || dy === null) continue
      g.save()
      g.translate(x + dx, y + dy)
      draw()
      g.restore()
    }
}

// Red and green hold the slope of the blades, blue how light they are, alpha the lumps in the dirt.
function detailTexture() {
  const r = random(11)
  const grass = paint((g) => {
    g.fillStyle = 'rgb(92,92,92)'
    g.fillRect(0, 0, size, size)
    for (let i = 0; i < 5200; i++) {
      const long = 15 + r() * 24
      const w = 1.6 + r() * 2.2
      const lean = (r() - 0.5) * long * 1.5
      const tone = 84 + r() * 128
      wrapped(g, r() * size, r() * size, 44, () => {
        const fade = g.createLinearGradient(0, 0, 0, -long)
        fade.addColorStop(0, `rgba(${tone * 0.55},${tone * 0.55},${tone * 0.55},0.55)`)
        fade.addColorStop(1, `rgba(${tone},${tone},${tone},1)`)
        g.fillStyle = fade
        g.beginPath()
        g.moveTo(-w, 0)
        g.quadraticCurveTo(-w * 0.6 + lean * 0.2, -long * 0.6, lean, -long)
        g.quadraticCurveTo(w + lean * 0.3, -long * 0.5, w, 0)
        g.fill()
      })
    }
  })
  const dirt = paint((g) => {
    g.fillStyle = 'rgb(128,128,128)'
    g.fillRect(0, 0, size, size)
    for (let i = 0; i < 1500; i++) {
      const s = 5 + r() ** 3 * 60
      const tone = r() < 0.5 ? 40 : 225
      wrapped(g, r() * size, r() * size, 80, () => {
        g.rotate((r() - 0.5) * 0.8)
        g.fillStyle = `rgba(${tone},${tone},${tone},${0.05 + r() * 0.07})`
        g.beginPath()
        g.ellipse(0, 0, s, s * 0.5, 0, 0, 7)
        g.fill()
      })
    }
  })
  const out = new Uint8Array(size * size * 4)
  const at = (x, y) => grass[(((y + size) % size) * size + ((x + size) % size)) * 4]
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      out[i] = 127.5 + (at(x - 1, y) - at(x + 1, y)) * 0.9
      out[i + 1] = 127.5 + (at(x, y - 1) - at(x, y + 1)) * 0.9
      out[i + 2] = grass[i]
      out[i + 3] = dirt[i]
    }
  const t = new DataTexture(out, size, size, RGBAFormat)
  t.wrapS = t.wrapT = RepeatWrapping
  t.magFilter = LinearFilter
  t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}

// Two lawns with the river between them. Each row runs west to east and dips into the river bed.
function surface() {
  const p = [], n = [], u = [], i = []
  const step = 0.5
  const far = 34
  const rows = Math.round((half.z * 2 + far * 2) / step)
  let wide = 0
  for (let r = 0; r <= rows; r++) {
    const z = -half.z - far + r * step
    const c = river(z)
    const lip = bank + Math.sin(z * 2.1) * 0.05 + Math.sin(z * 0.83) * 0.07
    const row = [
      [-half.x - far, 0, 0, 1],
      [c - lip - 0.3, 0, 0, 1],
      [c - lip - 0.08, -0.05, 0.5, 0.86],
      [c - lip, -0.2, 0.95, 0.3],
      [c - lip + 0.08, -0.7, 0.95, 0.3],
      [c - lip, -0.42, 0, 1],
      [c + lip, -0.42, 0, 1],
      [c + lip - 0.08, -0.7, -0.95, 0.3],
      [c + lip, -0.2, -0.95, 0.3],
      [c + lip + 0.08, -0.05, -0.5, 0.86],
      [c + lip + 0.3, 0, 0, 1],
      [half.x + far, 0, 0, 1],
    ]
    wide = row.length
    for (const [x, y, nx, ny] of row) p.push(x, y, z), n.push(nx, ny, 0), u.push(x - c, 0)
    if (r === rows) break
    for (let k = 0; k < wide - 1; k++) {
      if (k === 4 || k === 6) continue
      const a = r * wide + k
      i.push(a, a + wide, a + 1, a + 1, a + wide, a + wide + 1)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array(u), 2))
  g.setIndex(i)
  return g
}

export function ground() {
  const m = new MeshStandardMaterial()
  m.onBeforeCompile = (s) => {
    s.uniforms.land = { value: mapTexture() }
    s.uniforms.detail = { value: detailTexture() }
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 at;\nvarying float stream;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nat = position;\nstream = uv.x;')
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 at;
        varying float stream; // how far east of the middle of the river
        uniform sampler2D land, detail;
        vec3 hex(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }`,
      )
      .replace(
        '#include <color_fragment>',
        `vec4 map = texture2D(land, at.xz / vec2(${(half.x * 2).toFixed(1)}, ${(half.z * 2).toFixed(1)}) + 0.5);
        vec4 fine = texture2D(detail, at.xz / 4.4);
        vec4 wide = texture2D(detail, at.zx / 12.7 + 0.37);
        float path = map.r * 2.0 - 1.0 + (fine.b - 0.42) * 0.2 + (wide.a - 0.5) * 0.2;
        float dirt = smoothstep(0.02, -0.03, path);
        float shore = map.a * 2.0 - 1.0;
        // Soft patches first, faint blade strokes on top.
        float light = clamp(0.5 + (map.b - 0.5) * 0.8 + (fine.b - 0.45) * 0.5 + (wide.b - 0.45) * 0.25, 0.0, 1.0);
        vec3 grass = mix(hex(134.0, 198.0, 34.0), hex(156.0, 213.0, 44.0), light);
        grass *= mix(0.72, 1.0, smoothstep(0.0, 0.16, path)) * mix(0.75, 1.0, smoothstep(0.0, 0.25, shore));
        // Golden in the middle, red-brown along the rim.
        vec3 soil = mix(hex(188.0, 148.0, 8.0), hex(212.0, 180.0, 34.0), clamp(fine.a * 1.2 + wide.a * 0.8 - 0.5, 0.0, 1.0));
        soil = mix(hex(178.0, 104.0, 38.0), soil, smoothstep(-0.1, -0.27, path));
        soil = mix(hex(134.0, 74.0, 28.0), soil, smoothstep(0.02, -0.1, path));
        // A pale worn ridge just inside the rim, and damp spots in the middle that sparkle in the sun.
        soil = mix(soil, hex(226.0, 176.0, 100.0), smoothstep(-0.05, -0.15, path) * smoothstep(-0.32, -0.17, path) * 0.5);
        float damp = smoothstep(0.46, 0.6, wide.a) * smoothstep(-0.14, -0.3, path);
        soil = mix(soil, hex(255.0, 246.0, 214.0), damp * smoothstep(0.72, 0.86, texture2D(detail, at.xz / 9.0).g) * 0.8);
        vec3 paint = mix(grass, soil, dirt) * map.g;
        vec2 bump = (fine.rg - 0.5) * mix(0.7, 0.35, dirt);
        float gloss = mix(0.82, 0.6, dirt);
        if (at.y < -0.06) {
          paint = mix(hex(120.0, 70.0, 24.0), hex(176.0, 112.0, 44.0), wide.a + at.y);
          bump *= 0.3;
        }
        if (vNormal.y > 0.0 && at.y < -0.4 && shore < 0.02) {
          float edge = -shore + sin(at.z * 3.1 + sin(at.x * 5.0)) * 0.03 + (wide.a - 0.5) * 0.2;
          // Clear at the banks, deeper in the middle, with a soft foam line and long pale streaks that run downstream.
          paint = mix(hex(92.0, 206.0, 200.0), hex(26.0, 146.0, 178.0), smoothstep(0.05, 0.9, edge));
          paint = mix(hex(222.0, 240.0, 226.0), paint, smoothstep(0.1, 0.17, edge));
          vec2 flow = vec2(stream, at.z);
          float streak = texture2D(detail, flow / vec2(3.4, 21.0)).a;
          paint = mix(paint, hex(134.0, 210.0, 204.0), smoothstep(0.6, 0.67, streak) * 0.45 * smoothstep(0.2, 0.4, edge));
          bump = (texture2D(detail, flow / vec2(5.0, 9.0)).rg - 0.5) * 0.22;
          gloss = 0.16;
        }
        diffuseColor.rgb = paint;`,
      )
      // Little light bounces into the shade, so shadows on the ground stay deep.
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif (gloss > 0.3) reflectedLight.indirectDiffuse *= 0.3, reflectedLight.indirectSpecular *= 0.25;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gloss;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(bump.x, 0.0, bump.y, 0.0)).xyz);')
  }
  const mesh = new Mesh(surface(), m)
  mesh.receiveShadow = true
  return mesh
}
