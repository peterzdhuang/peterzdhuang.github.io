import './style.css'
import { Box3, PerspectiveCamera, Plane, Raycaster, Scene, Timer, Vector2, Vector3, WebGLRenderer } from 'three'
import { build } from './buildings.js'
import { ground } from './ground.js'
import { lights, studio, TiltShift, wind } from './look.js'
import { plant } from './nature.js'
import { places } from './places.js'
import { hideHint, isOpen, moveSign, open, setNear } from './ui.js'
import { Walker } from './walker.js'
import { half, survey } from './world.js'

const canvas = document.getElementById('town')

function start() {
  const renderer = new WebGLRenderer({ canvas, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  canvas.addEventListener('webglcontextrestored', () => location.reload())

  const scene = new Scene()
  scene.environment = studio(renderer)
  scene.environmentIntensity = 0.42
  const light = lights(innerWidth < 700 ? 1024 : 2048)
  scene.add(light)

  const town = build(scene)
  plant(scene)
  survey()
  scene.add(ground())

  const walker = new Walker(5.9, 3.4)
  scene.add(walker.toy.g)

  // A long lens from high up: this is what makes the town look tiny.
  const camera = new PerspectiveCamera(29, 1, 6, 80)
  const lens = new TiltShift(renderer)
  const focus = new Vector3().copy(walker.at)
  const tilt = (44 * Math.PI) / 180
  const near = 24.5
  let far = near
  let sharpness = 1
  const ray = new Raycaster()
  const floor = new Plane(new Vector3(0, 1, 0), 0)

  const aim = (x, z) => {
    camera.position.set(x, Math.sin(tilt) * far, z + Math.cos(tilt) * far)
    camera.lookAt(x, 0.6, z)
    camera.updateMatrixWorld()
  }

  function resize() {
    const w = innerWidth, h = innerHeight
    // Never draw more dots than a laptop can shade 60 times a second.
    const ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(3.2e6 / (w * h))) * sharpness
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    lens.setSize(Math.round(w * ratio), Math.round(h * ratio))
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // A phone held upright steps back until a whole house fits across.
    far = Math.max(near, 8.6 / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect))
    aim(0, 0)
    light.cover([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => {
      ray.setFromCamera(new Vector2(u, v), camera)
      return ray.ray.intersectPlane(floor, new Vector3())
    }))
  }
  addEventListener('resize', resize)
  resize()

  const keys = new Set()
  const moves = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
  addEventListener('keydown', (e) => {
    if (isOpen() || e.ctrlKey || e.metaKey || e.altKey) return
    if (moves[e.code]) keys.add(e.code), hideHint(), e.preventDefault()
    else if (e.code === 'KeyE') open(), e.preventDefault()
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', () => keys.clear())

  const boxes = places.map(({ at: [x, z], size: [w, h, d] }) => new Box3(new Vector3(x - w / 2, 0, z - d / 2), new Vector3(x + w / 2, h, z + d / 2)))
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return
    ray.setFromCamera(new Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera)
    const hit = new Vector3()
    let spot = ray.ray.intersectPlane(floor, hit)
    let best = Infinity
    boxes.forEach((b, i) => {
      const p = ray.ray.intersectBox(b, new Vector3())
      const d = p?.distanceTo(ray.ray.origin)
      if (d < best) (best = d), (spot = places[i])
    })
    if (!spot) return
    hideHint()
    if (spot.door) {
      if (spot === nearest()) return open(spot)
      spot = { x: spot.door[0], z: spot.door[1] }
    }
    walker.goTo(spot)
    town.flag(spot)
  })

  const nearest = () => {
    let best = null, d = 2.6
    for (const p of places) {
      const far = Math.hypot(p.door[0] - walker.at.x, p.door[1] - walker.at.z)
      if (far < d) (d = far), (best = p)
    }
    return best
  }

  const timer = new Timer()
  timer.connect(document)
  const pin = new Vector3()
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  let slow = 0

  renderer.setAnimationLoop((now) => {
    timer.update(now)
    const real = timer.getDelta()
    const dt = Math.min(real, 0.05)
    const push = { x: 0, z: 0 }
    for (const k of keys) (push.x += moves[k][0]), (push.z += moves[k][1])
    if (isOpen()) keys.clear()
    walker.update(dt, push)
    if (!calm.matches) (wind.value += dt), town.update(dt)

    focus.lerp(walker.at, 1 - Math.exp(-dt * 6))
    const x = Math.max(-half.x + 8, Math.min(half.x - 8, focus.x))
    // Looks a step ahead of the walker, so the place you stand at fits in the picture.
    const z = Math.max(-half.z + 7, Math.min(half.z - 6, focus.z)) - 1
    aim(x, z)
    light.follow(x, z)

    const place = nearest()
    setNear(isOpen() ? null : place)
    if (place) {
      // Just below the walker's feet, so it hides neither the place nor the walker.
      pin.set(walker.at.x, 0, walker.at.z + 0.55).project(camera)
      moveSign(((pin.x + 1) / 2) * innerWidth, ((1 - pin.y) / 2) * innerHeight)
    }

    lens.render(scene, camera)

    // Slow machine: draw fewer dots instead of dropping frames.
    slow = real > 0.021 ? slow + 1 : Math.max(0, slow - 2)
    if (slow > 45 && sharpness > 0.55) (sharpness *= 0.82), (slow = 0), resize()
  })

  // Read by the end-to-end test.
  window.town = { walker, places, camera, renderer }
}

try {
  start()
} catch (error) {
  // No WebGL: the plain page has the same facts.
  console.warn(error)
  location.replace('/resume.html')
}
