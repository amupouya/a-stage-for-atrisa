import {
  T,
  pi,
  s,
  c,
  ease,
  vec,
  group,
  box,
  ball,
  line,
  rod,
  cyl,
  ring,
  sign,
  mesh,
  flat,
  lamp,
  glow,
  pool,
  batch,
  star,
} from '../world/craft.js'
import { planks, carpet, garland } from '../world/decor.js'
import { sapphire } from '../world/butterfly.js'
import { art, framed, book } from './art.js'
import { locations } from './writing.js'
import { atrisa } from '../world/cast.js'
const gold = '#d6a461',
  wood = '#46252a',
  wine = '#771931',
  ivory = '#fff1ce'
function flowers(p, x, z, y = 0) {
  cyl(p, gold, x, y + 0.24, z, 0.19, 0.48, 0.12)
  for (let i = 0; i < 13; i++) {
    const q = group(p, x + 0.26 * s(i * 5), y + 0.65 + 0.18 * c(i * 4), z + 0.21 * c(i * 5))
    rod(p, '#435f4a', [x, y + 0.32, z], q.position.toArray(), 0.009)
    for (let j = 0; j < 5; j++)
      ball(q, i % 3 ? ivory : wine, 0.048 * s(j * 1.257), 0.046 * c(j * 1.257), 0, 0.049, 0.054, 0.041, 6)
    ball(q, gold, 0, 0, 0.03, 0.044)
  }
}
function shelves(p) {
  for (let side of [-1, 1]) {
    const g = group(p, side * 3.86, 0, -3.18)
    g.rotation.y = -side * 0.86
    box(g, wood, 0, 2, 0, 3.8, 4, 0.37)
    for (let j = 0; j < 7; j++) {
      box(g, '#804630', 0, 0.22 + j * 0.53, 0.31, 3.8, 0.07, 0.45)
      for (let i = 0; i < 24; i++) {
        let h = 0.36 + 0.12 * c(i * 45 + j * 15),
          x = i * 0.15 - 1.72
        box(
          g,
          [wine, '#1f4045', '#945037', '#343048', wood][(i + j * j) % 5],
          x,
          0.26 + j * 0.53 + h / 2,
          0.32,
          0.14,
          h,
          0.31,
        )
        box(g, gold, x, 0.22 + j * 0.53 + h, 0.48, 0.115, 0.013, 0.01)
      }
    }
  }
  for (let d of [-1, 1]) rod(p, gold, [-3.4 + d * 0.25, 0, -1.23], [-3.4 + d * 0.25, 3.45, -2.61], 0.033)
  for (let j = 1; j < 11; j++) box(p, wood, -3.4, j * 0.31, -1.23 - j * 0.124, 0.52, 0.039, 0.1)
  box(p, wood, 0, 1.56, -4.75, 5.4, 3.12, 0.36, 0.065)
  for (let i = 0; i < 9; i++) {
    let j = i < 5 ? 0 : 1,
      x = (i - (j ? 6.5 : 2)) * 0.91
    book(p, i, x, 2.24 - j * 1.19, -4.41, 0.655)
    box(p, gold, x, 1.72 - j * 1.19, -4.34, 0.92, 0.055, 0.63)
  }
  sign(p, 'ATRISA GHAFARI', 0, 3.21, -4.37, 4.6, 0.59, '#260f19')
  box(p, wood, -1.89, 0.51, -2.76, 1.7, 1.02, 0.92, 0.08)
  let machine = group(p, -1.93, 1.04, -2.77)
  box(machine, '#17202b', 0, 0.095, 0, 0.79, 0.19, 0.56, 0.06)
  cyl(machine, '#1a1424', 0, 0.32, -0.17, 0.094, 0.92).rotation.z = pi / 2
  sign(machine, 'CHAPTER ONE', 0, 0.52, -0.22, 0.56, 0.36, ivory, wood)
  for (let i = 0; i < 30; i++)
    cyl(machine, ivory, ((i % 10) - 4.5) * 0.068, 0.21, 0.23 - 0.089 * Math.floor(i / 10), 0.026, 0.025)
  box(p, wood, 1.85, 0.46, -2.98, 1.44, 0.92, 0.78, 0.045)
  box(p, gold, 1.85, 1.51, -2.97, 1.15, 1.3, 0.09, 0.03)
  box(p, ivory, 1.85, 1.51, -2.91, 1.06, 1.22, 0.022)
  sign(p, 'SEOUL   /   CULTURE', 1.85, 1.97, -2.89, 1, 0.21, ivory, wood)
  sign(p, 'ATRISA GHAFARI', 1.85, 1.76, -2.89, 0.94, 0.13, wood, ivory)
  flat(p, art('photos', 1), 1.63, 1.36, -2.88, 0.37, 0.56)
  for (let j = 0; j < 16; j++)
    box(p, wood, 2.06, 1.62 - j * 0.037, -2.88, 0.38 - 0.04 * (j % 3), 0.011, 0.012)
  flowers(p, 1.36, -2.51)
  for (let i of [-1, 1]) {
    cyl(p, gold, i * 2.7, 1.2, -2.68, 0.04, 2.4)
    cyl(p, '!#ffc270', i * 2.7, 2.41, -2.68, 0.43, 0.48, 0.26, 24)
    glow(p, i * 2.7, 2.36, -2.45, 2)
  }
}
function exhibition(p, hours) {
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 1.47,
      z = -4.76 + 0.145 * x * x
    const g = framed(p, hours ? 'hours' : 'photos', i, x, 2.03, z, 1.22, hours ? '!#ff618c' : '#b8b2c4')
    g.rotation.y = -x * 0.17
    box(g, gold, 0, 1.16, 0.19, 0.56, 0.06, 0.21)
    glow(p, x, 3.08, z + 0.39, 0.94, hours ? '#56dfff' : '#ffe6c4')
    pool(p, x, 0.034, z + 0.37, 2, 2, hours ? '#fd3178' : '#b48ad8', 0.34, true)
  }
  if (!hours) return
  let g = group(p, 0, 0, -2.72)
  box(g, '#201631', 0, 1, 0, 1.12, 2, 0.75, 0.084)
  flat(g, art('hours', 5), 0, 1.4, 0.39, 0.76, 1.14)
  box(g, '#2b1533', 0, 0.88, 0.44, 1.13, 0.14, 0.53, 0.035)
  for (const i of [-1, 1]) box(g, '!#53f5ff', i * 0.526, 1, 0.397, 0.026, 1.89, 0.045)
  sign(g, 'AFTER HOURS', 0, 2.07, 0.42, 1.18, 0.27, '#301238', '#fc7796')
  cyl(g, gold, -0.3, 1, 0.53, 0.02, 0.17)
  ball(g, '#ee3047', -0.3, 1.11, 0.53, 0.075)
  for (let i = 0; i < 3; i++) cyl(g, '!#ff4774', 0.1 + i * 0.133, 0.97, 0.56, 0.046, 0.048)
}
function studio(g, p, room) {
  const cloth = []
  for (let i of [-2, -1, 0, 1, 2]) {
    let geo = new T.PlaneGeometry(1, 1, 14, 54)
    const m = mesh(
      g,
      geo,
      new T.MeshStandardMaterial({
        color: ['#e4b7ca', ivory, wine, '#c9addd', '#cf8c9b'][i + 2],
        side: T.DoubleSide,
        roughness: 0.48,
      }),
      i * 2.03,
      0,
      -2.9 - 0.45 * Math.abs(i),
    )
    cloth.push(m)
  }
  const stars = group(g)
  for (let i = 0; i < 300; i++)
    ball(
      stars,
      '!#fff5ce',
      5.5 * s(i * 46.4),
      2.6 + 2.5 * c(i * 7.33),
      -4.64 + 4 * s(i * 1.767),
      0.006 + (0.012 * (i % 4)) / 4,
      undefined,
      undefined,
      5,
    )
  batch(stars)
  room.tick = (t, u) => {
    stars.visible = u > 5
    stars.scale.setScalar(ease((u - 5) / 4))
    for (const m of cloth) {
      const attr = m.geometry.attributes.position
      for (let j = 0; j < attr.count; j++) {
        let a = (Math.floor(j / 15) / 54) * 2 - 1,
          w = (j % 15) / 14 - 0.5,
          b = 1 - a * a
        attr.setXYZ(
          j,
          0.85 * a + 0.32 * s(pi * a) + 0.06 * s(t + m.position.x) * b,
          0.94 + 4.4 * a * a + 0.027 * c(w * 39) + 0.046 * s(t) * b,
          w * (0.25 + 0.53 * b) + 0.09 * c(t * 0.8 + a) * b,
        )
      }
      attr.needsUpdate = true
      m.geometry.computeVertexNormals()
      m.frustumCulled = false
    }
  }
}
function celebration(g, p, room) {
  const flames = group(g),
    gift = group(g, 1, 1.03, -2.86),
    toy = group(g, 1, 1.04, -2.86)
  box(p, wood, 0, 0.49, -3, 3.93, 1, 0.99, 0.065)
  box(p, ivory, 0, 1, -3, 4, 0.06, 1.12, 0.028)
  for (let d of [-1, 1]) {
    flowers(p, d * 2.44, -2.92)
    for (let j = 0; j < 6; j++) {
      const x = d * (2.85 + 0.65 * s(j * 4)),
        y = 2.57 + 0.67 * c(j * 2.5),
        z = -3.48 + 0.38 * c(j)
      ball(p, j % 2 ? gold : ivory, x, y, z, 0.32, 0.42, 0.31, 20)
      line(
        p,
        gold,
        [
          [x, y - 0.41, z],
          [x + 0.11, 1.2, z],
          [d * 2.78, 0, -3.45],
        ],
        0.006,
      )
    }
  }
  for (let i = 0; i < 6; i++) {
    let g = framed(
      p,
      i % 2 ? 'photos' : 'hours',
      i,
      (i - 2.5) * 0.78,
      2.84 + 0.083 * (i - 2.5) ** 2,
      -4.61,
      0.51,
      ivory,
    )
    g.rotation.z = 0.12 * s(i * 3.68)
  }
  for (let i = 0; i < 5; i++)
    cyl(p, i % 2 ? ivory : '#542a27', -0.78, 1.09 + i * 0.105, -2.9, 0.53, 0.107, 0.53, 48)
  for (let i = 0; i < 18; i++)
    ball(p, ivory, -0.78 + 0.48 * s((i * pi) / 9), 1.58, -2.9 + 0.48 * c((i * pi) / 9), 0.082, 0.1, 0.082)
  for (let i = -1; i <= 1; i++) {
    let x = -0.78 + i * 0.23
    cyl(p, '#eb899b', x, 1.77, -2.91, 0.033, 0.41)
    ball(flames, '!#ffef9f', x, 2.04, -2.91, 0.041, 0.092, 0.043)
    glow(flames, x, 2.04, -2.91, 0.83, '#ffb237', 0.96)
  }
  box(gift, wine, 0, 0.41, 0, 1.06, 0.82, 0.91, 0.044)
  box(gift, '#ae3247', 0, 0.81, 0, 1.12, 0.12, 0.98, 0.038)
  box(gift, gold, 0, 0.44, 0, 0.144, 0.89, 1)
  for (let d of [-1, 1]) ring(gift, gold, d * 0.137, 0.98, 0, 0.135, 0.034).scale.y = 0.57
  cyl(toy, wood, 0, 0.09, 0, 0.49, 0.18, 0.49, 48)
  cyl(toy, gold, 0, 0.19, 0, 0.48, 0.04, 0.48, 48)
  let doll = atrisa(toy)
  doll.scale.setScalar(0.345)
  doll.position.y = 0.22
  for (let i = -2; i <= 2; i++) {
    book(toy, i + 4, 0.157 * i, 0.345, -0.25, 0.134)
    star(toy, i * 0.143, 0.948 - 0.044 * i * i, -0.199, 0.045)
  }
  ball(
    toy,
    new T.MeshPhongMaterial({
      color: '#d2faff',
      transparent: true,
      opacity: 0.16,
      shininess: 95,
      depthWrite: false,
    }),
    0,
    0.63,
    0,
    0.487,
    0.648,
    0.487,
    36,
  )
  for (let d of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const side = group(toy, d * (0.337 + i * 0.021), 0.58, -0.12)
      cyl(side, i % 2 ? wine : '#b7344b', 0, 0, 0, 0.026, 0.732, 0.023)
      side.rotation.z = d * (0.115 + i * 0.035)
    }
    line(
      toy,
      gold,
      [
        [d * 0.39, 0.94, -0.12],
        [d * 0.25, 0.82, -0.22],
        [0, 0.91, -0.24],
      ],
      0.012,
    )
    line(
      toy,
      '#e795a8',
      [
        [d * 0.26, 0.91, -0.19],
        [d * 0.2, 0.62, -0.235],
        [d * 0.31, 0.26, -0.134],
      ],
      0.014,
    )
  }
  let blue = sapphire(toy, 0.51)
  blue.position.set(0.22, 0.74, 0.19)
  const moth = group(p, -0.78, 2.52, -3.06)
  for (let d of [-1, 1])
    for (let f of [-1, 1])
      ball(moth, gold, 0.129 * d, 0.108 * f, 0, 0.103, f > 0 ? 0.182 : 0.123, 0.021).rotation.z =
        -d * f * 0.66
  const bulbs = []
  for (let i = 0; i < 12; i++) {
    let row = group(g)
    for (let j = 0; j < 21; j++) {
      let x = (j - 10) * 0.51,
        y = 3.82 + 0.24 * c(x * 2) - 0.16 * (i % 3)
      ball(row, '!#ffdf8a', x, y, -4.9 + i * 0.42, 0.028)
      if (j % 3 === 0) glow(row, x, y, -4.9 + i * 0.42, 0.48)
    }
    batch(row)
    bulbs.push(row)
  }
  room.tick = (t, u, stage) => {
    const open = stage === 'open',
      lit = stage === 'cake'
    flames.visible = lit
    flames.scale.y = 1 + 0.009 * s(t * 13)
    gift.visible = !open
    toy.visible = open
    toy.rotation.y = 0.96 * s(t * 0.61)
    doll.rotation.y = t * 0.66
    blue.fly(t, 1)
    room.perch.set(lit && u > 0.79 ? -0.62 : 1, lit && u > 0.79 ? 1.69 : 2.1, -2.61)
    bulbs.forEach((v, i) => (v.visible = i < 12 * u))
  }
}
export function memoryRoom(world, name) {
  const g = group(world),
    p = group(g),
    room = { g, perch: vec(-3.16, 2.94, -2.61) }
  const studioView = name === 'float' || name === 'birthday',
    hours = name === 'hours'
  planks(p, 0, 1, 12, 13)
  if (!studioView) carpet(p, 0, 0.021, 0, 4.7, 9)
  box(p, hours ? '#100e24' : name === 'photos' ? '#291834' : wood, 0, 2.55, -5.51, 12, 6, 0.22)
  if (studioView) flat(p, art('city'), 0, 2.68, -5.34, 11.8, 5.32)
  for (let side of [-1, 1]) {
    box(p, wood, side * 5.81, 2.5, 0, 0.22, 6, 12)
    for (let i = 0; i < 12; i++) {
      let x = side * (4.42 + 0.113 * i)
      cyl(p, studioView ? ivory : wine, x, 2.55, -4.8 + 0.078 * c(i * 3), 0.12, 5.1, 0.09)
    }
    flowers(p, side * 4.25, -1.74)
  }
  for (let i = -5; i <= 5; i++) box(p, wood, i * 1.1, 2.62, -5.17, 0.088, 5.4, 0.12)
  for (let y of [0.23, 3.55, 4.55]) box(p, gold, 0, y, -5.08, 11.6, 0.048, 0.12)
  sign(
    p,
    locations[name][0].toUpperCase(),
    0,
    3.94,
    -4.81,
    4.97,
    0.59,
    hours ? '#230f32' : '#22121d',
    hours ? '#69e7ff' : '#ffdd9c',
  )
  if (name === 'books') shelves(p)
  else if (studioView) {
    if (name === 'float') studio(g, p, room)
    else celebration(g, p, room)
  } else exhibition(p, hours)
  if (name === 'books' || name === 'birthday') garland(p, 0, 4.51, -4.46, 10, 0.36)
  lamp(g, 0, 3.1, -2.55, hours ? '#ec4dca' : name === 'photos' ? '#b68bff' : '#ffba72', 19, 7)
  batch(p)
  return room
}
