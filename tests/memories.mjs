import assert from 'node:assert/strict'
import { browser, page, click, mode, advance, shot, walk, mobile, errors } from './walkthrough.mjs'
try {
  await page.goto('http://127.0.0.1:8080')
  await page.waitForFunction(() => window.game)
  await click('#begin')
  await mode('intro')
  await advance(8.4)
  await click('#action')
  await click('#next')
  for (const [i, name] of ['books', 'photos', 'hours', 'float', 'birthday'].entries()) {
    await mode('walk')
    await page.evaluate((i) => game.visit(i % 2 ? -1 : 1, 8 - i * 8), i)
    console.log(await page.locator('#action').textContent())
    await click('#action')
    await page.waitForTimeout(1000)
    await walk()
    await shot(name)
    await click('#action')
    if (i < 3) {
      await mode('inspect')
      await shot(name + 'View')
      if (!i) {
        await click('#prev')
        await click('#spin')
        await shot('back')
        await click('#read')
        await shot('book')
        await click('#back')
      }
      await page.evaluate((i) => {
        for (let j = 0; j < (i === 0 ? 9 : 6); j++) {
          if (i === 0 || i === 1) {
            document.getElementById(i === 0 ? 'read' : 'zoom').click()
            if (!document.querySelector('.folio')) throw new Error('Missing page')
            document.getElementById('back').click()
          }
          document.getElementById('later').click()
        }
        if (!i)
          for (const id of ['type', 'press']) {
            document.getElementById(id).click()
            document.getElementById('back').click()
          }
      }, i)
      await click('#close')
    } else if (i === 3) {
      await mode('silk')
      await advance(9)
      await shot('silk')
      await click('#land')
    } else {
      await mode('candles')
      await advance(1)
      await shot('wish')
      if (mobile) {
        const touch = await page.context().newCDPSession(page)
        const box = await page.locator('#hold').boundingBox()
        await touch.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
        })
        await advance(5.6)
        await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      } else {
        await page.keyboard.down('Space')
        await advance(5.6)
        await page.keyboard.up('Space')
      }
      await walk()
      await click('#action')
      await mode('unwrap')
      await advance(1)
      await shot('toy')
      await click('#fold')
      await shot('birthdayCard')
      await click('#seal')
      await click('#keep')
    }
    await click('#depart')
    await page.waitForTimeout(880)
  }
  await page.reload()
  await click('#resume')
  await mode('walk')
  assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('seoul.winter')).birthday))
  assert.deepEqual(errors, [])
  console.log('PASS')
} finally {
  await browser.close()
}
