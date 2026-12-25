import {
  T,
  compact,
  pi,
  s,
  c,
  rand,
  mesh,
  group,
  ball,
  box,
  cyl,
  line,
  rod,
  star,
  pool,
  glow,
  texture,
  batch,
} from './craft.js'
const brass = '#eeb459',
  shine = '!#ffd587',
  silk = '#880729',
  pearl = '!#fff1c8'
function skycloth() {
  return texture(2048, 1024, (a, W, H) => {
    const g = a.createLinearGradient(0, 0, 0, H)
    ;['#05091e', '#10183c', '#254475', '#637999', '#df997f'].forEach((col, i) => g.addColorStop(i / 4, col))
    a.fillStyle = g
    a.fillRect(0, 0, W, H)
    for (let j = 0; j < 3200; j++) {
      const x = rand() * W,
        y = rand() * H,
        r = rand() ** 3 * 2 + 0.38
      a.fillStyle = j % 3 ? '#e1f4ff99' : '#ffd78dad'
      a.fillRect(x, y, r, r)
      if (j % 101 === 0) {
        a.fillRect(x - 7, y, 15, 1)
        a.fillRect(x, y - 9, 1, 18)
      }
    }
    // A painted moon and gold orbits behind the suspended brass scenery.
    a.save()
    a.translate(1024, 625)
    const halo = a.createRadialGradient(0, 0, 58, 0, 0, 369)
    halo.addColorStop(0, '#ffecbe75')
    halo.addColorStop(1, '#ffdc9400')
    a.fillStyle = halo
    a.fillRect(-370, -370, 740, 740)
    for (let r of [92, 111, 137, 311, 317, 458, 534]) {
      a.strokeStyle = '#ffda8faf'
      a.lineWidth = r === 92 ? 4 : 1.55
      a.beginPath()
      a.arc(0, 0, r, 0, pi * 2)
      a.stroke()
    }
    a.fillStyle = '#ffedbd'
    a.beginPath()
    a.arc(0, 0, 73, 0, pi * 2)
    a.fill()
    for (let j = 0; j < 96; j++) {
      a.rotate(pi / 48)
      a.fillStyle = '#ffe2a18c'
      a.fillRect(-1, 145, 2, j % 4 ? 18 : 77)
      a.fillRect(-1, 320, 2, j % 4 ? 9 : 64)
    }
    a.restore()
    for (let n = 0; n < 6; n++) {
      const col = ['#626586', '#495478', '#394970', '#25325a', '#1a274a', '#101831'][n]
      for (let x = 0; x < W; x++) {
        let v = x * 0.013 + n * 5
        const y = 701 + n * 54 + 52 * s(v) + 21 * s(v * 2) + 11 * s(v * 4) + 7 * s(v * 7) + rand() * 4
        a.fillStyle = '#ffc894'
        a.fillRect(x, y - 1, 1, 4)
        a.fillStyle = col
        a.fillRect(x, y, 1, H - y)
      }
      if (n === 3)
        for (let j = 0; j < 188; j++) {
          const x = rand() * W,
            h = 49 + rand() * 111
          a.fillStyle = '#263654'
          a.fillRect(x, 927 - h, 28, h)
          for (let y = 936 - h; y < 919; y += 9)
            for (let i = 0; i < 3; i++)
              if (rand() < 0.38) {
                a.fillStyle = '#ffd28e'
                a.fillRect(x + 5 + i * 7, y, 3, 4)
              }
        }
    }
  })
}
function arch(p, x, y, z, r, color, width) {
  const pts = Array.from({ length: 41 }, (_, i) => [x + r * c((i * pi) / 40), y + r * s((i * pi) / 40), z])
  line(p, color, pts, width)
}
function swag(p, x, y, z, width, sag) {
  for (let j = 0; j < 3; j++) {
    const points = []
    for (let i = 0; i <= 24; i++) {
      const u = i / 24,
        X = x + (u - 0.5) * width,
        Y = y - (sag + j * 0.113) * s(u * pi) ** 0.75
      points.push([X, Y, z + j * 0.013])
      if (j === 2 && i % 2 === 0) ball(p, shine, X, Y - 0.051, z + 0.06, 0.044, 0.089, 0.045, 8)
    }
    line(p, j === 2 ? brass : silk, points, j === 2 ? 0.041 : 0.122)
  }
}
export function stageSet(p) {
  const sky = mesh(
    p,
    new T.PlaneGeometry(23, 11.5),
    new T.MeshBasicMaterial({ map: skycloth() }),
    0,
    6.45,
    -11.83,
  )
  sky.renderOrder = -1
  for (let r of [5.06, 5.17, 5.53, 5.63])
    arch(p, 0, 1.22, -11.21, r, r === 5.17 ? shine : brass, r === 5.53 ? 0.052 : 0.024)
  for (let i = 0; i <= 60; i++) {
    const a = (i * pi) / 60,
      point = (r) => [r * c(a), 1.22 + r * s(a), -11.19]
    rod(p, i % 5 ? brass : shine, point(5.2), point(i % 5 ? 5.32 : 5.54), 0.014, 5)
    if (i % 5 === 0) {
      star(p, ...point(4.91), 0.107)
      glow(p, ...point(4.91), 0.92, '#ffb850', 0.7)
    }
  }
  for (const side of [-1, 1]) {
    // Folded, tied-back wings give depth even when the main curtain is fully open.
    for (let k = 0; k < 2; k++) {
      const geo = new T.PlaneGeometry(3.9, 10, compact ? 44 : 64, compact ? 12 : 28),
        pos = geo.attributes.position
      for (let i = 0; i < pos.count; i++) {
        let u = pos.getX(i),
          v = pos.getY(i) + 5
        const tie = Math.exp(-((v - 2.2) ** 2) / 3.2)
        pos.setXYZ(
          i,
          side * (6.85 + 0.28 * k + u * (1 - tie * 0.36) - Math.max(0, v - 3) * 0.32),
          v,
          0.146 * s(14 * u + v * 0.45),
        )
      }
      geo.computeVertexNormals()
      mesh(
        p,
        geo,
        new T.MeshStandardMaterial({
          color: k ? '#a00a2d' : '#620d38',
          side: T.DoubleSide,
          roughness: 0.48,
          emissive: '#290111',
        }),
        0,
        1.14,
        -8.51 + k * 1.5,
      )
    }
    for (let k = 0; k < 5; k++) {
      const x = side * (3.74 + k * 0.95),
        y = 3.51 + 1.24 * s(k * 1.51 + 0.7),
        z = -10.89 + 0.31 * k
      rod(p, brass, [x, y, z], [x, 10, z], 0.011, 5)
      star(p, x, y, z, k % 2 ? 0.13 : 0.245, shine)
      glow(p, x, y, z, 1.41, '#ffa04b', 0.64)
    }
    for (let i = 0; i < 9; i++) {
      const x = side * (3.76 + 0.21 * i),
        z = -4.5 - i * 0.67
      cyl(p, brass, x, 1.24, z, 0.121, 0.156, 0.174, 8)
      ball(p, pearl, x, 1.341, z, 0.119, 0.086, 0.117, 8)
      glow(p, x, 1.38, z, 1.43, '#ffaf3f', 0.82)
      pool(p, x, 1.17, z + 0.33, 0.72, 2.4, '#ff9b43', 0.34, true)
    }
    for (let y of [3.19, 3.33, 3.47]) box(p, brass, side * 7.04, y, -6.73, 2.51, 0.069, 0.15)
    for (let i = 0; i < 3; i++) swag(p, side * (1.15 + i * 2.35), 8.65, -1.34, 2.32, 0.52)
    for (let k = 0; k < 3; k++) {
      const x = side * (6.61 + k * 0.55)
      for (let j = -1; j <= 1; j++) box(p, '#ffe09b', x + j * 0.16, 5.12, -2.337, 0.031, 6.18, 0.047)
      for (let y of [2.12, 8.29]) box(p, brass, x, y, -2.28, 0.215, 0.215, 0.085).rotation.z = pi / 4
    }
  }
  for (let j = -13; j <= 13; j++) {
    let x = j * 0.46
    ball(p, pearl, x, 1.123, -1.816, 0.066, 0.059, 0.067, 8)
    glow(p, x, 1.21, -1.81, 0.94, '#ffae43', 0.73)
    box(p, brass, x, 0.62, -1.844, 0.218, 0.218, 0.04).rotation.z = pi / 4
  }
  for (let y of [0.23, 0.93]) box(p, brass, 0, y, -1.859, 14, 0.034, 0.067)
}
export function filigree(base, turn) {
  const edge = group(base)
  for (let j = 0; j < 96; j++) {
    const a = (j * pi) / 48,
      m = group(edge, 3.475 * s(a), 0.288, 3.475 * c(a))
    m.rotation.y = a
    box(m, j % 4 ? brass : shine, 0, 0, 0.022, 0.103, 0.103, 0.031).rotation.z = pi / 4
    ball(m, pearl, 0.106, 0, 0.019, 0.016, 0.018, 0.016, 7)
    if (j % 8 === 0) glow(m, 0, 0, 0.081, 0.63, '#ffbd64', 0.38)
  }
  batch(edge)
  const road = texture(768, 768, (a, W, H) => {
    a.fillStyle = '#b8c5dd'
    a.fillRect(0, 0, W, H)
    for (let y = 0; y < H; y++) {
      let x = 384 + 26 * s((460 - y) * 0.016)
      a.fillStyle = '#7283a4'
      a.fillRect(x - 47, y, 94, 1)
      for (let j = -1; j <= 1; j++) {
        a.fillStyle = '#f9ebce55'
        a.fillRect(x + j * 29 + rand() * 18 - 9, y, rand() * 17, 1)
      }
      for (let side of [-1, 1]) {
        a.fillStyle = '#fff5dc'
        a.fillRect(x + side * 52, y, 5, 1)
      }
    }
    for (let j = 0; j < 54; j++) {
      const x = rand() * W,
        y = rand() * H,
        g = a.createRadialGradient(x, y, 0, x, y, 73)
      g.addColorStop(0, '#edf6ffb3')
      g.addColorStop(1, '#dae9ff00')
      a.fillStyle = g
      a.fillRect(x - 73, y - 73, 146, 146)
    }
  })
  mesh(
    turn,
    new T.CircleGeometry(3.269, 96),
    new T.MeshStandardMaterial({ map: road }),
    0,
    0.034,
    0,
  ).rotation.x = -pi / 2
}
