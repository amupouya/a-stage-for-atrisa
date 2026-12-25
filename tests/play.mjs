import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1056, height: 650 } })
let errors = []
page.on('pageerror', (err) => {
  console.log(err)
  errors.push(err)
})
page.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text())
})
await page.route('**/story.js', async (route) => {
  const res = await route.fetch()
  await route.fulfill({
    response: res,
    body:
      (await res.text()).replace(
        /requestAnimationFrame\(animate\);?\s*\}/,
        'if(!ready)requestAnimationFrame(animate)\n}',
      ) +
      `
 window.game={
 paint(){tick(.01);renderer.render(world,camera)}, get mode(){return mode}, get chapter(){return chapter},
 info(){return [hero.position.toArray(),renderer.info.render.calls,renderer.info.render.triangles]},
 advance(seconds){for(let i=0;i<Math.round(seconds*40);i++)tick(.025)},
 async walk(){
 let a=area==='street'?closest():objectives()[0]
 if(area==='street'&&Math.abs(hero.position.z-a.p.z)>4){
 walkTo=vec(bend(hero.position.z),0,hero.position.z)
 this.advance(2)
 }
 walkTo=a.p.clone()
 for(let n=0;n<550&&gap(a)>1.19;n++)tick(.025)
 this.advance(.22);walkTo=null;frameCamera(1,true)
 return [gap(a),a.name]
 }
 }`,
  })
})
const click = (sel) => page.evaluate((sel) => document.querySelector(sel).click(), sel)
const advance = (n) => page.evaluate((n) => game.advance(n), n)
const mode = async (name) => {
  await page.waitForFunction((n) => game.mode === n, name, { timeout: 30000 })
  console.log(name)
}
const shot = async (n) => {
  if (n !== 'mobile') await page.evaluate(() => game.paint())
  await page.waitForTimeout(680)
  await page.screenshot({ path: '/tmp/' + n + '.jpg', quality: 90 })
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
  await advance(8)
  await mode('walk')
  console.log(await page.evaluate(() => game.info()))
  await shot('street')
  await page.keyboard.press('e')
  await mode('card')
  await shot('invitation')
  await click('#next')
  for (let i = 0; i < 3; i++) {
    await walk()
    await shot('find' + i)
    await click('#action')
    await mode('search')
    await page.keyboard.press(String([1, 2, 1][i]))
    if (i === 0) await shot('riddle')
    await page.keyboard.press(String([2, 1, 3][i]))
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
  await page.setViewportSize({ width: 1056, height: 650 })
  await advance(1)
  for (let i of [1, 1, 1, 2, 2, 2, 2, 5, 5])
    await page.evaluate((i) => document.querySelectorAll('#lightControls button')[i].click(), i)
  await mode('solved')
  await advance(0.52)
  await shot('solved')
  await advance(3)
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
  await advance(13)
  await shot('model')
  await advance(5.1)
  await shot('bow')
  await advance(4)
  await mode('verse')
  for (let i = 0; i < 6; i++) {
    if (i === 5) {
      await page.waitForTimeout(3800)
      await shot('signature')
      assert.match(await page.locator('#panel').innerText(), /Pouya/)
    }
    await click('#next')
  }
  await mode('transform')
  await advance(6)
  await mode('globe')
  await shot('globe')
  await click('#shake')
  await page.mouse.move(404, 300)
  await page.mouse.down()
  await page.mouse.move(615, 320)
  await page.mouse.up()
  await page.setViewportSize({ width: 390, height: 844 })
  await advance(1.2)
  await shot('mobile-globe')
  await click('#replay')
  await mode('ending')
  await advance(22)
  await mode('verse')
  for (let i = 0; i < 6; i++) await click('#next')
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
