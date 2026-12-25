import { portrait } from './portrait.js'
import { blonde } from './hair.js'
import { bind, embroidery, knitScarf, bow, woolCoat } from './tailoring.js'
import { T, pi, s, c, mesh, group, ball, box, cyl, ring, line, glow, pool } from './craft.js'
const cream = '#fff4dd',
  wool = '#f1d9be',
  dark = '#271724',
  shoe = '#421f28',
  leather = '#9f4827',
  gold = '#ffd07e'
export function atrisa(p) {
  let root = group(p),
    body = group(root),
    head = group(body, 0, 1.715, 0),
    arms = [],
    legs = []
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
    woolCoat(),
    0,
    0,
    0,
  )
  coat.scale.z = 0.82
  embroidery(body, coat)
  head.scale.set(0.929, 0.886, 0.892)
  body.scale.x = 0.92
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
    ball(arm, shoe, -i * 0.046, -0.509, 0.066, 0.032, 0.057, 0.032)
    cyl(arm, '#c28f65', 0, -0.46, 0, 0.101, 0.012)
    ball(arm, gold, i * 0.088, -0.435, 0.036, 0.017)
    let leg = group(root, 0.129 * i, 0.648, 0)
    legs.push(leg)
    cyl(leg, dark, 0, -0.234, 0, 0.074, 0.425, 0.092)
    cyl(leg, shoe, 0, -0.442, 0, 0.086, 0.293, 0.107)
    cyl(leg, leather, 0, -0.301, 0, 0.111, 0.036)
    ball(leg, shoe, 0, -0.552, 0.043, 0.095, 0.089, 0.153)
    box(leg, dark, 0, -0.615, 0.038, 0.187, 0.055, 0.288, 0.025)
    for (let y of [0.71, 0.88, 1.16]) ball(body, gold, 0.077 * i, y, y > 1 ? 0.182 : 0.32 - y * 0.108, 0.024)
  }
  const expression = portrait(head)
  const { lengths: hair, animate: moveHair } = blonde(head)
  bow(head, 0, -0.117, -0.382, 1)
  cyl(body, '#ffc7aa', 0, 1.449, 0.024, 0.087, 0.22, 0.091)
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
      [-0.034, 1.251, 0.214],
      [-0.096, 1.316, 0.182],
    ],
    0.021,
  )
  for (let i of [-1, 1]) {
    line(
      body,
      '#dbb891',
      [
        [i * 0.121, 1.301, 0.182],
        [i * 0.159, 1.189, 0.143],
        [i * 0.134, 1.171, 0.158],
        [i * 0.154, 1.14, 0.134],
        [i * 0.041, 1.01, 0.182],
      ],
      0.012,
    )
  }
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
    body.rotation.y = 0.071 * b
    body.rotation.z = 0.023 * walk * c(phase)
    body.rotation.x = 0.066 * walk + reach * 0.22
    head.rotation.y = s(t * 1.14) * (0.145 - walk * 0.1)
    head.rotation.z = 0.046 * s(t) + b * 0.026
    head.rotation.x = 0.024 * c(t * 1.5) - seat * 0.161 + 0.14 * reach - 0.047 * walk
    hair.rotation.z = 0.043 * s(t * 1.67) + 0.088 * walk * s(phase - 0.6)
    hair.rotation.x = 0.07 * s(t * 1.7) + walk * 0.19
    moveHair(t, walk)
    expression(t, walk)
    for (let i = 0; i < 2; i++) {
      let n = i ? 1 : -1
      const swing = b * n
      legs[i].rotation.x = swing * 0.56 - seat * 1.29
      legs[i].position.y =
        0.648 - 0.088 * swing * swing + 0.081 * walk * Math.max(0, n * c(phase)) - seat * 0.19
      arms[i].rotation.z = n * (0.134 + 0.027 * s(phase - 0.5) * walk + 0.042 * reach)
      arms[i].rotation.x = -swing * 0.55 - (i ? reach * 1.06 : 0) - seat * 0.45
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
export { kitten } from './kitten.js'
