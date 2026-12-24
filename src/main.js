import './style.css'
import { MathUtils, PerspectiveCamera, Plane, Raycaster, Scene, Timer, Vector2, Vector3, WebGLRenderer } from 'three'
import { build } from './buildings.js'
import { ground } from './ground.js'
import { Lens, lights, studio, wind } from './look.js'
import { places } from './places.js'
import { street } from './street.js'
import { hideHint, isOpen, moveSign, open, setNear } from './ui.js'
import { Walker } from './walker.js'
import { half, survey } from './world.js'

const canvas = document.getElementById('town')
const { lerp, smoothstep, smootherstep } = MathUtils
// Phones draw fewer dots, with a simpler blur.
const phone = Math.min(screen.width, screen.height) < 600

function start() {
  const renderer = new WebGLRenderer({ canvas, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  canvas.addEventListener('webglcontextrestored', () => location.reload())

  const scene = new Scene()
  scene.environment = studio(renderer)
  scene.environmentIntensity = 0.62
  const light = lights(phone ? 1024 : 2048)
  scene.add(light)

  ground(scene)
  const town = build(scene)
  const cars = street(scene)
  const walker = new Walker(-6.9, 15.25)
  scene.add(walker.toy.g)
  survey(walker.at)

  // A long lens from above: you look down at the city like at a model on a table.
  // The visit opens on the whole board and then glides down to the walker. `close` goes from 0 to 1 on the way.
  const camera = new PerspectiveCamera(24, 1, 1, 100)
  const lens = new Lens(renderer, phone ? { spots: 18, touches: 7, samples: 2 } : {})
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  // Without motion the cars stand where they would be 4 seconds in, right after the opening.
  if (calm.matches) for (let i = 0; i < 80; i++) cars.drive(0.05, walker.at)
  const tilt = (38 * Math.PI) / 180
  const focus = new Vector3().copy(walker.at)
  const sharp = new Vector3(), zone = new Vector3()
  const ray = new Raycaster()
  const floor = new Plane(new Vector3(0, 1, 0), 0)
  let close = calm.matches ? 1 : 0, hold = 2, pace = 1 / 1.6
  let away, near // from the lens to the board, and to the walker
  let sharpness = 1
  // The ground that needs shadows: everything on the table, or only what you see while walking.
  const whole = [[-38, -30], [38, -30], [-38, 28], [38, 28]].map(([x, z]) => new Vector3(x, 0, z))
  let seen

  // lift moves the picture down a little, so more of the city shows behind the walker.
  const look = (x, y, z, far, lift) => {
    camera.setViewOffset(innerWidth, innerHeight, 0, -lift * innerHeight, innerWidth, innerHeight)
    camera.position.set(x, y + Math.sin(tilt) * far, z + Math.cos(tilt) * far)
    camera.lookAt(x, y, z)
    camera.updateMatrixWorld()
  }
  const upright = () => innerWidth < innerHeight

  function resize() {
    const w = innerWidth, h = innerHeight
    // Never draw more dots than a laptop or a phone can shade 60 times a second.
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt((phone ? 1.3e6 : 2.6e6) / (w * h))) * sharpness
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    lens.setSize(Math.round(w * ratio), Math.round(h * ratio))
    // Far enough for the whole board on a wide screen, and for a whole building on a phone held upright.
    const across = (2 * Math.tan((camera.fov * Math.PI) / 360) * w) / h
    away = Math.min(132, 65.7 / across + 0.8 * half.z)
    near = Math.max(42.8, 9.8 / across)
    seen = [[-1, 1, 0.08], [1, 1, 0.08], [-1, -1, -0.03], [1, -1, -0.03]].map(([u, v, lift]) => {
      look(0, 0.6, 0, near, upright() ? 0 : lift)
      ray.setFromCamera(new Vector2(u, v), camera)
      return ray.ray.intersectPlane(floor, new Vector3())
    })
  }
  addEventListener('resize', resize)
  resize()

  function frame() {
    const k = smootherstep(close, 0, 1)
    const far = away * (near / away) ** k
    const [x, z] = [focus.x * k, focus.z * k]
    camera.near = far - lerp(70, 24, k)
    camera.far = far + lerp(180, 120, k)
    // On the front street the picture moves up instead, so the edge of the model and the table show.
    look(x, 0.6 * k, z, far, upright() ? 0 : k * lerp(0.08, -0.03, smoothstep(focus.z, 8, 15)))
    light.cover(seen.map((spot, i) => whole[i].clone().lerp(spot, k)))
    light.follow(x, z)
    sharp.set(walker.at.x * k, 0.8 * k, walker.at.z * k)
    zone.set(lerp(8, 1.4, k), lerp(20, 13, k), lerp(20, 7, k))
  }

  // Any key, click or tap cuts the opening short.
  function skip() {
    hold = 0
    pace = 1 / 0.6
  }

  const keys = new Set()
  const moves = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
  addEventListener('keydown', (e) => {
    skip()
    if (isOpen() || e.ctrlKey || e.metaKey || e.altKey) return
    if (moves[e.code]) keys.add(e.code), hideHint(), e.preventDefault()
    else if (e.code === 'KeyE') open(), e.preventDefault()
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', () => keys.clear())

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return
    if (close < 1) return skip()
    ray.setFromCamera(new Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera)
    let spot = town.hit(ray) ?? ray.ray.intersectPlane(floor, new Vector3())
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
  let slow = 0

  renderer.setAnimationLoop((now) => {
    timer.update(now)
    const real = timer.getDelta()
    const dt = Math.min(real, 0.05)
    const push = { x: 0, z: 0 }
    for (const k of keys) (push.x += moves[k][0]), (push.z += moves[k][1])
    if (isOpen()) keys.clear()
    walker.update(dt, push)
    if (!calm.matches) (wind.value += dt), town.update(dt), cars.drive(dt, walker.at)
    cars.dodge(walker.at)

    focus.lerp(walker.at, 1 - Math.exp(-dt * 6))
    if (hold > 0) hold -= dt
    else close = Math.min(1, close + dt * pace)
    frame()

    const place = close < 1 ? null : nearest()
    setNear(isOpen() ? null : place)
    if (place) {
      // Just below the walker's feet, so it hides neither the place nor the walker.
      pin.set(walker.at.x, 0, walker.at.z + 0.55).project(camera)
      moveSign(((pin.x + 1) / 2) * innerWidth, ((1 - pin.y) / 2) * innerHeight)
    }

    lens.render(scene, camera, sharp, zone)

    // Slow machine: draw fewer dots instead of dropping frames.
    slow = real > 0.021 ? slow + 1 : Math.max(0, slow - 2)
    if (slow > 45 && sharpness > 0.55) (sharpness *= 0.82), (slow = 0), resize()
  })

  // Read by the end-to-end test.
  window.town = { walker, places, camera, renderer }
}

try {
  // Three prototypes of the next look: ?proto=a, b or c.
  const kind = new URLSearchParams(location.search).get('proto')
  if (['a', 'b', 'c'].includes(kind)) (await import('./proto.js')).start(kind)
  else start()
} catch (error) {
  // No WebGL: the plain page has the same facts.
  console.warn(error)
  location.replace('/resume.html')
}
