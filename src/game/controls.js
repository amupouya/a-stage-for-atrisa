import { T, vec } from '../world/craft.js'
import { $ } from '../ui/dom.js'
import { entry, reachOf } from './locations.js'

export function bindControls({
  camera,
  getMode,
  interact,
  closest,
  gap,
  playNote,
  adjustLight,
  rotateGlobe,
  rotateView,
  moveTo,
}) {
  const held = new Set()
  const stick = vec()
  const ray = new T.Raycaster()
  const ground = new T.Plane(vec(0, 1, 0), 0)
  let drag = null
  function reset() {
    held.clear()
    resetStick()
    drag = null
  }
  addEventListener('keydown', (e) => {
    const mode = getMode()
    const k = e.key.toLowerCase()
    if (mode === 'piano' && k.length === 1 && 'cdefgab'.includes(k)) {
      if (!e.repeat) playNote('cdefgab'.indexOf(k))
      return
    }
    if (mode === 'search' && ['1', '2', '3'].includes(k)) {
      document.querySelectorAll('.keepsakes button')[Number(k) - 1].click()
      return
    }
    if (mode === 'lights') {
      adjustLight(k)
      return
    }
    if (e.repeat) return
    if (k === 'enter' || k === ' ' || k === 'e') {
      if (e.target.tagName === 'BUTTON' && k === 'enter' && e.target.matches(':focus-visible')) return
      e.preventDefault()
      if (mode === 'title') $('begin').click()
      else if (mode === 'walk') interact()
      else if (mode === 'card' || mode === 'verse') $('next').click()
      else if (mode === 'globe') $('shake').click()
    }
    if (k === 'h' && mode === 'walk') $('guide').click()
    if (mode === 'walk') held.add(k)
  })
  addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()))
  addEventListener('blur', reset)
  function steer(e) {
    let r = $('stick').getBoundingClientRect()
    stick.set((e.clientX - r.left - 55) / 38, 0, (e.clientY - r.top - 55) / 38).clampLength(0, 1)
    $('stick').firstElementChild.style.transform = 'translate(' + stick.x * 34 + 'px,' + stick.z * 34 + 'px)'
  }
  function resetStick() {
    stick.set(0, 0, 0)
    $('stick').firstElementChild.style.transform = ''
  }
  $('stick').onpointerdown = (e) => {
    $('stick').setPointerCapture(e.pointerId)
    steer(e)
  }
  $('stick').onpointermove = (e) => {
    if ($('stick').hasPointerCapture(e.pointerId)) steer(e)
  }
  $('stick').onlostpointercapture = resetStick
  $('world').onpointerdown = (e) => {
    if (!['walk', 'globe'].includes(getMode())) return
    $('world').setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, lastY: e.clientY, last: e.clientX }
  }
  $('world').onpointermove = (e) => {
    if (!drag) return
    let dx = e.clientX - drag.last
    drag.last = e.clientX
    if (getMode() === 'globe') {
      rotateGlobe(dx, e.clientY - drag.lastY)
      drag.lastY = e.clientY
    }
    if (getMode() === 'walk') rotateView(dx)
  }
  $('world').onpointerup = (e) => {
    if (drag && getMode() === 'walk' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) {
      let mouse = new T.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
      ray.setFromCamera(mouse, camera)
      let a = closest()
      let q = a.p.clone()
      q.y = a === entry ? 0.78 : 1.51
      if (gap(a) < reachOf(a) && ray.ray.distanceToPoint(q) < 1.04) interact()
      else {
        let p = ray.ray.intersectPlane(ground, vec())
        if (p) moveTo(p)
      }
    }
    drag = null
  }
  $('world').onpointercancel = () => (drag = null)

  return {
    held,
    stick,
    reset,
    get dragging() {
      return Boolean(drag)
    },
  }
}
