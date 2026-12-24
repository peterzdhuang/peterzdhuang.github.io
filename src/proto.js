// Three prototypes of the round 4 look, on one city block: the courtyard home, a cafe and a market street.
// a = dusk lanterns, b = daylight diorama, c = night cutaway. Same block, other light, other crowd.
import { MathUtils, Mesh, MeshBasicMaterial, PerspectiveCamera, Plane, Raycaster, RingGeometry, Scene, Timer, Vector2, Vector3, WebGLRenderer } from 'three'
import { build } from './buildings.js'
import { cafe, parts as cafeParts } from './cafe.js'
import { ground } from './ground.js'
import { home, parts as homeParts, plinth } from './home.js'
import { dimmer, lamps, lightUp } from './lamps.js'
import { hero, hush, Lens, lights, mood, paint, stage, studio, wind } from './look.js'
import { market, people } from './market.js'
import { Crowd } from './people.js'
import { places } from './places.js'
import { Parts } from './shapes.js'
import { street } from './street.js'
import { hideHint, isOpen, moveSay, moveSign, open, say, setNear } from './ui.js'
import { Walker } from './walker.js'
import { decks, floorAt, plan, survey } from './world.js'

// lamp: how strong the lamps are along the streets, in the market and in rooms. hush: how much of the light outside is left when you are in a room.
const kinds = {
  a: {
    light: {
      sun: '#ffab7c', strength: 1.7, from: [-19, 10.5, 15], soft: 3, sky: '#6a80d6', rim: '#a87f9f', floor: '#3b2b3a', fill: 0.8,
      lamps: 1.3, shine: 1, halo: 0.5, home: 0.62, dark: [0.17, 0.1, 0.16], low: [0.9, 0.94, 1.12], high: [1.05, 1, 0.93],
      rich: 1.08, corner: 0.8, curve: 0.3, bloom: 0.05, spark: [0.9, 2.2], reach: 0.021, table: '#2a323d', asphalt: '#565560', concrete: '#cdbda6',
    },
    lamp: { street: 0.65, market: 1, room: 1.2 }, hush: 0.5,
    density: 1, lanterns: true, paving: '#b39c80', strip: '#8a745c',
    cloths: ['#2f4a63', '#8c3b2e', '#c98f3a', '#5b6b47', '#d8c7a4', '#3f6f6b', '#6b4a6a', '#a8553a', '#394052', '#7d5a45'],
  },
  b: {
    light: {
      sun: '#fff0d6', strength: 2.4, from: [-14, 19, 15], soft: 5, sky: '#d5e4f6', rim: '#fff1de', floor: '#d3c4ae', fill: 0.88,
      lamps: 0, shine: 0.12, halo: 0, home: 0, dark: [0.4, 0.32, 0.32], low: [1, 0.99, 1.01], high: [1.02, 1, 0.965],
      rich: 1.0, corner: 0.22, curve: 0.25, bloom: 0.03, spark: [0.9, 2.0], reach: 0.019, table: '#b9aea0', asphalt: '#86858a', concrete: '#ddd1bd',
    },
    lamp: { street: 1, market: 1, room: 1 }, hush: 1,
    density: 0.72, lanterns: false, paving: '#ddd0bb', strip: '#bfae94',
    cloths: ['#4f7f9f', '#c8604a', '#e8b95a', '#7f9a68', '#f3ead8', '#5fa39a', '#a98ab0', '#e08e6a', '#5a6a86', '#d9a7a0'],
  },
  c: {
    light: {
      sun: '#7fa2ff', strength: 0.85, from: [-15, 19, -3], soft: 4, sky: '#2b4080', rim: '#2b3a6b', floor: '#0d1020', fill: 0.6,
      lamps: 1.6, shine: 1.3, halo: 0.7, home: 0.42, dark: [0.08, 0.08, 0.16], low: [0.8, 0.91, 1.2], high: [1.05, 1, 0.92],
      rich: 1.02, corner: 0.85, curve: 0.25, bloom: 0.06, spark: [0.8, 2.0], reach: 0.022, table: '#161a24', asphalt: '#474a56', concrete: '#a59c92',
    },
    lamp: { street: 0.35, market: 0.5, room: 1.3 }, hush: 0.3,
    density: 0.5, lanterns: false, paving: '#a99a86', strip: '#7d705f',
    cloths: ['#3a5270', '#8c3b2e', '#b98a45', '#5b6b52', '#c9bda4', '#3f6f6b', '#6b4a6a', '#94563f', '#434a5e', '#6d5a4c'],
  },
}

const { lerp, smootherstep } = MathUtils
const phone = Math.min(screen.width, screen.height) < 600

export function start(kind) {
  const { light: look, lamp: bright, hush: quiet, density, lanterns, paving, strip, cloths } = kinds[kind]
  Object.assign(mood, look)
  plan.market = [-14.3, -0.7, -8.4, 9.75]
  decks.push((x, z) => (x > -14.2 && x < -0.8 && z > 1.7 && z < 9.7 ? 0.015 : undefined))
  Object.assign(places.find((p) => p.id === 'house'), { at: [home.x, -3.7], size: [8.4, 4.9, 8.8], door: [-6.6, -4.75] })

  const canvas = document.getElementById('town')
  const renderer = new WebGLRenderer({ canvas, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  const scene = new Scene()
  scene.environment = studio(renderer)
  scene.environmentIntensity = mood.fill
  const light = lights(phone ? 1024 : 2048)
  scene.add(light)

  ground(scene)
  dimmer.value = bright.street
  const town = build(scene, ['house', 'badminton'])
  const cars = street(scene)
  const draw = (fn, options) => {
    const p = new Parts()
    fn(p)
    const mesh = new Mesh(p.geometry(), paint(options))
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }

  // The two buildings you can walk into. `gone` goes from 0 to 1 while the roof melts away from the top down.
  const seats = []
  dimmer.value = bright.room
  const rooms = [
    { id: 'house', parts: homeParts, inside: home.inside, top: 5.9, low: home.hall + 0.3, title: "Peter's house" },
    { id: 'cafe', parts: cafeParts, inside: cafe.inside, top: 6.6, low: 0.38 },
  ].map((room) => {
    const melt = { value: 99 }
    draw((p) => seats.push(...(room.parts.keep(p) ?? [])))
    const from = lamps.length
    const lid = draw((p) => room.parts.lid(p), { melt, veil: 1 })
    return { ...room, melt, lid, gone: 0, lamps: lamps.slice(from) }
  })
  plinth()
  dimmer.value = bright.market
  draw((p) => seats.push(...market(p, { paving, strip, lanterns })), { veil: 0.6 })

  const walker = new Walker(-6.3, 2.3)
  walker.turn = 0.75
  scene.add(walker.toy.g)
  // A ring of light on the ground, so you find yourself in the crowd.
  const ring = new Mesh(new RingGeometry(0.44, 0.53, 32).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#fff1cf' }))
  ring.position.y = 0.03
  walker.toy.g.add(ring)
  const crowd = new Crowd(cloths)
  people(crowd, seats, { density, roof: rooms[1] })
  crowd.build(scene)
  survey(walker.at)

  const lens = new Lens(renderer, phone ? { spots: 18, touches: 7, samples: 2 } : {})
  if (mood.lamps) {
    lightUp()
    const seen = lamps.filter((l) => l.size)
    lens.halos(seen.filter((l) => !rooms.some((room) => room.lamps.includes(l))))
    for (const room of rooms) room.halo = lens.halos(room.lamps.filter((l) => l.size))
  }

  // Three-quarter view from the south-east, high up and far away, through a long lens.
  const camera = new PerspectiveCamera(20, 1, 1, 200)
  const [tilt, turn] = [45, 45].map((a) => (a * Math.PI) / 180)
  const back = new Vector3(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt))
  const [ahead, right] = [new Vector3(-Math.sin(turn), 0, -Math.cos(turn)), new Vector3(Math.cos(turn), 0, -Math.sin(turn))]
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const focus = new Vector3().copy(walker.at)
  const sharp = new Vector3(), zone = new Vector3(), pin = new Vector3()
  const ray = new Raycaster(), floor = new Plane(new Vector3(0, 1, 0), 0)
  let away, closer = 0, sharpness = 1, seen

  const aim = (x, y, z, far) => {
    camera.position.set(x, y, z).addScaledVector(back, far)
    camera.lookAt(x, y, z)
    camera.near = far - 30
    camera.far = far + 90
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function resize() {
    const [w, h] = [innerWidth, innerHeight]
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt((phone ? 1.3e6 : 2.6e6) / (w * h))) * sharpness
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    lens.setSize(Math.round(w * ratio), Math.round(h * ratio))
    camera.aspect = w / h
    // As much city as fits: 21.5 steps from top to bottom, and at least 13 from side to side.
    away = Math.max(21.5, (13 * h) / w) / (2 * Math.tan((camera.fov * Math.PI) / 360))
    aim(0, 0, 0, away)
    seen = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([u, v]) => (ray.setFromCamera(new Vector2(u, v), camera), ray.ray.intersectPlane(floor, new Vector3())))
    light.cover(seen)
  }
  addEventListener('resize', resize)
  resize()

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

  const keys = new Set()
  const moves = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
  addEventListener('keydown', (e) => {
    if (isOpen() || e.ctrlKey || e.metaKey || e.altKey) return
    if (moves[e.code]) keys.add(e.code), hideHint(), e.preventDefault()
    else if (e.code === 'KeyE') open(), e.preventDefault()
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', () => keys.clear())
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return
    ray.setFromCamera(new Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera)
    hideHint()
    // A click on somebody close by starts a chat, a click on a closed house walks in.
    const spot = landed()
    const friend = spot && crowd.near(spot, 0.9)
    if (friend && Math.hypot(friend.x - walker.at.x, friend.z - walker.at.z) < 2) return chat(friend)
    const house = rooms.find((room) => room.gone < 0.5 && ray.intersectObject(room.lid).length)
    const place = house ? { x: house.id === 'house' ? -6.6 : cafe.x + 0.6, z: house.id === 'house' ? -4.75 : -1.2 } : town.hit(ray)
    const goal = place?.door ? { x: place.door[0], z: place.door[1] } : place ?? spot
    if (!goal) return
    walker.goTo(goal)
    town.flag(goal)
  })

  let friend = null
  const chat = (who) => {
    friend = who
    who.stay = 5
    who.look = true
    say(who.say)
  }
  const inside = ({ inside: [w, e, n, s] }) => walker.at.x > w && walker.at.x < e && walker.at.z > n && walker.at.z < s
  let who
  const nearest = () => {
    const room = rooms.find(inside)
    who = friend ? null : crowd.near(walker.at, room ? 0.95 : 1.4, who)
    if (who) return (who.sign ??= { who, title: 'Say hi', verb: 'talk', color: '#e8853a', act: () => chat(who) })
    if (room?.title) return places.find((p) => p.id === room.id)
    let best = null, d = 2.6
    for (const p of places) {
      const far = Math.hypot(p.door[0] - walker.at.x, p.door[1] - walker.at.z)
      if (far < d && p.id !== 'house' && p.id !== 'badminton') (d = far), (best = p)
    }
    return best
  }

  const timer = new Timer()
  timer.connect(document)
  let slow = 0
  renderer.setAnimationLoop((now) => {
    timer.update(now)
    const real = timer.getDelta(), dt = Math.min(real, 0.05)
    const push = new Vector3()
    for (const k of keys) push.addScaledVector(right, moves[k][0]).addScaledVector(ahead, moves[k][1])
    if (isOpen()) keys.clear()
    walker.update(dt, push)
    if (!calm.matches) (wind.value += dt), town.update(dt), cars.drive(dt, walker.at)
    cars.dodge(walker.at)
    crowd.update(calm.matches ? 0 : dt, walker.at)

    // Roofs melt away over the room you are in.
    let indoors = false
    for (const room of rooms) {
      const now = inside(room)
      indoors ||= now
      room.gone = MathUtils.clamp(room.gone + (now ? dt : -dt) / 0.55, 0, 1)
      room.melt.value = room.gone ? lerp(room.top, room.low - 0.6, smootherstep(room.gone, 0, 1)) : 99
      // Out of sight, the roof still keeps the sun out. In daylight the sun may come in.
      room.lid.layers.set(room.gone === 1 ? 1 : 0)
      room.lid.castShadow = kind !== 'b' || room.gone < 0.5
      if (room.halo) room.halo.visible = room.gone < 0.4
    }
    // Inside, the light of the street steps back.
    const lit = rooms[0].gone > rooms[1].gone ? rooms[0] : rooms[1]
    const [w, e, n, s] = lit.inside
    stage.value.set(w - 0.4, e + 0.4, n - 0.4, s + 0.2)
    hush.value = lerp(1, quiet, smootherstep(lit.gone, 0, 1))
    closer += ((indoors ? 1 : 0) - closer) * (1 - Math.exp(-dt * 3))

    focus.lerp(walker.at, 1 - Math.exp(-dt * 6))
    // Near the edge of the model the view stays over the city.
    const [x, z] = [MathUtils.clamp(focus.x, -22, 22), MathUtils.clamp(focus.z, -14, 12)]
    aim(x, 0.8 + focus.y, z, away * lerp(1, 0.66, closer))
    light.follow(x, z)
    sharp.set(walker.at.x, walker.at.y + 0.8, walker.at.z)
    zone.set(lerp(2.2, 3.2, closer), lerp(15, 9, closer), lerp(9, 7, closer))
    hero.value.set(walker.at.x, walker.at.y + 0.8, walker.at.z, 1).applyMatrix4(camera.matrixWorldInverse)
    hero.value.w = 1.9

    const spot = (v, up) => (pin.set(v.x, up, v.z).project(camera), [((pin.x + 1) / 2) * innerWidth, ((1 - pin.y) / 2) * innerHeight])
    const above = (who, more = 0) => spot(who, (who.y ?? floorAt(who.x, who.z)) + 1.7 * who.size + more)
    if (friend && (friend.stay <= 0 || Math.hypot(friend.x - walker.at.x, friend.z - walker.at.z) > 3)) (friend = null), say('')
    if (friend) moveSay(...above(friend))
    const place = nearest()
    setNear(isOpen() ? null : place)
    if (place?.who) moveSign(...above(place.who, 0.4), true)
    else if (place) moveSign(...spot({ x: walker.at.x + 0.4, z: walker.at.z + 0.4 }, walker.at.y))

    lens.render(scene, camera, sharp, zone)

    slow = real > 0.021 ? slow + 1 : Math.max(0, slow - 2)
    if (slow > 45 && sharpness > 0.55) (sharpness *= 0.82), (slow = 0), resize()
  })
  document.title += ` · prototype ${kind}`
  window.town = { walker, places, camera, renderer, crowd, rooms, chat }
}
