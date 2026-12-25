// Fixed camera marks for comparing art changes without reseeding the street.
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
const out = process.argv[2] || '/tmp/atrisa-art/review'
await mkdir(out, { recursive: true })
const mobile = process.env.MOBILE === '1'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1056, height: 650 },
    hasTouch: mobile,
    isMobile: mobile,
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  if (process.env.SOURCE)
    await page.route('**/src/**', (route) =>
      route.fulfill({
        path: join(process.env.SOURCE, new URL(route.request().url()).pathname),
        contentType: 'text/javascript',
      }),
    )
  await page.route('**/src/main.js', (route) => route.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.goto('http://127.0.0.1:8080/')
  await page.evaluate(async () => {
    const { T } = await import('./src/world/craft.js')
    const { stops } = await import('./src/game/locations.js')
    const { createWorld } = await import('./src/world/create.js')
    const { createCameraRig } = await import('./src/game/camera.js')
    const { createPerformance } = await import('./src/game/performance.js')
    const { createSpotlights } = await import('./src/puzzles/spotlights.js')
    for (const id of ['postcard', 'title', 'controls', 'hud', 'sound', 'full'])
      document.getElementById(id).hidden = true
    await (await import('./src/memories/art.js')).prepareArt()
    await (await import('./src/world/porcelain.js')).prepareCup()
    await Promise.all([document.fonts.load('20px Korea'), document.fonts.load('18px Caps')])
    const renderer = new T.WebGLRenderer({
      canvas: document.querySelector('#world'),
      antialias: true,
      preserveDrawingBuffer: true,
    })
    renderer.setSize(innerWidth, innerHeight)
    const camera = new T.PerspectiveCamera(51, innerWidth / innerHeight, 0.045, 220)
    const world = new T.Scene(),
      scene = createWorld(world),
      rig = createCameraRig(camera)
    const show = createPerformance(
      scene,
      () => {},
      () => {},
    )
    createSpotlights(scene.gallery, () => {})
    window.review = ({
      area,
      mode = 'walk',
      chapter = 1,
      elapsed = 0,
      x = 0,
      z,
      orbit = 0,
      turn = Math.PI,
      close,
      speed = 0,
      angle = 0,
      shop,
    }) => {
      scene.showArea(area)
      scene.marker.visible = false
      const { hero, cat } = scene
      hero.position.set(x, 0, z)
      hero.rotation.y = turn
      hero.visible = true
      cat.position.set(x + 0.8, 0, z - 0.9)
      cat.rotation.y = -2.7
      cat.visible = true
      if (chapter === 0) {
        cat.position.set(1.63, 0, 16.35)
        cat.rotation.y = -0.52
        cat.greet(4.5 + 5.12)
      }
      scene.letter.visible = chapter === 0
      scene.stars.forEach((m) => (m.visible = chapter === 1))
      scene.cafe.openBox(0)
      scene.cafe.lampGlow.intensity = 14
      if (mode === 'box') {
        scene.cafe.openBox(3)
        scene.cafe.lampGlow.intensity = 37
      }
      if (mode === 'ending' || mode === 'globe') {
        show.start()
        for (let i = 0; i < Math.round(elapsed * 24); i++)
          show.update({ mode: 'ending', elapsed: i / 24, t: i / 24 }, 1 / 24)
        if (mode === 'globe') {
          for (let i = 0; i <= 124; i++)
            show.update({ mode: 'transform', elapsed: i / 24, t: i / 24 }, 1 / 24)
          show.update({ mode: 'globe', elapsed: 0, t: 22 }, 1 / 24)
        }
      }
      const time = 4.5 + elapsed
      scene.animateWeather(0.02, time, area)
      hero.tick(speed ? 0.19 : 0.02, time, speed, mode === 'ending' ? 1 : 0, 0)
      cat.tick(time, speed ? 1 : 0)
      const found = stops[shop]
      if (found) {
        hero.visible = cat.visible = scene.stars[shop].visible = false
        scene.animateWish(found, elapsed)
      } else scene.animateWish(null, 0)
      rig({ hero, area, mode, chapter, orbit, elapsed, found }, 0.01, true)
      if (close) {
        const pet = close === 'cat',
          subject = pet ? cat : hero
        hero.visible = !pet
        cat.visible = pet
        subject.rotation.y = angle
        const { x, z } = subject.position
        const y = pet ? 0.355 : close === 'full' ? 1.04 : 1.55
        const distance = pet ? 1.47 : close === 'full' ? 3.76 : 1.71
        camera.position.set(x, y + 0.075, z + distance)
        camera.lookAt(x, y, z)
        camera.fov = 36
        camera.updateProjectionMatrix()
      }
      renderer.render(world, camera)
      const { calls, triangles } = renderer.info.render
      return { calls, triangles }
    }
  })
  const marks = {
    stride: { close: 'full', angle: 0.26, z: 10, speed: 2 },
    face: { close: 'face', z: 10 },
    portrait: { close: 'face', angle: 0.59, z: 10 },
    profile: { close: 'face', angle: 1.04, z: 10 },
    hair: { close: 'face', angle: 3, z: 10 },
    run: { close: 'full', angle: 2.08, z: 10, speed: 4 },
    kitten: { close: 'cat', z: 10 },
    paws: { close: 'cat', angle: 1.3, z: 10, speed: 2 },
    tail: { close: 'cat', angle: 2.7, z: 10 },
    intro: { mode: 'intro', elapsed: 0.5, z: 18, chapter: 0 },
    invitation: { mode: 'intro', elapsed: 5.8, z: 18, chapter: 0 },
    street: { z: 18, chapter: 0 },
    wish0: { mode: 'wish', shop: 0, z: 18, elapsed: 0.92 },
    wish1: { mode: 'wish', shop: 1, z: 10, elapsed: 1.26 },
    wish2: { mode: 'wish', shop: 2, z: -1.6, elapsed: 1.92 },
    books: { x: -2, z: 18, orbit: 0.38 },
    florist: { x: -1, z: 11, orbit: 0.44 },
    cart: { z: 8, orbit: -0.42 },
    lane: { z: 1 },
    reverse: { x: 0.5, z: -6, turn: 0 },
    gift: { x: 2, z: 1, orbit: -0.51 },
    tea: { x: -1.7, z: -6, orbit: 0.51, chapter: 2 },
    art: { x: 1.88, z: -14, orbit: -0.51, chapter: 3 },
    theatre: { x: 0.6, z: -25.5, chapter: 4 },
    cafe: { area: 'cafe', z: 2.86 },
    pastry: { area: 'cafe', x: 2, z: 1.5 },
    box: { area: 'cafe', z: -1.6, mode: 'box', elapsed: 2.86 },
    gallery: { area: 'gallery', z: 2.86 },
    vase: { area: 'gallery', x: -2, z: 1.5 },
    puzzle: { area: 'gallery', mode: 'lights', z: -1 },
    hall: { area: 'theatre', z: 10.94 },
    row: { area: 'theatre', z: 4.7 },
    reaction: { area: 'theatre', mode: 'ending', elapsed: 2.85, z: 0.26 },
    house: { area: 'theatre', mode: 'ending', elapsed: 5, z: 0.26 },
    curtains: { area: 'theatre', mode: 'ending', elapsed: 8.5, z: 0.26 },
    model: { area: 'theatre', mode: 'ending', elapsed: 13, z: 0.26 },
    delivery: { area: 'theatre', mode: 'ending', elapsed: 17.65, z: 0.26 },
    bow: { area: 'theatre', mode: 'ending', elapsed: 19.95, z: 0.26 },
    salute: { area: 'theatre', mode: 'ending', elapsed: 21.56, z: 0.26 },
    letter: { area: 'theatre', mode: 'ending', elapsed: 25.48, z: 0.26 },
    globe: { area: 'theatre', mode: 'globe', elapsed: 25.5, z: 0.26 },
  }
  for (const [name, settings] of Object.entries(marks)) {
    if (process.argv.length > 3 && !process.argv.slice(3).includes(name)) continue
    const stats = await page.evaluate((opts) => window.review(opts), { area: 'street', ...settings })
    if (errors.length) throw new Error(errors.join('\n'))
    console.log(name, stats.calls, stats.triangles)
    await page.screenshot({ path: join(out, name + '.jpg'), quality: 94 })
  }
} finally {
  await browser.close()
}
