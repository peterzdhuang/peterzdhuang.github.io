// Who is out in the city tonight: where they stand, sit or stroll, and what they say. Small talk, and hints about where to go.
import { stalls } from './market.js'
import { track } from './people.js'

const PI = Math.PI
// The camera looks from the south-east, so people turn a little that way and you can see their faces.
const facing = ([x, z], [u, v]) => Math.atan2(u + 0.3 - x, v + 0.3 - z)

const sellers = {
  flowers: 'Smell this one. No? Right, it is plastic. I always forget.',
  lights: 'Pick a lantern. In red light everybody looks friendly.',
  buns: 'Hot buns! Mind the steam, it is mostly cotton.',
  fruit: 'Everything is round and fresh today. Well, it is round.',
  toys: 'Wind it up, put it down, run after it. That is the whole trick.',
}

export function locals(crowd, seats) {
  // Two or three people who chat. `from` turns the circle.
  const circle = (x, z, from, ...all) => all.forEach((who, i) => {
    const a = from + (i / all.length) * PI * 2, out = all.length > 2 ? 0.52 : 0.42
    const spot = [x + Math.sin(a) * out, z + Math.cos(a) * out]
    crowd.add({ x: spot[0], z: spot[1], turn: facing(spot, [x, z]), talk: i ? 0 : 1, ...who })
  })
  // Two friends side by side on a way there and back.
  const pair = (way, gone, a, b, v = 0.8) => {
    const first = crowd.add({ track: way, gone, side: -0.3, v, ...a })
    crowd.add({ track: way, gone, side: 0.32, v, behind: first, ...b })
  }
  const sit = (i, who) => crowd.add({ x: seats[i][0], z: seats[i][1], turn: seats[i][2], sit: seats[i][3], ...who })
  const buyer = (x, z, who) => crowd.add({ x, z, turn: PI + 0.35, ...who })

  // ---- The market.
  crowd.add({ x: -3.8, z: 2.85, turn: 0.2, outfit: 'light', cloth: '#d8503f', say: 'Peter lives behind the red gate. Go on in, the roof does not mind.' })
  for (const [x, z, sells] of stalls) crowd.add({ x, z: z - 0.52, turn: 0.1, outfit: 'seller', soft: true, talk: 0.5, say: sellers[sells] })
  crowd.add({ x: -12.85, z: 7.5, y: 0.42, turn: PI / 2, outfit: 'seller', soft: true, talk: 0.5, say: 'Extra crispy, coming up! The big one on the roof is not for sale.' })
  buyer(-8.75, 2.75, { outfit: 'bob', cloth: '#f09ab0', turn: PI + 0.5 })
  buyer(-2.45, 2.75, { outfit: 'beanie', cloth: '#5f70c0', say: 'I only came to look at the lamps. That was an hour ago.' })
  buyer(-1.85, 2.7, { outfit: 'balloon', kid: true, cloth: '#f0b43c', turn: PI + 0.8, say: 'All the cars have a key in the back. Who winds them up?' })
  buyer(-10.85, 6.3, { outfit: 'hoodie', cloth: '#6fb07a', say: 'Try the buns. I came for one and stayed for five.' })
  buyer(-10.2, 6.25, { outfit: 'pony', cloth: '#f4e6cc', turn: PI - 0.4 })
  buyer(-8.15, 6.3, { outfit: 'sun', cloth: '#5fb0b0' })
  buyer(-3.75, 6.3, { outfit: 'plain', kid: true, cloth: '#e2604c' })
  buyer(-3.1, 6.3, { outfit: 'long', cloth: '#9a7ac8', say: 'Every door in this city opens. I tried all of them.' })
  circle(-11.9, 3.55, 1.85, { outfit: 'curly', cloth: '#f08a4a', say: 'Walk up to any house. The roof comes off, like the lid of a toy box.' }, { outfit: 'cap', cloth: '#4f86c8' }, { outfit: 'bun', cloth: '#f4e6cc', say: 'My feet hurt. Best market in weeks.' })
  // At the tables, and on the bench under the big lamp.
  sit(0, { outfit: 'glasses', cloth: '#e2604c', talk: 1 })
  sit(1, { outfit: 'phone', cloth: '#6fb07a' })
  sit(3, { outfit: 'stripes', cloth: '#4f86c8', say: 'The fries are bigger than the truck. I asked about it. No answer.' })
  sit(4, { outfit: 'sun', cloth: '#f09ab0', talk: 1 })
  sit(9, { outfit: 'headphones', cloth: '#5f70c0' })
  sit(11, { outfit: 'curly', cloth: '#f0b43c', talk: 1, say: 'See the giant shuttlecock on that roof? They always look for one more player.' })
  sit(13, { outfit: 'bob', cloth: '#f4e6cc', say: 'The star above me glows in the dark. It never stops smiling. I tried to out-smile it.' })
  sit(14, { outfit: 'beanie', cloth: '#e2604c', kid: true })
  const old = track([[-13.3, 3.45], [-1.7, 3.45]])
  pair(old, 5, { outfit: 'light', cloth: '#4f86c8', say: 'We walk home this way every night. It takes nine seconds.' }, { outfit: 'hoodie', kid: true, cloth: '#e2604c' })
  pair(old, 17, { outfit: 'pack', cloth: '#f0b43c', say: 'The tower of rings by the river is Confluent. Somebody breaks things there on purpose.' }, { outfit: 'long', cloth: '#5fb0b0' })

  // ---- In front of my school.
  circle(-20.3, 1.45, 1.2, { outfit: 'glasses', cloth: '#6fb07a', say: 'We made the dome gold, so we can still find it after exams.' }, { outfit: 'pack', cloth: '#f4e6cc' })
  crowd.add({ x: -25.3, z: -1.55, turn: 0.5, sit: 0.34, outfit: 'headphones', cloth: '#f08a4a', say: 'Peter studies computer science in there. I study the ducks.' })
  pair(track([[-28.4, 1.6], [-22.4, 1.6]]), 2, { outfit: 'cap', cloth: '#9a7ac8' }, { outfit: 'pony', cloth: '#f09ab0', say: 'The library made of giant books is on the front street. You cannot miss it.' })

  // ---- The river park.
  crowd.add({ x: 4.6, z: 10.1, turn: PI / 2, sit: 0.34, outfit: 'long', cloth: '#e2604c', talk: 1, say: 'I throw in one coin a day. The fountain owes me a big wish by now.' })
  crowd.add({ x: 4.6, z: 10.75, turn: PI / 2, sit: 0.34, outfit: 'plain', cloth: '#4f86c8' })
  crowd.add({ track: track(Array.from({ length: 16 }, (_, i) => [6.75 + Math.sin((i * PI) / 8) * 1.5, 10.4 + Math.cos((i * PI) / 8) * 1.5])), gone: 3, v: 1.5, outfit: 'balloon', kid: true, cloth: '#f0b43c', say: 'I run around the fountain until it gets dizzy.' })
  circle(10.3, 11.3, 2.4, { outfit: 'bun', cloth: '#5fb0b0', say: 'The climbing wall is over the bridge. No ropes, so hold on well.' })

  // ---- Along the front street.
  circle(-24.35, 15.15, 1.2, { outfit: 'curly', cloth: '#5f70c0', say: 'Two of the pull requests in that library are from Peter.' }, { outfit: 'stripes', cloth: '#f0b43c' })
  circle(-10.6, 15.2, 1.2, { outfit: 'racket', cloth: '#6fb07a', say: 'We booked the court for one hour. That was three hours ago.' }, { outfit: 'racket', cloth: '#f4e6cc' })
  circle(19.7, 15.2, 1.1, { outfit: 'pony', cloth: '#e2604c', say: 'Three moves, then I fell. The mat is very soft.' }, { outfit: 'hoodie', cloth: '#5fb0b0' })

  // ---- Between the towers.
  crowd.add({ x: -7.15, z: -12.0, turn: 0.4, outfit: 'helmet', cloth: '#4f86c8', talk: 1, say: 'Helmet on, please! The crane is new here.' })
  circle(-22.6, -11.75, 1.2, { outfit: 'phone', cloth: '#9a7ac8', say: 'Piko Digital was a remote job. That is why the office looks so cosy.' })
  circle(3.5, -11.95, 1.2, { outfit: 'beanie', cloth: '#f08a4a', say: 'There is a big red button in the Confluent tower. Of course I pressed it.' }, { outfit: 'glasses', cloth: '#5f70c0' })
  circle(17.2, -11.85, 1.2, { outfit: 'cap', cloth: '#6fb07a', say: 'Two robots work in that tower. One checks the runbooks, the other one runs them.' }, { outfit: 'long', cloth: '#f09ab0' })

  // ---- By the radio tower and the watch shop.
  circle(17.55, 1.55, 1.2, { outfit: 'headphones', cloth: '#e2604c', say: 'Say one word to the big red radio. It tells you how sure it is.' }, { outfit: 'bob', cloth: '#5fb0b0' })
  crowd.add({ x: 3.95, z: 1.5, turn: 0.6, outfit: 'plain', cloth: '#f0b43c', say: 'I set my clock by the big watch on that roof.' })
}
