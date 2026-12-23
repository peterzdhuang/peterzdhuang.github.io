// The look: a hand-painted scale model in warm, low sun, seen through a tilt-shift lens with one thin sharp slice.
import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Camera,
  Color,
  DataTexture,
  DepthTexture,
  DirectionalLight,
  Group,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
} from 'three'
import { random } from './shapes.js'

export const wind = { value: 0 }

// Brush marks for every surface: red = big blotches, green = middle ones, blue = fine flock, alpha = long wood streaks.
const marks = (() => {
  const n = 256
  const r = random(5)
  const layer = (w, h) => {
    const v = Float32Array.from({ length: w * h }, r)
    const soft = (t) => t * t * (3 - 2 * t)
    return (x, y) => {
      const [u, k] = [(x / n) * w, (y / n) * h]
      const [i, j] = [Math.floor(u), Math.floor(k)]
      const [s, t] = [soft(u - i), soft(k - j)]
      const at = (a, b) => v[(b % h) * w + (a % w)]
      return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t
    }
  }
  const layers = [layer(9, 9), layer(34, 34), layer(128, 128), layer(5, 90)]
  const data = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) layers.forEach((f, k) => (data[(y * n + x) * 4 + k] = 255 * f(x, y)))
  const t = new DataTexture(data, n, n)
  t.wrapS = t.wrapT = RepeatWrapping
  t.magFilter = LinearFilter
  t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.needsUpdate = true
  return { value: t }
})()

// Matte model paint for everything built from Parts. The colour's fourth number says what a surface is:
// under 0.1 glass or water, about 0.9 paving slabs, 1 flock (lawns and leaves), anything else plain paint.
// `sway` lets leaves move in the wind, `wood` draws long streaks and planks of that width.
export function paint({ sway = 0, wood = 0, ...options } = {}) {
  const m = new MeshStandardMaterial({ vertexColors: true, ...options })
  m.onBeforeCompile = (s) => {
    s.uniforms.marks = marks
    s.uniforms.wind = wind
    s.vertexShader = `uniform float wind;\nvarying vec3 spot;\n${s.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      spot = position;
      ${sway ? `vec2 root = instanceMatrix[3].xz;
      float gust = sin(wind * 1.4 + root.x * 0.5 + root.y * 0.7) + 0.5 * sin(wind * 2.9 + root.x * 1.7);
      transformed.xz += vec2(gust, gust * 0.4) * ${sway.toFixed(4)} * position.y * position.y;` : ''}`,
    )
    s.fragmentShader = `uniform sampler2D marks;\nvarying vec3 spot;\n${s.fragmentShader}`
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 side = abs(normalize(cross(dFdx(spot), dFdy(spot))));
        vec2 q = side.y > 0.6 ? spot.xz : vec2(spot.x + spot.z, spot.y);
        ${wood ? `float streak = texture2D(marks, q * vec2(0.013, 0.05) + floor(q.y / ${wood.toFixed(1)}) * 0.37).a;
        diffuseColor.rgb *= 0.72 + streak * 0.5 + (texture2D(marks, vec2(0.3, floor(q.y / ${wood.toFixed(1)}) * 0.23)).g - 0.5) * 0.35;
        diffuseColor.rgb *= smoothstep(0.0, 0.05, abs(fract(q.y / ${wood.toFixed(1)}) - 0.5) * -1.0 + 0.5) * 0.6 + 0.4;` : `
        vec4 big = texture2D(marks, q * 0.07), small = texture2D(marks, q * 0.45);
        float flock = step(0.97, vColor.a);
        diffuseColor.rgb *= 1.0 + (big.r - 0.5) * mix(0.16, 0.4, flock) + (small.g - 0.5) * mix(0.1, 0.35, flock) + (small.b - 0.5) * flock * 0.55;
        // Joints between the slabs of a sidewalk.
        if (abs(vColor.a - 0.9) < 0.015 && side.y > 0.6) {
          vec2 grid = spot.xz / 0.625, edge = 0.5 - abs(fract(grid) - 0.5), thin = fwidth(grid);
          vec2 joint = 1.0 - smoothstep(vec2(0.02), vec2(0.02) + thin * 1.2, edge);
          diffuseColor.rgb *= 1.0 - max(joint.x, joint.y) * 0.2;
          diffuseColor.rgb *= 0.95 + 0.1 * texture2D(marks, floor(grid) * vec2(0.137, 0.291)).b;
        }`}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.3, 1.0, smoothstep(0.02, 0.5, vColor.a));')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectSpecular *= smoothstep(0.98, 0.3, roughnessFactor) * 0.8 + 0.1;')
  }
  m.customProgramCacheKey = () => `paint${sway}${wood}`
  return m
}

// What the model stands in: a warm room with soft light from above. It fills the shade and shows up in windows.
export function studio(renderer) {
  const scene = new Scene()
  const dome = new SphereGeometry(20, 32, 16)
  const sky = new Color('#a9c8ef'), rim = new Color('#ffe9cc'), floor = new Color('#8a6a4c')
  const p = dome.attributes.position
  const c = new Color()
  const colors = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 20
    c.copy(rim).lerp(y > 0 ? sky : floor, Math.min(1, Math.abs(y) * (y > 0 ? 1.5 : 4))).toArray(colors, i * 3)
  }
  dome.setAttribute('color', new BufferAttribute(colors, 3))
  scene.add(new Mesh(dome, new MeshBasicMaterial({ vertexColors: true, side: BackSide })))
  const maker = new PMREMGenerator(renderer)
  const { texture } = maker.fromScene(scene, 0.03)
  maker.dispose()
  return texture
}

// One low sun from the front right, so fronts are lit and long shadows fall back over the streets.
// Its shadow box fits the ground you can see, so a small shadow map stays sharp.
const from = new Vector3(21, 20, 11.5)
const across = new Vector3(0, 1, 0).cross(from).normalize()
const upward = from.clone().normalize().cross(across)

export function lights(texels) {
  const sun = new DirectionalLight('#ffe4bd', 3.5)
  sun.castShadow = true
  sun.shadow.mapSize.set(texels, texels)
  sun.shadow.radius = 3
  sun.shadow.normalBias = 0.04
  const box = Object.assign(sun.shadow.camera, { near: 1, far: 90 })
  const all = new Group()
  all.add(sun, sun.target)
  // corners: where the four corners of the picture touch the ground, measured from the spot the camera looks at.
  all.cover = (corners) => {
    const u = corners.map((c) => c.dot(across)), v = corners.map((c) => c.dot(upward))
    Object.assign(box, { left: Math.min(...u) - 2, right: Math.max(...u) + 2, bottom: Math.min(...v) - 3, top: Math.max(...v) + 3 })
    box.updateProjectionMatrix()
  }
  all.follow = (x, z) => {
    // Moves by whole shadow texels only, so shadow edges do not shimmer while walking.
    const snap = (axis, step) => Math.round((x * axis.x + z * axis.z) / step) * step
    const u = snap(across, (box.right - box.left) / texels)
    const v = snap(upward, (box.top - box.bottom) / texels)
    const k = across.x * upward.z - across.z * upward.x
    sun.target.position.set((u * upward.z - v * across.z) / k, 0, (v * across.x - u * upward.x) / k)
    sun.position.copy(sun.target.position).addScaledVector(from, 1.4)
  }
  return all
}

const quad = new BufferGeometry()
quad.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))

// Real depth of field. The scene's depth says how far each dot is from the sharp slice, and the further it is,
// the wider the round spot it is smeared into. The slice leans back a little, as a tilted lens makes it do.
export class Lens {
  constructor(renderer, { spots = 34, touches = 12, samples = 4 } = {}) {
    this.renderer = renderer
    const target = (o) => new WebGLRenderTarget(1, 1, { depthBuffer: false, ...o })
    this.sharp = target({ depthBuffer: true, samples, depthTexture: new DepthTexture(1, 1) })
    this.sharp.texture.colorSpace = SRGBColorSpace
    this.shade = target()
    this.small = target({ type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter })
    this.soft = target({ type: HalfFloatType })
    this.even = target({ type: HalfFloatType })
    this.glow = target({ type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter })

    this.shared = {
      depth: { value: this.sharp.depthTexture },
      sharp: { value: this.sharp.texture },
      shade: { value: this.shade.texture },
      small: { value: this.small.texture },
      soft: { value: this.soft.texture },
      even: { value: this.even.texture },
      glow: { value: this.glow.texture },
      eye: { value: new Vector4() }, // near, far, and half the width and height of the view one step away
      mid: { value: new Vector2() }, // how far the middle of the view is shifted
      slice: { value: new Vector4() }, // which way the sharp slice faces, and how far off it is
      zone: { value: new Vector3() }, // half the depth of the slice, then the steps to full blur behind it and in front of it
      dot1: { value: new Vector2() }, // one dot of the full picture
      reach: { value: new Vector2() }, // the widest smear
    }
    const pass = (fragmentShader) =>
      new ShaderMaterial({
        uniforms: this.shared,
        depthTest: false,
        depthWrite: false,
        vertexShader: 'varying vec2 at; void main() { at = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: `varying vec2 at;
          uniform sampler2D depth, sharp, shade, small, soft, even, glow;
          uniform vec4 eye, slice;
          uniform vec3 zone;
          uniform vec2 mid, dot1, reach;
          // Another turn for each dot, so a sample pattern never shows up as lines.
          float turn() { return 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); }
          vec3 spot(vec2 uv) {
            uv = (floor(uv / dot1 + 0.01) + 0.5) * dot1; // the middle of a dot; between two dots, always the same one
            float z = eye.x * eye.y / (eye.y - texture2D(depth, uv).r * (eye.y - eye.x));
            return vec3((uv * 2.0 - 1.0 + mid) * eye.zw, -1.0) * z;
          }
          // -1 is far in front of the sharp slice, 0 is in it, 1 is far behind.
          float blur(vec2 uv) {
            float off = dot(spot(uv), slice.xyz) - slice.w;
            float far = max(abs(off) - zone.x, 0.0) / (off > 0.0 ? zone.y : zone.z);
            return sign(off) * min(far, 1.0);
          }
          float touch(vec2 uv) {
            vec2 o = dot1 * 1.5;
            return 0.25 * (texture2D(shade, uv + o).r + texture2D(shade, uv - o).r + texture2D(shade, uv + vec2(o.x, -o.y)).r + texture2D(shade, uv + vec2(-o.x, o.y)).r);
          }
          vec3 darken(vec3 c, float t) { return c * mix(vec3(0.2, 0.13, 0.12), vec3(1.0), t); }
          ${fragmentShader}`,
      })

    // Soft dark where things touch or stand close together.
    this.contact = pass(`void main() {
      vec3 p = spot(at);
      vec3 l = spot(at - vec2(dot1.x, 0.0)), r = spot(at + vec2(dot1.x, 0.0)), d = spot(at - vec2(0.0, dot1.y)), u = spot(at + vec2(0.0, dot1.y));
      vec3 n = normalize(cross(abs(r.z - p.z) < abs(p.z - l.z) ? r - p : p - l, abs(u.z - p.z) < abs(p.z - d.z) ? u - p : p - d));
      vec2 wide = 1.3 / (-p.z * 2.0 * eye.zw);
      float dark = 0.0, start = turn();
      for (int i = 0; i < ${touches}; i++) {
        float a = start + float(i) * 2.39996;
        vec3 v = spot(at + vec2(cos(a), sin(a)) * wide * (float(i) + 0.6) / ${touches.toFixed(1)}) - p;
        float far = dot(v, v);
        dark += max(dot(v, n) - 0.03, 0.0) / (far + 0.06) * smoothstep(3.2, 0.4, far);
      }
      gl_FragColor = vec4(max(1.0 - dark * ${(0.95 / touches).toFixed(4)}, 0.0));
    }`)

    this.shrink = pass(`void main() {
      gl_FragColor = vec4(darken(texture2D(sharp, at).rgb, touch(at)), blur(at));
    }`)

    // A round spot of samples from the middle out. Something behind never smears over something in front of it.
    this.smear = pass(`void main() {
      vec4 here = texture2D(small, at);
      float start = turn();
      // No wider than needed: this dot's own blur, or that of something close to the lens which reaches over it.
      float wide = abs(here.a);
      for (int i = 0; i < 8; i++) {
        float a = start + float(i) * 0.7854;
        wide = max(wide, -textureLod(small, at + vec2(cos(a), sin(a)) * reach * (i % 2 == 0 ? 0.4 : 0.9), 3.0).a);
      }
      if (wide < 0.02) {
        gl_FragColor = vec4(here.rgb, 0.0);
        return;
      }
      float all = 1.0, front = 0.0, edge = max(0.12 * wide, 0.02);
      float soften = log2(max(wide * reach.y / dot1.y * ${(0.5 * Math.sqrt(Math.PI / spots)).toFixed(3)}, 1.0)); // fills the gaps between samples
      vec3 sum = textureLod(small, at, soften * smoothstep(0.0, 0.2, abs(here.a))).rgb;
      for (int i = 0; i < ${spots}; i++) {
        float far = wide * sqrt((float(i) + fract(start)) / ${spots.toFixed(1)}), a = start + float(i) * 2.39996;
        vec4 c = textureLod(small, at + vec2(cos(a), sin(a)) * far * reach, soften);
        float size = abs(c.a);
        if (c.a > here.a) size = min(size, abs(here.a) * 1.5);
        float hit = smoothstep(far - edge, far + edge, size);
        float weight = 1.0 + 5.0 * smoothstep(0.7, 1.0, max(c.r, max(c.g, c.b)));
        sum += mix(sum / all, c.rgb, hit) * weight;
        all += weight;
        if (c.a < 0.0) front += hit * wide * wide / (${spots.toFixed(1)} * max(size * size, 0.06));
      }
      gl_FragColor = vec4(sum / all, min(front, 1.0));
    }`)

    // Every 3 by 3 dots together hold all the turns, so their average has no weave.
    this.settle = pass(`void main() {
      vec2 o = dot1 * 1.333;
      gl_FragColor = 0.25 * (texture2D(soft, at + o) + texture2D(soft, at - o) + texture2D(soft, at + vec2(o.x, -o.y)) + texture2D(soft, at + vec2(-o.x, o.y)));
    }`)

    this.shine = pass(`void main() {
      vec3 c = texture2D(soft, at).rgb;
      gl_FragColor = vec4(c * smoothstep(0.6, 1.1, max(c.r, max(c.g, c.b))), 1.0);
    }`)

    this.finish = pass(`void main() {
      vec2 o = max(dot1, abs(blur(at)) * reach * 0.17);
      vec4 s = 0.25 * (texture2D(even, at + o) + texture2D(even, at - o) + texture2D(even, at + vec2(o.x, -o.y)) + texture2D(even, at + vec2(-o.x, o.y)));
      vec3 c = darken(texture2D(sharp, at).rgb, touch(at));
      c = mix(c, s.rgb, max(smoothstep(0.01, 0.12, abs(blur(at))), s.a));
      c += (textureLod(glow, at, 1.0).rgb + textureLod(glow, at, 2.5).rgb + textureLod(glow, at, 4.0).rgb) * 0.09;
      // A photo's touch: richer colour, warm light, soft dark corners, deep darks.
      c = max(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.05), 0.0) * vec3(1.02, 1.0, 0.97);
      vec2 q = at - 0.5;
      c *= 1.0 - smoothstep(0.12, 0.62, dot(q, q)) * 0.75;
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
      vec3 g = clamp(gl_FragColor.rgb, 0.0, 1.0);
      gl_FragColor.rgb = mix(g, g * g * (3.0 - 2.0 * g), 0.4);
    }`)

    this.mesh = new Mesh(quad)
    this.mesh.frustumCulled = false
    this.scene = new Scene()
    this.scene.add(this.mesh)
    this.camera = new Camera()
  }

  setSize(w, h) {
    this.sharp.setSize(w, h)
    const [u, v] = [Math.ceil(w / 2), Math.ceil(h / 2)]
    for (const t of [this.shade, this.small, this.soft, this.even]) t.setSize(u, v)
    this.glow.setSize(Math.ceil(w / 8), Math.ceil(h / 8))
    this.shared.dot1.value.set(1 / w, 1 / h)
    const wide = 0.019
    this.shared.reach.value.set((wide * h) / w, wide)
  }

  draw(material, target) {
    this.mesh.material = material
    this.renderer.setRenderTarget(target)
    this.renderer.render(this.scene, this.camera)
  }

  // focus: the spot that must be sharp. zone: how deep the sharp slice is, and how fast the blur grows behind and in front.
  render(scene, camera, focus, zone) {
    this.renderer.setRenderTarget(this.sharp)
    this.renderer.render(scene, camera)
    const m = camera.projectionMatrix.elements
    this.shared.eye.value.set(camera.near, camera.far, 1 / m[0], 1 / m[5])
    this.shared.mid.value.set(m[8], m[9])
    this.shared.zone.value.copy(zone)
    const face = camera.getWorldDirection(new Vector3()).lerp(new Vector3(0, 0, -1), 0.6).normalize()
    const n = face.transformDirection(camera.matrixWorldInverse)
    this.shared.slice.value.set(n.x, n.y, n.z, n.dot(focus.clone().applyMatrix4(camera.matrixWorldInverse)))
    this.draw(this.contact, this.shade)
    this.draw(this.shrink, this.small)
    this.draw(this.smear, this.soft)
    this.draw(this.settle, this.even)
    this.draw(this.shine, this.glow)
    this.draw(this.finish, null)
  }
}
