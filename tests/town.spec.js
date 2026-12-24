import { expect, test } from '@playwright/test'

// The 11 places Peter asked for, written by hand and not read from the code.
const titles = [
  "Peter's house",
  'Apache Kafka library',
  'University of Alberta',
  'Piko Digital',
  'PCL Construction',
  'Confluent',
  'Amazon',
  'Audio Jev',
  'Climbing wall',
  'Watch shop',
  'Badminton court',
]

const sign = (page, title) => page.locator('#sign').filter({ hasText: title })

// Clicks the ground closest to the goal that a visitor could see and click, again and again, until it is done.
async function clickTo(page, goal, done) {
  for (let i = 0; i < 12 && !(await done()); i++) {
    const spot = await page.evaluate((goal) => {
      const { walker, rooms, camera } = window.town
      const spots = [goal]
      for (let dx = -8; dx <= 8; dx++) for (let dz = -8; dz <= 4; dz++) spots.push([walker.at.x + dx, walker.at.z + dz])
      // A building hides the ground behind it.
      const hidden = ([x, z]) =>
        rooms.some(({ rect: [west, east, north, south], top }) => {
          for (let h = 0; h < top; h += 0.2) {
            const k = h / camera.position.y
            const [u, v] = [x + (camera.position.x - x) * k, z + (camera.position.z - z) * k]
            if (u > west && u < east && v > north && v < south) return true
          }
        })
      const far = ([x, z]) => Math.hypot(x - goal[0], z - goal[1])
      return spots
        .filter((s) => !hidden(s))
        .sort((a, b) => far(a) - far(b))
        .map(([x, z]) => walker.at.clone().set(x, 0, z).project(camera))
        .map((p) => ({ x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight }))
        .find(({ x, y }) => document.elementFromPoint(x, y)?.id === 'town')
    }, goal)
    await page.mouse.click(spot.x, spot.y)
    await page.waitForFunction(() => !window.town.walker.moving)
  }
}

// Is the roof of this house drawn?
const roof = (page, id) =>
  page.evaluate((id) => {
    const { rooms, camera } = window.town
    return camera.layers.test(rooms.find((room) => room.id === id).lid.layers)
  }, id)

// A click on a house walks in.
async function clickHouse(page, id) {
  const spot = await page.evaluate((id) => {
    const { walker, rooms, camera } = window.town
    const { rect: [west, east, north, south], top } = rooms.find((room) => room.id === id)
    const p = walker.at.clone().set((west + east) / 2, top / 2, (north + south) / 2).project(camera)
    return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight }
  }, id)
  await page.mouse.click(spot.x, spot.y)
}

test('walk to all 11 places, open every card, go into houses and talk to somebody', async ({ page }) => {
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))

  await page.goto('/')
  await page.waitForFunction(() => window.town)

  for (const [i, title] of titles.entries()) {
    if (title === 'Apache Kafka library') {
      // One walk with the keyboard: left on the screen, across the market.
      await page.keyboard.down('KeyA')
      await expect(sign(page, title)).toBeVisible()
      await page.keyboard.up('KeyA')
    } else await clickTo(page, await page.evaluate((title) => window.town.places.find((p) => p.title === title).door, title), () => sign(page, title).isVisible())
    await expect(sign(page, title)).toBeVisible()

    // Open with E and with a click on the sign, close with Esc and with the button, in turns.
    if (i % 2) await page.locator('#sign').click()
    else await page.keyboard.press('KeyE')
    const card = page.getByRole('dialog')
    await expect(card).toBeVisible()
    await expect(card.getByRole('heading', { name: title, exact: true })).toBeVisible()

    if (i % 2) await card.getByRole('button', { name: 'Close' }).click()
    else await page.keyboard.press('Escape')
    await expect(card).toBeHidden()
  }

  // Every house can be entered: one of the 11 places, and an ordinary house next to it.
  // The roof is gone while you are inside, and it comes back when you leave.
  for (const id of ['badminton', 'rowhouse']) {
    await expect.poll(() => roof(page, id)).toBe(true)
    await clickHouse(page, id)
    await expect.poll(() => roof(page, id)).toBe(false)
    if (id === 'badminton') {
      // The card opens inside, too.
      await page.keyboard.press('KeyE')
      await expect(page.getByRole('heading', { name: 'Badminton court', exact: true })).toBeVisible()
      await page.keyboard.press('Escape')
    }
    await clickTo(page, await page.evaluate((id) => window.town.rooms.find((room) => room.id === id).front, id).then(({ x, z }) => [x, z]), () => roof(page, id))
    await expect.poll(() => roof(page, id)).toBe(true)
  }

  // Next to somebody, E starts a chat: a short line in a bubble.
  const friend = await page.evaluate(() => {
    const { walker, crowd } = window.town
    const far = (p) => Math.hypot(p.x - walker.at.x, p.z - walker.at.z)
    const { x, z } = crowd.people.filter((p) => p.say && !p.room && !p.track).sort((a, b) => far(a) - far(b))[0]
    return [x, z]
  })
  await clickTo(page, friend, () => sign(page, 'to talk').isVisible())
  await page.keyboard.press('KeyE')
  await expect(page.locator('#say')).toBeVisible()
  await expect(page.locator('#say')).toHaveText(/\w+ \w+/)

  expect(errors).toEqual([])
})
