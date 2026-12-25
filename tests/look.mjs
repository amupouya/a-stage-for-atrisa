import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error))
  page.on('response', (response) => {
    if (!response.ok()) errors.push(response.url())
  })
  const hosted = 'http://127.0.0.1:8080/'
  const offline = new URL('../A Stage for Atrisa.html', import.meta.url).href
  for (const [name, url] of [
    ['hosted', hosted],
    ['offline', offline],
  ]) {
    await page.goto(url)
    await page.waitForTimeout(2100)
    const art = page.locator('#postcard')
    const transform = () => art.evaluate((el) => getComputedStyle(el).transform)
    const start = await transform()
    await page.mouse.move(1100, 458, { steps: 10 })
    await page.waitForTimeout(500)
    assert.notEqual(await transform(), start)
    assert.ok(await page.evaluate(() => document.getAnimations().length >= 6))
    await page.screenshot({ path: '/tmp/atrisa-' + name + '.jpg', quality: 94 })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(500)
  await page.screenshot({ path: '/tmp/atrisa-mobile.jpg' })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(300)
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0)
  assert.deepEqual(errors, [])
  console.log('Menu checks passed')
} finally {
  await browser.close()
}
