import { chromium } from 'playwright-core'
import { createServer, preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

await mkdir('test-results', { recursive: true })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'msedge',
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
const desktop = { width: 1366, height: 768 }
const mobile = { width: 390, height: 844 }

async function inspect(build, url) {
  const page = await browser.newPage({ viewport: desktop })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const capture = async (name) => {
    await page.waitForTimeout(250)
    return page.screenshot({ path: `test-results/${build}-${name}.png` })
  }
  const assets = new Set([
    'island.glb',
    'garden.hdr',
    'inside.hdr',
    'daylight.jpg',
    'kitchen.hdr',
    'kitchen.jpg',
  ])
  page.on('response', (response) => {
    if (response.ok()) assets.delete(new URL(response.url()).pathname.replace(/^\/models\//, ''))
  })
  await page.goto(url)
  await page.locator('canvas').waitFor()
  await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--north') !== '')
  await page.evaluate(() => document.fonts.ready)
  await page.getByRole('heading', { name: 'Creative Developer' }).waitFor()
  await capture('overview')
  assert.equal(assets.size, 0, 'Missing scene assets: ' + [...assets].join(', '))
  await button('Controls').click()
  await page.getByRole('dialog').waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  const heading = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--north'))
  const start = await heading()
  await page.mouse.wheel(0, 2000)
  await page.waitForTimeout(200)
  assert.equal(await heading(), start)
  await page.setViewportSize(mobile)
  await capture('phone')
  await page.setViewportSize(desktop)
  // Clear the dialog button's keyboard focus ring before comparing frames.
  await page.mouse.click(870, 595)
  const beforeDrag = await capture('fixed-angle')
  await page.mouse.down()
  await page.mouse.move(870, 150, { steps: 6 })
  await page.mouse.up()
  await page.keyboard.press('ArrowUp')
  assert.ok(
    beforeDrag.equals(await capture('vertical-drag')),
    'Vertical input should leave the island unchanged',
  )
  await page.mouse.move(870, 595)
  await page.mouse.down()
  await page.mouse.move(460, 150, { steps: 12 })
  await page.mouse.up()
  await capture('rotated')
  assert.notEqual(await heading(), start)
  await button('Click to explore').click()
  await page.locator('main.approach').waitFor()
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.intro')).opacity === '0')
  await page.setViewportSize(mobile)
  await page.mouse.wheel(0, -2000)
  await page.setViewportSize(desktop)
  const ready = button('Click to look around')
  await ready.waitFor()
  await page.mouse.move(15, 150)
  const arrival = await capture('arrival')
  await page.mouse.wheel(0, -2000)
  assert.ok(await ready.isVisible())
  await button('Replay intro').click()
  await page.waitForFunction(
    (yaw) => document.documentElement.style.getPropertyValue('--north') === yaw,
    start,
  )
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowUp')
  await page.waitForFunction(
    (yaw) => document.documentElement.style.getPropertyValue('--north') !== yaw,
    start,
  )
  await page.keyboard.press('Enter')
  await page.locator('main.approach').waitFor()
  await button('Skip intro').click()
  await page.mouse.move(15, 150)
  const skipped = await capture('skipped')
  assert.ok(arrival.equals(skipped), 'Animated and skipped arrivals should match')
  await ready.click()
  await page.keyboard.down('w')
  await page.locator('#location').getByText('Entrance').waitFor({ timeout: 10000 })
  await page.keyboard.up('w')
  await capture('inside')
  // Check both sight lines from the junction. Use the same mouse sensitivity as walking.
  for (const [name, dx] of [
    ['dining', -1122],
    ['lounge', 2244],
    ['studio', -1122],
  ]) {
    await page.evaluate(
      (movementX) => document.dispatchEvent(new MouseEvent('mousemove', { movementX, bubbles: true })),
      dx,
    )
    await capture(name)
  }
  await page.keyboard.press('Escape')
  await button('Resume walk').click()
  await page.keyboard.down('k')
  await page.waitForTimeout(1750)
  await page.keyboard.up('k')
  await capture('torso')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await button('Resume walk').waitFor()
  await page.close()

  const phone = await browser.newPage({
    viewport: mobile,
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  phone.on('pageerror', (e) => errors.push(e.message))
  await phone.goto(url)
  await phone.waitForFunction(() => document.documentElement.style.getPropertyValue('--north') !== '')
  const original = await phone.evaluate(() => document.documentElement.style.getPropertyValue('--north'))
  const input = await phone.context().newCDPSession(phone)
  for (const [type, x] of [
    ['touchStart', 105],
    ['touchMove', 160],
    ['touchMove', 200],
    ['touchMove', 225],
    ['touchEnd', 0],
  ]) {
    await input.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: x ? [{ x, y: 620 - (x - 105) * 3 }] : [],
    })
    // A zero-duration fling consumes the next tap in Chromium.
    await phone.waitForTimeout(110)
  }
  await phone.waitForTimeout(400)
  await phone.waitForFunction(
    (yaw) => document.documentElement.style.getPropertyValue('--north') !== yaw,
    original,
  )
  await phone.getByRole('button', { name: 'Tap to explore' }).tap()
  await phone.getByRole('button', { name: 'Tap to look around' }).waitFor({ timeout: 1500 })
  await phone.getByRole('button', { name: 'Tap to look around' }).tap()
  await phone.locator('.stick').waitFor()
  await phone.getByRole('button', { name: 'Pause' }).tap()
  await phone.getByRole('button', { name: 'Resume walk' }).waitFor()
  await phone.close()
  assert.deepEqual(errors, [])
  console.log(build + ' passed')
}
try {
  for (const build of ['dev', 'production']) {
    const options = { host: '127.0.0.1', port: 5192 }
    const server =
      build === 'dev' ? await createServer({ server: options }) : await preview({ preview: options })
    if (build === 'dev') await server.listen()
    try {
      await inspect(build, server.resolvedUrls.local[0])
    } finally {
      await server.close()
    }
  }
} finally {
  await browser.close()
}
