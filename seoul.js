import {
  T,
  pi,
  s,
  c,
  rand,
  vec,
  mesh,
  group,
  place,
  ball,
  box,
  cyl,
  ring,
  line,
  rod,
  star,
  glow,
  pool,
  texture,
  flat,
  sign,
  batch,
  lamp,
} from './craft.js'
const wood = '#643238',
  trim = '#482433',
  red = '#aa1b32',
  gold = '#e19845',
  snow = '#e6edff',
  slate = '#343857',
  pine = '#124343',
  bulb = '!#ffdf95'
export const bend = (z) => 1.36 * s(z * 0.19)
export function pineTree(p, x, z, h = 4) {
  let g = group(p, x, 0, z)
  g.scale.setScalar(h / 4)
  cyl(g, wood, 0, 0.4, 0, 0.16, 0.8)
  for (let j = 0; j < 6; j++) {
    let y = 0.52 + j * 0.51,
      r = 1.13 - 0.158 * j
    cyl(g, pine, 0, y + 0.54, 0, r, 1.08, 0.04, 13)
    cyl(g, snow, 0, y + 0.66, 0, r * 0.86, 0.92, 0.035, 13)
    for (let k = 0; k < 12; k++) {
      let a = (k * pi) / 6 + j,
        sh = rand() * 0.1
      ball(g, snow, s(a) * r * 0.72, y + 0.26 + sh, c(a) * r * 0.72, 0.23 * r, 0.1, 0.26 * r, 7)
      ball(
        g,
        k % 3 === 0 ? red : k % 3 === 1 ? gold : bulb,
        s(a) * r * 0.91,
        y + 0.11 + sh,
        c(a) * r * 0.91,
        0.081,
        0.093,
        0.081,
        8,
      )
    }
  }
  for (let i = 0; i < 118; i++) {
    let a = i * 0.341,
      r = 1.18 - i * 0.0092
    if (i % 3 === 0) glow(g, s(a) * r, 0.63 + i * 0.026, c(a) * r, 0.46, '#ffb343', 0.85)
    ball(g, i % 4 ? bulb : '!#fffce7', s(a) * r, 0.63 + i * 0.026, c(a) * r, 0.038, 0.038, 0.038, 6)
  }
  star(g, 0, 4.14, 0, 0.32)
  glow(g, 0, 4.15, 0, 1.8)
  for (let i = 0; i < 6; i++) {
    let a = i * 1.1,
      t = group(g, s(a) * 0.94, 0.18, c(a) * 0.94)
    t.rotation.y = a
    box(t, [red, '#508378', '#faab66'][i % 3], 0, 0, 0, 0.46, 0.39, 0.39)
    box(t, gold, 0, 0, 0, 0.065, 0.406, 0.4)
    box(t, gold, 0, 0.01, 0, 0.47, 0.4, 0.055)
  }
  pool(g, 0, 0.024, 0, 3.8, 3.6)
  return g
}
export function wreath(p, x, y, z, r) {
  ring(p, pine, x, y, z, r, 0.085)
  for (let i = 0; i < 16; i++)
    ball(
      p,
      i % 4 === 0 ? red : i % 2 ? pine : bulb,
      x + r * c((i * pi) / 8),
      y + r * s((i * pi) / 8),
      z + 0.056,
      0.054,
      0.054,
      0.055,
      7,
    )
  for (let i of [-1, 1]) ball(p, red, x + 0.086 * i, y + r, z + 0.14, 0.12, 0.08, 0.056).rotation.z = i * 0.48
}
function roof(p, W, y) {
  // Upturned hip roof. Each eave flares both laterally and vertically.
  for (let side of [-1, 1]) {
    const point = (u, v) => [
      u * (W / 2 + 0.63 - 1.6 * v),
      y + 1.6 * v * v + (0.5 - 0.28 * v) * u ** 6,
      -2.36 + side * 3.47 * (1 - v),
    ]
    const pts = [],
      idx = []
    for (let j = 0; j <= 8; j++)
      for (let i = 0; i <= 32; i++) {
        let k = pts.length / 3
        pts.push(...point(i / 16 - 1, j / 8))
        if (i * j) idx.push(k - 34, k - 33, k, k - 34, k, k - 1)
      }
    let geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    let m = new T.MeshStandardMaterial({ color: snow, side: T.DoubleSide })
    mesh(p, geo, m, 0, 0, 0)
    for (let i = -16; i <= 16; i++) {
      let u = i / 16,
        [x, Y, z] = point(u, 0)
      rod(p, slate, [x, Y - 0.105, z], [x, Y - 0.105, z - side * 1.3], 0.144)
      ball(p, slate, x, Y - 0.109, z + side * 0.025, 0.122, 0.122, 0.09, 8)
      ball(p, snow, x, Y + 0.008, z, 0.154, 0.088, 0.18, 8)
      if (i % 2 === 0) rod(p, wood, [x, Y - 0.3, z - side * 0.18], [x * 0.87, Y - 0.3, z - side * 1.6], 0.085)
    }
    for (let i of [-1, 1]) {
      const path = Array.from({ length: 9 }, (_, j) => point(i, j / 8))
      line(p, slate, path, 0.175)
      line(
        p,
        snow,
        path.map(([x, Y, z]) => [x, Y + 0.13, z]),
        0.127,
      )
    }
  }
  rod(p, slate, [-W / 2 + 0.6, y + 1.67, -2.36], [W / 2 - 0.6, y + 1.67, -2.36], 0.19)
  rod(p, snow, [-W / 2 + 0.59, y + 1.8, -2.36], [W / 2 - 0.59, y + 1.8, -2.36], 0.145)
}
function lantern(g, x, y, z) {
  rod(g, trim, [x, y, z], [x, y + 0.64, z], 0.0165)
  ball(g, '!#ff9b46', x, y, z, 0.233, 0.319, 0.233)
  for (let j of [-1, 1]) cyl(g, trim, x, y + 0.29 * j, z, 0.129, 0.089)
  for (let j = -2; j <= 2; j++)
    ring(g, '!#f67227', x, y + 0.086 * j, z, 0.234 - 0.009 * j * j, 0.009).rotation.x = pi / 2
  glow(g, x, y, z, 1.85, '#ff8531', 0.77)
}
function shop(p, name, x, z, side, index) {
  let g = group(p, x, 0, z),
    W = 7.6,
    H = index % 3 === 1 ? 5.85 : 3.85
  g.rotation.y = (-side * pi) / 2
  const fabric = [red, '#34605a', '#a34740', '#345270'][index % 4]
  box(g, index % 2 ? '#b47a68' : '#ffce98', 0, H / 2, -2.48, W, H, 4.92)
  box(g, trim, 0, 0.28, -2.4, W + 0.1, 0.56, 5)
  // Courtyard elevations also face the audience on the turntable.
  for (let wall of [-1, 0, 1]) {
    let a = group(g, (wall * W) / 2, 0, wall ? -2.45 : -4.96)
    a.rotation.y = wall ? (wall * pi) / 2 : pi
    let width = wall ? 4.94 : W
    for (let y of [2.77, H - 0.54]) box(a, wood, 0, y, 0.034, width, 0.158, 0.09)
    for (let i of [-1, 1]) box(a, wood, i * (width / 2 - 0.16), H / 2, 0.045, 0.147, H, 0.13)
    for (let y of H > 4 ? [1.59, 4.14] : [1.59])
      for (let i of wall ? [-1, 1] : [-2, 0, 2]) {
        let X = i * (wall ? 1 : 1.16)
        box(a, trim, X, y, 0.057, 1.51, 1.76, 0.11)
        box(a, index % 2 ? '!#ffad52' : '!#ffe19a', X, y, 0.124, 1.29, 1.49, 0.045)
        box(a, wood, X, y, 0.165, 0.082, 1.5, 0.04)
        box(a, wood, X, y + 0.128, 0.165, 1.3, 0.069, 0.04)
        box(a, snow, X, y - 0.81, 0.168, 1.68, 0.105, 0.27)
        glow(a, X, y, 0.2, 2.52, '#ff9b46', 0.48)
      }
  }
  for (let j = 0; j < (H > 4 ? 2 : 1); j++) {
    let Y = j ? 4.37 : 1.55
    for (let k = -1; k <= 1; k++) {
      let X = k * 2.39
      box(g, wood, X, Y, 0.04, 2.38, 2.49, 0.18)
      box(g, k === 0 && !j ? trim : index % 2 ? '!#ffae60' : '!#ffd489', X, Y, 0.148, 2.1, 2.07, 0.06)
      if (k === 0 && !j) {
        box(g, '!#ffb068', 0, 1.89, 0.187, 1.51, 1.33, 0.035)
        box(g, gold, 0.64, 1, 0.22, 0.07, 0.29, 0.07)
        wreath(g, 0, 1.77, 0.27, 0.325)
      }
      for (let i = -4; i <= 4; i++)
        if (k || j || Math.abs(i) > 3) box(g, wood, X + i * 0.217, Y, 0.204, 0.039, 2.09, 0.06)
      for (let i of [-0.9, -0.73, 0.46, 0.79, 0.92]) box(g, wood, X, Y + i, 0.206, 2.2, 0.044, 0.058)
      if (k && !j) {
        for (let i = 0; i < 10; i++) {
          let h = 0.12 + rand() * 0.48
          box(
            g,
            [fabric, trim, wood, '#c0804a'][i % 4],
            X - 0.9 + i * 0.195,
            0.61 + h / 2,
            0.27,
            0.164,
            h,
            0.14,
          )
        }
        box(g, wood, X, 0.59, 0.28, 2.25, 0.126, 0.4)
        glow(g, X, 1.65, 0.43, 3.6, '#ff953e', 0.38)
      }
    }
  }
  for (let i of [-3.65, -1.19, 1.19, 3.65]) {
    cyl(g, wood, i, H / 2, 0.15, 0.126, H)
    cyl(g, '#88717a', i, 0.24, 0.15, 0.184, 0.48)
  }
  for (let y of [2.78, 3.1, H - 0.52]) box(g, trim, 0, y, 0.09, W, 0.22, 0.42)
  roof(g, W, H)
  for (let k of [-1, 1]) {
    box(g, fabric, k * 2.42, 2.85, 0.54, 2.25, 0.12, 0.97).rotation.x = 0.34
    box(g, snow, k * 2.42, 2.945, 0.54, 2.25, 0.09, 0.97).rotation.x = 0.34
    for (let i = -3; i <= 3; i++) box(g, fabric, k * 2.42 + i * 0.31, 2.54, 0.99, 0.308, 0.32, 0.052)
    lantern(g, k * 1.36, 2.59, 0.88)
  }
  sign(g, name, 0, 3.02, 0.41, 2.39, 0.69, index % 2 ? '#2a373f' : '#651c34')
  box(g, trim, 2.95, 3.51, 1.01, 0.108, 0.096, 2.2)
  let tag = group(g, 2.95, 2.63, 1.58)
  tag.rotation.y = (side * pi) / 2
  box(tag, trim, 0, 0, 0, 0.68, 1.78, 0.16)
  sign(
    tag,
    name.slice(-3),
    0,
    0,
    0.089,
    0.63,
    1.68,
    index % 2 ? '#742037' : '#213e4d',
    index % 2 ? '#ffbbcf' : '#ffdf94',
    true,
  )
  glow(tag, 0, 0, 0.11, 1.75, '#ff5e65', 0.24)
  box(g, '#877489', 0, 0.1, 0.38, W, 0.22, 0.86)
  box(g, snow, 0, 0.21, 0.53, W, 0.055, 0.71)
  for (let k = 0; k < 14; k++)
    ball(g, snow, (k < 7 ? -1 : 1) * (1.33 + rand() * 2.38), 0.2, 0.69, 0.52, 0.16 + rand() * 0.21, 0.48, 7)
  let stall = group(g, -2, 0.23, 0.95)
  box(stall, wood, 0, 0.32, 0, 1.52, 0.62, 0.62)
  box(stall, '#bd7042', 0, 0.68, 0, 1.62, 0.088, 0.75)
  for (let k = -1; k <= 1; k++) {
    if (index % 3 === 0) {
      for (let j = 0; j < 4; j++)
        box(
          stall,
          [red, pine, '#c68959', trim][j],
          0.48 * k,
          0.75 + j * 0.081,
          0,
          0.4,
          0.08,
          0.43,
        ).rotation.y = rand() * 0.29
    } else {
      cyl(stall, '#985849', 0.51 * k, 0.85, 0, 0.14, 0.29, 0.203)
      for (let i = 0; i < 7; i++) {
        let u = k * 0.51 + rand() * 0.35 - 0.17,
          Y = 1.04 + rand() * 0.27,
          v = rand() * 0.22
        rod(stall, pine, [k * 0.51, 0.92, 0], [u, Y, v], 0.018)
        ball(stall, index % 3 === 1 ? (i % 2 ? '#f65064' : '#ffd596') : pine, u, Y, v, 0.101, 0.106, 0.1, 7)
      }
    }
  }
  pool(g, 0, 0.028, 1, 6.9, 3.1)
  return g
}
function pavement(p) {
  let map = texture(1024, 4096, (a, W, H) => {
    a.fillStyle = '#a7b3db'
    a.fillRect(0, 0, W, H)
    for (let j = 0; j < H; j += 23)
      for (let i = 0; i < W; i += 44) {
        let x = i + (j % 2 ? 0 : -22),
          u = (x + 22 - W / 2) / 64 - bend(j / 64 - 40),
          d = Math.abs(u),
          wet = Math.abs(d - 1.57) < rand() * 1.28 + 0.18
        a.fillStyle = wet
          ? 'hsl(229 23% ' + (43 + rand() * 24) + '%)'
          : 'hsl(226 37% ' + (73 + rand() * 10) + '%)'
        a.beginPath()
        a.roundRect(x, j, 43, 22, 4)
        a.fill()
        a.fillStyle = '#fbfbff44'
        a.fillRect(x + 4, j + 1, 33, rand() * 3)
        if (wet)
          for (let b = 0; b < 6; b++) {
            a.fillStyle = rand() < 0.5 ? '#ffcf982e' : '#ffedcb40'
            a.fillRect(x + rand() * 27, j + rand() * 19, rand() * 17, rand() * 2)
          }
      }
    for (let i = 0; i < 42000; i++) {
      let z = rand() * 64 - 40,
        x = rand() * 16 - 8,
        d = Math.abs(x - bend(z))
      a.fillStyle = 'rgba(228,231,255,' + (d < 0.76 || d > 2.42 ? 0.43 : 0.052) + ')'
      a.beginPath()
      a.ellipse((x + 8) * 64, (z + 40) * 64, rand() * 29, rand() * 18, 0, 0, pi * 2)
      a.fill()
    }
    for (let z = 16; z >= -25; z -= 8)
      for (let side of [-1, 1]) {
        let x = (8 + bend(z) + side * 3.84) * 64,
          y = (z + 40) * 64
        let gr = a.createRadialGradient(x, y, 0, x, y, 249)
        gr.addColorStop(0, '#ffbf78cc')
        gr.addColorStop(0.4, '#ffad794f')
        gr.addColorStop(1, '#ff867500')
        a.fillStyle = gr
        a.fillRect(x - 250, y - 250, 500, 500)
        for (let i = 0; i < 240; i++) {
          a.fillStyle = side > 0 ? '#ffecb950' : '#ffbb9c55'
          a.fillRect(
            x - side * (76 + rand() * 64) + s(i) * 15,
            y + rand() * 320 - 130,
            rand() * 21,
            rand() * 2.9,
          )
        }
      }
  })
  let m = mesh(p, new T.PlaneGeometry(16, 64), new T.MeshStandardMaterial({ map, roughness: 0.36 }), 0, 0, -8)
  m.rotation.x = -pi / 2
  box(p, snow, 0, -0.17, -10, 150, 0.3, 165)
}
function distance(p) {
  for (let i = 0; i < 70; i++) {
    let x = rand() * 124 - 62,
      z = -50 - rand() * 28,
      h = 4 + rand() * 18
    box(p, '#303665', x, h / 2, z, 4, h, 4)
    for (let j = 1; j < h - 1; j += 1.15)
      for (let k = -1; k <= 1; k++)
        if (rand() > 0.36)
          box(p, rand() > 0.5 ? '!#fabb91' : '!#a9c7ff', x + k, j, z + 2.03, 0.54, 0.42, 0.04)
  }
  for (let i = 0; i < 9; i++) ball(p, '#30375d', -60 + i * 15, -4, -87, 27, 17 + rand() * 10, 21)
  let g = group(p, 9, 11, -57)
  g.scale.y = 0.74

  cyl(g, '#e1dded', 0, 9, 0, 1.16, 18, 0.56)
  cyl(g, '!#ffcdcb', 0, 17, 0, 2, 2.5, 2.5)
  for (let j = 0; j < 6; j++) cyl(g, j % 2 ? '!#ff7292' : '!#70cbff', 0, 18 + j * 0.32, 0, 2.5, 0.32)
  cyl(g, slate, 0, 20, 0, 2.7, 0.67, 0.68)
  cyl(g, '!#ffddd0', 0, 23, 0, 0.26, 6, 0.12)
  for (let j = 0; j < 6; j++) cyl(g, '!#ee496a', 0, 21 + j * 1.13, 0, 0.27, 0.65)
  glow(g, 0, 26.8, 0, 5, '#ff5566')
  glow(g, 0, 18, 1, 12, '#fc5777', 0.5)
  for (let side of [-1, 1])
    for (let i = 0; i < 16; i++) {
      let x = side * (15 + rand() * 11),
        z = 23 - i * 4,
        h = 5 + rand() * 12
      box(p, '#4e4a6b', x, h / 2, z, 6, h, 4)
      box(p, snow, x, h, z, 6.21, 0.2, 4.2)
      for (let j = 1; j < h; j += 1.6)
        for (let k = -2; k <= 2; k++)
          if (rand() > 0.36)
            box(p, rand() > 0.5 ? '!#ffbc84' : '!#8997ce', x + k, j, z + 2.013, 0.55, 0.72, 0.034)
      for (let j = 1; j < h; j += 1.6)
        for (let k = -1; k <= 1; k++)
          if (rand() > 0.36) box(p, '!#ffbc84', x - side * 3.015, j, z + k, 0.035, 0.68, 0.59)
    }
}
export function sky(scene) {
  scene.background = new T.Color('#293560')
  scene.fog = new T.FogExp2('#52568c', 0.0165)
  let map = texture(2048, 1024, (a, W, H) => {
    let g = a.createLinearGradient(0, 0, 0, H * 0.55)
    g.addColorStop(0, '#050820')
    g.addColorStop(0.66, '#101d48')
    g.addColorStop(0.86, '#344681')
    g.addColorStop(1, '#ad8bbe')
    a.fillStyle = g
    a.fillRect(0, 0, W, H)
    for (let i = 0; i < 3000; i++) {
      a.fillStyle = 'rgba(255,230,189,' + rand() + ')'
      a.fillRect(rand() * W, rand() * 520, 1.35, 1.45)
    }
  })
  return mesh(
    scene,
    new T.SphereGeometry(160, 48, 32),
    new T.MeshBasicMaterial({ map, side: T.BackSide, fog: false }),
    0,
    0,
    0,
  )
}
export function street(scene) {
  const g = group(scene),
    houses = group(g),
    bg = group(g),
    strings = [],
    steam = [],
    doors = []
  pavement(g)
  distance(bg)
  batch(bg)
  const shops = [
    ['책방', '달 카페'],
    ['꽃집', '서점'],
    ['찻집', '선물 가게'],
    ['별빛 카페', '겨울 책방'],
    ['공방', '그림 화랑'],
    ['빵집', '달빛 찻집'],
  ]
  for (let j = 0; j < 6; j++) {
    let z = 16 - 8 * j
    for (let side of [-1, 1]) {
      let x = bend(z) + side * 5.45
      shop(houses, shops[j][(side + 1) / 2], x, z, side, j + (side === 1 ? 3 : 0))
      if (j % 2 === 0 || side < 0)
        pineTree(houses, x - side * 1.68, z - 2.85, j === 1 ? 1.87 : 2.55 + rand() * 1.77)
      if (j % 2 === 0) {
        let q = group(houses, x - side * 1.14, 0, z + 3.44)
        cyl(q, trim, 0, 3.6, 0, 0.095, 7.2)
        for (let y of [5.9, 6.46]) {
          box(q, trim, 0, y, 0, 1.7, 0.09, 0.09)
          for (let i of [-1, 1]) {
            cyl(q, slate, i * 0.62, y + 0.17, 0, 0.075, 0.29)
            line(
              q,
              trim,
              [
                [i * 0.62, y + 0.31, 0],
                [i * 0.62, y - 1.2, -8],
                [i * 0.62, y + 0.32, -16],
              ],
              0.018,
            )
          }
        }
      }
    }
    let bulbs = group(g)
    strings.push(bulbs)
    for (let row = 0; row < 2; row++) {
      let path = []
      for (let i = 0; i <= 26; i++) {
        let u = i / 13 - 1,
          X = bend(z) + u * 5.25,
          Y = 3.63 + u * u * 1.15 + row * 0.48,
          Z = z - 2.45 + row * 1.6 + u * (row ? 1 : -1)
        path.push([X, Y, Z])
        let a = j % 2 ? bulbs : houses
        ball(a, i % 3 ? bulb : '!#fffce9', X, Y - 0.085, Z, 0.057, 0.083, 0.057, 7)
        glow(a, X, Y - 0.1, Z, 1.01, '#ffae46', 0.87)
      }
      line(houses, trim, path, 0.015)
    }
    batch(bulbs)
    bulbs.visible = false
  }
  // A covered hotteok cart between the shops.
  let cart = group(houses, bend(4) + 3.27, 0, 4)
  cart.rotation.y = -1.24
  for (let k of [-1, 1]) {
    ring(cart, trim, 0.76 * k, 0.3, 0.44, 0.28, 0.05)
    cyl(cart, wood, k * 0.97, 1.37, 0, 0.052, 2.44)
  }
  box(cart, red, 0, 0.68, 0, 2, 0.75, 0.91)
  box(cart, wood, 0, 1.08, 0, 2.24, 0.15, 1.11)
  box(cart, red, 0, 2.46, 0, 2.44, 0.15, 1.52)
  box(cart, snow, 0, 2.55, 0, 2.47, 0.1, 1.54)
  sign(cart, '호떡', 0, 2.25, 0.8, 1.25, 0.45, '#9b1d2c')
  for (let j = -1; j <= 1; j++) {
    cyl(cart, '#46445b', j * 0.56, 1.22, 0, 0.248, 0.18)
    ball(cart, '#dc8333', j * 0.56, 1.33, 0, 0.207, 0.04, 0.207)
    if (j) lantern(cart, 0.88 * j, 1.99, 0.53)
  }
  steam.push(vec(cart.position.x, 1.3, 4))
  let front = group(houses, bend(-30), 0, -30)
  box(front, '#733441', 0, 4, -3.3, 12, 8, 6.6)
  box(front, '!#ffc775', 0, 1.73, 0.014, 3.32, 3.47, 0.025)
  for (let side of [-1, 1]) {
    let back = group(front, 0, 0, -6.63)
    back.rotation.y = pi
    for (let y of [1.65, 4.94])
      for (let i = 0; i < 3; i++) {
        let X = (i + 0.5) * side * 1.77
        box(back, trim, X, y, 0.08, 1.51, 2.12, 0.13)
        box(back, '!#ffba61', X, y, 0.16, 1.23, 1.83, 0.061)
        box(back, wood, X, y, 0.21, 0.084, 1.82, 0.05)
        box(back, wood, X, y + 0.19, 0.21, 1.27, 0.09, 0.05)
        glow(back, X, y, 0.26, 2.64, '#ff9b49', 0.58)
      }
    let q = group(front, side * 6.01, 0, -3.3)
    q.rotation.y = (side * pi) / 2
    for (let j of [-2, 0, 2]) {
      box(q, gold, j, 3.6, 0.02, 0.22, 6.8, 0.26)
      for (let y of [2, 5]) box(q, '!#ffbb7a', j + 0.65, y, 0.02, 0.74, 1.63, 0.092)
    }
  }
  for (let i of [-5, -3, 3, 5]) {
    cyl(front, '#c18a61', i, 3.5, 0.15, 0.27, 7)
    for (let y of [0.36, 6.72]) cyl(front, gold, i, y, 0.15, 0.43, 0.48)
    if (Math.abs(i) === 5) pineTree(front, i, 2, 5.58)
  }
  for (let i of [-1, 1]) {
    let d = group(g, bend(-30) + i * 1.69, 0, -29.85)
    doors.push(d)
    box(d, wood, -i * 0.85, 1.8, 0, 1.7, 3.6, 0.24)
    for (let y of [1, 2.59]) box(d, trim, -i * 0.85, y, 0.13, 1.25, 1.23, 0.08)
    cyl(d, gold, -i * 1.49, 1.53, 0.22, 0.057, 0.53)
    wreath(d, -i * 0.85, 2.58, 0.22, 0.35)
  }
  box(front, trim, 0, 4.08, 0.67, 8.6, 1.24, 2.04)
  sign(front, 'THE MIDNIGHT THEATRE', 0, 4.1, 1.71, 8.28, 0.92)
  sign(front, '자정 극장', 0, 5.93, 0.2, 4.1, 1)
  for (let i = 0; i < 32; i++)
    for (let y of [3.52, 4.65]) ball(front, bulb, -4.06 + i * 0.264, y, 1.73, 0.064, 0.064, 0.064, 7)
  roof(front, 12, 7.47)
  batch(houses)
  return { g, houses, strings, doors, steam }
}
