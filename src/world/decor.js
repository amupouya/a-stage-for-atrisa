import {
  T,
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
  ring,
  star,
  glow,
  pool,
  texture,
  flat,
} from './craft.js'
const brass = '#e9ae58',
  ink = '#301529',
  light = '!#ffe19a',
  fir = '#144338'
function spot(a, x, y, r, color) {
  const g = a.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  a.fillStyle = g
  a.fillRect(x - r, y - r, 2 * r, 2 * r)
}
export function planks(p, y, z, w, d, finish = 'walnut') {
  const map = texture(1024, 1024, (a, W, H) => {
    const teal = finish === 'jade',
      stage = finish === 'stage'
    a.fillStyle = teal ? '#102634' : '#2c1425'
    a.fillRect(0, 0, W, H)
    const h = teal ? 128 : 32
    for (let j = 0; j < H; j += h) {
      for (let x = (j / h) % 2 ? -128 : 0; x < W; x += 256) {
        a.fillStyle = teal
          ? 'hsl(193 32% ' + (24 + rand() * 9) + '%)'
          : 'hsl(' + (stage ? 342 : 16) + ' 42% ' + (21 + rand() * 11) + '%)'
        a.fillRect(x, j, 255, h - 1)
        a.fillStyle = '#ffcd9238'
        a.fillRect(x + 1, j + 1, 254, 1)
        for (let i = 0; i < 32; i++) {
          const u = x + rand() * 155,
            v = j + rand() * h
          a.strokeStyle = i % 2 ? '#ffcd9314' : '#2f18201c'
          a.beginPath()
          a.moveTo(u, v)
          a.quadraticCurveTo(u + 51, v + rand() * 6 - 3, u + 60 + rand() * 60, v)
          a.stroke()
        }
      }
    }
    for (let i = 0; i < 24; i++) spot(a, rand() * W, rand() * H, 130, '#0c102225')
    for (let side of [-1, 1]) {
      for (let v of [0.33, 0.645]) {
        spot(a, W * (0.5 + 0.3 * side), v * H, 192, teal ? '#97e3ff52' : '#ffc58095')
      }
    }
    // The light and furniture stay fixed. Project their penumbra once into the floor finish.
    function shadow(x, z, rx, rz) {
      a.save()
      a.translate(W * (0.5 + x / w), H * (0.5 + z / d))
      a.scale((W * rx) / w, (H * rz) / d)
      spot(a, 0, 0, 1, '#110e23eb')
      a.restore()
    }
    if (w === 12) {
      for (const side of [-1, 1]) {
        for (const z of [-2, 1.77]) {
          const x = 3.52 * side
          shadow(x + 0.34 * side, z + 0.31, 1.63, 1.47)
          shadow(x, z, 1.21, 1.1)
          if (!teal)
            for (const i of [-1, 1])
              for (const j of [-1, 1])
                for (const k of [-1, 1]) shadow(x + j * 0.27, z + i * 1.04 + k * 0.26, 0.16, 0.17)
        }
        shadow(3.84 * side, -4.71, 2.35, 1.72)
        shadow(5.51 * side, 0, 0.98, 11)
      }
      shadow(0, -5.61, 11, 1.53)
    } else if (!stage)
      for (const i of [-1, 1]) {
        for (let j = 0; j < 7; j++) shadow(i * 4.31, -3.56 + j * 1.55, 5.71, 1.59)
      }
    if (stage) {
      spot(a, W * 0.5, H * 0.59, 304, '#fcaf697a')
      for (let x = 14; x < W; x += 59)
        for (let i = 0; i < 55; i++) {
          a.fillStyle = '#ffce8b24'
          a.fillRect(x + rand() * 19, rand() * H, rand() * 16, rand() * 4)
        }
    }
  })
  const m = mesh(p, new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map, roughness: 0.5 }), 0, y, z)
  m.rotation.x = -pi / 2
}
export function carpet(p, x, y, z, w, d, stage = false) {
  const map = texture(512, 1024, (a, W, H) => {
    a.fillStyle = stage ? '#74112e' : '#913033'
    a.fillRect(0, 0, W, H)
    for (let i of [6, 14, 39, 47]) {
      a.strokeStyle = '#e7ae65'
      a.lineWidth = i === 14 ? 4 : 2
      a.strokeRect(i, i, W - 2 * i, H - 2 * i)
    }
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 32; j++) {
        a.save()
        a.translate(16 + 32 * i, 16 + 32 * j)
        a.rotate(pi / 4)
        a.fillStyle = (i + j) % 2 ? '#ffcb7824' : '#3916263f'
        a.fillRect(-9, -9, 18, 18)
        a.restore()
      }
    for (let x of [26, 486])
      for (let y = 51; y < 1000; y += 32) {
        a.fillStyle = '#f0bd73'
        a.beginPath()
        a.ellipse(x, y, 7, 12, 0, 0, pi * 2)
        a.fill()
      }
    if (!stage)
      for (let n = 0; n < 16; n++) {
        a.save()
        a.translate(256, 512)
        a.rotate((n * pi) / 8)
        a.strokeStyle = '#f9c7858c'
        a.lineWidth = 4
        a.beginPath()
        a.ellipse(0, 100, 36, 95, 0, 0, pi * 2)
        a.stroke()
        a.restore()
      }
  })
  const rug = mesh(p, new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map }), x, y, z)
  rug.rotation.x = -pi / 2
  return rug
}
export function garland(p, x, y, z, width, sag) {
  const count = Math.floor(width * 10)
  for (let i = 0; i <= count; i++) {
    const u = i / count,
      X = x + width * (u - 0.5),
      Y = y - sag * 4 * u * (1 - u)
    ball(p, i % 2 ? fir : '#245b40', X, Y, z, 0.16, 0.104, 0.116, 8).rotation.z = i % 2 ? 0.63 : -0.64
    if (i % 3 === 0) ball(p, i % 2 ? '#bc1e35' : brass, X, Y - 0.026, z + 0.102, 0.071, 0.082, 0.07, 8)
    if (i % 4 === 0) {
      ball(p, light, X, Y - 0.085, z + 0.131, 0.035, 0.038, 0.037, 7)
      glow(p, X, Y - 0.085, z + 0.131, 0.64, '#ffb03d', 0.73)
    }
  }
}
function candle(p, x, y, z, h) {
  cyl(p, brass, x, y + 0.015, z, 0.108, 0.03)
  cyl(p, '#ffddb1', x, y + h * 0.5, z, 0.072, h)
  ball(p, '!#fff8cd', x, y + h + 0.06, z, 0.029, 0.074, 0.03, 8)
  glow(p, x, y + h + 0.055, z, 0.98, '#ff9b27', 0.92)
}
export function coffeeTable(p, x, z) {
  cyl(p, brass, x, 0.912, z, 0.835, 0.041)
  cyl(p, '#dfb682', x + 0.37, 1.074, z + 0.24, 0.234, 0.035)
  for (let j = -1; j < 2; j++)
    ball(
      p,
      '#c67534',
      x + 0.37 + j * 0.09,
      1.147,
      z + 0.24 + j * j * 0.032,
      0.083,
      0.075 - 0.019 * Math.abs(j),
      0.105,
    ).rotation.y = j * 0.35
  candle(p, x - 0.39, 1.052, z - 0.18, 0.23)
  pool(p, x, 1.055, z, 0.87, 0.61, ink, 0.5)
  pool(p, x - 0.39, 1.057, z - 0.18, 1.39, 1.35, '#ffc075', 0.38, true)
}
export function cafeDetails(p, piano, lid) {
  carpet(p, 0, 0.009, -2.61, 4.7, 3.8)
  const wall = texture(512, 512, (a) => {
    a.fillStyle = '#22463d'
    a.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 512; i += 16)
      for (let j = 0; j < 512; j += 32) {
        a.fillStyle = '#abaf713b'
        a.beginPath()
        a.ellipse(i + (j % 64 ? 0 : 8), j, 2.4, 8, -0.4, 0, 2 * pi)
        a.fill()
      }
    spot(a, 253, 166, 178, '#feb85677')
  })
  flat(p, wall, 0, 3.32, -5.569, 12, 4.15)
  for (let i = -3; i <= 3; i++) {
    box(p, ink, i * 1.88, 3.27, -5.53, 0.152, 4.21, 0.126)
    box(p, brass, i * 1.88, 3.27, -5.46, 0.025, 4.22, 0.024)
  }
  for (let i of [-1, 0, 1]) garland(p, i * 3.76, 5.16, -5.18, 3.76, 0.49)
  for (let i of [-1, 1]) {
    box(p, ink, 3.77 + i * 1.19, 1.659, -4.95, 0.092, 3.3, 0.71)
    candle(piano, -0.9 + i * 0.19, 2.47, 0.05, 0.31 + i * 0.107)
    for (let j of [-1, 1]) box(piano, brass, i * (1.17 + j * 0.279), 1.81, 0.515, 0.018, 0.664, 0.018)
    star(piano, 1.17 * i, 1.824, 0.532, 0.111, brass)
    for (let j = 0; j < 6; j++)
      ball(piano, brass, 1.02 + i * 0.276, 2.519 + j * 0.044, 0.247, 0.017, 0.017, 0.014, 7)
  }
  box(p, ink, 3.77, 0.293, -4.98, 2.44, 0.586, 0.62)
  for (let i of [-1, 1]) {
    box(p, '#764031', 3.77 + i * 0.589, 0.34, -4.65, 1.069, 0.42, 0.054)
    ball(p, brass, 3.77 + i * 0.187, 0.33, -4.589, 0.048)
  }
  for (let y = 0.69; y < 3; y += 0.68) box(p, brass, 3.77, y, -4.615, 2.44, 0.021, 0.022)
  box(p, ink, 3.77, 3.31, -4.95, 2.61, 0.12, 0.8)
  garland(p, 3.77, 3.36, -4.55, 2.54, 0.217)
  for (let j = -1; j <= 1; j++) candle(p, 3.68 + j * 0.33, 3.37, -4.92, 0.34 - j * j * 0.12)
  for (let j = 0; j < 12; j++) {
    const a = (j * pi) / 6
    ball(lid, light, 0.122 * s(a), -0.096, 0.24 + 0.122 * c(a), 0.008, 0.007, 0.008, 7)
  }
  ring(lid, brass, 0, -0.093, 0.24, 0.15, 0.007).rotation.x = pi / 2
  star(lid, 0, -0.098, 0.24, 0.082, brass).rotation.x = pi / 2
  for (let x of [-0.203, 0.203])
    for (let z of [0.11, 0.37]) box(lid, brass, x, -0.094, z, 0.039, 0.008, 0.039).rotation.y = pi / 4
  for (let i of [-1, 1])
    box(piano, '#ad1934', i * 0.123, 3.918, -0.442, 0.101, 0.368, 0.034).rotation.z = i * 0.42
  for (let i = 0; i < 16; i++) {
    const a = (i * pi) / 8
    ball(
      piano,
      i % 2 ? fir : '#2a6541',
      0.656 * s(a),
      3.43 + 0.656 * c(a),
      -0.552,
      0.173,
      0.091,
      0.087,
      8,
    ).rotation.z = -a + 0.6
    if (i % 2 === 1)
      ball(
        piano,
        i % 4 === 1 ? light : '#c92436',
        0.656 * s(a),
        3.43 + 0.656 * c(a),
        -0.449,
        0.056,
        0.055,
        0.061,
        7,
      )
  }
}
export function constellation(p) {
  const map = texture(1024, 896, (a, w, h) => {
    a.fillStyle = '#0a1a31'
    a.fillRect(0, 0, w, h)
    spot(a, w / 2, h / 2, 460, '#274c61')
    for (let i = 0; i < 610; i++) {
      a.fillStyle = i % 4 ? '#ead9af77' : '#fbe297'
      a.fillRect(rand() * w, rand() * h, 2, 2)
    }
    a.translate(w / 2, h / 2)
    for (let r of [356, 366, 398, 405]) {
      a.lineWidth = r === 398 ? 4 : 1.5
      a.strokeStyle = '#c59957'
      a.beginPath()
      a.arc(0, 0, r, 0, 2 * pi)
      a.stroke()
    }
    for (let i = 0; i < 120; i++) {
      a.fillStyle = '#eac280'
      a.fillRect(-1.5, 370, 3, i % 5 ? 7 : 22)
      if (i % 10 === 0) {
        a.save()
        a.translate(0, 341)
        a.rotate(pi / 4)
        a.fillRect(-6, -6, 12, 12)
        a.restore()
      }
      a.rotate(pi / 60)
    }
  })
  mesh(p, new T.PlaneGeometry(5.14, 4.16), new T.MeshBasicMaterial({ map }), 0, 2.98, -5.202)
  for (let i of [-1, 1]) {
    for (let j = 0; j < 7; j++) box(p, '#386064', i * (2.76 + j * 0.056), 3.19, -5.41, 0.03, 4.23, 0.27)
    for (let y of [1.32, 4.21]) box(p, brass, 4 * i, y, -5.28, 1.47, 0.036, 0.14)
  }
}
export function sculpture(p, x, z) {
  const g = group(p, x, 0, z)
  cyl(g, '#1e4049', 0, 0.64, 0, 0.67, 1.28, 0.573, 8)
  for (let y of [0.11, 1.19, 1.294]) cyl(g, brass, 0, y, 0, 0.65, 0.045, 0.65, 8)
  cyl(g, ink, 0, 1.38, 0, 0.31, 0.16, 0.25, 12)
  const center = group(g, 0, 1.995, 0)
  if (z < 0) {
    for (let i = -1; i <= 1; i++) {
      let band = ring(center, i ? brass : '#82acac', 0, 0, 0, 0.536 + i * 0.062, 0.023)
      band.rotation.set(i * 0.983, i * 0.28 + 0.37, x * 0.177)
    }
    ball(center, light, 0, 0, 0, 0.13)
    glow(center, 0, 0, 0, 1.5)
    for (let i = 0; i < 4; i++) ball(center, brass, 0.55 * s(i * 1.57), 0.55 * c(i * 1.57), 0, 0.052)
  } else {
    const profile = [
      [0.21, -0.54],
      [0.23, -0.51],
      [0.39, -0.367],
      [0.47, -0.15],
      [0.45, 0.11],
      [0.31, 0.26],
      [0.146, 0.34],
      [0.146, 0.41],
      [0.18, 0.44],
    ]
    mesh(
      center,
      new T.LatheGeometry(
        profile.map((v) => new T.Vector2(...v)),
        36,
      ),
      x > 0 ? '#84c0b9' : '#ffe6c8',
      0,
      0,
      0,
    )
    for (let i of [-1, 1]) {
      line(
        center,
        '#7c4837',
        [
          [0, 0.26, 0],
          [0.18 * i, 0.71, 0.13],
          [0.38 * i, 0.87, 0.1],
          [0.48 * i, 1.15, 0.12],
        ],
        0.012,
      )
      for (let j = 0; j < 5; j++)
        ball(center, j % 2 ? '#d45656' : '#ffd9a8', i * (0.25 + 0.05 * j), 0.72 + 0.091 * j, 0.11, 0.053)
    }
  }
}

// Ink branches, camellias and flocks are laid over the distant hills on each print.
export function inkWash(a, k) {
  const petal = (color, x, y, w, h, t) => {
    a.fillStyle = color
    a.beginPath()
    a.ellipse(x, y, w, h, t, 0, 2 * pi)
    a.fill()
  }
  a.globalAlpha = 0.94
  a.lineCap = 'round'
  if (k % 2 === 0) {
    for (let i = 0; i < 5; i++) {
      a.strokeStyle = '#282238'
      a.lineWidth = 7 - i
      a.beginPath()
      a.moveTo(420, 420)
      a.quadraticCurveTo(270 + i * 21, 284, 213 + i * 38, 36 + i * 54)
      a.stroke()
      for (let j = 0; j < 7; j++) {
        let x = 217 + i * 38 + rand() * 55 + j * 6,
          y = 61 + i * 48 + j * 28
        petal('#184547', x - 24, y - 6, 31, 9, 0.54)
        petal('#347266', x + 2, y - 19, 25, 11, -0.87)
        if (j % 2) continue
        for (let r = 0; r < 6; r++)
          petal(r % 2 ? '#f3715c' : '#ac2841', x + 11 * c(r), y + 11 * s(r), 15, 11, r)
        petal('#ffda72', x, y, 6, 6, 0)
      }
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const x = 52 + i * 56,
        y = 183 + 37 * s(i * 0.87 + k),
        r = i === 2 ? 26 : 14
      a.strokeStyle = '#22263f'
      a.lineWidth = 3
      a.beginPath()
      a.moveTo(x - r, y - r * 0.63)
      a.quadraticCurveTo(x - r * 0.5, y - r * 0.53, x, y)
      a.quadraticCurveTo(x + r * 0.51, y - r * 0.43, x + r, y - r * 0.33)
      a.stroke()
    }
  }
  a.fillStyle = '#ab3340'
  a.fillRect(22, 400, 24, 44)
  a.strokeStyle = '#ffd598'
  a.lineWidth = 2
  a.strokeRect(26, 404, 16, 36)
  for (let i = 0; i < 2600; i++) a.fillRect(rand() * 400, rand() * 470, 1, 1)
}
