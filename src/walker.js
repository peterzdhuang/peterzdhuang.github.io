// You: how the figure in the purple hoodie walks around the city.
import { Vector3 } from 'three'
import { fits, floorAt, route, slide } from './world.js'

const SPEED = 5.6

export class Walker {
  // toy: the person in the crowd that is you, see people.js. cars: the ones that drive, see street.js.
  constructor(toy, cars) {
    this.toy = toy
    this.cars = cars
    this.at = new Vector3(toy.x, floorAt(toy.x, toy.z), toy.z)
    this.way = []
    this.best = Infinity // how close you came to the next spot of your way
    this.idle = 0 // and for how long you got no closer
    this.pace = 0
  }

  goTo(spot) {
    this.way = route(this.at, spot)
    this.best = Infinity
    this.tries = 6 // how often you may look for a new way before you give up
  }

  // push: {x, z} from the keys, or nothing to follow the clicked route.
  update(dt, push) {
    let dx = push.x, dz = push.z
    let room = Infinity
    if (dx || dz) this.way = []
    else if (this.way.length) {
      dx = this.way[0].x - this.at.x
      dz = this.way[0].z - this.at.z
      room = Math.hypot(dx, dz)
      if (room < this.best - 0.01) (this.best = room), (this.idle = 0)
      else this.idle += dt
      // On to the next spot when you are there, or as good as there. When a car holds you, you look for a way around it.
      if (room < 0.05 || (this.idle > 0.5 && room < 0.5)) this.way.shift(), (this.best = Infinity), (this.tries = 6)
      else if (this.idle > 0.5) {
        const around = route(this.at, this.way.at(-1), this.cars)
        this.way = this.tries-- ? (around.length ? around : this.way) : []
        this.best = Infinity
        this.idle = 0
      }
    }
    const l = Math.hypot(dx, dz)
    const from = { x: this.at.x, z: this.at.z }
    if (l > 0.001) {
      const go = Math.min(SPEED * dt, room)
      const [u, v] = [dx / l, dz / l]
      this.at.x += u * go
      this.at.z += v * go
      slide(this.at)
      // The keys push diagonally into most walls. Along a wall you keep your speed.
      const went = Math.hypot(this.at.x - from.x, this.at.z - from.z)
      if (room === Infinity && went > go * 0.5 && went < go) {
        this.at.x += (this.at.x - from.x) * (go / went - 1)
        this.at.z += (this.at.z - from.z) * (go / went - 1)
        slide(this.at)
      }
      if (room === Infinity && (this.at.x - from.x) * u + (this.at.z - from.z) * v < go * 0.2) this.aside(from, u, v, go)
      const off = Math.atan2(dx, dz) - this.toy.turn
      this.toy.turn += Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, dt * 12)
    }
    // Steps and floors are climbed softly.
    this.at.y += (floorAt(this.at.x, this.at.z) - this.at.y) * Math.min(1, dt * 16)
    const moved = Math.hypot(this.at.x - from.x, this.at.z - from.z)
    this.pace += ((moved > 0.0001 ? 1 : 0) - this.pace) * Math.min(1, dt * 14)
    this.toy.phase += moved * 2.9
  }

  // The keys push straight into a wall, towards u, v: step to its nearest end and around it, if that is close.
  aside({ x, z }, u, v, go) {
    const [right, left] = [1, -1].map((side) => {
      for (let d = 0.1; d < 1.6; d += 0.1) {
        const [a, b] = [x - v * d * side, z + u * d * side]
        if (!fits(a, b)) break
        if (fits(a + u * 0.3, b + v * 0.3)) return d
      }
      return Infinity
    })
    const d = Math.min(right, left)
    if (d === Infinity) return
    const step = Math.min(go, d) * (right === d ? 1 : -1)
    this.at.x = x - v * step
    this.at.z = z + u * step
  }

  get moving() {
    return this.pace > 0.02 || this.way.length > 0
  }

  // The figure in the crowd goes where you go.
  dress() {
    const { x, y, z } = this.at
    Object.assign(this.toy, { x, y, z, pace: this.pace })
  }
}
