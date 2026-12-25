import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const mobile = process.env.MOBILE === '1'
const viewport = mobile ? { width: 390, height: 844 } : { width: 1056, height: 650 }
const out = process.env.OUT || (mobile ? '/tmp/atrisa-art/phone' : '/tmp')
await mkdir(out, { recursive: true })
const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile })
let errors = []
page.on('pageerror', (err) => {
  console.log(err)
  errors.push(err)
})
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
await page.route('**/src/main.js', (route) =>
  route.fulfill({
    path: 'tests/simulation.js',
    contentType: 'text/javascript',
  }),
)
const click = (sel) =>
  mobile ? page.locator(sel).tap() : page.evaluate((sel) => document.querySelector(sel).click(), sel)
const advance = (n) => page.evaluate((n) => game.advance(n), n)
const mode = async (name) => {
  await page.waitForFunction((n) => game.mode === n, name, { timeout: 30000 })
  console.log(name)
}
const shot = async (n) => {
  // Let any resize events finish resetting the WebGL drawing buffer before capture.
  if (n !== 'mobile')
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => {
            game.paint()
            resolve()
          }),
        ),
    )
  await page.waitForTimeout(680)
  await page.screenshot({ path: join(out, n + '.jpg'), quality: 90 })
}
const walk = async () => {
  await mode('walk')
  let [d, name] = await page.evaluate(() => game.walk())
  console.log(name, d)
  assert.ok(d < 2.17)
}
export { browser, page, click, mode, advance, shot, walk, mobile, errors, out, viewport }
