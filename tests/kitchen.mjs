// Repeatable framing of the approved kitchen views against a local Vite dev server.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const label = process.argv[2] ?? 'review'
await mkdir('test-results', { recursive: true })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'msedge',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 675 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  const shot = async (name) => {
    await page.waitForTimeout(450)
    return page.screenshot({ path: 'test-results/' + label + '-' + name + '.png' })
  }
  await page.goto(process.env.TEST_URL || 'http://127.0.0.1:5173')
  await page.getByRole('button', { name: 'Skip intro', exact: true }).click()
  await page.getByRole('button', { name: 'Click to look around', exact: true }).click()
  await page.evaluate(async () => {
    const source = performance.getEntriesByType('resource').find((e) => e.name.includes('/src/tour.ts'))
    const { Tour } = await import(source.name)
    const original = Tour.prototype.update
    Tour.prototype.update = function (...args) {
      window.walk = this
      original.call(this, ...args)
    }
    document.dispatchEvent(new MouseEvent('mousemove', { movementX: 1 }))
  })
  await page.waitForFunction(() => window.walk !== undefined)
  const frame = async (x, z, pitch, yaw = 0) =>
    page.evaluate(
      (pose) => {
        Object.assign(window.walk.player, pose)
        window.walk.redraw()
      },
      { x, z, pitch, yaw },
    )
  await frame(-2.14, 0.15, -0.098)
  await shot('entrance')
  await frame(-2.1, -1.58, -0.421)
  const prompt = await shot('table')
  await page.keyboard.press('e')
  await page.getByRole('button', { name: 'Back to walk', exact: true }).waitFor()
  await page.waitForTimeout(580)
  await shot('ceramic')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Inspect plate' }).waitFor()
  assert.ok(prompt.equals(await shot('return')), 'Return view changed')
  await frame(-0.57, -4.85, -0.24, 0.63)
  await shot('counter')
  await frame(-2.14, 0.15, -0.098)
  await page.waitForTimeout(300)
  const stats = await page.evaluate(async () => {
    const deltas = []
    let prior = performance.now()
    for (let i = 0; i < 50; i++) {
      window.walk.player.yaw = 0.1 * Math.sin(0.12 * i)
      window.walk.redraw()
      const t = await new Promise(requestAnimationFrame)
      if (i >= 5) deltas.push(t - prior)
      prior = t
    }
    deltas.sort((a, b) => a - b)
    const gl = document.querySelector('canvas').getContext('webgl2')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      medianMs: deltas[22],
      p90Ms: deltas[40],
      renderer: info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    }
  })
  console.log({ label, stats })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
