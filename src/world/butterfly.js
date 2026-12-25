import { T, pi, s, c, vec, group, ball, line, glow, texture, mesh, ease } from './craft.js'
import { fx } from '../music.js'
import { show } from '../game/direction.js'
let wing
export function wingMap() {
  return (wing ??= texture(512, 624, (a) => {
    const shape = new Path2D(
      'M8 305 Q65 108 403 14 Q491 -7 482 78 C477 170 411 230 392 247 Q343 289 286 295 Q425 314 388 388 Q382 424 338 455 Q330 494 288 499 Q269 529 249 524 L209 608 L202 517 Q133 536 109 474 Q45 469 8 305Z',
    )
    a.clip(shape)
    const field = a.createRadialGradient(195, 275, 14, 195, 275, 314)
    for (const [u, k] of [
      [0, '#182464'],
      [0.31, '#286bd5'],
      [0.56, '#11b4ee'],
      [0.72, '#5045c2'],
      [0.86, '#13173e'],
      [1, '#070e2a'],
    ])
      field.addColorStop(u, k)
    a.fillStyle = field
    a.fillRect(0, 0, 512, 624)
    for (let i = 0; i < 26000; i++) {
      a.fillStyle = i % 3 ? '#a6efff34' : '#170e4770'
      a.fillRect(256 + 256 * s(i * 385.78), 312 + 312 * c(i * 138.1), 2, 3)
    }
    a.strokeStyle = '#100c29'
    a.lineWidth = 28
    a.stroke(shape)
    a.strokeStyle = '#efc071'
    a.lineWidth = 6
    a.stroke(shape)
    for (const [x, y] of [
      [465, 15],
      [490, 89],
      [465, 142],
      [414, 211],
      [362, 260],
      [305, 292],
      [387, 355],
      [373, 413],
      [316, 460],
      [267, 494],
      [208, 530],
      [145, 510],
      [82, 467],
    ]) {
      const path = new Path2D()
      path.moveTo(6, 306)
      path.quadraticCurveTo(x * 0.46, y * 0.33 + 197, x, y)
      a.strokeStyle = '#151643bd'
      a.lineWidth = 8
      a.stroke(path)
      a.strokeStyle = '#ffd987da'
      a.lineWidth = 2
      a.stroke(path)
      a.fillStyle = '#ffedbd'
      a.beginPath()
      a.ellipse(x * 0.913, y * 0.9 + 30, 6, 9, 0.6, 0, 2 * pi)
      a.fill()
    }
  }))
}
export function sapphire(parent, size = 1) {
  const g = group(parent),
    wings = []
  g.scale.setScalar(size)
  const mat = new T.MeshStandardMaterial({
    map: wingMap(),
    emissiveMap: wingMap(),
    emissive: '#cce9ff',
    emissiveIntensity: 0.81,
    transparent: true,
    alphaTest: 0.16,
    side: T.DoubleSide,
    roughness: 0.27,
    metalness: 0.22,
  })
  for (const d of [-1, 1]) {
    const hinge = group(g)
    const geo = new T.PlaneGeometry(0.147, 0.182, 10, 10)
    geo.translate(0.0735, 0, 0)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++)
      p.setZ(i, 0.012 * s(p.getX(i) * 20) + 0.007 * s(p.getY(i) * 37) * p.getX(i) * 6)
    geo.computeVertexNormals()
    const m = mesh(hinge, geo, mat, 0, 0, 0)
    m.scale.x = d
    wings.push(hinge)
    line(
      g,
      '#d09541',
      [
        [0, 0.03, 0.004],
        [d * 0.009, 0.046, 0.006],
        [d * 0.027, 0.06, 0.008],
      ],
      0.0012,
    )
  }
  ball(g, '#231b38', 0, 0, 0.009, 0.007, 0.048, 0.008)
  ball(g, '#faca77', 0, 0.031, 0.011, 0.007)
  const halo = glow(g, 0, 0, 0, 0.56, '#599aff', 0.36)
  g.fly = (t, rest = 0) => {
    const beat = t * 25 + 1.6 * s(t * 3.1)
    wings.forEach(
      (v, i) =>
        (v.rotation.y =
          (i ? 1 : -1) *
          (0.38 +
            (1 - rest) * (0.38 + 0.55 * s(beat + i * 0.16)) * (0.7 + 0.3 * c(3.1 * t)) +
            rest * (0.22 + 0.42 * s(t * 2.9)))),
    )
    mat.emissiveIntensity = 1.07 + 0.17 * s(t * 4.3)
    halo.material.opacity = 0.39 + 0.09 * s(t * 3.7)
  }
  return g
}
export function companion(world, hero) {
  const pet = sapphire(world),
    target = vec(),
    hand = vec()
  let previous,
    quiet = 0,
    landed = false
  return ({ area, chapter, mode, elapsed, t, speed, room, key, reduce }, dt) => {
    const u = elapsed
    quiet =
      !reduce &&
      !key &&
      !['photos', 'birthday', 'theatre'].includes(area) &&
      mode === 'walk' &&
      !speed &&
      chapter
        ? quiet + dt
        : 0
    const pause = quiet % 23
    const offer = ease((pause - 4) / 1.2) * (1 - ease((pause - 9) / 1.4))
    if (offer > 0.96 && !landed) fx('flutter', 0.24)
    landed = offer > 0.96
    hero.offer = offer
    const shoulder = ease((pause - 13) / 1.7) * (1 - ease((pause - 17) / 1.4))
    const p = hero.position
    pet.visible = !['verse', 'globe', 'transform', 'wish', 'fade'].includes(mode)
    let rest = 0
    target.set(
      p.x + 0.79 * s(t * 1.35) + 0.42 * c(t * 0.54),
      1.85 + 0.22 * c(2.4 * t) + 0.18 * s(t * 4.14),
      p.z - 1 + 0.47 * c(t * 1.07),
    )
    if (area === 'street' && !chapter) {
      target.set(1.03, 0.754 + s(t * 1.9) * 0.061, 16.6)
      rest = 1
    } else if (area === 'street' && mode === 'doors') {
      target.set(1.2, 1.9 + s(u * 3) * 0.23, -27 - u * 1.39)
    } else if (area === 'street' && key) {
      target.copy(key.p).sub(p).clampLength(0, 2.4).add(p)
      target.y = 1.32 + 0.25 * s(t * 2)
    } else if (area === 'theatre') {
      const v = mode === 'ending' ? ease((u - 1.6) / 1.6) : 0
      if (mode === 'ending') {
        target.set(-1.6 + v * 0.93, 2.05 - 1.22 * v, 0.24)
        rest = v
        pet.visible = u < show.stage
      } else target.set(-0.68, 0.84 + 0.1 * s(t * 2), Math.max(0.34, p.z - 2.6))
    } else if (area === 'photos' || area === 'birthday' || (area === 'books' && mode === 'inspect')) {
      target.copy(room.perch)
      rest = 1
    } else if (mode === 'silk') {
      target.set(1.82 * s(u * 0.85), 2.64 + 0.57 * c(u * 1.4), -1.62 + 0.53 * s(u * 0.65))
      rest = ease((u - 7) / 2)
      target.lerp(room.perch, rest)
    } else if (offer > 0 || shoulder > 0) {
      if (offer > 0) hero.finger.getWorldPosition(hand)
      else hero.localToWorld(hand.set(-0.245, 1.43, 0.04))
      hand.y += 0.045
      rest = Math.max(offer, shoulder)
      target.lerp(hand, rest)
    } else if (area === 'street' && Math.abs(p.z - 9.65) < 3.8) {
      rest = ease(1 - Math.abs(p.z - 9.65) / 3.8)
      target.lerp(hand.set(-3.13, 1.61, 10), rest)
    }
    // Keep the wings clear of glass and the covered food cart.
    if (area === 'street' && chapter && mode === 'walk' && !rest) {
      const curb = 1.36 * s(target.z * 0.19)
      const right = Math.abs(target.z - 4) < 1.5 ? 2.36 : 3.88
      target.x = Math.max(curb - 3.88, Math.min(target.x, curb + right))
    }
    if (previous !== area) pet.position.copy(target)
    else pet.position.lerp(target, 1 - Math.exp(-dt * (speed ? 6 : 3 + rest * 16)))
    previous = area
    pet.rotation.set(
      -0.31 - rest * 0.25 + 0.12 * s(4 * t),
      0.46 * s(t * 1.6),
      -0.38 * c(2.1 * t) * (1 - rest) + 0.21,
    )
    pet.fly(t, rest)
    return offer
  }
}
