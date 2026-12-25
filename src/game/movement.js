import { vec, s, c, clamp } from '../world/craft.js'
import { bend } from '../world/seoul.js'
import { fx } from '../music.js'
import { $ } from '../ui/dom.js'
import { exit, reachOf } from './locations.js'
export function createMovement({ held, stick, feet, closest, gap, objectives }) {
  let stepDist = 0,
    foot = 0
  function walk({ area, hero, walkTo, orbit }, dt) {
    const p = hero.position,
      dir = vec(
        Number(held.has('d') || held.has('arrowright')) -
          Number(held.has('a') || held.has('arrowleft')) +
          stick.x,
        0,
        Number(held.has('s') || held.has('arrowdown')) -
          Number(held.has('w') || held.has('arrowup')) +
          stick.z,
      )
    if (dir.lengthSq() > 0.01) {
      walkTo = null
      dir.applyAxisAngle(vec(0, 1, 0), orbit)
    } else if (walkTo) {
      dir.subVectors(walkTo, p)
      if (dir.length() < 0.135) {
        dir.set(0, 0, 0)
        walkTo = null
      }
    }
    const speed = dir.lengthSq() > 0.01 ? (held.has('shift') || stick.length() > 0.91 ? 4.14 : 2.14) : 0
    if (speed) {
      dir.normalize()
      let desired = Math.atan2(dir.x, dir.z)
      hero.rotation.y +=
        Math.atan2(s(desired - hero.rotation.y), c(desired - hero.rotation.y)) * (1 - Math.exp(-dt * 13))
      let before = p.clone()
      p.addScaledVector(dir, walkTo ? Math.min(dt * speed, walkTo.distanceTo(p)) : dt * speed)
      if (area === 'street') {
        p.z = clamp(p.z, -28.45, 19.5)
        p.x = clamp(p.x, bend(p.z) - 3.56, bend(p.z) + 3.56)
        if (Math.abs(p.z - 4) < 1.48 && p.x > bend(4) + 2.36) p.x = bend(4) + 2.36
        for (let j = 0; j < 6; j++) {
          let z = 16 - j * 8,
            x = bend(z)
          for (let side of [-1, 1])
            if ((j % 2 === 0 || side < 0) && Math.abs(p.z - z + 2.85) < 1.05 && (p.x - x) * side > 2.66)
              p.x = x + side * 2.66
        }
      } else if (area === 'theatre') {
        p.z = clamp(p.z, 1.24, 11.67)
        p.x = clamp(p.x, -1.03, 1.03)
      } else {
        p.x = clamp(p.x, -2.09, 2.09)
        p.z = clamp(p.z, area === 'cafe' ? -2.01 : -1.47, 4.71)
      }
      if (walkTo && before.distanceTo(p) < 0.001) walkTo = null
      stepDist += before.distanceTo(p)
      if (stepDist > 0.53) {
        stepDist = 0
        fx('step', foot % 2 ? 0.13 : -0.13)
        if (area === 'street') {
          let m = feet[foot % feet.length]
          m.position.set(
            p.x - dir.x * 0.21 + dir.z * (foot % 2 ? 0.115 : -0.115),
            0.019,
            p.z - dir.z * 0.21 - dir.x * (foot % 2 ? 0.115 : -0.115),
          )
          m.rotation.z = desired
          m.material.opacity = 0.56
        }
        foot++
      }
    }

    return { speed, walkTo }
  }
  function guide({ area, chapter, hero, cat, marker, guideUntil, t }, dt) {
    const p = hero.position
    let a = closest(),
      range = gap(a) < reachOf(a)
    $('action').hidden = !range
    if (range) {
      let label =
        (matchMedia('(pointer:coarse)').matches ? '' : 'E  ·  ') +
        (a.obj ? 'Search ' + a.name.toLowerCase() : a.name)
      if ($('action').textContent !== label) $('action').textContent = label
    }
    marker.visible = chapter > 1 && !a.obj && a !== exit
    if (marker.visible) {
      marker.position.copy(a.p)
      marker.position.y = 1.76 + 0.11 * s(t * 2.7)
      marker.rotation.y = 0.54 * s(t)
    }
    if (!chapter) {
      cat.tick(t, 0)
      return
    }
    let target = cat.destination ?? (area === 'street' ? a : objectives()[0]),
      lead = !!cat.destination || guideUntil > t || gap(target) < 5.4
    let goal = target.p.clone().sub(p)
    goal.y = 0
    goal.clampLength(0, lead ? 2.45 : 0.79)
    if (!lead) goal.set(0.77, 0, 0.62)
    goal.add(p)
    goal.x += goal.x > p.x ? -0.41 : 0.41
    if (area === 'theatre') goal.x = 0.84
    if (area === 'street') goal.x = clamp(goal.x, bend(goal.z) - 2.62, bend(goal.z) + 2.62)
    let v = goal.sub(cat.position)
    let dist = v.length()
    if (dist > 0.12) {
      let a = Math.atan2(v.x, v.z) - cat.rotation.y
      cat.rotation.y += Math.atan2(s(a), c(a)) * (1 - Math.exp(-dt * 9))
      cat.position.addScaledVector(v.normalize(), Math.min(dist, dt * (dist > 1 ? 4.74 : 2.31)))
    } else {
      const turn = Math.atan2(p.x - cat.position.x, p.z - cat.position.z) - cat.rotation.y
      cat.rotation.y += Math.atan2(s(turn), c(turn)) * (1 - Math.exp(-dt * 4.4))
    }
    cat.tick(t, Math.min(1, Math.max(0, dist - 0.12) * 3))
  }

  return (state, dt) => {
    const result = walk(state, dt)
    guide(state, dt)
    return result
  }
}
