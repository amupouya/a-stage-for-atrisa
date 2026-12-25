import { T, pi, s, c, mesh, group, box, ball, ring, texture, batch } from './craft.js'

// Keep articulated joints separate, combining only the rigid pieces of each bone.
export function bind(...bones) {
  for (const bone of bones) {
    const pieces = bone.children.filter((m) => m.isMesh && !m.material.transparent && !m.isInstancedMesh)
    const rigid = group(bone)
    rigid.add(...pieces)
    batch(rigid)
  }
}

export function embroidery(body, coat) {
  const geo = coat.geometry,
    pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    if (y > 0.89) continue
    const a = Math.atan2(pos.getX(i), pos.getZ(i)),
      r = 1 + 0.051 * c(10 * a) * (0.89 - y)
    pos.setXYZ(i, pos.getX(i) * r, y + 0.006 * s(10 * a), pos.getZ(i) * r)
  }
  geo.computeVertexNormals()
  for (const [y, r, col] of [
    [0.476, 0.393, '#c89560'],
    [0.499, 0.386, '#e3b46d'],
    [0.986, 0.245, '#b0754b'],
    [1.036, 0.23, '#b0754b'],
  ]) {
    const band = ring(body, col, 0, y, 0, r, 0.007)
    band.rotation.x = pi / 2
    band.scale.y *= 0.82
  }
  for (let i = 0; i < 20; i++) {
    const a = (i * pi) / 10
    ball(body, '#c38b52', 0.386 * s(a), 0.521, 0.317 * c(a), 0.01, 0.012, 0.01, 7)
  }
  for (let side of [-1, 1]) {
    box(body, '#e5bf93', side * 0.207, 0.743, 0.168, 0.132, 0.052, 0.04, 0.013).rotation.set(
      0,
      side * 0.73,
      side * 0.31,
    )
  }
}
export function knitScarf(body) {
  const map = texture(128, 512, (a, w, h) => {
    a.fillStyle = '#bd0d32'
    a.fillRect(0, 0, w, h)
    for (let i = 0; i < h; i += 4) {
      a.fillStyle = '#650f292e'
      a.fillRect(0, i, w, 2)
    }
    for (let x of [6, 121])
      for (let y = 0; y < 512; y += 9) {
        a.fillStyle = '#f39c77'
        a.fillRect(x, y, 2, 6)
      }
    for (let y of [435, 447, 474]) {
      a.fillStyle = '#efb978'
      a.fillRect(0, y, w, 5)
    }
    for (let x = 14; x < w; x += 24) {
      a.save()
      a.translate(x, 461)
      a.rotate(pi / 4)
      a.fillStyle = '#ffe59e'
      a.fillRect(-6, -6, 12, 12)
      a.restore()
    }
  })
  const geo = new T.PlaneGeometry(1, 1, 6, 24)
  const cloth = mesh(
    body,
    geo,
    new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.89 }),
    0.173,
    1.39,
    -0.197,
  )
  cloth.frustumCulled = false
  const pos = geo.attributes.position,
    uv = geo.attributes.uv
  const fringe = group(cloth)
  for (let i = 0; i < 10; i++)
    box(fringe, '#a7102e', i * 0.018 - 0.081, -0.041, 0, 0.012, 0.094, 0.012).rotation.z = (i - 4.5) * 0.021
  batch(fringe)
  return (t, walk) => {
    for (let i = 0; i < pos.count; i++) {
      const u = 1 - uv.getY(i),
        v = uv.getX(i) - 0.5
      const wind = s(t * 3.1 - u * 5),
        billow = c(t * 3.86 - u * 6)
      const x = u * (0.68 - 0.28 * u + 0.106 * wind),
        y = -u * (0.21 + 0.53 * u - 0.23 * walk) + 0.064 * u * billow,
        z = -u * (0.66 - 0.28 * u + 0.36 * walk + 0.087 * wind)
      const twist = 0.25 + 0.45 * wind * u
      pos.setXYZ(
        i,
        x + v * 0.188 * c(twist),
        y + v * 0.072 * (1 - u),
        z + v * 0.18 * s(twist) + 0.012 * c(v * 9),
      )
      if (i === pos.count - 4) {
        fringe.position.set(x, y, z)
        fringe.rotation.set(0.19 + walk * 0.49, -twist, 0.092 + 0.19 * wind)
      }
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
  }
}
