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

// Clicks the ground closest to the door that a visitor could see and click, again and again, until the sign shows up.
async function clickTo(page, title) {
  for (let i = 0; i < 12 && !(await sign(page, title).isVisible()); i++) {
    const spot = await page.evaluate((title) => {
      const { walker, places, camera } = window.town
      const door = places.find((p) => p.title === title).door
      const spots = [door]
      for (let dx = -8; dx <= 8; dx++) for (let dz = -8; dz <= 4; dz++) spots.push([walker.at.x + dx, walker.at.z + dz])
      // A building hides the ground behind it.
      const hidden = ([x, z]) =>
        places.some(({ at, size }) => {
          for (let h = 0; h < size[1]; h += 0.2) {
            const k = h / camera.position.y
            if (Math.abs(x + (camera.position.x - x) * k - at[0]) < size[0] / 2 && Math.abs(z + (camera.position.z - z) * k - at[1]) < size[2] / 2) return true
          }
        })
      const far = ([x, z]) => Math.hypot(x - door[0], z - door[1])
      return spots
        .filter((s) => !hidden(s))
        .sort((a, b) => far(a) - far(b))
        .map(([x, z]) => walker.at.clone().set(x, 0, z).project(camera))
        .map((p) => ({ x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight }))
        .find(({ x, y }) => document.elementFromPoint(x, y)?.id === 'town')
    }, title)
    await page.mouse.click(spot.x, spot.y)
    await page.waitForFunction(() => !window.town.walker.moving)
  }
}

test('walk to all 11 places and open every card', async ({ page }) => {
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))

  await page.goto('/')
  await page.waitForFunction(() => window.town)

  for (const [i, title] of titles.entries()) {
    if (title === 'Apache Kafka library') {
      // One walk with the keyboard: west along the path.
      await page.keyboard.down('KeyA')
      await expect(sign(page, title)).toBeVisible()
      await page.keyboard.up('KeyA')
    } else await clickTo(page, title)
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

  expect(errors).toEqual([])
})
