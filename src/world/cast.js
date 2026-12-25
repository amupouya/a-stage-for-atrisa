import { bind, embroidery, knitScarf } from './tailoring.js'
import { T, pi, s, c, mesh, group, ball, box, cyl, ring, line, glow, pool } from './craft.js'
const cream = '#fff4dd',
  wool = '#f1d9be',
  skin = '#ffba91',
  wine = '#ae1232',
  dark = '#271724',
  brows = '#a36740',
  locks = '#f9cd78',
  shoe = '#421f28',
  leather = '#9f4827',
  gold = '#ffd07e'
function ribbon(p, x, y, z, k) {
  let g = group(p, x, y, z)
  g.scale.setScalar(k)
  for (let i of [-1, 1]) {
    ball(g, wine, 0.084 * i, 0, 0, 0.099, 0.063, 0.046).rotation.z = i * 0.32
    box(g, wine, i * 0.066, -0.095, 0, 0.056, 0.19, 0.021).rotation.z = i * 0.39
  }
  ball(g, '#d12541', 0, 0, 0, 0.045)
  ball(g, gold, 0, 0, -0.043, 0.021, 0.021, 0.013)
  bind(g)
}
export function atrisa(p) {
  let root = group(p),
    body = group(root),
    head = group(body, 0, 1.67, 0),
    hair = group(head, 0, 0.08, -0.13),
    arms = [],
    legs = [],
    eyes = []
  pool(root, 0, 0.038, 0, 1.42, 0.84)
  pool(root, 0, 0.04, 0, 0.73, 0.45, '#281630', 0.87)
  const coat = mesh(
    body,
    new T.LatheGeometry(
      [
        [0.001, 0.41],
        [0.397, 0.41],
        [0.399, 0.445],
        [0.37, 0.54],
        [0.28, 0.884],
        [0.215, 1.02],
        [0.256, 1.29],
        [0.22, 1.36],
        [0.125, 1.412],
        [0.015, 1.4],
      ].map(([x, y]) => new T.Vector2(x, y)),
      40,
    ),
    cream,
    0,
    0,
    0,
  )
  coat.scale.z = 0.82
  embroidery(body, coat)
  head.scale.setScalar(0.91)
  for (let y of [0.438, 1.013]) {
    let r = y < 1 ? 0.397 : 0.226
    ring(body, wool, 0, y, 0, r, 0.022).rotation.x = pi / 2
    body.children.at(-1).scale.y *= 0.82
  }
  for (let i of [-1, 1]) {
    let arm = group(body, 0.225 * i, 1.309, 0)
    arms.push(arm)
    arm.rotation.z = i * 0.14
    ball(arm, cream, 0, -0.213, 0, 0.097, 0.285, 0.108)
    cyl(arm, wool, 0, -0.436, 0, 0.102, 0.091, 0.092)
    ball(arm, shoe, 0, -0.527, 0.012, 0.075, 0.097, 0.079)
    let leg = group(root, 0.129 * i, 0.648, 0)
    legs.push(leg)
    cyl(leg, dark, 0, -0.234, 0, 0.074, 0.425, 0.092)
    cyl(leg, shoe, 0, -0.442, 0, 0.086, 0.293, 0.107)
    cyl(leg, leather, 0, -0.301, 0, 0.111, 0.036)
    ball(leg, shoe, 0, -0.552, 0.043, 0.095, 0.089, 0.153)
    box(leg, dark, 0, -0.615, 0.038, 0.187, 0.055, 0.288, 0.025)
    for (let y of [0.71, 0.88, 1.16]) ball(body, gold, 0.077 * i, y, y > 1 ? 0.182 : 0.32 - y * 0.108, 0.024)
  }
  ball(head, skin, 0, -0.007, 0.043, 0.274, 0.309, 0.255, 32)
  ball(head, locks, 0, 0.057, -0.033, 0.315, 0.346, 0.292, 28)
  for (let i of [-1, 1]) {
    ball(head, skin, 0.267 * i, -0.041, 0.039, 0.043, 0.065, 0.037)
    ball(head, gold, 0.276 * i, -0.091, 0.052, 0.022)
    let eye = group(head, 0.112 * i, -0.043, 0.273)
    eyes.push(eye)
    ball(eye, dark, 0, 0, 0, 0.035, 0.048, 0.023)
    ball(eye, '#663127', 0, -0.011, 0.012, 0.023, 0.024, 0.016)
    line(
      eye,
      dark,
      [
        [0, 0.037, 0.005],
        [0.03 * i, 0.026, 0.004],
        [0.045 * i, 0.035, 0],
      ],
      0.006,
    )
    ball(eye, '!#fffdeb', 0.008, 0.014, 0.021, 0.01)
    ball(head, '#f38778', 0.154 * i, -0.1, 0.233, 0.042, 0.022, 0.025)
    line(
      head,
      brows,
      [
        [i * 0.059, 0.044, 0.284],
        [i * 0.12, 0.063, 0.27],
        [i * 0.166, 0.046, 0.242],
      ],
      0.009,
    )
    ball(head, locks, 0.14 * i, 0.208, 0.18, 0.182, 0.123, 0.114).rotation.z = -i * 0.64
    line(
      head,
      locks,
      [
        [i * 0.197, 0.213, 0.09],
        [i * 0.267, 0.049, 0.119],
        [i * 0.256, -0.18, 0.128],
        [i * 0.312, -0.368, 0.1],
      ],
      0.051,
    )
  }
  line(
    head,
    '#ad4849',
    [
      [-0.044, -0.148, 0.254],
      [0, -0.16, 0.258],
      [0.044, -0.148, 0.254],
    ],
    0.008,
  )
  // The waves vary in length and curl, with a thin champagne highlight on each ridge.
  const shades = ['#df9f4f', '#f4bc62', '#ffdb8d', '#edb668']
  // The crown follows the head, keeping the roots still while the ends sway.
  for (let strand = -7; strand <= 7; strand++) {
    const path = Array.from({ length: 10 }, (_, i) => {
      const u = i / 9
      const angle = 0.17 + u * 1.52
      const azimuth = strand * 0.155 * (1 - 0.38 * u * u) + 0.07 * Math.sin(angle * 2)
      return [
        0.315 * Math.sin(angle) * Math.sin(azimuth),
        0.057 + 0.346 * Math.cos(angle),
        -0.033 - 0.292 * Math.sin(angle) * Math.cos(azimuth),
      ]
    })
    line(head, strand % 2 ? '#edb457' : '#ffda88', path, 0.009)
  }
  for (let strand = -5; strand <= 5; strand++) {
    const a = strand * 0.049
    const edge = Math.abs(strand) / 5
    const shade = shades[(strand + 5) % 4]
    const path = Array.from({ length: 12 }, (_, i) => {
      const u = i / 11
      const wave = Math.sin(u * 11 + strand * 0.35)
      return [
        a * (0.64 + 0.54 * Math.sin(u * 2.7)) + wave * 0.038 * u,
        0.15 - u * (0.93 - edge * 0.116 + 0.028 * Math.sin(strand * 3)),
        -0.029 - 0.165 * Math.sin(u * 1.95) + 0.092 * edge * edge + 0.022 * wave,
      ]
    })
    line(hair, shade, path, 0.068)
    ball(hair, shade, ...path.at(-1), 0.067, 0.079, 0.065)
    line(
      hair,
      '#ffe29e',
      path.slice(2).map(([x, y, z]) => [x - 0.013, y, z - 0.063]),
      0.009,
    )
  }
  ribbon(hair, 0, -0.174, -0.235, 1.05)
  for (let j = 0; j < 3; j++)
    ball(body, wine, 0, 1.348 + j * 0.048, 0, 0.277, 0.075, 0.248).rotation.z = (j - 1) * 0.12
  const scarf = knitScarf(body)
  line(
    body,
    shoe,
    [
      [-0.2, 1.365, -0.14],
      [-0.077, 1.12, -0.192],
      [0.17, 0.92, -0.251],
      [0.32, 0.834, -0.164],
      [0.319, 0.83, 0.11],
      [0.11, 1.147, 0.208],
      [-0.186, 1.349, 0.187],
    ],
    0.021,
  )
  let bag = group(body, 0.37, 0.766, -0.114)
  bag.rotation.y = 2.42
  bag.rotation.z = 0.1
  box(bag, shoe, 0, 0, 0, 0.369, 0.283, 0.15, 0.046)
  box(bag, leather, 0, 0.041, 0.067, 0.37, 0.168, 0.061, 0.028)
  box(bag, gold, 0, -0.02, 0.101, 0.063, 0.069, 0.021)
  for (let i of [-1, 1]) {
    ball(bag, gold, 0.135 * i, 0.063, 0.098, 0.013, 0.013, 0.011, 7)
    box(bag, leather, 0.118 * i, -0.063, 0.079, 0.031, 0.148, 0.025)
  }
  ball(bag, shoe, 0, -0.018, 0.116, 0.012, 0.015, 0.006, 7)
  bind(hair, head, body, bag, ...legs, ...arms)
  let breath = glow(head, 0, -0.14, 0.36, 0.25, '#edefff', 0.31)
  let phase = 0
  root.tick = (dt, t, speed, seat = 0, reach = 0) => {
    phase += dt * (speed > 2.9 ? 12 : 8)
    let walk = Math.min(speed * 0.46, 1),
      b = s(phase) * walk
    body.position.y = Math.abs(b) * 0.064 + s(t * 2.35) * 0.009 - seat * 0.19
    body.rotation.x = 0.066 * walk + reach * 0.22
    head.rotation.y = s(t * 1.14) * (0.145 - walk * 0.1)
    head.rotation.z = 0.046 * s(t) + b * 0.026
    head.rotation.x = 0.024 * c(t * 1.5) - seat * 0.161 + 0.14 * reach - 0.047 * walk
    hair.rotation.z = 0.043 * s(t * 1.67) + 0.088 * walk * s(phase - 0.6)
    hair.rotation.x = 0.07 * s(t * 1.7) + walk * 0.19
    eyes.forEach((e) => (e.scale.y = 1 - 0.9 * Math.max(0, 1 - Math.abs((t % 4.17) - 0.15) / 0.126)))
    for (let i = 0; i < 2; i++) {
      let n = i ? 1 : -1
      legs[i].rotation.x = b * n * 0.68 - seat * 1.29
      legs[i].position.y = 0.648 + 0.055 * Math.max(0, b * n) - seat * 0.19
      arms[i].rotation.x = -b * n * 0.55 - (i ? reach * 1.06 : 0) - seat * 0.45
    }
    scarf(t, walk)
    bag.rotation.z = 0.085 + 0.13 * b
    bag.rotation.x = 0.043 * s(t * 1.8) + 0.145 * walk * c(phase)
    let f = (t % 3) / 3
    breath.position.set(0, -0.15 + f * 0.23, 0.36 + f * 0.55)
    breath.scale.setScalar(0.18 + f * 0.55)
    breath.material.opacity = 0.44 * Math.max(0, s(f * pi * 1.8))
  }
  return root
}
export function kitten(p) {
  let g = group(p),
    body = group(g),
    head = group(body, 0, 0.384, 0.219),
    legs = [],
    tail = group(body, 0, 0.26, -0.205),
    fur = '#fff6ea'
  pool(g, 0, 0.043, 0, 0.7, 1)
  ball(body, fur, 0, 0.272, 0, 0.157, 0.157, 0.283)
  ball(head, fur, 0, 0, 0, 0.183, 0.16, 0.154, 20)
  for (let i of [-1, 1]) {
    let ear = cyl(head, fur, i * 0.115, 0.128, 0, 0.076, 0.168, 0.007, 4)
    ear.rotation.z = -i * 0.24
    cyl(head, '#f29999', i * 0.114, 0.132, 0.029, 0.045, 0.112, 0.006, 4).rotation.z = -i * 0.24
    ball(head, dark, i * 0.07, 0.003, 0.138, 0.022, 0.029, 0.015)
    ball(head, '#ffffff', i * 0.07, 0.013, 0.15, 0.006)
    for (let j of [-1, 1]) {
      let leg = group(body, 0.081 * i, 0.24, j * 0.147)
      legs.push(leg)
      ball(leg, fur, 0, -0.096, 0, 0.05, 0.125, 0.061)
      ball(leg, fur, 0, -0.184, 0.02, 0.055, 0.046, 0.077)
    }
  }
  for (let side of [-1, 1])
    for (let j of [-1, 0, 1])
      line(
        head,
        '#ad847e',
        [
          [side * 0.065, -0.043, 0.149],
          [side * 0.144, -0.042 + 0.013 * j, 0.148],
          [side * 0.229, -0.049 + 0.028 * j, 0.13],
        ],
        0.0028,
      )
  ball(head, '#d78b87', 0, -0.031, 0.15, 0.021, 0.013, 0.012)
  cyl(body, wine, 0, 0.299, 0.183, 0.153, 0.067)
  ribbon(body, 0, 0.342, 0.074, 0.83)
  ribbon(body, 0, 0.295, 0.326, 0.64)
  line(
    tail,
    fur,
    [
      [0, 0, 0],
      [0.01, 0.108, -0.13],
      [0.019, 0.31, -0.188],
      [0.104, 0.379, -0.167],
      [0.139, 0.34, -0.14],
    ],
    0.048,
  )
  bind(head, body, ...legs)
  g.tick = (t, walk, bow = 0) => {
    body.position.y = Math.abs(s(t * 9)) * 0.05 * walk + s(t * 3) * 0.008
    head.rotation.z = s(t * 1.79) * 0.12
    head.rotation.y = c(t * 1.05) * 0.34
    body.rotation.x = bow * 0.59
    head.rotation.x = bow * 0.49 - 0.107 + 0.068 * s(t * 2.15)
    tail.rotation.z = s(t * 3) * 0.55
    legs.forEach((l, i) => (l.rotation.x = s(t * 12) * walk * (i === 0 || i === 3 ? 0.64 : -0.64)))
  }
  return g
}
