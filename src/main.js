import './style.css'
import { MathUtils, Mesh, MeshBasicMaterial, PerspectiveCamera, Plane, Raycaster, RingGeometry, Scene, Timer, Vector2, Vector3, WebGLRenderer } from 'three'
import { bedroom } from './bedroom.js'
import { make, Shades } from './copies.js'
import { ground } from './ground.js'
import { raiseHome } from './home.js'
import { raiseOthers } from './kits.js'
import { dimmer, lamps, lightUp } from './lamps.js'
import { crane, craneArm, marbles, raisePlaces, shuttle, site } from './landmarks.js'
import { locals } from './locals.js'
import { clearing, cut, hero, hush, Lens, lights, me, mood, paint, stage, studio, wind } from './look.js'
import { market } from './market.js'
import { Crowd } from './people.js'
import { places } from './places.js'
import { Homes, raise, rooms } from './rooms.js'
import { phone } from './shapes.js'
import { street } from './street.js'
import { windKey } from './things.js'
import { hideHint, isOpen, moveSay, moveSign, open, say, setNear } from './ui.js'
import { Walker } from './walker.js'
import { floorAt, survey } from './world.js'

const canvas = document.getElementById('town')
const { clamp, lerp, smootherstep } = MathUtils
// How strong the lamps are along the streets, in the market and in rooms.
const bright = { street: 0.45, market: 0.42, room: 1.3 }

function start() {
  const renderer = new WebGLRenderer({ canvas, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  canvas.addEventListener('webglcontextrestored', () => location.reload())

  const scene = new Scene()
  scene.environment = studio(renderer)
  scene.environmentIntensity = mood.fill
  const light = lights(phone ? 1024 : 2048)
  scene.add(light)

  // The city. Lamps that come next are as strong as the dimmer says.
  dimmer.value = bright.street
  const nook = bedroom(scene), swim = ground(scene)
  raisePlaces()
  raiseOthers()
  raiseHome()
  const doors = raise(scene, bright)
  dimmer.value = bright.street
  const add = (fn, options) => {
    const mesh = new Mesh(make(fn), paint(options))
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  const plot = { x: -7.4, z: -15.5 } // the building site next to PCL
  add((p) => p.at([plot.x, 0, plot.z], 0, () => site(p)), { veil: 1 })
  const arm = add(craneArm)
  arm.position.set(plot.x + crane.x, crane.y, plot.z + crane.z)
  const roll = marbles(scene, rooms.find((room) => room.id === 'confluent'))
  // Peter's house is a toy to wind up. The key on its roof turns, and leaves with the roof.
  const home = rooms.find((room) => room.clear), key = add((p) => windKey(p, 3), { melt: home.melt, veil: 1 })
  key.position.set(home.x, 5.2, -5.45)
  const cars = street(scene)
  dimmer.value = bright.market
  const seats = market(scene)

  // Everybody in it. You are one of them, with a backpack.
  const crowd = new Crowd()
  const you = crowd.add({ x: -6.5, z: 2.75, turn: 0.75, outfit: 'hero', cloth: '#5a4fe8', pants: '#33406e', skin: '#f6c8a4', hair: '#3f2f38', size: 1.1 })
  locals(crowd, seats)
  for (const room of rooms) for (const who of room.people) crowd.add(who)
  crowd.build(scene)
  const walker = new Walker(you, cars.cars.filter((c) => c.lap))
  survey(walker.at)
  const homes = new Homes(scene)
  const shades = new Shades(scene, 160, 0.5)
  // A ring of light on the ground, so you find yourself in the crowd, and one that marks the spot you clicked.
  const ring = (r, w, opacity = 1) => {
    const mesh = new Mesh(new RingGeometry(r - w, r, 36).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#fff1cf', transparent: true, opacity, depthWrite: false }))
    scene.add(mesh)
    return mesh
  }
  const halo = ring(0.56, 0.09), flag = ring(0.42, 0.1, 0)
  const rally = rooms.find((room) => room.rally), bird = add((p) => shuttle(p, 0.8, undefined, 0.35))

  // Phones draw fewer dots, with a simpler blur.
  const lens = new Lens(renderer, phone ? { spots: 18, touches: 7, samples: 2 } : {})
  lightUp()
  // Lamps that hang on a roof go out while the roof is gone.
  const seen = lamps.filter((l) => l.size), tone = lens.halos(seen).geometry.attributes.tone, full = tone.array.slice()
  for (const room of rooms) room.spots = room.lamps.map((l) => seen.indexOf(l)).filter((i) => i >= 0)

  // You look down from the south-east, like at toys on the floor.
  // The visit opens on the whole corner of the bedroom, through a long lens. Then it glides to you, like a phone held close to the toys, with a
  // wide lens that still sees the bedroom behind them. `close` goes from 0 to 1 on the way, and `inner` to 1 when you walk in somewhere.
  // Every view has its lens and its slope in degrees, the steps that fit in from bottom to top and from side to side, and how far up it looks past you.
  const views = {
    far: { lens: 20, down: 29, high: 82, wide: 104 },
    walk: { lens: 60, down: 32, high: 15, wide: 10, lead: 2.4 },
    inside: { lens: 46, down: 42, high: 12, wide: 8.6, lead: 0.3 },
  }
  const camera = new PerspectiveCamera(20, 1, 1, 200)
  const slope = Math.PI / 4, back = new Vector3()
  const [ahead, right] = [new Vector3(-Math.sin(slope), 0, -Math.cos(slope)), new Vector3(Math.cos(slope), 0, -Math.sin(slope))]
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  // Without motion the cars stand where they would be 4 seconds in, right after the opening.
  if (calm.matches) for (let i = 0; i < 80; i++) cars.drive(0.05, walker.at)
  const focus = new Vector3().copy(walker.at), goal = new Vector3(), sharp = new Vector3(), zone = new Vector3(), pin = new Vector3()
  const ray = new Raycaster(), floor = new Plane(new Vector3(0, 1, 0), 0)
  let close = calm.matches ? 1 : 0, hold = 1.9, pace = 1 / 2.6, inner = 0
  let sharpness = 1
  // The ground that needs shadows: the whole floor, or only what you see while walking.
  const whole = [[-46, -56], [52, -56], [-46, 46], [52, 46]].map(([x, z]) => new Vector3(x, 0, z))
  let ground4

  // How far away a view is taken from.
  const reach = ({ lens, high, wide }) => Math.max(high, (wide * innerHeight) / innerWidth) / (2 * Math.tan((lens * Math.PI) / 360))
  const aim = (x, y, z, far, lens, slant, k = 1) => {
    const down = (slant * Math.PI) / 180
    back.set(Math.sin(slope) * Math.cos(down), Math.sin(down), Math.cos(slope) * Math.cos(down))
    camera.position.set(x, y, z).addScaledVector(back, far)
    camera.lookAt(x, y, z)
    camera.fov = lens
    camera.near = Math.max(2, far - lerp(80, 30, k))
    camera.far = far + lerp(180, 90, k)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function resize() {
    const [w, h] = [innerWidth, innerHeight]
    // Never draw more dots than a laptop or a phone can shade 60 times a second.
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt((phone ? 1.3e6 : 2.6e6) / (w * h))) * sharpness
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    lens.setSize(Math.round(w * ratio), Math.round(h * ratio))
    camera.aspect = w / h
    aim(0, 0, 0, reach(views.walk), views.walk.lens, views.walk.down)
    ground4 = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([u, v]) => (ray.setFromCamera(new Vector2(u, v), camera), ray.ray.intersectPlane(floor, new Vector3()).clampLength(0, 34)))
  }
  addEventListener('resize', resize)
  resize()

  function frame() {
    const k = smootherstep(close, 0, 1)
    // Near the edge of the rug the view stays over the city, but shows some of the room.
    // A phone sees less of the room, so there the opening looks a little to the right, where the bear sits.
    const aside = camera.aspect < 0.7 ? 3.5 : 0
    const [x, z] = [lerp(aside - 9, clamp(focus.x, -24, 24), k), lerp(-9 - aside, clamp(focus.z, -16, 14), k)]
    const [lens, down, high, wide, lead] = ['lens', 'down', 'high', 'wide', 'lead'].map((key) => lerp(views.walk[key], views.inside[key], inner))
    // On a narrow screen the picture is taken from farther away, and more of it is sharp.
    const away = Math.min(330, reach(views.far)), near = reach({ lens, high, wide })
    const deep = lerp(away / reach({ ...views.far, wide: 0 }), near / reach({ lens, high, wide: 0 }), k)
    aim(x, lerp(9, 0.8 + focus.y + lead, k), z, away * (near / away) ** k, lerp(views.far.lens, lens, k), lerp(views.far.down, down, k), k)
    light.cover(ground4.map((spot, i) => whole[i].clone().lerp(spot, k)))
    light.follow(x, z)
    sharp.set(lerp(walker.at.x, focus.x, inner) * k, (walker.at.y + 0.8) * k, lerp(walker.at.z, focus.z, inner) * k)
    zone.set(lerp(18, lerp(3, 3.8, inner), k), lerp(46, lerp(50, 16, inner), k), lerp(56, lerp(14, 9, inner), k)).multiplyScalar(deep)
    me.value.copy(walker.at)
    hero.value.set(walker.at.x, walker.at.y + 0.8, walker.at.z, 1).applyMatrix4(camera.matrixWorldInverse)
    hero.value.w = 1.9
  }

  // Any key, click or tap cuts the opening short.
  function skip() {
    hold = 0
    pace = 1 / 0.6
  }

  // The keys follow the screen: W walks up in the picture.
  const keys = new Set()
  const moves = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
  addEventListener('keydown', (e) => {
    skip()
    if (isOpen() || e.ctrlKey || e.metaKey || e.altKey) return
    if (moves[e.code]) keys.add(e.code), hideHint(), e.preventDefault()
    else if (e.code === 'KeyE') open(), e.preventDefault()
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', () => keys.clear())

  // Where something is in the picture.
  const spot = (x, y, z) => (pin.set(x, y, z).project(camera), [((pin.x + 1) / 2) * innerWidth, ((1 - pin.y) / 2) * innerHeight])
  const body = (who, up) => spot(who.x, (who.y ?? floorAt(who.x, who.z)) + up * who.size, who.z)
  const apart = (who) => Math.hypot(who.x - walker.at.x, who.z - walker.at.z)
  // Where a click lands, on raised floors too.
  const landed = () => {
    let y = 0, spot
    for (let i = 0; i < 4; i++) {
      floor.constant = -y
      spot = ray.ray.intersectPlane(floor, new Vector3()) ?? spot
      y = spot ? floorAt(spot.x, spot.z) : 0
    }
    floor.constant = 0
    return spot
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return
    if (close < 1) return skip()
    hideHint()
    // A click on somebody close by starts a chat, a click on a closed house walks in, and any other click walks there.
    const who = crowd.tapped((p) => Math.hypot(body(p, 0.8)[0] - e.clientX, body(p, 0.8)[1] - e.clientY), 26)
    if (who && apart(who) < 2.2) return chat(who)
    ray.setFromCamera(new Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera)
    const [first] = ray.intersectObjects(rooms.filter((room) => room.gone < 0.5).map((room) => room.lid))
    const goal = first ? rooms.find((room) => room.lid === first.object).entry : landed()
    if (!goal) return
    walker.goTo(goal)
    flag.position.set(goal.x, floorAt(goal.x, goal.z) + 0.04, goal.z)
    flag.material.opacity = 1
  })

  let friend = null
  const chat = (who) => {
    friend = who
    // Friends who walk together also wait together.
    for (const p of crowd.people) if (p === who || p.behind === who || who.behind === p) p.stay = 5
    who.look = true
    say(who.say)
  }
  // What you can open or who you can talk to: a door you stand at comes first, then people, then a door close by, or the room you are in.
  let last, here = null
  const nearest = () => {
    let best = null, d = 2.6
    for (const p of places) {
      const far = Math.hypot(p.door[0] - walker.at.x, p.door[1] - walker.at.z)
      if (far < d) (d = far), (best = p)
    }
    if (here) best = places.find((p) => p.id === here.id) ?? null
    if (best && !here && d < 1.3) return best
    last = friend ? null : crowd.near(walker.at, best ? 0.95 : 1.5, last)
    const who = last
    return who ? (who.sign ??= { who, title: 'Say hi', verb: 'talk', color: '#e8853a', act: () => chat(who) }) : best
  }

  const timer = new Timer()
  timer.connect(document)
  let slow = 0
  renderer.setAnimationLoop((now) => {
    timer.update(now)
    const real = timer.getDelta(), dt = Math.min(real, 0.05), still = calm.matches ? 0 : dt
    const push = new Vector3()
    for (const k of keys) push.addScaledVector(right, moves[k][0]).addScaledVector(ahead, moves[k][1])
    if (isOpen()) keys.clear()
    walker.update(dt, push)
    wind.value += still
    nook.run(still, walker.at)
    swim(wind.value)
    roll(wind.value)
    key.rotation.y = wind.value * 1.4
    if (still) cars.drive(dt, walker.at)
    cars.dodge(walker.at)
    walker.dress()
    // The crane swings over the half-built floors and back.
    arm.rotation.y = Math.PI - 0.45 + Math.sin(wind.value * 0.2) * 0.75

    // Doors swing open, and roofs melt away over the room you are in.
    doors.update(dt, walker.at)
    const before = homes.open
    here = homes.update(dt, walker.at)
    if (homes.open !== before) crowd.show()
    let lit = rooms[0]
    for (const room of rooms) {
      if (room.gone > lit.gone) lit = room
      if (room.gone === room.shown) continue
      room.shown = room.gone
      for (const i of room.spots) for (let k = 0; k < 3; k++) tone.array[i * 3 + k] = full[i * 3 + k] * Math.max(0, 1 - room.gone * 2.5)
      tone.needsUpdate = true
    }
    // Inside, the light of the street steps back.
    const [w, e, n, s] = lit.rect
    stage.value.set(w - 0.3, e + 0.3, n - 0.3, s + 0.3)
    hush.value = lerp(1, 0.3, smootherstep(lit.gone, 0, 1))
    cut.value.set(...(lit.walls ?? lit.rect))
    clearing.value = lit.gone
    home.clear.value = lit === home ? 0 : lit.gone
    inner += ((here ? 1 : 0) - inner) * (1 - Math.exp(-dt * 3))

    shades.start()
    for (const c of cars.cars) shades.add(c.x, c.y, c.z, 1.75, c.big ? 3.1 : 2.6, c.turn)
    crowd.update(still, you, shades)
    shades.done()
    halo.position.set(walker.at.x, walker.at.y + 0.03, walker.at.z)
    flag.material.opacity = Math.max(0, flag.material.opacity - dt * 0.9)
    flag.scale.setScalar(0.7 + flag.material.opacity * 0.5)
    flag.visible = flag.material.opacity > 0
    // The shuttlecock flies from one racket to the other.
    bird.visible = rally.gone > 0
    if (bird.visible) {
      const beat = (wind.value * 2.6) / Math.PI, t = beat % 1, way = beat % 2 < 1 ? -1 : 1, { x, y, z, far } = rally.rally
      bird.position.set(x + way * far * (t * 2 - 1), y + 3.4 * t * (1 - t), z + 0.12)
      bird.rotation.z = way * (Math.PI / 2 + 0.9 - t * 1.8)
    }

    // In a room, the picture shows you and as much of the room as it can.
    goal.copy(walker.at)
    if (here) (goal.x = lerp(goal.x, (cut.value.x + cut.value.y) / 2, 0.45)), (goal.z = lerp(goal.z, (cut.value.z + cut.value.w) / 2, 0.45))
    focus.lerp(goal, 1 - Math.exp(-dt * (here ? 3.5 : 6)))
    if (hold > 0) hold -= dt
    else close = Math.min(1, close + dt * pace)
    frame()

    if (friend && (friend.stay <= 0 || apart(friend) > 3)) (friend = null), say('')
    if (friend) moveSay(...body(friend, 1.7))
    const place = close < 1 ? null : nearest()
    setNear(isOpen() ? null : place)
    if (place?.who) moveSign(...body(place.who, 1.95), true)
    else if (place) moveSign(...spot(walker.at.x + 0.4, walker.at.y, walker.at.z + 0.4))

    lens.render(scene, camera, sharp, zone)

    // Slow machine: draw fewer dots instead of dropping frames.
    slow = real > 0.021 ? slow + 1 : Math.max(0, slow - 2)
    if (slow > 45 && sharpness > 0.55) (sharpness *= 0.82), (slow = 0), resize()
  })

  // Read by the end-to-end test.
  window.town = { walker, places, rooms, crowd, camera, renderer }
}

try {
  start()
} catch (error) {
  // No WebGL: the plain page has the same facts.
  console.warn(error)
  location.replace('/resume.html')
}
