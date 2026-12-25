import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
let page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
page.on('pageerror', console.log)
page.on('console', (m) => console.log(m.text()))
await page.goto(new URL('../A Stage for Atrisa.html', import.meta.url).href)
await page.waitForTimeout(1400)
await page.screenshot({ path: '/tmp/cover.jpg' })
await browser.close()
