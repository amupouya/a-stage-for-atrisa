import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { show } from '../src/game/direction.js'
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
try {
  await page.goto('http://127.0.0.1:8080')
  await page.waitForFunction(() => window.game)
  await click('#begin')
  await mode('intro')
  await advance(0.33)
  await shot('intro')
  await advance(5.47)
  await shot('greeting')
  await advance(2.5)
  await mode('walk')
  await shot('street')
  if (mobile) await click('#action')
  else await page.keyboard.press('e')
  await mode('card')
  await shot('invitation')
  await click('#next')
  for (let i = 0; i < 3; i++) {
    await walk()
    await shot('find' + i)
    await click('#action')
    await mode('search')
    const choose = (n) =>
      mobile
        ? page
            .locator('.keepsakes button')
            .nth(n - 1)
            .tap()
        : page.keyboard.press(String(n))
    await choose([1, 2, 1][i])
    if (i === 0) await shot('riddle')
    await choose([2, 1, 3][i])
    await mode('wish')
    await advance(1.34)
    await shot('wish' + i)
    await advance(0.94)
    await mode('card')
    await click('#next')
  }
  await click('#next')
  await walk()
  await click('#action')
  await mode('walk')
  await shot('cafe')
  await walk()
  await click('#action')
  await mode('piano')
  await shot('piano')
  await page.waitForFunction(() => !document.querySelector('#back').disabled)
  await click('#back')
  await advance(0.3)
  await click('#action')
  await mode('piano')
  await page.waitForFunction(() => !document.querySelector('#again').disabled)
  await click('#again')
  for (let seq of [
    [0, 2, 4],
    [0, 2, 4, 5, 4],
    [5, 4, 2, 1, 2, 0],
  ]) {
    await page.waitForFunction(() => document.querySelector('#listen')?.textContent.includes('Your turn'))
    await click('[data-key="6"]')
    await click('#hint')
    for (let k of seq) await click('[data-key="' + k + '"]')
  }
  await mode('box')
  await advance(2.6)
  await shot('box')
  await advance(4)
  await mode('card')
  await click('#next')
  await walk()
  await click('#action')
  await mode('walk')
  await shot('gallery')
  await walk()
  await click('#action')
  await advance(1)
  await shot('puzzle')
  await click('#back')
  await mode('walk')
  await advance(0.1)
  await click('#action')
  await mode('lights')
  await page.setViewportSize({ width: 390, height: 844 })
  await advance(1)
  await shot('phone-puzzle')
  await page.setViewportSize(viewport)
  await advance(1)
  for (let i of [1, 1, 1, 2, 2, 2, 2, 5, 5])
    if (mobile) await page.locator('#lightControls button').nth(i).tap()
    else await page.evaluate((i) => document.querySelectorAll('#lightControls button')[i].click(), i)
  await mode('solved')
  await advance(1.78)
  await shot('solved')
  await advance(1.06)
  await click('#next')
  await shot('ticket')
  await click('#next')
  await walk()
  await shot('theatre')
  await click('#action')
  await mode('doors')
  await advance(4)
  await mode('walk')
  await shot('hall')
  await walk()
  await click('#action')
  await mode('ending')
  let previous = 0
  for (const [mark, time] of Object.entries({
    reaction: 2.9,
    curtains: 8.7,
    model: 13,
    delivery: 17.61,
    bow: 19.97,
    salute: 21.56,
    letter: 25.28,
  })) {
    await advance(time - previous)
    await shot(mark)
    previous = time + 0.01
  }
  await advance(show.letter - previous + 0.1)
  await mode('verse')
  const letter = []
  for (let i = 0; i < 6; i++) {
    letter.push(...(await page.locator('.verse p').allTextContents()))
    assert.ok(
      await page.locator('.verse p').evaluateAll((lines) =>
        lines.every((line) => {
          const r = line.getBoundingClientRect()
          return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight
        }),
      ),
    )
    if (i === 5) {
      await page.waitForTimeout(3800)
      await shot('signature')
      assert.match(await page.locator('#panel').innerText(), /Pouya/)
    }
    await click('#next')
  }
  assert.equal(letter[0], 'Dear Atrisa,')
  assert.deepEqual(letter.slice(-3), [
    'Merry Christmas, Atrisa Ghafari.',
    '메리 크리스마스, 아트리사.',
    '— Pouya',
  ])
  await mode('transform')
  await advance(2.84)
  await shot('glass')
  await advance(3)
  await mode('globe')
  await shot('globe')
  await click('#shake')
  if (mobile) {
    const touch = await page.context().newCDPSession(page)
    for (const [type, x] of [
      ['touchStart', 83],
      ['touchMove', 266],
      ['touchEnd', 0],
    ])
      await touch.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 392 }] : [] })
  } else {
    await page.mouse.move(404, 300)
    await page.mouse.down()
    await page.mouse.move(615, 320)
    await page.mouse.up()
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await advance(1.2)
  await shot('mobile-globe')
  await click('#replay')
  await mode('ending')
  await advance(show.letter + 0.2)
  await mode('verse')
  for (let i = 0; i < 6; i++) {
    const next = await page.locator('.verse p').allTextContents()
    assert.ok(next.length >= 2)
    await advance(next.length * 1.35 + (i === 5 ? 6.4 : 4.2) + 0.01)
  }
  await mode('transform')
  await advance(6)
  await mode('globe')
  await click('#revisit')
  await mode('walk')
  await advance(1)
  await shot('mobile-game')
  await page.reload()
  await page.waitForTimeout(900)
  await shot('mobile')
  assert.equal(errors.length, 0)
  console.log('PASS')
} finally {
  await browser.close()
}
