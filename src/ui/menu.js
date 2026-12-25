import { T, snow } from '../world/craft.js'
import { $ } from './dom.js'
import { createIllumination } from './illumination.js'

export function createMenu() {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(51, 1, 0.1, 60)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const art = $('postcard')
  const illumination = createIllumination($('lights'))
  const layers = [
    snow(scene, 1020, 34, 17, 12, 0.052),
    snow(scene, 120, 23, 11, 5, 0.078),
    snow(scene, 26, 16, 9, 3, 0.12),
  ]
  layers[0].position.set(0, -8.5, -13)
  layers[1].position.set(0, -5.5, -8)
  layers[2].position.set(0, -4.5, -5)
  layers[1].material.opacity = 0.66
  layers[2].material.opacity = 0.35
  const aim = new T.Vector2(),
    offset = new T.Vector2()
  let time = 0
  function pointer(event) {
    aim.set(event.clientX / innerWidth - 0.5, event.clientY / innerHeight - 0.5)
    if (!motion.matches) illumination.spark(event.clientX, event.clientY)
  }
  addEventListener('pointermove', pointer)
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    illumination.resize()
  }
  function update(dt) {
    if (motion.matches) {
      art.style.transform = 'none'
      return
    }
    time += dt
    offset.lerp(aim, 1 - Math.exp(-dt * 3))
    const x = 0.003 * Math.sin(time * 0.4) - offset.x * 0.012
    const y = 0.003 * Math.cos(time * 0.32) - offset.y * 0.01
    art.style.transform = `translate3d(${x * 100}%,${y * 100}%,0) scale(${1.021 + 0.005 * Math.sin(time * 0.31)})`
    camera.position.set(offset.x * 0.65 + Math.sin(time * 0.38) * 0.22, -offset.y * 0.32, 0)
    layers.forEach((flakes, i) => flakes.tick(dt, time, 0.71 + i * 0.22))
    illumination.paint(time)
  }
  function dispose() {
    removeEventListener('pointermove', pointer)
    art.remove()
    layers.forEach((layer) => {
      layer.geometry.dispose()
      layer.material.dispose()
    })
  }
  return { resize, update, draw: (renderer) => renderer.render(scene, camera), dispose }
}
