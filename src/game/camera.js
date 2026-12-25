import { vec, s, c, ease } from '../world/craft.js'
import { bend } from '../world/seoul.js'
import { opening, show } from './direction.js'
export function createCameraRig(camera) {
  let lastShot
  const focus = vec(),
    dest = vec(),
    look = vec()
  return function frameCamera({ hero, area, chapter, mode, elapsed, orbit, found }, dt, snap = false) {
    const p = hero.position,
      a = camera.aspect,
      portrait = a < 0.91
    let fov = portrait ? 60 : 51
    if (area === 'street') {
      const cx = bend(p.z)
      dest.set(cx + (p.x - cx) * 0.44 + s(orbit) * 3.94, 2.45, p.z + (portrait ? 4.59 : 4.48) * c(orbit))
      look.set(p.x * 0.91 + cx * 0.09 - s(orbit) * 1.6, 1.26, p.z - 1.6 * c(orbit))
      if (!chapter && portrait) look.x += 0.31
      if (chapter === 4 && p.z < -19) {
        let q = ease((-p.z - 19) / 6)
        dest.z += q * (portrait ? 6.8 : 1.4)
        dest.y += q * (portrait ? 4.12 : 0.93)
        look.y += q * (portrait ? 0.38 : 0.68)
        if (portrait) {
          fov += q * Math.min(22, Math.max(0, 17 + (0.462 - a) * 90))
          look.x += (bend(-30) - look.x) * q * 0.83
        }
      }
      if (mode === 'intro') {
        if (elapsed < opening.letter) {
          const u = ease(elapsed / 5.6)
          dest.set(-5.5 + 6.4 * u, 14.4 - 9.8 * u, 32 - 9.7 * u)
          look.set(2 - 1.4 * u, 7 - 5.3 * u, -10 + 22 * u)
        } else {
          const u = ease((elapsed - opening.letter) / 3.2)
          dest.set(1.05 + 0.29 * u, 0.98 - 0.18 * u, 18.47 + (portrait ? 0.86 : 0) - 0.25 * u)
          look.set(1.29, 0.57, 16.45)
          fov = portrait ? 53 : 39
        }
      } else if (mode === 'wish') {
        const v = ease(elapsed / 2.5)
        look.copy(found.display)
        dest.copy(look)
        dest.x -= found.side * ((portrait ? 4.12 : 2.48) - v * 0.38)
        dest.z += found.side * (0.39 - v * 0.31)
        dest.y += 0.26 - v * 0.19
        fov = portrait ? 54 : 39
      } else if (mode === 'doors') {
        let v = ease(elapsed / 3.3)
        dest.lerp(vec(bend(-30), 1.79, -30.13), v)
        if (portrait) fov += (60 - fov) * v
        look.lerp(vec(bend(-30), 1.8, -33), v)
      }
    } else if (area === 'theatre') {
      dest.set(p.x * 0.38, 2.38, p.z + 4.79)
      look.set(0, 1.61 + 0.28 * ease(p.z / 9), p.z - 2.03)
      if (mode === 'ending' || mode === 'verse') {
        const u = mode === 'verse' ? show.letter : elapsed
        if (u < show.reaction) {
          dest.set(0.52, 2.1, 4.78 - 0.55 * ease(u / 1.9))
          look.set(0, 1.92, -3.3)
        } else if (u < show.stage) {
          const v = ease((u - show.reaction) / 3.7)
          dest.set(-0.86 + 0.25 * v, 1.56, portrait ? -4.76 : -2.42)
          look.set(-0.49, 1.12, 0.19)
          fov = portrait ? 41 : 39
        } else if (u >= show.delivery && u < show.wide) {
          const v = ease((u - show.delivery) / 5.5)
          dest.set(-0.49 + 0.63 * v, 1.96 - 0.17 * v, -0.75 - 0.24 * v + (portrait ? 0.96 : 0))
          look.set(0.068 - 0.075 * v + 0.06 * (1 - ease((u - show.release) / 0.67)), 1.46, -2.43)
          fov = portrait ? 54 : 38
        } else {
          const v = ease((u - show.stage) / 8.45)
          const drift = ease((u - show.wide) / 3.6)
          dest.set(0.67 * (1 - v), 2.27 + 4.11 * v, 5.64 - 2.23 * v + (portrait ? 3 : 0) + 0.41 * drift)
          look.set(0, 2.51 + 0.27 * v, -5.64 - 0.59 * drift)
        }
      } else if (['globe', 'transform'].includes(mode)) {
        let v = mode === 'globe' ? 1 : ease(elapsed / 5)
        dest.set(
          0,
          6.38 - v * (portrait ? 2.71 : 0.57),
          3.82 + v * (portrait ? 5.85 : 1.58) + (1 - v) * (portrait ? 3 : 0),
        )
        look.set(0, 2.78 + v * (portrait ? -0.3 : -0.39), -6.23)
      }
    } else {
      dest.set(p.x * (portrait ? 0.62 : 0.46), 2.46, p.z + 3.99)
      look.set(p.x * (portrait ? 0.78 : 0.56), 1.47, p.z - 2.17)
      if (mode === 'lights' || mode === 'solved') {
        dest.set(0, 3.14, portrait ? Math.max(2.47, 3.18 / a - 5) : 2.12)
        look.set(0, portrait ? 1.78 : 1.72, -5.2)
        if (mode === 'solved') {
          const u = ease(elapsed / 2.1)
          look.y += 1.2 * u
          dest.z -= u * (portrait ? 0.33 : 1.75)
        }
      } else if (mode === 'box') {
        const v = ease(elapsed / 3.6)
        dest.set(1.9 - 0.53 * v, 3.56 - 0.34 * v, -2.09 - 0.58 * v + (portrait ? 0.31 : 0))
        look.set(portrait ? 0.84 : 0.97, 2.93, -4.46)
      }
    }
    if (mode === 'silk') {
      const q = elapsed * 0.19
      dest.set(s(q) * 1.25, 1.8 + 0.46 * c(q), -2.9 + (portrait ? 4.7 : 3.64) * (0.86 + 0.14 * c(q)))
      look.set(0, 1.48, -2.9)
    }
    if (mode === 'candles' || mode === 'unwrap') {
      const gift = mode === 'unwrap'
      dest.set(gift ? 1.52 : -1.42, 2.06, -2.87 + (portrait ? 2.36 : 1.75))
      look.set(gift ? 1 : -0.78, 1.54, -2.9)
    }
    if (hero.offer > 0 && mode === 'walk' && area !== 'theatre') {
      let q = hero.offer,
        angle = hero.rotation.y + 1.31
      dest.lerp(
        vec(p.x + (portrait ? 1.95 : 1.55) * s(angle), 1.73, p.z + (portrait ? 1.95 : 1.55) * c(angle)),
        q,
      )
      look.lerp(hero.localToWorld(vec(0.14, 1.61, 0.26)), q)
    }
    if (mode === 'card') {
      dest.lerp(p, 0.13)
      dest.y += 0.36
    }
    // Cut cleanly across the stage axis. Interpolating here would pass
    // through the seat, or turn the camera through the back of her head.
    const cut =
      mode === 'wish' || lastShot === 'wish' || mode === 'ending' || mode === 'intro' || lastShot === 'intro'
    lastShot = mode
    let f = snap || cut ? 1 : 1 - Math.exp(-dt * 5.7)
    camera.position.lerp(dest, f)
    focus.lerp(look, f)
    camera.lookAt(focus)
    const near =
      portrait && mode === 'ending' && elapsed >= show.reaction && elapsed < show.stage ? 3.72 : 0.045
    if (camera.fov !== fov || camera.near !== near) {
      camera.near = near
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
  }
}
