import { T } from './world/craft.js'
import { createMenu } from './ui/menu.js'
import { createStory } from './game/story.js'
import { audio } from './music.js'
import { $ } from './ui/dom.js'

function setupAudio() {
  let muted
  function sound(on) {
    muted = !on
    audio(on)
    $('sound').classList.toggle('playing', on)
    $('sound').setAttribute('aria-label', on ? 'Mute music' : 'Play music')
  }
  $('sound').onclick = () => sound(muted !== false)
  return () => sound(muted !== true)
}

export function createGame() {
  let renderer
  try {
    renderer = new T.WebGLRenderer({
      canvas: $('world'),
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
  } catch (error) {
    $('begin').textContent = 'Please enable WebGL 2 to play'
    throw error
  }
  const world = new T.Scene()
  const camera = new T.PerspectiveCamera(51, 1, 0.045, 220)
  const menu = createMenu()
  const story = createStory(camera, world, setupAudio(), renderer)
  const resize = () => {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, renderer.quality ?? (camera.aspect < 1 ? 1.55 : 1.45)))
    renderer.setSize(innerWidth, innerHeight, false)
    if (!story.ready) menu.resize()
  }
  resize()
  renderer.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault())
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    resize()
    draw()
  })
  addEventListener('resize', resize)
  $('full').hidden = !document.fullscreenEnabled
  $('full').onclick = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()

  let last = 0,
    slowFrames = 0,
    lastPaint = 0
  let showingMenu = true
  document.addEventListener('visibilitychange', () => {
    last = performance.now()
  })

  function update(seconds) {
    if (!story.ready) {
      menu.update(seconds)
      return
    }
    if (showingMenu) {
      menu.dispose()
      showingMenu = false
    }
    // Substeps keep collisions and camera damping stable on slower GPUs.
    while (seconds > 0) {
      const step = Math.min(seconds, 0.05)
      story.tick(step)
      seconds -= step
    }
  }
  function draw() {
    if (renderer.lens) renderer.lens.draw()
    else if (story.ready) renderer.render(world, camera)
    else menu.draw(renderer)
  }
  function frame(now) {
    const raw = Math.max(0, (now - last) / 1000)
    last = now
    update(Math.min(story.mode === 'walk' ? 0.18 : 0.5, raw))
    if (story.ready) {
      slowFrames = raw > 0.055 && story.mode !== 'fade' ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      if (slowFrames >= 15 && renderer.getPixelRatio() > 0.81 && !renderer.lens) {
        renderer.setPixelRatio(Math.max(0.8, renderer.getPixelRatio() * 0.84))
        slowFrames = 0
      }
    }
    const obscured = ['card', 'piano', 'search', 'inspect'].includes(story.mode)
    if (!obscured || now - lastPaint > 230) {
      draw()
      lastPaint = now
    }
    requestAnimationFrame(frame)
  }
  return {
    story,
    update,
    draw,
    start() {
      last = performance.now()
      requestAnimationFrame(frame)
    },
  }
}
