import { T, pi, s, c, group, mesh, ball, box, cyl, line, pool, texture, batch } from './craft.js'

function sleeper(parent, ginger) {
  const g = group(parent, 1.98, 0.33, 1.02),
    fur = ginger ? '#d8813d' : '#3e3648'
  g.rotation.y = -0.23
  box(g, '#502532', 0, -0.17, 0, 1.14, 0.33, 0.79, 0.06)
  box(g, '#bc3d34', 0, 0.02, 0, 1.2, 0.12, 0.8, 0.05)
  ball(g, fur, 0, 0.24, 0, 0.49, 0.23, 0.313)
  for (let i of [-1, 1]) {
    ball(g, '#fff2dc', 0.18 * i, 0.141, 0.231, 0.109, 0.067, 0.117)
    cyl(g, fur, -0.18 + i * 0.149, 0.446, 0.14, 0.118, 0.219, 0.009, 4).rotation.z = -i * 0.34
    line(
      g,
      '#392131',
      [
        [-0.18 + i * 0.064, 0.326, 0.334],
        [-0.18 + i * 0.1, 0.317, 0.32],
        [-0.18 + i * 0.14, 0.33, 0.288],
      ],
      0.01,
    )
  }
  ball(g, fur, -0.18, 0.34, 0.125, 0.253, 0.207, 0.222, 16)
  ball(g, '#fff1d2', -0.18, 0.26, 0.312, 0.106, 0.064, 0.041)
  ball(g, '#b7605c', -0.18, 0.286, 0.358, 0.031, 0.023, 0.014)
  line(
    g,
    fur,
    [
      [0.25, 0.25, -0.11],
      [0.44, 0.15, 0.13],
      [0.31, 0.155, 0.31],
      [0.05, 0.14, 0.357],
    ],
    0.078,
  )
  ball(g, '#ffe7ce', 0.05, 0.14, 0.357, 0.083)
  pool(g, 0, -0.32, 0, 2, 1.42)
  return batch(g)
}

function pedestrian(p, i) {
  const g = group(p),
    coat = ['#863e42', '#245158', '#a04d30', '#423a66'][i]
  cyl(g, coat, 0, 0.87, 0, 0.298, 0.88, 0.182, 9)
  ball(g, '#be886e', 0, 1.446, 0, 0.185, 0.217, 0.18, 9)
  ball(g, '#3b2930', 0, 1.54, -0.055, 0.204, 0.205, 0.211, 9)
  cyl(g, '#c38b63', 0, 1.609, 0, 0.214, 0.13, 0.198, 10)
  ball(g, '#fff1cf', 0, 1.77, 0, 0.084, 0.085, 0.084, 7)
  cyl(g, '#b83440', 0, 1.26, 0, 0.247, 0.131, 0.21, 10)
  for (let side of [-1, 1]) cyl(g, coat, 0.216 * side, 1, 0, 0.077, 0.573, 0.084, 7).rotation.z = side * 0.16
  pool(g, 0, 0.025, 0, 1.42, 0.84)
  batch(g)
  const legs = [-1, 1].map((side) => box(g, '#2d2132', side * 0.123, 0.27, 0, 0.159, 0.54, 0.182))
  // Fade walkers at the edge of the playable foreground, keeping their height constant.
  const surfaces = []
  g.traverse((m) => {
    if (!m.isMesh) return
    m.material = m.material.clone()
    m.material.transparent = true
    surfaces.push([m.material, m.material.opacity])
  })
  return (t, z, bend) => {
    const u = t * 0.087 + i * 1.52,
      Z = -9 + 16 * s(u),
      d = Math.abs(z - Z)
    g.visible = d > 5 && d < 26
    if (!g.visible) return
    const fade = Math.min(1, (d - 5) * 0.49, (26 - d) * 0.37)
    for (const [surface, opacity] of surfaces) surface.opacity = opacity * fade
    g.position.set(bend(Z) + (i % 2 ? 1 : -1) * 1.84, 0.022 * Math.abs(s(t * 5)), Z)
    g.rotation.y = (c(u) > 0 ? 0 : pi) + 0.26 * c(Z * 0.19)
    legs.forEach((leg, j) => (leg.rotation.x = (j ? 1 : -1) * 0.52 * s(t * 5 + i)))
  }
}
function posterTexture() {
  return texture(192, 288, (a, w, h) => {
    a.fillStyle = '#ffdc9b'
    a.fillRect(0, 0, w, h)
    a.fillStyle = '#1b364c'
    a.fillRect(6, 6, w - 12, h - 12)
    a.fillStyle = '#ef7248'
    a.beginPath()
    a.arc(96, 105, 66, 0, 2 * pi)
    a.fill()
    for (let j = 0; j < 3; j++)
      for (let x = 6; x < 186; x++) {
        a.fillStyle = ['#7b4154', '#382745', '#102b3c'][j]
        const y = 135 + j * 19 + 20 * s(x * 0.046 + j * 2)
        a.fillRect(x, y, 1, 220 - y)
      }
    a.fillStyle = '#ffdea2'
    a.textAlign = 'center'
    a.font = '25px Korea'
    a.fillText('자정 극장', 96, 252)
    for (let j = 0; j < 63; j++) a.fillRect(96 + 87 * s(56 * j), 112 + 95 * c(j * 4), 2, 2)
  })
}
export function streetLife(p, bend) {
  const updates = [],
    poster = posterTexture()
  const walkers = Array.from({ length: 4 }, (_, i) => pedestrian(p, i))
  function decorate(shop, side, index) {
    const local = group(p, ...shop.position.toArray())
    local.rotation.y = shop.rotation.y
    const hook = group(local, 2.95, 3.51, 1.58)
    hook.rotation.y = (side * pi) / 2
    const tag = group(hook, 0, -0.88, 0)
    const shadow = group(local, 2.38, 1.03, 0.187)
    const ink = '!#814336'
    ball(shadow, ink, 0, 0.762, 0, 0.155, 0.193, 0.003, 9)
    ball(shadow, ink, -0.113, 0.847, 0, 0.107, 0.099, 0.003, 8)
    ball(shadow, ink, 0, 0.231, 0, 0.311, 0.45, 0.004, 9)
    const ornament = group(local, -1.92, 2.45, 0.924)
    cyl(ornament, '#c8893a', 0, -0.13, 0, 0.012, 0.26, 0.012, 5)
    ball(ornament, index % 2 ? '#b82333' : '#e39832', 0, -0.333, 0, 0.126, 0.153, 0.126)
    cyl(ornament, '#eeb75a', 0, -0.232, 0, 0.054, 0.096)
    const cat = index % 3 === 0 ? sleeper(local, index % 2 === 0) : null
    const paper = mesh(
      local,
      new T.PlaneGeometry(0.705, 1.028, 3, 7),
      new T.MeshBasicMaterial({ map: poster, side: T.DoubleSide }),
      -0.59,
      0.827,
      0.26,
    )
    const pos = paper.geometry.attributes.position
    const phase = shop.position.z + side * 2
    updates.push((t, z) => {
      const d = Math.abs(z - shop.position.z)
      shadow.visible = ornament.visible = paper.visible = d < 13
      if (cat) cat.visible = d < 15
      if (d > 22) return
      const f = t + phase
      hook.rotation.z = 0.051 * s(f * 1.61) + 0.022 * s(f * 3.1)
      ornament.rotation.z = 0.13 * s(f * 2.7)
      shadow.position.x = 2.39 + 0.65 * s(f * 0.48)
      shadow.position.y = 1.046 + 0.028 * s(f * 4)
      if (cat) cat.scale.y = 1 + 0.025 * s(f * 3)
      if (!paper.visible) return
      for (let i = 0; i < pos.count; i++) {
        const v = 0.51 - pos.getY(i)
        pos.setZ(i, v * v * (0.071 + 0.05 * s(4 * f + v * 5 + pos.getX(i) * 3)))
      }
      pos.needsUpdate = true
    })
    return tag
  }
  return {
    decorate,
    tick(t, z) {
      for (const update of updates) update(t, z)
      for (const walk of walkers) walk(t, z, bend)
    },
  }
}
