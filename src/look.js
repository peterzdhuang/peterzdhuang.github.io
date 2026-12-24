// The look: a plastic toy city at night, seen through a tilt-shift lens with one thin sharp slice.
import {
  AdditiveBlending,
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
  InstancedBufferAttribute,
  InstancedBufferGeometry,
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
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
} from 'three'
import { random } from './shapes.js'
import { half } from './world.js'

export const wind = { value: 0 }

// The light the city stands in: a clear night, blue enough that every wall keeps its own colour, and warm lamps.
export const mood = {
  sun: '#dde0ff', strength: 1.35, from: [-13, 18, 9], soft: 4, // the moon
  sky: '#6b7ab0', rim: '#80709e', floor: '#3a2e48', fill: 0.8,
  lamps: 1.6, // how strong lamps light what stands around them
  shine: 1.3, // how strong glowing things glow
  halo: 0.6, // the round spot of light around each lamp
  sheen: [0.2, 0.24, 0.5], // the pale light along the edge of every toy
  dark: [0.1, 0.09, 0.2], // what contact shade fades to
  low: [0.93, 0.96, 1.08], high: [1.04, 1, 0.94], // the tint of the darks and of the lights
  rich: 1.06, corner: 0.7, curve: 0.22, bloom: 0.055, spark: [0.8, 2.0], reach: 0.021,
  table: '#1d2233', asphalt: '#5e5c70', concrete: '#aca2b0',
}

// Lamp light for every surface comes from two small maps of the ground, so a hundred lamps cost the same as one (see lamps.js).
const none = new DataTexture(new Uint8Array(4), 1, 1)
none.needsUpdate = true
export const lampLight = { map: { value: none }, aim: { value: none } }
// Where the walker is, as the camera sees it, and how wide the things in front of the walker open up. `me` is the same spot in the city.
export const hero = { value: new Vector4(0, 0, -1, 0) }, me = { value: new Vector3() }
// The room you are in (west, east, north, south), and how much lamp light is left outside of it.
export const stage = { value: new Vector4(-99, 99, -99, 99) }, hush = { value: 1 }
// The walls of that room, and how far everything that stands between you and them has opened up (0 to 1).
export const cut = { value: new Vector4() }, clearing = { value: 0 }
const spill = (at) => `mix(hush, 1.0, step(stage.x, ${at}.x) * step(${at}.x, stage.y) * step(stage.z, ${at}.z) * step(${at}.z, stage.w))`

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

// Toy plastic for everything built from Parts. The colour's fourth number says how rough a surface is:
// under 0.1 glass or water, about 0.5 plastic, about 0.9 paving slabs, 1 flock (lawns and leaves), and above 1.03 it glows.
// `sway` lets leaves move in the wind, `wood` draws long streaks and planks of that width, `tinted` lets each copy have its own colour.
// `melt` holds the height above which the thing is gone, `veil` opens it around the walker behind it (1 is a wide hole), `pose` moves limbs (see people.js).
// Things with a veil also open up in front of the room you are in, as far as `clear` says, unless they are its own doors (`hinged`).
export function paint({ sway = 0, wood = 0, melt, veil = 0, clear = clearing, hinged = false, pose = {}, tinted = false, ...options } = {}) {
  const m = new MeshStandardMaterial({ vertexColors: true, ...options })
  const { lamps, shine, sheen } = mood
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { marks, wind, hero, me, stage, hush, cut, clearing: clear, lampMap: lampLight.map, lampAim: lampLight.aim })
    if (melt) s.uniforms.melt = melt
    const foot = sway ? 'varying vec3 foot; // where a tree stands, so all of it opens or nothing' : ''
    s.vertexShader = `uniform float wind;\nvarying vec3 spot, place;\n${foot}\n${tinted ? 'attribute vec3 tint;' : ''}\n${pose.pars ?? ''}\n${s.vertexShader}`
      .replace('#include <color_vertex>', `#include <color_vertex>\n${tinted ? 'if (vColor.a < 0.0) vColor = vec4(vColor.rgb * tint, -vColor.a);' : ''}\n${pose.color ?? ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${pose.normal ?? ''}`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        spot = position;
        ${pose.vertex ?? ''}
        ${sway ? `foot = (modelViewMatrix * instanceMatrix * vec4(0.0, 1.0, 0.0, 1.0)).xyz;
        vec2 root = instanceMatrix[3].xz;
        float gust = sin(wind * 1.4 + root.x * 0.5 + root.y * 0.7) + 0.5 * sin(wind * 2.9 + root.x * 1.7);
        transformed.xz += vec2(gust, gust * 0.4) * ${sway.toFixed(4)} * position.y * position.y;` : ''}`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 there = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          there = instanceMatrix * there;
        #endif
        place = (modelMatrix * there).xyz;`,
      )
    s.fragmentShader = `uniform sampler2D marks, lampMap, lampAim;
      uniform vec4 hero, stage, cut;
      uniform vec3 me;
      uniform float hush, clearing;
      ${melt ? 'uniform float melt;' : ''}
      varying vec3 spot, place;
      ${foot}
      float fizz() { return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); }
      ${s.fragmentShader}`
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        ${melt ? 'if (place.y > melt + fizz() * 0.6) discard;' : ''}
        ${veil ? `vec3 ray = normalize(hero.xyz), off = -vViewPosition - ray * dot(-vViewPosition, ray);
        // The hole is small in things right in front of you and ends just over your head, so a name above a door stays whole.
        float gap = length(hero.xyz) - dot(${sway ? 'foot' : '-vViewPosition'}, ray), wide = hero.w * ${sway ? veil.toFixed(2) : `min(${veil.toFixed(2)}, max(0.3, 0.15 + gap * 0.3))`};
        if (off.y > 0.0) off.y *= max(wide / 0.85, 1.0);
        if (gap > 0.5 && fizz() > smoothstep(wide * 0.84, wide * 0.92, length(off))) discard;` : ''}
        ${veil && !hinged ? `if (clearing > fizz()) {
          // Follows your look further down, and finds out if it goes into the room.
          vec3 way = place - cameraPosition;
          for (int i = 0; i < 4; i++) {
            float y = 0.2 + float(i) * 0.65;
            vec2 at = cameraPosition.xz + way.xz * (y - cameraPosition.y) / way.y;
            if (place.y > y + 0.05 && at.x > cut.x && at.x < cut.y && at.y > cut.z && at.y < cut.w) discard;
          }
        }` : ''}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 side = abs(normalize(cross(dFdx(spot), dFdy(spot))));
        vec2 q = side.y > 0.6 ? spot.xz : vec2(spot.x + spot.z, spot.y);
        ${wood ? `float streak = texture2D(marks, q * vec2(0.013, 0.05) + floor(q.y / ${wood.toFixed(1)}) * 0.37).a;
        diffuseColor.rgb *= 0.72 + streak * 0.5 + (texture2D(marks, vec2(0.3, floor(q.y / ${wood.toFixed(1)}) * 0.23)).g - 0.5) * 0.35;
        diffuseColor.rgb *= smoothstep(0.0, 0.05, abs(fract(q.y / ${wood.toFixed(1)}) - 0.5) * -1.0 + 0.5) * 0.6 + 0.4;` : `
        vec4 big = texture2D(marks, q * 0.07), small = texture2D(marks, q * 0.45);
        float flock = step(0.97, vColor.a) * step(vColor.a, 1.03);
        diffuseColor.rgb *= 1.0 + (big.r - 0.5) * mix(0.1, 0.22, flock) + (small.g - 0.5) * mix(0.05, 0.16, flock) + (small.b - 0.5) * flock * 0.2;
        // Joints between the slabs of a sidewalk.
        if (abs(vColor.a - 0.9) < 0.015 && side.y > 0.6) {
          vec2 grid = spot.xz / 0.625, edge = 0.5 - abs(fract(grid) - 0.5), thin = fwidth(grid);
          vec2 joint = 1.0 - smoothstep(vec2(0.02), vec2(0.02) + thin * 1.2, edge);
          diffuseColor.rgb *= 1.0 - max(joint.x, joint.y) * 0.2;
          diffuseColor.rgb *= 0.95 + 0.1 * texture2D(marks, floor(grid) * vec2(0.137, 0.291)).b;
        }`}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vColor.a > 1.03 ? 0.6 : clamp(vColor.a, 0.25, 1.0);')
      .replace(
        '#include <emissivemap_fragment>',
        `vec3 facing = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        // A wall gets the light of the air in front of it, not of what is behind it.
        vec2 plan = (place.xz + facing.xz * 0.3) / vec2(${(half.x * 2).toFixed(1)}, ${(half.z * 2).toFixed(1)}) + 0.5;
        vec3 aim = texture2D(lampAim, plan).xyz;
        float over = max(place.y - aim.y, 0.0);
        vec3 toLamp = normalize(vec3(aim.x, aim.y - place.y + 0.001, aim.z)), toEye = normalize(cameraPosition - place);
        vec3 lamplight = texture2D(lampMap, plan).rgb * exp(-over * over) * ${lamps.toFixed(2)};
        float lit = ${pose.vertex ? 'max(smoothstep(-0.45, 1.0, dot(facing, toLamp)), 0.62)' : 'smoothstep(-0.45, 1.0, dot(facing, toLamp))'};
        // A little warm light goes where you go, a step in front of your face.
        vec3 toMe = me + vec3(0.9, 1.5, 0.9) - place;
        lamplight += vec3(1.0, 0.74, 0.46) * 0.42 * smoothstep(3.4, 0.6, length(toMe)) * max(dot(facing, normalize(toMe)), 0.0);
        // Plastic: a soft spot of the nearest lamp on round parts, and a pale sheen where a shape turns away from you.
        float gloss = pow(max(dot(facing, normalize(toLamp + toEye)), 0.0), mix(70.0, 12.0, roughnessFactor)) * (1.0 - roughnessFactor) * 0.42;
        float edge = pow(1.0 - max(dot(facing, toEye), 0.0), 3.0);
        totalEmissiveRadiance += (lamplight * (diffuseColor.rgb * lit + gloss + edge * 0.1) + diffuseColor.rgb * max(vColor.a - 1.03, 0.0) * ${shine.toFixed(2)}) * ${spill('place')}
          + ${vec(sheen)} * edge * (diffuseColor.rgb + 0.06);`,
      )
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectSpecular *= smoothstep(0.98, 0.3, roughnessFactor) * 0.7 + 0.1;')
  }
  m.customProgramCacheKey = () => `paint${sway}${wood}${!!melt}${veil}${hinged}${!!pose.vertex}${tinted}`
  return m
}

// What the model stands in: a dark room with soft blue light from above. It fills the shade and shows up in windows.
export function studio(renderer) {
  const scene = new Scene()
  const dome = new SphereGeometry(20, 32, 16)
  const sky = new Color(mood.sky), rim = new Color(mood.rim), floor = new Color(mood.floor)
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

// The moon. Its shadow box fits the ground you can see, so a small shadow map stays sharp.
export function lights(texels) {
  const from = new Vector3(...mood.from)
  const across = new Vector3(0, 1, 0).cross(from).normalize()
  const upward = from.clone().normalize().cross(across)
  const sun = new DirectionalLight(mood.sun, mood.strength)
  sun.castShadow = true
  sun.shadow.mapSize.set(texels, texels)
  sun.shadow.radius = mood.soft
  sun.shadow.normalBias = 0.04
  const box = Object.assign(sun.shadow.camera, { near: 1, far: 110 })
  box.layers.enable(1) // for things that are out of sight, but still throw a shadow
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

const vec = (v) => `vec3(${v.map((n) => n.toFixed(3))})`
const quad = new BufferGeometry()
quad.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))

// Real depth of field. The scene's depth says how far each dot is from the sharp slice, and the further it is,
// the wider the round spot it is smeared into. The slice leans back a little, as a tilted lens makes it do.
export class Lens {
  constructor(renderer, { spots = 34, touches = 12, samples = 4 } = {}) {
    this.renderer = renderer
    const target = (o) => new WebGLRenderTarget(1, 1, { depthBuffer: false, ...o })
    // Lamps make dots brighter than white.
    this.sharp = target({ depthBuffer: true, samples, depthTexture: new DepthTexture(1, 1), type: HalfFloatType })
    this.shade = target()
    this.small = target({ type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter })
    this.soft = target({ type: HalfFloatType })
    this.even = target({ type: HalfFloatType })
    this.glow = target({ type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter })
    this.flare = target({ type: HalfFloatType })

    this.shared = {
      depth: { value: this.sharp.depthTexture },
      sharp: { value: this.sharp.texture },
      shade: { value: this.shade.texture },
      small: { value: this.small.texture },
      soft: { value: this.soft.texture },
      even: { value: this.even.texture },
      glow: { value: this.glow.texture },
      flare: { value: this.flare.texture },
      view: { value: null }, // the camera's two matrices, for the lamp spots
      lens: { value: null },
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
          uniform sampler2D depth, sharp, shade, small, soft, even, glow, flare;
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
          vec3 darken(vec3 c, float t) { return c * mix(${vec(mood.dark)}, vec3(1.0), t); }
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
      gl_FragColor = vec4(min(darken(texture2D(sharp, at).rgb, touch(at)), 6.0), blur(at));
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
      gl_FragColor = vec4(c * smoothstep(${mood.spark[0].toFixed(2)}, ${mood.spark[1].toFixed(2)}, max(c.r, max(c.g, c.b))), 1.0);
    }`)

    this.finish = pass(`void main() {
      vec2 o = max(dot1, abs(blur(at)) * reach * 0.17);
      vec4 s = 0.25 * (texture2D(even, at + o) + texture2D(even, at - o) + texture2D(even, at + vec2(o.x, -o.y)) + texture2D(even, at + vec2(-o.x, o.y)));
      vec3 c = darken(texture2D(sharp, at).rgb, touch(at));
      c = mix(c, s.rgb, max(smoothstep(0.01, 0.12, abs(blur(at))), s.a));
      c += (textureLod(glow, at, 1.0).rgb + textureLod(glow, at, 2.5).rgb + textureLod(glow, at, 4.0).rgb) * ${mood.bloom.toFixed(3)};
      c += texture2D(flare, at).rgb;
      // Very bright dots fade to white softly. Everything else keeps its colour.
      float peak = max(c.r, max(c.g, c.b));
      if (peak > 0.7) {
        float fit = 1.0 - 0.09 / (peak - 0.4);
        c = mix(vec3(fit), c * fit / peak, 1.0 / (0.12 * (peak - fit) + 1.0));
      }
      // A photo's touch: richer colour, tinted light and shade, soft dark corners, deep darks.
      float light = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = max(mix(vec3(light), c, ${mood.rich.toFixed(2)}), 0.0) * mix(${vec(mood.low)}, ${vec(mood.high)}, smoothstep(0.0, 0.5, light));
      vec2 q = at - 0.5;
      c *= 1.0 - smoothstep(0.12, 0.62, dot(q, q)) * ${mood.corner.toFixed(2)};
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
      vec3 g = clamp(gl_FragColor.rgb, 0.0, 1.0);
      gl_FragColor.rgb = mix(g, g * g * (3.0 - 2.0 * g), ${mood.curve.toFixed(2)});
    }`)

    // Each lamp is one round spot: a soft halo when it is sharp, a wide even disc when it is out of focus.
    // A lamp behind something stays dark.
    this.spots = new ShaderMaterial({
      uniforms: { ...this.shared, stage, hush },
      blending: AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      vertexShader: `attribute vec4 lampAt;
        attribute vec3 tone;
        uniform sampler2D depth;
        uniform mat4 view, lens;
        uniform float hush;
        uniform vec4 eye, slice, stage;
        uniform vec3 zone;
        uniform vec2 reach;
        varying vec2 at;
        varying vec4 c;
        void main() {
          vec4 p = view * vec4(lampAt.xyz, 1.0), q = lens * p;
          vec2 middle = q.xy / q.w;
          float off = dot(p.xyz, slice.xyz) - slice.w;
          float far = min(max(abs(off) - zone.x, 0.0) / (off > 0.0 ? zone.y : zone.z), 1.0);
          float seen = 0.0;
          for (int i = 0; i < 5; i++) {
            vec2 o = i == 0 ? vec2(0.0) : vec2(cos(float(i) * 1.571), sin(float(i) * 1.571)) * reach * 0.18;
            float z = eye.x * eye.y / (eye.y - texture2D(depth, middle * 0.5 + 0.5 + o).r * (eye.y - eye.x));
            seen += step(-p.z - 0.45, z) * 0.2;
          }
          float close = lampAt.w * 4.5 / (-p.z * 2.0 * eye.w), wide = far * reach.y * 1.05;
          float size = max(close * (1.0 - far * 0.6), wide);
          c.a = smoothstep(0.75, 1.3, wide / close);
          c.rgb = tone * seen * mix(0.5, clamp(0.55 * close / size, 0.05, 0.5), c.a) * ${spill('lampAt')};
          at = position.xy;
          gl_Position = seen > 0.0 ? vec4(middle + position.xy * size * vec2(reach.x / reach.y, 1.0) * 2.0, 0.0, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: `varying vec2 at;
        varying vec4 c;
        void main() {
          float d = length(at);
          float halo = exp(-d * d * 6.0) * smoothstep(1.0, 0.6, d), disc = smoothstep(1.0, 0.88, d) * (0.75 + 0.25 * smoothstep(0.4, 0.95, d));
          gl_FragColor = vec4(c.rgb * mix(halo, disc, c.a), 1.0);
        }`,
    })
    this.lampScene = new Scene()

    this.mesh = new Mesh(quad)
    this.mesh.frustumCulled = false
    this.scene = new Scene()
    this.scene.add(this.mesh)
    this.camera = new Camera()
  }

  // lamps: {x, y, z, size, tone}
  halos(lamps) {
    const g = new InstancedBufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
    g.setIndex([0, 1, 2, 0, 2, 3])
    g.setAttribute('lampAt', new InstancedBufferAttribute(new Float32Array(lamps.flatMap(({ x, y, z, size }) => [x, y, z, size])), 4))
    g.setAttribute('tone', new InstancedBufferAttribute(new Float32Array(lamps.flatMap(({ tone }) => new Color(tone).multiplyScalar(mood.halo).toArray())), 3))
    g.instanceCount = lamps.length
    const mesh = new Mesh(g, this.spots)
    mesh.frustumCulled = false
    this.lampScene.add(mesh)
    return mesh
  }

  setSize(w, h) {
    this.sharp.setSize(w, h)
    const [u, v] = [Math.ceil(w / 2), Math.ceil(h / 2)]
    for (const t of [this.shade, this.small, this.soft, this.even, this.flare]) t.setSize(u, v)
    this.glow.setSize(Math.ceil(w / 8), Math.ceil(h / 8))
    this.shared.dot1.value.set(1 / w, 1 / h)
    this.shared.reach.value.set((mood.reach * h) / w, mood.reach)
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
    const face = camera.getWorldDirection(new Vector3())
    face.lerp(face.clone().setY(0).normalize(), 0.6).normalize()
    const n = face.transformDirection(camera.matrixWorldInverse)
    this.shared.slice.value.set(n.x, n.y, n.z, n.dot(focus.clone().applyMatrix4(camera.matrixWorldInverse)))
    this.draw(this.contact, this.shade)
    this.draw(this.shrink, this.small)
    this.draw(this.smear, this.soft)
    this.draw(this.settle, this.even)
    this.draw(this.shine, this.glow)
    this.shared.view.value = camera.matrixWorldInverse
    this.shared.lens.value = camera.projectionMatrix
    this.renderer.setRenderTarget(this.flare)
    this.renderer.render(this.lampScene, this.camera)
    this.draw(this.finish, null)
  }
}
