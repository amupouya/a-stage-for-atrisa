import { vec, s, c, ease } from '../world/craft.js'
import { bend } from '../world/seoul.js'
export function createCameraRig(camera) {
  const focus = vec(),
    dest = vec(),
    look = vec()
  return function frameCamera({ hero, area, chapter, mode, elapsed, orbit }, dt, snap = false) {
    const p = hero.position,
      a = camera.aspect,
      portrait = a < 0.91,
      zoom = portrait ? 1.27 : 1
    let fov = portrait ? 60 : 51
    if (area === 'street') {
      const cx = bend(p.z)
      dest.set(cx + (p.x - cx) * 0.44 + s(orbit) * 3.94, 2.45, p.z + (portrait ? 4.59 : 4.48) * c(orbit))
      look.set(p.x * 0.91 + cx * 0.09 - s(orbit) * 1.6, 1.26, p.z - 1.6 * c(orbit))
      if (chapter === 4 && p.z < -19) {
        let q = ease((-p.z - 19) / 6)
        dest.z += q * (portrait ? 6.8 : 1.4)
        dest.y += q * (portrait ? 4.12 : 0.93)
        look.y += q * (portrait ? 0.38 : 0.68)
      }
      if (mode === 'intro') {
        let u = ease(elapsed / 7.6)
        dest.lerp(vec(-5.5, 14.4, 32), 1 - u)
        look.lerp(vec(2, 7, -10), 1 - u)
      } else if (mode === 'doors') {
        let v = ease(elapsed / 3.3)
        dest.lerp(vec(bend(-30), 1.79, -30.13), v)
        look.set(bend(-30), 1.8, -33)
      }
    } else if (area === 'theatre') {
      dest.set(p.x * 0.38, 2.38, p.z + 4.79)
      look.set(0, 1.61 + 0.28 * ease(p.z / 9), p.z - 2.03)
      if (mode === 'ending' || mode === 'verse') {
        let v = mode === 'verse' ? 1 : ease(elapsed / 12.5)
        dest.set(0.54 * (1 - v), 2.13 + v * 4.25, 4.44 + zoom * 1.29 - v * 2.32 + (portrait ? 3 : 0))
        look.set(0, 2.47 + v * 0.31, -5.64)
      } else if (['globe', 'transform'].includes(mode)) {
        let v = mode === 'globe' ? 1 : ease(elapsed / 5)
        dest.set(
          0,
          6.38 - v * (portrait ? 2.71 : 0.57),
          3.42 + v * (portrait ? 6.25 : 1.98) + (1 - v) * (portrait ? 3 : 0),
        )
        look.set(0, 2.78 + v * (portrait ? -0.3 : -0.39), -6.23)
      }
    } else {
      dest.set(p.x * (portrait ? 0.62 : 0.46), 2.46, p.z + 3.99)
      look.set(p.x * (portrait ? 0.78 : 0.56), 1.47, p.z - 2.17)
      if (mode === 'lights' || mode === 'solved') {
        dest.set(0, 3.14, portrait ? Math.max(2.47, 3.18 / a - 5) : 2.12)
        look.set(0, portrait ? 1.78 : 1.72, -5.2)
      } else if (mode === 'box') {
        dest.set(1.71, 3.49, -2.18)
        look.set(0.86, 2.78, -4.41)
      }
    }
    if (mode === 'card') {
      dest.lerp(p, 0.13)
      dest.y += 0.36
    }
    let f = snap || mode === 'intro' ? 1 : 1 - Math.exp(-dt * 5.7)
    camera.position.lerp(dest, f)
    focus.lerp(look, f)
    camera.lookAt(focus)
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
  }
}
