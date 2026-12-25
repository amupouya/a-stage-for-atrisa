import { T, compact, pi, s, c, mesh, group, box, ball, ring, texture, batch } from './craft.js'

// Keep articulated joints separate, combining only the rigid pieces of each bone.
export function bind(...bones) {
  for (const bone of bones) {
    const pieces = bone.children.filter(
      (m) => m.isMesh && !m.isSkinnedMesh && !m.material.transparent && !m.isInstancedMesh,
    )
    if (!pieces.length) continue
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
  collar(body)
  const map = texture(128, 512, (a, w, h) => {
    a.fillStyle = '#b50f30'
    a.fillRect(0, 0, w, h)
    for (let i = 0; i < h; i += 4) {
      a.fillStyle = '#650f292e'
      a.fillRect(0, i, w, 2)
    }
    for (let i = 0; i < 128; i += 4)
      for (let j = 0; j < 512; j += 7) {
        a.strokeStyle = '#ffbca440'
        a.beginPath()
        a.moveTo(i, j)
        a.lineTo(i + 2, j + 4)
        a.lineTo(i + 4, j)
        a.stroke()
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
    new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.0015, side: T.DoubleSide, roughness: 0.89 }),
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
      const twist = 0.28 + 0.65 * wind * u + 0.31 * walk * s(4 * u + t * 4)
      pos.setXYZ(
        i,
        x + v * 0.216 * c(twist),
        y + v * (0.084 * (1 - u) + 0.066 * walk) + 0.024 * s(6 * u + t * 2) * u,
        z + v * 0.18 * s(twist) + 0.016 * c(v * 11 + u * 5),
      )
      if (i === pos.count - 4) {
        fringe.position.set(x, pos.getY(i), pos.getZ(i))
        fringe.rotation.set(0.19 + walk * 0.49, -twist, 0.092 + 0.19 * wind)
      }
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
  }
}

export function woolCoat() {
  const map = texture(512, 512, (a) => {
    a.fillStyle = '#ffefd5'
    a.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 512; i += 4)
      for (let j = 0; j < 512; j += 4) {
        a.fillStyle = (j + i) % 8 ? '#d9b78c55' : '#fffaf26b'
        a.fillRect(i, j, 2, 1.75)
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(3, 2)
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.0018, roughness: 0.88 })
}

export function bow(p, x, y, z, size) {
  const g = group(p, x, y, z)
  g.scale.setScalar(size)
  const velvet = new T.MeshStandardMaterial({ color: '#bb1334', roughness: 0.47, side: T.DoubleSide })
  for (let side of [-1, 1]) {
    const geo = new T.PlaneGeometry(1, 1, compact ? 9 : 15, compact ? 6 : 9),
      pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) + 0.5,
        v = pos.getY(i)
      const r = 0.035 + 0.103 * s(u * pi) ** 0.82
      pos.setXYZ(
        i,
        side * (0.018 + 0.166 * s(pi * u) + 0.003 * u - 0.022 * v * v),
        r * v + 0.048 * s(u * pi),
        -0.037 * s(u * pi * 2) + 0.009 * c(11 * v) - 0.017,
      )
    }
    geo.computeVertexNormals()
    mesh(g, geo, velvet, 0, 0, 0)
    const tail = new T.PlaneGeometry(1, 1, 4, 9),
      points = tail.attributes.position
    for (let j = 0; j < points.count; j++) {
      const u = 0.5 - points.getY(j),
        v = points.getX(j)
      points.setXYZ(
        j,
        side * (0.022 + 0.102 * u + 0.066 * v + 0.016 * s(u * 4)),
        -0.227 * u - 0.014 * v + 0.025 * (1 - Math.abs(2 * v)) * u ** 8,
        -0.028 - 0.034 * s(4 * u) - 0.015 * u - 0.014 * c(v * 5),
      )
    }
    tail.computeVertexNormals()
    mesh(g, tail, velvet, 0, 0, 0)
  }
  box(g, '#a4092c', 0, 0, -0.036, 0.068, 0.084, 0.063, 0.021)
  ball(g, '#ebac55', 0, 0, -0.073, 0.022, 0.021, 0.013)
  if (size > 0.6) {
    ball(g, '#ffecbc', 0, 0, -0.083, 0.014, 0.014, 0.01)
    for (let j = 0; j < 8; j++)
      ball(g, '#d59b48', 0.026 * s((j * pi) / 4), 0.026 * c((j * pi) / 4), -0.077, 0.006, 0.007, 0.005, 7)
    bind(g)
  }
  return g
}

function collar(body) {
  // Three overlapping turns of a single cable-knit scarf.
  const geo = new T.PlaneGeometry(1, 1, compact ? 36 : 60, compact ? 19 : 29)
  const pos = geo.attributes.position,
    uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i),
      a = u * 2 * pi
    const fold = s(3 * pi * v) ** 2
    const radius = 0.218 + 0.027 * s(pi * v) - 0.049 * v ** 5 + 0.028 * fold + 0.008 * s(a * 4 + v * 5)
    const y = 1.294 + 0.18 * v + 0.017 * s(a + v * 3) + 0.009 * c(a * 3 + v * 3) - 0.014 * c(a)
    pos.setXYZ(i, radius * s(a), y, radius * c(a) * 0.907)
  }
  geo.computeVertexNormals()
  const knit = texture(512, 128, (a, w, h) => {
    a.fillStyle = '#ad092c'
    a.fillRect(0, 0, w, h)
    for (let j = 0; j < h; j += 8)
      for (let k = 0; k < w; k += 6) {
        a.strokeStyle = (j + k) % 5 ? '#ed405154' : '#ffb89a48'
        a.lineWidth = 2
        a.beginPath()
        a.moveTo(k, j)
        a.lineTo(k + 3, j + 5)
        a.lineTo(k + 6, j)
        a.stroke()
      }
  })
  knit.wrapS = knit.wrapT = T.RepeatWrapping
  knit.repeat.set(2.6, 1.2)
  mesh(
    body,
    geo,
    new T.MeshStandardMaterial({
      map: knit,
      bumpMap: knit,
      bumpScale: 0.0026,
      roughness: 0.89,
      side: T.DoubleSide,
    }),
    0,
    0,
    0,
  )
}
