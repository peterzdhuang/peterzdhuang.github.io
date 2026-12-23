// The look: glossy toy plastic, a soft sun, and a tilt-shift lens that blurs the top and bottom of the picture.
import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Camera,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderTarget,
} from 'three'

export const wind = { value: 0 }

// Plastic for everything built from Parts. `sway` lets leaves move in the wind, `grounded` darkens the foot of buildings,
// `skyward` keeps the shading of grass the same on both sides of a blade.
export function plastic({ sway = 0, grounded = false, skyward = false, ...options } = {}) {
  const m = new MeshStandardMaterial({ vertexColors: true, ...options })
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vColor.a;')
      // Keeps the bright glints but drops the pale film a mirror adds everywhere, so dark colours stay rich.
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectSpecular = max(reflectedLight.indirectSpecular * 1.15 - 0.011, 0.0);')
    if (skyward) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);')
    if (grounded) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvColor.rgb *= max(mix(0.6, 1.0, smoothstep(0.0, 0.5, position.y)), step(0.7, normal.y));')
    if (!sway) return
    s.uniforms.wind = wind
    s.vertexShader = `uniform float wind;\n${s.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vec2 root = instanceMatrix[3].xz;
      float gust = sin(wind * 1.4 + root.x * 0.5 + root.y * 0.7) + 0.5 * sin(wind * 2.9 + root.x * 1.7);
      transformed.xz += vec2(gust, gust * 0.4) * ${sway.toFixed(4)} * position.y * position.y;`,
    )
  }
  m.customProgramCacheKey = () => `plastic${sway}${grounded}${skyward}`
  return m
}
export const leaf = (sway, skyward) => plastic({ sway, skyward, side: DoubleSide })

// A small photo studio around the town. Plastic looks glossy because it has something bright to mirror.
export function studio(renderer) {
  const scene = new Scene()
  const dome = new SphereGeometry(20, 32, 16)
  const sky = new Color('#8fc4f5'), rim = new Color('#fff3da'), floor = new Color('#7f8f4a')
  const p = dome.attributes.position
  const c = new Color()
  const colors = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 20
    c.copy(rim).lerp(y > 0 ? sky : floor, Math.min(1, Math.abs(y) * (y > 0 ? 1.6 : 4)))
    c.multiplyScalar(0.62).toArray(colors, i * 3)
  }
  dome.setAttribute('color', new BufferAttribute(colors, 3))
  scene.add(new Mesh(dome, new MeshBasicMaterial({ vertexColors: true, side: BackSide })))
  for (const [x, y, z, r, power] of [[9, 13, -7, 3.6, 9], [-12, 9, 6, 3, 3.2], [2, 8, 14, 2.6, 2.6]]) {
    const lamp = new Mesh(new SphereGeometry(r, 16, 8), new MeshBasicMaterial({ color: new Color(1, 0.96, 0.88).multiplyScalar(power) }))
    lamp.position.set(x, y, z)
    scene.add(lamp)
  }
  const maker = new PMREMGenerator(renderer)
  const { texture } = maker.fromScene(scene, 0.02)
  maker.dispose()
  return texture
}

// One sun, high and from the back right. Its shadow box fits the ground you can see, so a small shadow map stays sharp.
const from = new Vector3(15, 30, -9)
const across = new Vector3(0, 1, 0).cross(from).normalize()
const upward = from.clone().normalize().cross(across)

export function lights(texels) {
  const sun = new DirectionalLight('#fff0d2', 3.1)
  sun.castShadow = true
  sun.shadow.mapSize.set(texels, texels)
  sun.shadow.radius = 3
  sun.shadow.normalBias = 0.03
  const box = Object.assign(sun.shadow.camera, { near: 1, far: 80 })
  // A weak light from the front keeps doors and signs readable. It is so low that shadows on the lawn stay deep.
  const fill = new DirectionalLight('#ffe9cf', 1.1)
  fill.position.set(-3, 1.5, 10)
  const all = new Group()
  all.add(sun, sun.target, fill)
  // corners: where the four corners of the picture touch the ground, measured from the spot the camera looks at.
  all.cover = (corners) => {
    const u = corners.map((c) => c.dot(across)), v = corners.map((c) => c.dot(upward))
    Object.assign(box, { left: Math.min(...u) - 1, right: Math.max(...u) + 1, bottom: Math.min(...v) - 1, top: Math.max(...v) + 1 })
    box.updateProjectionMatrix()
  }
  all.follow = (x, z) => {
    // Moves by whole shadow texels only, so shadow edges do not shimmer while walking.
    const snap = (axis, step) => Math.round((x * axis.x + z * axis.z) / step) * step
    const u = snap(across, (box.right - box.left) / texels)
    const v = snap(upward, (box.top - box.bottom) / texels)
    const k = across.x * upward.z - across.z * upward.x
    sun.target.position.set((u * upward.z - v * across.z) / k, 0, (v * across.x - u * upward.x) / k)
    sun.position.copy(sun.target.position).add(from)
  }
  return all
}

const quad = new BufferGeometry()
quad.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))

const pass = (fragmentShader, uniforms) =>
  new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 at; void main() { at = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 at;
      // 0 in the sharp middle band, 1 at the top and bottom.
      float lens(float y) { return smoothstep(0.24, 0.46, abs(y - 0.48)); }
      ${fragmentShader}`,
  })

export class TiltShift {
  constructor(renderer) {
    this.renderer = renderer
    const target = (o) => {
      const t = new WebGLRenderTarget(1, 1, o)
      t.texture.colorSpace = SRGBColorSpace
      return t
    }
    this.sharp = target({ samples: 4 })
    this.half = target({ depthBuffer: false })
    this.soft = target({ depthBuffer: false })
    // Two thin blurs, one per direction, at half size: wide and still cheap.
    this.blur = pass(
      `uniform sampler2D map; uniform vec2 reach;
      void main() {
        float r = lens(at.y);
        vec3 sum = vec3(0.0); float all = 0.0;
        for (int i = -7; i <= 7; i++) {
          float f = float(i) / 7.0, w = exp(-f * f * 3.0);
          sum += texture2D(map, at + reach * f * r).rgb * w; all += w;
        }
        gl_FragColor = vec4(sum / all, 1.0);
      }`,
      { map: { value: null }, reach: { value: [0, 0] } },
    )
    this.finish = pass(
      `uniform sampler2D sharp; uniform sampler2D soft;
      void main() {
        float r = lens(at.y);
        vec3 blurred = texture2D(soft, at).rgb;
        vec3 c = mix(texture2D(sharp, at).rgb, blurred, smoothstep(0.02, 0.3, r));
        c += max(blurred - 0.72, 0.0) * 0.3;
        vec2 q = at - 0.5;
        c *= 1.0 - dot(q, q) * 0.12;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
      { sharp: { value: this.sharp.texture }, soft: { value: this.soft.texture } },
    )
    this.mesh = new Mesh(quad)
    this.mesh.frustumCulled = false
    this.scene = new Scene()
    this.scene.add(this.mesh)
    this.camera = new Camera()
  }

  setSize(w, h) {
    this.sharp.setSize(w, h)
    this.half.setSize(Math.ceil(w / 2), Math.ceil(h / 2))
    this.soft.setSize(Math.ceil(w / 2), Math.ceil(h / 2))
    this.reach = [(0.0135 * h) / w, 0.0135]
  }

  draw(material, target) {
    this.mesh.material = material
    this.renderer.setRenderTarget(target)
    this.renderer.render(this.scene, this.camera)
  }

  render(scene, camera) {
    this.renderer.setRenderTarget(this.sharp)
    this.renderer.render(scene, camera)
    const u = this.blur.uniforms
    u.map.value = this.sharp.texture
    u.reach.value = [this.reach[0], 0]
    this.draw(this.blur, this.half)
    u.map.value = this.half.texture
    u.reach.value = [0, this.reach[1]]
    this.draw(this.blur, this.soft)
    this.draw(this.finish, null)
  }
}
