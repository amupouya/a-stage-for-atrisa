import { T, pi, s, c, mesh, group, box, ball, rod, sign, glow } from './craft.js'

// Ten faces share a raised centre. Alternating ochre and ivory facets keep
// the mountain and valley folds legible even at the scale of a window prop.
function folds() {
  const vertices = [],
    colors = []
  function edge(i) {
    const a = (pi * i) / 5,
      r = i % 2 ? 0.46 : 1
    return [s(a) * r, c(a) * r, 0]
  }
  for (let i = 0; i < 10; i++) {
    vertices.push(0, 0, 0.27, ...edge(i), ...edge(i + 1))
    for (const tint of ['#fff8c6', i % 2 ? '#e59240' : '#fff4ad', i % 2 ? '#ffbf57' : '#ffdf84'])
      colors.push(...new T.Color(tint).toArray())
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return geo
}
const paper = folds()
const gold = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
export function paperStar(parent, x, y, z, r) {
  return mesh(parent, paper, gold, x, y, z, r, r, r)
}

// A travelling toy theatre. Each window adds one piece of the final set.
export const displayOffset = { x: -2.28, y: 1.37, z: 0.36, scale: 0.805 }
export function toyTheatre(parent, act) {
  const { x, y, z } = displayOffset
  const g = group(parent, x, y, z)
  g.scale.setScalar(displayOffset.scale)
  box(g, '#623228', 0, -0.043, 0.036, 1.9, 0.086, 0.47)
  const gilt = '#e9aa4d',
    velvet = '#a01432',
    night = '!#202541'
  box(g, night, 0, 0.54, 0, 1.58, 1.07, 0.088)
  box(g, '#723136', 0, 0.063, 0.087, 1.73, 0.126, 0.4)
  box(g, gilt, 0, 0.13, 0.1, 1.72, 0.025, 0.42)
  for (const side of [-1, 1]) {
    box(g, gilt, side * 0.8, 0.57, 0.07, 0.058, 1.05, 0.14)
    for (let i = 0; i < 4; i++) {
      const x = side * (0.71 - i * 0.064)
      ball(g, i % 2 ? velvet : '#720e25', x, 0.796, 0.105, 0.104, 0.357, 0.072, 9).rotation.z = side * 0.38
      ball(g, velvet, side * (0.736 - i * 0.049), 0.326, 0.11, 0.085, 0.222, 0.071, 9).rotation.z =
        -side * 0.31
    }
    box(g, gilt, side * 0.67, 0.504, 0.179, 0.189, 0.042, 0.039)
    ball(g, velvet, side * 0.37, 1.021, 0.131, 0.45, 0.145, 0.079, 12).rotation.z = side * 0.09
    ball(g, '!#fff0bb', side * 0.8, 1.13, 0.064, 0.047)
  }
  box(g, gilt, 0, 1.1, 0.125, 1.7, 0.041, 0.112)
  paperStar(g, 0, 1.064, 0.229, 0.136)
  for (let k = -3; k <= 3; k++) ball(g, '!#fff2bb', 0.208 * k, 0.096, 0.294, 0.023, 0.023, 0.024, 7)
  const sky = act === 0 ? [-0.22, 0.03, 0.21] : [-0.29, 0.29]
  sky.forEach((x, i) => {
    const y = 0.73 - 0.114 * (i % 2)
    rod(g, gilt, [x, 1, 0.08], [x, y, 0.08], 0.005, 4)
    paperStar(g, x, y, 0.078, i % 2 ? 0.117 : 0.082)
  })
  if (act === 1) {
    ball(g, '!#ffebb0', 0, 0.61, 0.078, 0.141, 0.141, 0.019)
    for (let i = -1; i < 2; i++) {
      box(g, '#602a38', i * 0.218, 0.249, 0.084, 0.21, 0.213, 0.096)
      box(g, '#ffefe1', i * 0.218, 0.367, 0.092, 0.249, 0.053, 0.13)
      for (let j of [-1, 1]) box(g, '!#ffc266', i * 0.218 + j * 0.043, 0.248, 0.14, 0.051, 0.095, 0.018)
    }
  } else if (act === 2) {
    box(g, velvet, 0, 0.366, 0.084, 0.36, 0.446, 0.069, 0.041)
    box(g, velvet, 0, 0.223, 0.166, 0.36, 0.14, 0.204, 0.022)
    for (const side of [-1, 1]) box(g, gilt, side * 0.196, 0.253, 0.158, 0.041, 0.227, 0.21)
    sign(g, 'A1', 0, 0.45, 0.13, 0.297, 0.176, '#ffc86a', '#651126')
  }
  glow(g, 0, 0.3, 0.3, 1.28, '#ffb264', 0.33)
}
