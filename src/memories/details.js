import { T, group, ball, box, cyl, flat, sign, texture, line, ring } from '../world/craft.js'
import { art } from './art.js'
const black = '#261932',
  cream = '#ffead8',
  red = '#a5263b',
  gold = '#eabc71'
function vampire(g) {
  ball(g, black, 0, 0.235, 0, 0.25, 0.25, 0.165)
  ball(g, cream, 0, 0.52, 0, 0.275, 0.257, 0.206)
  for (let d of [-1, 1]) {
    cyl(g, black, d * 0.175, 0.742, 0, 0.103, 0.219, 0.009).rotation.z = -d * 0.19
    ball(g, black, d * 0.104, 0.53, 0.195, 0.041, 0.046, 0.017)
    ball(g, cream, d * 0.104, 0.548, 0.21, 0.012)
    ball(g, red, d * 0.103, 0.319, 0.134, 0.109, 0.067, 0.042).rotation.z = d * 0.27
    cyl(g, '#ffffff', d * 0.043, 0.408, 0.197, 0.005, 0.056, 0.021)
    ball(g, cream, d * 0.151, 0.066, 0.136, 0.096, 0.065, 0.09)
  }
  ball(g, red, 0, 0.456, 0.208, 0.026, 0.015, 0.013)
  ball(g, gold, 0, 0.32, 0.18, 0.044)
}
function coupe(g) {
  box(g, '#de452a', 0, 0.198, 0, 1.35, 0.245, 0.52, 0.085)
  box(g, '#932238', 0, 0.31, 0, 1.23, 0.084, 0.5, 0.036)
  box(g, '#242b44', -0.07, 0.402, 0, 0.69, 0.22, 0.464, 0.104)
  box(g, '#ec5630', -0.093, 0.497, 0, 0.56, 0.056, 0.46, 0.026)
  for (let d of [-1, 1]) {
    ball(g, black, 0.439 * d, 0.139, 0.208, 0.144, 0.144, 0.084)
    ball(g, gold, 0.439 * d, 0.139, 0.288, 0.078, 0.078, 0.014)
    box(g, d > 0 ? '!#ffeba0' : '!#e51f39', 0.619 * d, 0.248, 0.251, 0.084, 0.067, 0.018)
  }
  box(
    g,
    new T.MeshPhongMaterial({ transparent: true, opacity: 0.09, depthWrite: false }),
    0,
    0.37,
    0,
    1.64,
    0.74,
    0.72,
  )
}
export function vignette(g, name) {
  const v = group(g, 2.38, 0.655, 0.38)
  if (name === '오락실') coupe(v)
  if (name === '선물 가게') vampire(v)
  if (name === '첫 장') {
    box(v, black, 0, 0.56, 0, 0.86, 1.16, 0.061)
    flat(v, art('photos', 3), 0, 0.56, 0.048, 0.704, 1.057)
  }
  if (name === '자정 이후') {
    for (let j = 0; j < 3; j++) flat(v, art('novels', j + 6), (j - 1) * 0.52, 0.392, 0.11, 0.47, 0.705)
  }
  if (name === '공중의 예술') {
    for (let i = 0; i < 8; i++)
      line(
        g,
        i % 2 ? '#b35b78' : '#983858',
        [
          [-0.52, 5.31, 0.26 + i * 0.026],
          [-0.35, 4.14, 0.28 + i * 0.026],
          [0, 3.8, 0.29 + i * 0.026],
          [0.35, 4.14, 0.28 + i * 0.026],
          [0.52, 5.31, 0.26 + i * 0.026],
        ],
        0.026,
      )
  }
  if (name === '별빛 카페') {
    const mist = texture(512, 210, (a, w, h) => {
      a.fillStyle = '#cee9ff88'
      a.fillRect(0, 0, w, h)
      a.font = '69px Script'
      a.fillStyle = '#642438'
      a.textAlign = 'center'
      a.fillText('I remembered.', 256, 135)
    })
    flat(v, mist, 0, 0.86, 0.265, 1.68, 0.689)
  }
  if (name === '그림 화랑') {
    sign(v, 'ATRISA GHAFARI', 0, 1, 0.14, 1.67, 0.34, black, gold)
    sign(v, 'The Last Performance', 0, 0.67, 0.155, 1.67, 0.32, red, cream)
  }
  if (name === '꽃집') {
    ring(v, gold, 0, 0.59, 0, 0.47, 0.037)
    vampire(group(v, 0, 0.17, 0))
  }
}
export function constellations(a) {
  for (const [x, y, points] of [
    [
      532,
      329,
      [
        [0, 24],
        [9, 0],
        [18, 24],
        [13, 15],
        [5, 15],
      ],
    ],
    [
      448,
      371,
      [
        [0, 0],
        [-13, -11],
        [-17, -3],
        [-6, 4],
        [-11, 11],
        [0, 5],
        [11, 11],
        [6, 4],
        [17, -3],
        [13, -11],
        [0, 0],
      ],
    ],
  ]) {
    a.beginPath()
    a.strokeStyle = '#ffe2ad7a'
    a.fillStyle = '#fff9de'
    a.lineWidth = 0.6
    for (let [i, j] of points) {
      a.lineTo(x + i, y + j)
      a.fillRect(x + i - 1, y + j - 1, 2.2, 2.2)
    }
    a.stroke()
  }
}
export function ribbon(p, x, y, z, size, color = gold) {
  const g = group(p, x, y, z)
  g.scale.setScalar(size)
  for (let d of [-1, 1])
    for (let f of [-1, 1])
      ball(g, color, 0.063 * d, 0.05 * f, 0, 0.056, f === 1 ? 0.087 : 0.057, 0.01).rotation.z = -d * f * 0.62
  ball(g, black, 0, 0, 0.013, 0.008, 0.063, 0.01)
  return g
}
