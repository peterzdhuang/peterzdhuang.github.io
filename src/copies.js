// One shape drawn many times: each copy has its own spot, size and colour.
import { Color, DataTexture, InstancedBufferAttribute, InstancedMesh, LinearFilter, Matrix4, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3 } from 'three'
import { paint } from './look.js'
import { Parts } from './shapes.js'

const m = new Matrix4(), q = new Quaternion(), at = new Vector3(), size = new Vector3(), up = new Vector3(0, 1, 0)

export const make = (fn) => {
  const p = new Parts()
  fn(p)
  return p.geometry()
}

export const put = (mesh, i, { x, y = 0, z, turn = 0, s = 1 }) => mesh.setMatrixAt(i, m.compose(at.set(x, y, z), q.setFromAxisAngle(up, turn), size.setScalar(s)))

// items: {x, z, s: size, turn, tint}. Only the parts drawn with `tint: true` take the colour.
export function many(scene, geometry, items, options) {
  const mesh = new InstancedMesh(geometry, paint({ tinted: true, ...options }), items.length)
  geometry.setAttribute('tint', new InstancedBufferAttribute(new Float32Array(items.flatMap(({ tint = '#fff' }) => new Color(tint).toArray())), 3))
  items.forEach((item, i) => put(mesh, i, item))
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  return mesh
}

// Soft dark spots under everything that stands on a floor. They fade out towards all four sides.
export class Shades {
  constructor(scene, most, strength = 0.5) {
    const n = 32, fade = (i) => Math.max(0, 1 - Math.abs((i + 0.5) / n - 0.5) * 2)
    const soft = (t) => Math.min(1, t * 1.7) ** 2 * (3 - 2 * Math.min(1, t * 1.7))
    const data = new Uint8Array(n * n * 4)
    for (let i = 0; i < n * n; i++) data.fill(255 * soft(fade(i % n)) * soft(fade(Math.floor(i / n))), i * 4, i * 4 + 4)
    const alphaMap = new DataTexture(data, n, n)
    alphaMap.magFilter = alphaMap.minFilter = LinearFilter
    alphaMap.needsUpdate = true
    this.mesh = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#0a0818', alphaMap, transparent: true, opacity: strength, depthWrite: false }), most)
    this.mesh.frustumCulled = false
    this.mesh.count = 0
    scene.add(this.mesh)
  }

  start() {
    this.mesh.count = 0
  }

  // A spot w wide and d deep.
  add(x, y, z, w, d = w, turn = 0) {
    if (this.mesh.count < this.mesh.instanceMatrix.count) this.mesh.setMatrixAt(this.mesh.count++, m.compose(at.set(x, y + 0.014, z), q.setFromAxisAngle(up, turn), size.set(w, 1, d)))
  }

  done() {
    this.mesh.instanceMatrix.needsUpdate = true
  }
}
