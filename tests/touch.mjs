import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
const errors = []
page.on('pageerror', (err) => {
  errors.push(err)
  console.log(err)
})
page.on('requestfailed', (r) => console.log('request failed', r.url().slice(0, 100)))
const touch = await page.context().newCDPSession(page)
const tap = async (sel) => page.locator(sel).tap({ timeout: 30000 })
try {
  await page.goto(process.argv[2] ? pathToFileURL(process.argv[2]).href : 'http://127.0.0.1:8080/')
  await page.waitForTimeout(740)
  await tap('#sound')
  await tap('#sound')
  await tap('#begin')
  await page.waitForSelector('#action', { timeout: 150000 })
  await page.screenshot({ path: '/tmp/touch.jpg' })
  await tap('#action')
  await tap('#next')
  await tap('#guide')
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 82, y: 756 }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 46, y: 752 }] })
  await page.waitForFunction(() => !document.querySelector('#action').hidden, undefined, { timeout: 40000 })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await tap('#action')
  await page.locator('.keepsakes button').nth(1).tap()
  await tap('#next')
  assert.match(await page.locator('#task').innerText(), /1 \/ 3/)
  await page.keyboard.down('w')
  await page.keyboard.down('Shift')
  await page.waitForTimeout(880)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await page.screenshot({ path: '/tmp/touch-move.jpg' })
  assert.equal(errors.length, 0)
  console.log('Touch and keyboard passed.')
} finally {
  await browser.close()
}
