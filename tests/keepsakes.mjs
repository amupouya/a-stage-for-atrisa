import { join } from 'node:path'
import assert from 'node:assert/strict'
import { browser, page, click, mode, advance, shot, walk, errors, out } from './walkthrough.mjs'
try {
  await page.goto('http://127.0.0.1:8080')
  await page.evaluate(() =>
    localStorage.setItem(
      'seoul.winter',
      JSON.stringify({
        chapter: 4,
        stars: [true, true, true],
        complete: true,
        birthday: true,
        books: true,
        hours: true,
        float: true,
        photos: true,
        z: 14,
      }),
    ),
  )
  await page.reload()
  await click('#resume')
  await mode('walk')
  await advance(6)
  await shot('friend')
  await click('#pause')
  await click('#photo')
  await page.evaluate(() => {
    let e = document.querySelectorAll('.cameraTools input')[6]
    e.value = 3
    e.dispatchEvent(new Event('input'))
  })
  await shot('photo')
  const download = page.waitForEvent('download', { timeout: 90000 })
  await click('#capture')
  await (await download).saveAs(join(out, 'postcard.png'))
  await click('#done')
  async function jump(id) {
    await click('#pause')
    await click('#memories')
    await click('#' + id)
  }
  await jump('gohours')
  await mode('walk')
  await walk()
  await click('#action')
  await page.evaluate(() => {
    let callback,
      now = performance.now(),
      real = requestAnimationFrame
    window.requestAnimationFrame = (f) => (callback = f)
    document.querySelector('#drive').click()
    const key = (key, down) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key }))
    for (const [j, time] of [8, 15, 12, 13, 8].entries()) {
      let k = j % 2 ? 'ArrowRight' : 'ArrowLeft'
      key(k, true)
      for (let i = 0; i < 61; i++) {
        if (i === time) key(k, false)
        callback((now += 50))
      }
    }
    window.requestAnimationFrame = real
  })
  await shot('prize')
  assert.match(await page.locator('#panel').innerText(), /Main character energy/)
  await click('#back')
  await click('#close')
  await jump('gofloat')
  await mode('walk')
  await walk()
  await click('#action')
  await advance(10)
  await shot('silk')
  await click('#land')
  await jump('finish')
  await mode('globe')
  await advance(1)
  await page.mouse.move(301, 160)
  await page.mouse.down()
  await page.mouse.move(301, 358, { steps: 10 })
  await page.mouse.up()
  await advance(0.1)
  await shot('secret')
  console.log(await page.evaluate(() => performance.memory.usedJSHeapSize))
  assert.deepEqual(errors, [])
  console.log('PASS')
} finally {
  await browser.close()
}
