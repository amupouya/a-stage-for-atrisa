import { compact, T, pi, s, c, rand, texture, mesh, box, ball, ring, group, cyl, rod } from './craft.js'

// Backlit dioramas. A single shared painting per trade stays crisp behind the woodwork.
const panels = new Map(),
  square = new T.PlaneGeometry()
function panel(p, key, draw, x, y, z, w, h) {
  if (!panels.has(key)) panels.set(key, new T.MeshBasicMaterial({ map: texture(384, 384, draw) }))
  return mesh(p, square, panels.get(key), x, y, z, w, h)
}
function ellipse(a, color, x, y, w, h = w, angle = 0) {
  a.fillStyle = color
  a.beginPath()
  a.ellipse(x, y, w, h, angle, 0, 2 * pi)
  a.fill()
}
function trade(name) {
  if (/책|서점/.test(name)) return 0
  if (/꽃|공방/.test(name)) return 1
  if (/선물/.test(name)) return 4
  if (/화랑/.test(name)) return 5
  return 2
}
export function display(p, x, y, name, upper) {
  const kind = upper ? 3 : trade(name)
  panel(
    p,
    kind,
    (a) => {
      const rect = (col, ...args) => {
        a.fillStyle = col
        a.fillRect(...args)
      }
      const grad = a.createRadialGradient(185, 120, 7, 185, 120, 290)
      grad.addColorStop(0, '#fff7c0')
      grad.addColorStop(0.4, ['#ffce87', '#ffdf9a', '#ffbd89', '#ffc17c', '#ffd693', '#afd8dd'][kind])
      grad.addColorStop(1, '#763333')
      rect(grad, 0, 0, 384, 384)
      for (let i = 0; i < 384; i += 6) rect('#84452512', i, 0, 1, 384)
      const dark = '#683236',
        ink = '#442633'
      for (let i = 0; i < 3; i++) {
        const y = 243 + i * 51
        rect('#9e503d88', 0, y, 384, 9)
        for (let j = 0; j < 39; j++) {
          let h = 13 + rand() * 29
          if (kind === 0 || kind === 3)
            rect(['#9b4540', '#965436', '#4d5450', '#be7546', '#773232'][j % 5], j * 10, y - h, 8, h)
          else if (j % 4 === 0) ellipse(a, '#9b49379c', j * 10, y - 10, 15, 12)
        }
      }
      for (let side of [-1, 1]) {
        a.save()
        a.translate(side < 0 ? 0 : 384, 0)
        a.scale(-side, 1)
        for (let i = 0; i < 5; i++) {
          a.fillStyle = i % 2 ? '#773339' : '#923837'
          a.beginPath()
          a.moveTo(0, 0)
          a.lineTo(115 - 18 * i, 0)
          a.quadraticCurveTo(100 - 20 * i, 122, 28 - i * 4, 188)
          a.lineTo(60 - 12 * i, 384)
          a.lineTo(0, 384)
          a.fill()
        }
        rect('#ffc168', 0, 181, 31, 9)
        a.restore()
      }
      for (let i = 0; i < 3; i++) {
        let x = 100 + i * 92,
          y = i === 1 ? 101 : 69
        rect(dark, x - 2, 0, 4, y)
        a.shadowBlur = 29
        a.shadowColor = '#fff6a2'
        ellipse(a, '#fff9ce', x, y + 13, 22, 17)
        a.shadowBlur = 0
        ellipse(a, dark, x, y, 26, 10)
        rect(dark, x - 8, y - 10, 16, 10)
      }
      for (let i = 0; i < 4; i++) {
        let x = 61 + i * 85
        if (kind === 0) {
          for (let j = 0; j < 5 + (i % 3); j++) {
            let y = 331 - j * 16,
              X = x + rand() * 10 - 41
            rect([dark, '#36545a', '#ae483b'][j % 3], X, y, 74, 16)
            rect('#eaba7d', X + 9, y + 3, 64, 10)
            rect('#522631', X + 15, y + 7, 53, 1)
          }
        } else if (kind === 1 || kind === 3) {
          for (let j = -5; j <= 5; j++) {
            let h = 45 + rand() * 100,
              u = x + j * 7
            a.strokeStyle = ink
            a.lineWidth = 3
            a.beginPath()
            a.moveTo(x, 314)
            a.lineTo(u, 306 - h)
            a.stroke()
            ellipse(a, '#385548', (x + u) / 2, 266 - h * 0.26, 8, 22, j * 0.34)
            if (kind === 1) {
              ellipse(a, j % 2 ? '#bd3449' : '#f47755', u, 306 - h, 13)
              ellipse(a, '#ffc079', u, 306 - h, 4)
            }
          }
          rect(ink, x - 24, 293, 48, 57)
          rect('#c98952', x - 28, 291, 56, 8)
        } else if (kind === 4) {
          const h = 65 + 47 * (i % 2),
            top = 348 - h
          rect(i % 2 ? '#9b253d' : '#23615c', x - 35, top, 70, h)
          rect('#f9c674', x - 6, top, 12, h)
          rect('#f9c674', x - 35, top + 21, 70, 8)
          for (const j of [-1, 1]) ellipse(a, '#cb743c', x + j * 12, top - 5, 17, 7, -j * 0.49)
        } else if (kind === 5) {
          const y = i % 2 ? 184 : 211
          rect(ink, x - 40, y - 5, 80, 142)
          rect('#eed098', x - 37, y, 74, 132)
          rect(i % 2 ? '#c96351' : '#27566f', x - 32, y + 6, 64, 118)
          ellipse(a, '#ffecab', x - 6, y + 34, 16)
          for (let k = -32; k < 32; k++) {
            let hill = 79 + 15 * s(k * 0.075 + i)
            rect('#2b354d', x + k, y + hill, 1, 124 - hill)
          }
        } else {
          ellipse(a, '#fff2c2', x, 320, 36, 13)
          rect('#af3442', x - 29, 291, 58, 27)
          for (let j = -2; j <= 2; j++) ellipse(a, '#fff2ce', x + j * 12, 290, 9, 10)
          ellipse(a, '#c93837', x, 277, 9, 10)
        }
      }
      rect(ink, 0, 348, 384, 36)
      for (let i = 0; i < 75; i++) ellipse(a, '#fff1c884', rand() * 384, rand() * 384, rand() * 2.2)
      a.transform(1, 0, -0.44, 1, 0, 0)
      rect('#fff4e322', 210, 0, 24, 384)
      rect('#ffebd623', 240, 0, 7, 384)
    },
    x,
    y,
    0.181,
    2.1,
    2.07,
  )
}
export function brackets(p, H) {
  for (const y of H > 4 ? [3.34, H - 0.47] : [3.34]) {
    panel(
      p,
      'dancheong',
      (a) => {
        a.scale(1, 8)
        a.fillStyle = '#144945'
        a.fillRect(0, 0, 384, 48)
        for (let i = 0; i < 8; i++) {
          const x = i * 48 + 24
          for (const y of [0, 48]) {
            for (const [color, r] of [
              ['#d39652', 22],
              ['#983433', 18],
              ['#63a79a', 13],
              ['#1b4754', 9],
            ])
              ellipse(a, color, x, y, r)
          }
          for (let j = 0; j < 6; j++)
            ellipse(a, '#f3bf80', x + 6 * s((j * pi) / 3), 24 + 6 * c((j * pi) / 3), 3)
          ellipse(a, '#b74532', x, 24, 4)
        }
      },
      0,
      y,
      0.31,
      7.53,
      0.32,
    )
    for (const i of [-3.6, -1.19, 1.19, 3.6]) {
      for (let j = 0; j < 3; j++)
        box(
          p,
          ['#823931', '#275e59', '#ad6042'][j],
          i,
          y + 0.04 + j * 0.122,
          0.37 + j * 0.105,
          0.49 + j * 0.165,
          0.121,
          0.46,
        )
      box(p, '#e1ad5f', i, y - 0.06, 0.582, 0.22, 0.22, 0.06).rotation.z = pi / 4
    }
  }
}
const roofs = new Map()
export function roofSurface(p, width, y, side, point) {
  const key = width + ',' + side
  if (!roofs.has(key)) {
    const cols = side === 1 && !compact ? 128 : 64,
      geo = new T.PlaneGeometry(1, 1, cols, compact ? 5 : 7),
      pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2,
        v = pos.getY(i) + 0.5,
        [x, h, z] = point(u, v)
      pos.setXYZ(i, x, h - y + 0.036 * c(u * 32 * pi) + 0.022 * s(u * 29 + v * 5), z)
    }
    geo.computeVertexNormals()
    const map = texture(1024, 256, (a) => {
      a.fillStyle = '#858faa'
      a.fillRect(0, 0, 1024, 256)
      for (let x = 0; x < 1024; x += 32) {
        const gr = a.createLinearGradient(x, 0, x + 32, 0)
        ;['#dce4f9', '#bac8e3', '#e5edfc', '#fafafa', '#e4e9f8'].forEach((col, i) =>
          gr.addColorStop(i * 0.25, col),
        )
        for (let j = 10; j >= 0; j--) {
          let y = j * 26 - 6
          a.fillStyle = '#485474'
          a.fillRect(x, y, 32, 28)
          a.fillStyle = gr
          a.beginPath()
          a.roundRect(x, y, 32, 25 + rand() * 3, 4)
          a.fill()
          a.fillStyle = '#f9faff99'
          a.fillRect(x + 4, y + 24, 22, 1)
        }
        for (let j = 0; j < 23; j++)
          ellipse(a, '#f2f6ff77', x + rand() * 32, rand() * 256, rand() * 9, rand() * 4)
      }
    })
    roofs.set(key, [geo, new T.MeshStandardMaterial({ map, side: T.DoubleSide })])
  }
  mesh(p, ...roofs.get(key), 0, y, 0)
}
const branches = new Map()
export function boughs(p, j, y, r) {
  const n = compact ? 30 : 48,
    rings = 3
  for (const cap of [false, true]) {
    const key = 2 * j + Number(cap)
    if (!branches.has(key)) {
      const geo = new T.PlaneGeometry(1, 1, n, rings),
        pos = geo.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const a = (pos.getX(i) + 0.5) * 2 * pi + j * 0.73,
          v = 0.5 - pos.getY(i)
        const tips = c(a * 12) + 0.55 * s(a * 7 + j) + 0.24 * c(a * 19)
        const R = r * (0.04 + v * (cap ? 0.85 : 0.98)) * (1 + 0.122 * tips * v)
        pos.setXYZ(
          i,
          R * s(a),
          1.04 * (1 - v) ** 1.5 + (cap ? 0.162 : 0) + v * (0.053 * tips + 0.06 * s(a * 4 + j)),
          R * c(a),
        )
      }
      geo.computeVertexNormals()
      branches.set(key, [
        geo,
        new T.MeshStandardMaterial({
          color: cap ? '#ebf2ff' : j % 2 ? '#104344' : '#155445',
          side: T.DoubleSide,
        }),
      ])
    }
    mesh(p, ...branches.get(key), 0, y, 0)
  }
}

// Elongated contact shadows and broken streaks of light are baked into the street once.
export function snowLight(a, x, y, side, tree) {
  a.save()
  a.translate(x, y)
  a.scale(side, 1)
  for (const [u, v, w, h] of [
    [47, 0, 66, 286],
    [26, side * -125, 64, 69],
    ...(tree ? [[0, -183, 93, 76]] : []),
  ]) {
    a.save()
    a.translate(u, v)
    a.scale(w, h)
    const g = a.createRadialGradient(0, 0, 0.13, 0, 0, 1)
    g.addColorStop(0, '#18152ec9')
    g.addColorStop(0.4, '#21204a78')
    g.addColorStop(1, '#29214100')
    a.fillStyle = g
    a.fillRect(-1, -1, 2, 2)
    a.restore()
  }
  for (let sign of [-1, 1]) {
    a.save()
    a.translate(-70, sign * 86 + 37)
    a.rotate(-0.16)
    for (let j = 0; j < 93; j++) {
      const u = rand() * 112 - 42,
        spread = 1 + Math.abs(u) * 0.18
      a.fillStyle = j % 3 ? '#fff1c252' : '#ffb6656e'
      a.fillRect(rand() * spread * 2 - spread - 5, u, 3 + rand() * 12, rand() * 2.9)
    }
    a.restore()
  }
  a.restore()
}
export function merchandise(stall, k, name) {
  const scarlet = '#b62540',
    gold = '#ecb45f',
    pine = '#1e514e',
    cream = '#ffda91'
  let x = 0.48 * k
  if (/화랑/.test(name)) {
    cyl(stall, '#cf985b', x, 0.765, 0, 0.186, 0.08)
    ball(stall, k ? '#7fb4af' : '#ffecd3', x, 0.994, 0, 0.179, 0.213, 0.174)
    cyl(stall, k ? '#7fb4af' : '#ffecd3', x, 1.173, 0, 0.082, 0.166, 0.094)
    cyl(stall, gold, x, 1.256, 0, 0.107, 0.026)
  } else if (/선물/.test(name)) {
    const h = 0.38 + 0.165 * c(3 * k)
    const gift = group(stall, x, 0.735 + h / 2, 0)
    gift.rotation.y = k * 0.29
    box(gift, [pine, scarlet, '#ba8144'][k + 1], 0, 0, 0, 0.407, h, 0.407)
    box(gift, cream, 0, 0, 0, 0.067, h + 0.015, 0.418)
    box(gift, cream, 0, 0, 0, 0.418, h + 0.015, 0.067)
    for (let i of [-1, 1]) ring(gift, gold, i * 0.059, h / 2 + 0.047, 0, 0.062, 0.015).rotation.z = i * 0.48
  } else if (/책|서점/.test(name)) {
    for (let j = 0; j < 4 - k; j++) {
      const book = group(stall, x, 0.759 + j * 0.083, 0)
      book.rotation.y = rand() * 0.45 - 0.23
      box(book, [scarlet, pine, '#c68959', '#3e2541'][j % 4], 0, 0, 0, 0.404, 0.082, 0.448)
      box(book, '#e1ba76', 0.016, 0, 0.224, 0.364, 0.044, 0.008)
      box(book, gold, -0.167, 0, 0.229, 0.017, 0.071, 0.009)
    }
  } else if (/꽃|공방/.test(name)) {
    cyl(stall, '#975044', x, 0.85, 0, 0.14, 0.29, 0.203)
    cyl(stall, gold, x, 0.969, 0, 0.204, 0.043)
    for (let i = 0; i < 7; i++) {
      const u = x + rand() * 0.35 - 0.17,
        Y = 1.04 + rand() * 0.27,
        v = rand() * 0.22
      rod(stall, pine, [x, 0.92, 0], [u, Y, v], 0.015, 5)
      ball(stall, pine, (u + x) * 0.5, Y - 0.11, v, 0.062, 0.109, 0.046, 8).rotation.z = s(i)
      for (let j = 0; j < 4; j++)
        ball(
          stall,
          i % 2 ? '#f65064' : '#ffd596',
          u + 0.054 * s((j * pi) / 2),
          Y + 0.046 * c((j * pi) / 2),
          v,
          0.056,
          0.067,
          0.067,
          7,
        )
      ball(stall, gold, u, Y, v + 0.059, 0.042, 0.041, 0.046, 7)
    }
  } else {
    cyl(stall, '#f1bc86', x, 0.75, 0, 0.213, 0.043)
    for (let j = -1; j < 2; j++)
      ball(
        stall,
        '#c97939',
        x + j * 0.118,
        0.83,
        0.03 + j * j * 0.047,
        0.104,
        0.118 - Math.abs(j) * 0.039,
        0.176,
        9,
      ).rotation.y = j * 0.44
  }
}
