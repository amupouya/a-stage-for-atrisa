import { T, group, mesh, ball, cyl, ring, s, c, ease } from './craft.js'
// Skin the fabric across the joint over a band on both sides of the elbow or knee.
export function limb(parent, length, radius, color) {
  const geo = new T.CylinderGeometry(radius, radius * 0.61, length, 14, 24)
  geo.translate(0, -length / 2, 0)
  const index = [],
    weights = [],
    p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    let u = -p.getY(i) / length,
      w = ease((u - 0.35) / 0.3)
    index.push(0, 1, 0, 0)
    weights.push(1 - w, w, 0, 0)
    let r = 1 - 0.12 * Math.exp(-((u - 0.5) ** 2) * 130)
    p.setX(i, p.getX(i) * r)
    p.setZ(i, p.getZ(i) * r)
  }
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(index, 4))
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  const mesh = new T.SkinnedMesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.89 }))
  const a = new T.Bone(),
    b = new T.Bone()
  b.position.y = -length / 2
  a.add(b)
  mesh.add(a)
  mesh.bind(new T.Skeleton([a, b]))
  mesh.frustumCulled = false
  parent.add(mesh)
  return group(b, 0, -length / 2, 0)
}
export function dancer(root, head, body, legs) {
  const suit = group(root),
    torso = group(suit, 0, 0.68, 0),
    arms = [],
    thighs = [],
    skin = '#ffc6a5',
    dark = '#381c39',
    rose = '#a84f67'
  ball(torso, dark, 0, 0.047, 0, 0.227, 0.157, 0.171)
  const shirt = new T.LatheGeometry(
    [
      [0.202, 0.074],
      [0.209, 0.101],
      [0.201, 0.15],
      [0.173, 0.204],
      [0.154, 0.278],
      [0.16, 0.344],
      [0.191, 0.428],
      [0.207, 0.504],
      [0.197, 0.578],
      [0.181, 0.647],
      [0.084, 0.72],
    ].map(([x, y]) => new T.Vector2(x, y)),
    28,
  )
  mesh(torso, shirt, rose, 0, 0, 0, 1, 1, 0.824)
  for (let y of [0.123, 0.147, 0.664]) {
    const band = ring(torso, '#e3ac8a', 0, y, 0, y > 0.5 ? 0.166 : 0.205, 0.006)
    band.rotation.x = 1.571
    band.scale.y *= 0.821
  }
  ball(torso, rose, 0, 0.603, 0, 0.236, 0.127, 0.164)
  cyl(torso, skin, 0, 0.75, 0, 0.075, 0.22)
  for (let d of [-1, 1]) {
    const arm = group(torso, 0.21 * d, 0.619, 0),
      leg = group(suit, 0.112 * d, 0.7, 0)
    const hand = limb(arm, 0.614, 0.071, rose),
      ankle = limb(leg, 0.832, 0.107, dark)
    ball(hand, skin, 0, -0.045, 0, 0.047, 0.079, 0.047)
    for (let j = 0; j < 4; j++) ball(hand, skin, j * 0.018 - 0.027, -0.121, 0, 0.011, 0.05, 0.016)
    ball(ankle, skin, 0, -0.033, 0.05, 0.061, 0.053, 0.128)
    ball(arm, rose, 0, 0, 0, 0.071)
    arms.push([arm, hand.parent, d])
    thighs.push([leg, ankle.parent, d])
  }
  suit.visible = false
  return (t, u) => {
    const on = !!root.studio
    if (on !== suit.visible) {
      suit.visible = on
      body.visible = !on
      legs.forEach((v) => (v.visible = !on))
      ;(on ? torso : body).add(head)
      head.position.y = on ? 1.035 : 1.715
    }
    if (!on) return
    const rise = ease(u / 3),
      rest = ease((u - 5) / 3)
    torso.rotation.x = -0.14 - 0.35 * rest
    head.rotation.x = 0.14 + 0.26 * rest
    suit.position.z = 0.09 * c(t * 0.8)
    suit.position.y = 0.045 * s(t)
    for (let [v, b, d] of arms) {
      v.rotation.z = d * (1.34 + 1.14 * rise - 1.42 * rest)
      b.rotation.x = -0.32 - rest * 0.47
    }
    for (let [v, b, d] of thighs) {
      v.rotation.x = -1.24 - 0.24 * rise
      v.rotation.z = d * 0.18
      b.rotation.x = 1.28 - rise * (d > 0 ? 1.17 : 0.51) + 0.38 * rest
    }
  }
}
