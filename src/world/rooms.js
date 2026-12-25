import { ribbon } from '../memories/details.js'
import { latte } from './porcelain.js'
import { book } from '../memories/art.js'
import { paperStar } from './paper.js'
import { stageSet } from './scenery.js'
import {
  planks,
  carpet,
  cafeDetails,
  coffeeTable,
  constellation,
  sculpture,
  inkWash,
  garland,
} from './decor.js'
import {
  T,
  compact,
  ease,
  pi,
  s,
  c,
  rand,
  vec,
  mesh,
  group,
  ball,
  box,
  cyl,
  ring,
  rod,
  line,
  star,
  glow,
  pool,
  texture,
  flat,
  sign,
  batch,
  lamp,
} from './craft.js'
import { pineTree, wreath } from './seoul.js'
const wood = '#7c3d2c',
  dark = '#381c26',
  brass = '#e7a74f',
  gilt = '!#ffcf72',
  red = '#9d1230',
  cream = '#ffe2a8'
function pendant(p, x, y, z) {
  cyl(p, dark, x, y + 2, z, 0.023, 4)
  cyl(p, brass, x, y + 0.14, z, 0.42, 0.31, 0.149)
  ball(p, '!#fff1c1', x, y - 0.025, z, 0.21, 0.139, 0.21)
  glow(p, x, y - 0.12, z, 2, '#ffb351', 0.73)
}
export function beam(p, a, b, r, color = '#ffe0a2', strength = 0.16) {
  let A = vec(...a),
    B = vec(...b),
    v = A.clone().sub(B)
  let m = mesh(
    p,
    new T.CylinderGeometry(0.062, r, v.length(), 32, 1, true),
    new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: strength,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    ...B.addScaledVector(v, 0.5).toArray(),
  )
  m.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying float fringe;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n fringe=abs(dot(normalize(normalMatrix*normal),normalize(mvPosition.xyz)))*(1.-pow(1.-uv.y,8.));',
      )
    shader.fragmentShader =
      'varying float fringe;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        'diffuseColor.a*=smoothstep(0.,.86,fringe);\n#include <opaque_fragment>',
      )
  }
  m.quaternion.setFromUnitVectors(vec(0, 1, 0), v.normalize())
  return m
}
function painting(p, x, y, z, k) {
  let art = texture(400, 470, (a, W, H) => {
    let colors = [
      ['#f8805c', '#fec09c', '#ad4a62', '#282555'],
      ['#182555', '#a2b9ec', '#6473ac', '#213350'],
      ['#47888d', '#ffe7bd', '#4d9693', '#183257'],
    ][k % 3]
    let g = a.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, colors[0])
    g.addColorStop(1, colors[1])
    a.fillStyle = g
    a.fillRect(0, 0, W, H)
    a.fillStyle = '#ffedb4'
    a.beginPath()
    a.arc(107 + k * 33, 115, 53, 0, pi * 2)
    a.fill()
    for (let n = 0; n < 6; n++)
      for (let j = 0; j < W; j++) {
        a.fillStyle = n < 3 ? colors[2] : colors[3]
        a.globalAlpha = 0.53
        a.fillRect(j, 225 + 38 * n + 54 * s(j * 0.012 + n + k) + rand() * 8, 1, H)
      }
    inkWash(a, k)
    a.globalAlpha = 0.77
    a.fillStyle = '#ffdc96'
    for (let j = 0; j < 93; j++) a.fillRect(rand() * W, rand() * H, rand() * 4, rand() * 5)
  })
  box(p, brass, x, y, z, 1.92, 2.24, 0.13)
  box(p, cream, x, y, z + 0.08, 1.84, 2.16, 0.06)
  box(p, brass, x, y - 1.312, z + 0.072, 0.68, 0.184, 0.076)
  for (let i of [-1, 1]) box(p, brass, x + i * 0.911, y, z + 0.124, 0.031, 2.185, 0.044)
  box(p, brass, x, y + 1.31, z + 0.19, 0.96, 0.073, 0.36)
  box(p, gilt, x, y + 1.273, z + 0.23, 0.92, 0.026, 0.29)
  glow(p, x, y + 0.94, z + 0.31, 2.23, '#ffb03d', 0.32)
  flat(p, art, x, y, z + 0.119, 1.59, 1.9)
}
export function interior(parent, isCafe) {
  let g = group(parent),
    fixed = group(g),
    steam = [],
    openBox
  planks(fixed, 0, 0, 12, 12, isCafe ? 'walnut' : 'jade')
  box(fixed, isCafe ? '#204238' : '#163d46', 0, 3, -5.7, 12, 6, 0.22)
  box(fixed, dark, 0, 0.61, -5.48, 12, 1.23, 0.16)
  for (let i = -5; i <= 5; i++) box(fixed, wood, i, 0.61, -5.36, 0.06, 1.23, 0.11)
  for (let y of [1.24, 5.4]) box(fixed, brass, 0, y, -5.32, 12, 0.079, 0.13)
  for (let side of [-1, 1]) {
    let q = group(fixed, side * 5.79, 0, 0)
    q.rotation.y = (-side * pi) / 2
    box(q, isCafe ? wood : '#163d46', 0, 2.9, 0, 12, 5.8, 0.26)
    for (let j = -1; j <= 1; j++) {
      let t = group(q, j * 3.55, 0, 0.16)
      if (isCafe) {
        let map = texture(192, 256, (a, W, H) => {
          let gr = a.createLinearGradient(0, 0, 0, H)
          gr.addColorStop(0, '#1c2551')
          gr.addColorStop(0.7, '#836c88')
          gr.addColorStop(1, '#eee0d5')
          a.fillStyle = gr
          a.fillRect(0, 0, W, H)
          for (let j = 0; j < 150; j++) {
            a.fillStyle = j % 3 ? '#ffd19d99' : '#fff9f966'
            a.beginPath()
            a.arc(rand() * W, rand() * H, rand() * 2.9, 0, pi * 2)
            a.fill()
          }
        })
        flat(t, map, 0, 2.99, 0, 3.14, 3.59)
        for (let k = -2; k <= 2; k++) box(t, dark, k * 0.74, 3, 0.04, 0.062, 3.74, 0.07)
        for (let y of [1.19, 3.47, 4.76]) box(t, dark, 0, y, 0.04, 3.18, 0.1, 0.11)
        wreath(t, 0, 3, 0.14, 0.46)
      } else painting(t, 0, 2.61, 0, j + 2 + (side > 0 ? 3 : 0))
    }
    for (let z of [-2, 1.77]) {
      let x = side * 3.52
      if (isCafe) pendant(fixed, x, 3.77, z)
      else {
        cyl(fixed, dark, x, 4.91, z, 0.24, 0.39)
        cyl(fixed, gilt, x, 4.7, z, 0.21, 0.03)
        beam(fixed, [x, 4.79, z], [x, 1.3, z], 0.925, '#c7e9fc', 0.068)
        glow(fixed, x, 4.61, z, 1.54, '#b3eeff', 0.53)
      }
      if (isCafe) {
        cyl(fixed, dark, x, 0.51, z, 0.099, 1)
        cyl(fixed, wood, x, 0.99, z, 0.85, 0.115)
        cyl(fixed, cream, x, 1.08, z, 0.211, 0.034)
        latte(fixed, x, z)
        if (x < 0 && z < 0) book(fixed, 8, x - 0.33, 1.096, z + 0.32, 0.317).rotation.set(-pi / 2, 0.02, 0.4)
        if (x > 0 && z < 0)
          sign(
            fixed,
            'Atrisa Ghafari',
            x - 0.26,
            1.06,
            z + 0.29,
            0.35,
            0.148,
            '#eed7b3',
            '#52352d',
          ).rotation.x = -pi / 2
        coffeeTable(fixed, x, z)
        steam.push(vec(x, 1.32, z))
        for (let i of [-1, 1]) {
          let chair = group(fixed, x, 0, z + i * 1.04)
          pool(chair, 0, 0.018, 0, 1.49, 1.29)
          box(chair, wood, 0, 0.52, 0, 0.72, 0.13, 0.69, 0.045)
          box(chair, dark, 0, 0.89, i * 0.295, 0.71, 0.83, 0.117, 0.05)
          for (let a of [-1, 1])
            for (let b of [-1, 1]) cyl(chair, dark, a * 0.27, 0.26, b * 0.26, 0.044, 0.52)
        }
      } else {
        sculpture(fixed, x, z)
      }
      pool(fixed, x, 0.016, z, 3.42, 3.42)
    }
  }
  let lampGlow = lamp(g, 0, 3.7, -2.5, isCafe ? '#ffb568' : '#97ceff', isCafe ? 14 : 9, 10)
  if (isCafe) {
    pineTree(fixed, -3.76, -4, 4.43)
    let q = group(fixed, 0, 0, -4.58)
    box(q, dark, 0, 1.19, 0, 3.26, 2.38, 0.83, 0.067)
    box(q, wood, 0, 1.82, 0.445, 2.97, 0.91, 0.12, 0.044)
    box(q, dark, 0, 2.411, 0, 3.45, 0.113, 1.04, 0.034)
    for (let y of [0.13, 1.35, 2.29]) box(q, brass, 0, y, 0.506, 3.13, 0.047, 0.048)
    box(q, dark, 0, 0.932, 0.68, 3.29, 0.19, 0.64, 0.04)
    for (let i = 0; i < 35; i++) {
      box(q, '#fff3cf', (i - 17) * 0.085, 1.055, 0.74, 0.08, 0.094, 0.47)
      if (![2, 6].includes(i % 7)) box(q, '#201321', (i - 16.5) * 0.085, 1.126, 0.652, 0.044, 0.088, 0.29)
    }
    for (let i of [-1, 1]) cyl(q, wood, 1.46 * i, 0.48, 0.84, 0.079, 0.94, 0.13)
    sign(q, 'NOCTURNE', 0, 1.82, 0.526, 1.33, 0.344, '#522631')
    box(q, red, 0, 0.56, 1.72, 1.59, 0.23, 0.62, 0.088)
    for (let i of [-1, 1]) box(q, dark, 0.68 * i, 0.25, 1.72, 0.1, 0.5, 0.5)
    wreath(q, 0, 3.43, -0.62, 0.65)
    pendant(fixed, 0, 4.7, -3.65)
    for (let i = 0; i < 4; i++) {
      let y = 0.69 + i * 0.68
      box(fixed, dark, 3.77, y, -4.97, 2.36, 0.089, 0.66)
      for (let j = 0; j < 15; j++) {
        let h = 0.23 + rand() * 0.36
        box(fixed, [red, '#395e59', cream, wood][j % 4], 2.73 + j * 0.147, y + h / 2, -4.91, 0.132, h, 0.38)
      }
    }
    box(q, wood, 1.02, 2.63, 0, 0.61, 0.32, 0.49, 0.044)
    for (let y of [2.508, 2.751]) box(q, brass, 1.02, y, 0, 0.62, 0.028, 0.498, 0.01)
    sign(q, 'ATRISA', 1.02, 2.633, 0.254, 0.41, 0.154, '#552029', '#ffe291')
    box(q, red, 1.02, 2.795, 0, 0.527, 0.027, 0.41)
    for (let side of [-1, 1]) cyl(q, brass, 1.02 + 0.234 * side, 2.483, 0.153, 0.044, 0.067)
    pool(q, 1.02, 2.474, 0, 0.95, 0.73)
    pool(fixed, 0, 0.019, -3.86, 5.1, 3.96)
    for (let i of [-1, 1]) pool(fixed, 1.46 * i, 0.018, -3.81, 0.94, 0.88)
    const boxLid = group(g, 1.02, 2.8, -4.83)
    box(boxLid, wood, 0, 0, 0.24, 0.63, 0.123, 0.51, 0.032)
    box(boxLid, brass, 0, -0.071, 0.24, 0.538, 0.021, 0.414)
    box(boxLid, dark, 0, -0.084, 0.24, 0.487, 0.012, 0.357)
    cafeDetails(fixed, q, boxLid)
    const ticket = sign(q, 'A1', 0.46, 2.532, 0.272, 0.27, 0.14, '#f4cb82', '#78162d')
    ribbon(q, 0.568, 2.58, 0.294, 0.13)
    ticket.rotation.set(-0.41, 0.19, -0.09)
    const tune = group(g, 1.02, 2.795, -4.52)
    paperStar(tune, 0, 0, 0, 0.134)
    glow(tune, 0, 0, 0.031, 0.93, '#ffb432', 0.71)
    openBox = (seconds) => {
      boxLid.rotation.x = -ease((seconds - 0.56) / 1.69) * 1.84
      const u = ease((seconds - 1.42) / 1.26)
      tune.visible = u > 0
      tune.position.y = 2.795 + 0.604 * u
      tune.scale.setScalar(u)
      tune.rotation.y = (1 - u) * pi * 2
    }
    openBox(0)
  } else {
    constellation(fixed)
    for (let side of [-1, 1]) painting(fixed, side * 4, 2.76, -5.32, side < 0 ? 0 : 1)
    box(fixed, dark, 0, 2.98, -5.4, 5.41, 4.46, 0.21)
    box(fixed, '#22203e', 0, 2.98, -5.262, 5.17, 4.21, 0.098)
    for (let j = -1; j <= 1; j++) {
      let x = j * 2.08
      cyl(fixed, dark, x, 0.88, -2.51, 0.049, 1.76)
      for (let i = 0; i < 3; i++)
        rod(fixed, dark, [x, 0.61, -2.51], [x + 0.48 * s(i * 2.095), 0, -2.51 + 0.48 * c(i * 2.095)], 0.041)
      rod(fixed, dark, [x, 1.61, -2.3], [x * 0.86, 1.99, -2.85], 0.242)
      rod(fixed, gilt, [x * 0.86, 1.99, -2.85], [x * 0.855, 2.028, -2.888], 0.218)
      beam(
        fixed,
        [x * 0.86, 1.99, -2.85],
        [j * 0.44, 2.98, -5.15],
        0.95,
        ['#ff9977', '#ffc846', '#b5bcff'][j + 1],
        0.106,
      )
    }
  }
  batch(fixed)
  return { g, steam, openBox, lampGlow }
}
function velvet(p, x) {
  let g = group(p, x, 0, -2.93)
  let geo = new T.PlaneGeometry(9.2, 10, compact ? 95 : 140, compact ? 6 : 14),
    a = geo.attributes.position
  for (let i = 0; i < a.count; i++) {
    let u = a.getX(i),
      v = a.getY(i)
    a.setZ(i, 0.22 * s(u * 8.2) + 0.052 * c(u * 15) + 0.045 * s(u * 6 + v))
    a.setY(i, v + 0.05 * c(u * 8.2))
  }
  geo.computeVertexNormals()
  mesh(
    g,
    geo,
    new T.MeshStandardMaterial({ color: '#a00828', roughness: 0.65, side: T.DoubleSide }),
    0,
    6.12,
    0,
  )
  for (let i = 0; i < 49; i++)
    ball(g, brass, i * 0.187 - 4.53, 1.24, 0.22 * s((i * 0.187 - 4.53) * 8.2) + 0.04, 0.121, 0.047, 0.085, 7)
  for (let j = 0; j < 3; j++) {
    const points = []
    for (let i = 0; i <= 72; i++) {
      const u = (i * 9.2) / 72 - 4.6
      points.push([u, 1.37 + 0.079 * j + 0.034 * c(u * 8.2), 0.22 * s(u * 8.2) + 0.052 * c(u * 15) + 0.103])
    }
    for (let k = 0; k < 3; k++) line(g, brass, points.slice(k * 24, k * 24 + 25), 0.018)
  }
  return batch(g)
}
export function auditorium(parent) {
  const g = group(parent),
    q = group(g)
  planks(q, 0, 5, 21, 17)
  box(q, '#74152e', 0, 0.01, 5, 2.67, 0.045, 16)
  for (let i of [-1, 1]) box(q, brass, i * 1.24, 0.038, 5, 0.052, 0.022, 16)
  box(q, dark, 0, 0.57, -7.2, 20, 1.14, 10.6)
  planks(q, 1.16, -7, 19, 10, 'stage')
  carpet(q, 0, 0.035, 5, 2.62, 16, true)
  box(q, brass, 0, 1.06, -1.89, 20, 0.109, 0.13)
  stageSet(q)
  box(q, '#201429', 0, 6, -12.1, 23, 14, 0.32)
  for (let i = 0; i < 72; i++)
    ball(q, gilt, rand() * 17 - 8.5, rand() * 8 + 1.43, -11.87, 0.031, 0.034, 0.03, 6)
  for (let i of [-1, 1]) {
    let x = 8.67 * i
    box(q, '#521a31', i * 9.39, 4, 4.5, 0.4, 14, 24)
    for (let y of [4, 7.3]) {
      box(q, dark, x, y, 4.69, 2.82, 0.41, 18)
      for (let z = -3; z < 13; z += 0.44) cyl(q, brass, i * 7.37, y + 0.58, z, 0.064, 0.89, 0.091)
      for (let a of [0, 0.99]) box(q, brass, i * 7.36, y + a, 4.69, 0.195, 0.127, 18)
    }
    let balcony = group(q, i * 7.26, 0, 4)
    balcony.rotation.y = (-i * pi) / 2
    for (let k = -2; k < 3; k++) garland(balcony, k * 3.5, 4.42, 0, 3.5, 0.54)
    for (let z = -3; z <= 12; z += 3) {
      cyl(q, brass, x, 5, z, 0.23, 10)
      pendant(q, x - i * 0.78, 3, z)
    }
    for (let k = 0; k < 3; k++) {
      let X = i * (6.61 + k * 0.55)
      cyl(q, brass, X, 5.15, -2.63, 0.297, 10)
      for (let y of [1.49, 1.92, 8.52, 8.97]) cyl(q, gilt, X, y, -2.63, 0.4, 0.18)
    }
  }
  function seat(x, z, one) {
    let a = group(q, x, 0, z)
    box(a, dark, 0, 0.28, 0, 0.77, 0.55, 0.68, compact ? 0 : 0.069)
    box(a, one ? '#e04839' : red, 0, 0.56, 0, 0.89, 0.238, 0.86, compact && !one ? 0 : 0.107)
    box(a, one ? brass : dark, 0, 0.826, 0.4, 0.973, 1.31, 0.23, 0.112)
    box(a, red, 0, 0.879, 0.43, 0.915, 1.134, 0.25, 0.123)
    for (let i of [-1, 1]) box(a, wood, i * 0.48, 0.627, 0, 0.096, 0.224, 0.898, compact ? 0 : 0.044)
    for (let i of [-1, 1]) {
      box(a, brass, 0.425 * i, 0.897, 0.552, 0.018, 0.905, 0.025)
      box(a, brass, 0.475 * i, 0.751, 0, 0.093, 0.027, 0.79)
    }
    if (!one) {
      box(a, brass, 0, 1.18, 0.563, 0.121, 0.121, 0.027).rotation.z = pi / 4
      box(a, dark, 0, 1.18, 0.579, 0.081, 0.081, 0.026).rotation.z = pi / 4
      for (let j = -1; j <= 1; j++) ball(a, '#862030', j * 0.203, 0.92, 0.556, 0.036, 0.034, 0.021, 7)
    }
    if (one) sign(a, 'A1', 0, 1.15, 0.571, 0.47, 0.25, '#ffc55d', '#68122a')
  }
  for (let z = 1; z <= 11; z += 1.55)
    for (let i = 0; i < 5; i++) for (let j of [-1, 1]) seat(j * (1.97 + i * 1.116), z, false)
  seat(-1.09, 0.35, false)
  seat(0, 0.35, true)
  // Reverse angle from the apron, behind A1.
  box(q, '#281629', 0, 4.7, 16.9, 19, 10, 0.25)
  for (const side of [-1, 1]) {
    box(q, '#621c35', side * 1.14, 1.86, 16.69, 2.24, 3.72, 0.12)
    for (let i = 0; i < 4; i++) {
      let x = side * (2.45 + i * 1.61)
      box(q, brass, x, 2.44, 16.55, 0.063, 4.88, 0.12)
      ball(q, '!#ffde8e', x, 2.64, 16.36, 0.094, 0.15, 0.09)
      glow(q, x, 2.64, 16.27, 2.8, '#ff953e', 0.76)
      rod(q, gilt, [x - 0.8 * side, 4.26, 16.47], [x - 0.8 * side, 3.54, 16.47], 0.011)
      paperStar(q, x - 0.8 * side, 3.54, 16.47, 0.116)
    }
  }
  box(q, wood, 0, 8.91, -2.4, 16, 1.22, 0.96)
  for (let i = -3; i <= 3; i++) {
    ball(q, red, i * 2.19, 8.71, -1.84, 1.52, 0.88, 0.33)
    star(q, i * 2.19, 8.5, -1.47, 0.224)
  }
  for (let i of [-1, 1])
    for (let j = 0; j < 7; j++) {
      const x = i * 1.415,
        z = 1.45 + j * 1.55
      box(q, brass, x, 0.39, z, 0.076, 0.409, 0.143)
      ball(q, gilt, x, 0.611, z, 0.068, 0.084, 0.063, 8)
      glow(q, x, 0.642, z, 0.95, '#ff9726', 0.81)
      pool(q, x, 0.041, z, 1.52, 1.55, '#ff9726', 0.28, true)
    }
  let chandeliers = group(g)
  for (let z of [1, 7]) {
    let a = group(chandeliers, 0, 6.22, z)
    cyl(a, brass, 0, 1.62, 0, 0.079, 3.27)
    for (let k = 1; k <= 3; k++) {
      ring(a, brass, 0, k * 0.46, 0, 0.51 * k, 0.05).rotation.x = pi / 2
      for (let j = 0; j < k * 9; j++) {
        let x = 0.51 * k * c((j * 2 * pi) / (k * 9)),
          u = 0.51 * k * s((j * 2 * pi) / (k * 9))
        if (j % 3 === 0) {
          rod(a, brass, [x, k * 0.46, u], [x * 0.69, (k - 1) * 0.46, u * 0.69], 0.018)
          glow(a, x, k * 0.46, u, 0.845, '#ffbe61', 0.71)
        }
        ball(a, gilt, x, k * 0.46 - 0.127, u, 0.067, 0.21, 0.067, 7)
      }
    }
    glow(a, 0, 0.95, 0, 5, '#ffb039', 0.58)
  }
  batch(q)
  batch(chandeliers)
  let curtains = [velvet(g, -4.51), velvet(g, 4.51)]
  let seatLight = lamp(g, 0, 2.52, 0.53, '#ffdf95', 8, 4)
  let ray = beam(g, [0, 8, 1], [0, 0.44, 0.35], 1.28, '#ffdb85', 0.123)
  let spot = beam(g, [0, 10, -4], [0, 1.19, -5], 3.7, '#fff1c6', 0.087)
  let stageLight = lamp(g, 0, 6, -4, '#ffcc7b', 0, 10)
  let poolLight = pool(g, 0, 1.19, -4.98, 7, 5, '#fff1ab', 0.45, true)
  return { g, chandeliers, curtains, seatLight, ray, spot, stageLight, poolLight }
}
