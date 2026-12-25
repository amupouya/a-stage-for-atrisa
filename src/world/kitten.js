import { T, pi, s, c, ease, group, mesh, ball, cyl, line, pool, texture, compact } from './craft.js'
import { bind, bow } from './tailoring.js'

function brushedFur() {
  const map = texture(256, 256, (a, w, h) => {
    a.fillStyle = '#fffbf3'
    a.fillRect(0, 0, w, h)
    for (let j = 0; j < 6200; j++) {
      const x = (((s(j * 107.823) * 7143.1) % 1) + 1) * 128,
        y = (((c(j * 31.3171) * 5437.7) % 1) + 1) * 128
      a.strokeStyle = j % 3 ? '#ac866724' : '#fffef9aa'
      a.lineWidth = 0.94
      a.beginPath()
      a.moveTo(x, y)
      a.lineTo(x + 2 * s(j), y + 7 + c(j))
      a.stroke()
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.0018, roughness: 0.97 })
}
let fleece
// Very short tufts catch the rim light along the cheeks and haunches.
function fuzz(parent, x, y, z, w, h, d, color) {
  const pos = [],
    normals = []
  for (let j = 0; j < (compact ? 248 : 632); j++) {
    const t = j * 2.39996323,
      v = ((j + 0.5) / (compact ? 248 : 632)) * 2 - 1,
      r = Math.sqrt(1 - v * v)
    const a = r * c(t),
      b = r * s(t),
      L = 0.002 + 0.005 * (0.5 + 0.5 * s(64.53 * j))
    for (const offset of [-0.0019, 0.0019, 0]) {
      const reach = offset ? -0.001 : L
      pos.push(
        a * (w + reach) + offset * s(t),
        v * (h + reach) - Math.max(0, reach) * 0.58,
        b * (d + reach) - offset * c(t),
      )
      normals.push(a, v, b)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  mesh(
    parent,
    geo,
    new T.MeshBasicMaterial({
      color,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.175,
      depthWrite: false,
    }),
    x,
    y,
    z,
  )
}
function ear(head, i, fur) {
  const shell = group(head, i * 0.086, 0.071, -0.011)
  shell.rotation.z = -i * 0.24
  shell.rotation.y = i * 0.26
  const geo = new T.PlaneGeometry(1, 1, 14, 9),
    pos = geo.attributes.position,
    uv = geo.attributes.uv
  const colors = []
  for (let j = 0; j < pos.count; j++) {
    const u = uv.getX(j) * 2 - 1,
      v = uv.getY(j)
    const w = 0.074 * (1 - v ** 1.37) + 0.005
    pos.setXYZ(j, u * w, 0.149 * v - 0.023 - 0.014 * u * u, 0.003 + 0.04 * u * u * (1 - v) + v * 0.016)
    const pink = (1 - u * u) ** 1.8 * s(pi * v) ** 0.47
    colors.push(1, 0.93 - 0.58 * pink, 0.856 - 0.441 * pink)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  mesh(shell, geo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }), 0, 0, 0.005)
  const back = geo.clone(),
    p = back.attributes.position
  for (let j = 0; j < p.count; j++) {
    const u = uv.getX(j) * 2 - 1,
      v = uv.getY(j)
    p.setZ(j, p.getZ(j) - 0.064 * (1 - u * u) * (1 - v ** 1.32))
  }
  back.computeVertexNormals()
  const backFur = fur.clone()
  backFur.side = T.BackSide
  mesh(shell, back, backFur, 0, 0, 0.005)
  return shell
}
function catEyes(head, side) {
  const eye = group(head, 0.064 * side, 0.003, 0.117)
  eye.rotation.y = 0.36 * side
  ball(eye, '#543535', 0, 0, 0, 0.038, 0.036, 0.016, 14)
  ball(eye, '#72b6a4', 0, -0.002, 0.005, 0.034, 0.032, 0.016, 14)
  ball(eye, '#17464a', 0, 0.002, 0.013, 0.024, 0.029, 0.012)
  ball(eye, '#140f19', 0, 0.001, 0.017, 0.017, 0.028, 0.011)
  ball(eye, '!#fffdf3', -0.011, 0.013, 0.027, 0.008, 0.008, 0.004)
  ball(eye, '!#ffdf95', 0.012, -0.012, 0.025, 0.003, 0.003, 0.002)
  bind(eye)
  return eye
}
function face(head, fur) {
  ball(head, fur, 0, 0, 0, 0.159, 0.139, 0.135, compact ? 16 : 24)
  fuzz(head, 0, 0, 0, 0.159, 0.139, 0.134, fur.color)
  const eyes = [],
    ears = []
  for (let side of [-1, 1]) {
    ears.push(ear(head, side, fur))
    eyes.push(catEyes(head, side))
    ball(head, fur, 0.087 * side, -0.043, 0.038, 0.081, 0.079, 0.081)
    ball(head, fur, 0.034 * side, -0.051, 0.121, 0.055, 0.041, 0.045, 16)
    line(
      head,
      '#915654',
      [
        [0, -0.057, 0.162],
        [side * 0.012, -0.068, 0.163],
        [side * 0.03, -0.069, 0.162],
        [side * 0.043, -0.063, 0.16],
      ],
      0.0024,
    )
    for (let j = -1; j <= 1; j++) {
      const h = -0.046 + j * 0.011
      line(
        head,
        '#e5cec1',
        [
          [side * 0.048, h, 0.159],
          [side * 0.131, h + j * 0.012, 0.181],
          [side * (0.207 - j * 0.015), h + 0.026 * j - 0.015, 0.167],
        ],
        0.00135,
      )
      ball(head, '#b4958d', side * (0.042 + 0.011 * (j % 2)), h, 0.164, 0.0028, 0.0028, 0.0028, 7)
    }
  }
  ball(head, fur, 0, -0.084, 0.097, 0.068, 0.035, 0.056)
  ball(head, fur, 0, -0.021, 0.11, 0.041, 0.044, 0.045)
  ball(head, '#dc8178', 0, -0.034, 0.159, 0.023, 0.013, 0.013)
  cyl(head, '#ba645f', 0, -0.041, 0.162, 0.003, 0.016, 0.018, 5)
  line(
    head,
    '#92545a',
    [
      [0, -0.041, 0.167],
      [0, -0.057, 0.162],
    ],
    0.002,
  )
  bind(head)
  return (t, bow) => {
    const blink = Math.max(0, 1 - Math.abs((t % 5.1) - 1.6) / 0.178)
    for (let i = 0; i < 2; i++) {
      eyes[i].scale.y = 1 - 0.94 * Math.max(blink, bow * 0.89)
      ears[i].rotation.x = -0.11 + 0.074 * c(2 * t + i * 3) + 0.26 * Math.max(0, c(t * 1.6 + i * 3)) ** 27
    }
  }
}
function plume(body, fur) {
  const tail = group(body, 0, 0.324, -0.213)
  const geo = new T.PlaneGeometry(1, 1, 10, 22)
  const pos = geo.attributes.position,
    uv = geo.attributes.uv
  const mat = fur.clone()
  mat.side = T.DoubleSide
  const m = mesh(tail, geo, mat, 0, 0, 0)
  m.frustumCulled = false
  return (t, walk) => {
    const sway = 0.22 * s(t * 2.7) + 0.33 * walk
    for (let j = 0; j < pos.count; j++) {
      const a = uv.getX(j) * 2 * pi,
        u = uv.getY(j),
        b = u * 2.7 - 1.08
      const r = 0.049 * (1 + 0.074 * s(pi * u)) * (1 - u ** 7) ** 0.51
      const x = 0.096 * s(2.8 * u + t * 2.7) * u
      const y = 0.195 * (s(b) + 0.882) - walk * u * 0.08
      const z = -0.194 * (c(b) - 0.471) - 0.192 * u
      pos.setXYZ(j, x + r * s(a), y - r * s(b) * c(a), z + r * c(b) * c(a))
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    tail.rotation.z = sway
    tail.rotation.x = -0.089 + 0.078 * c(t * 2.1)
  }
}
export function sleepingHead(p, coat) {
  const head = group(p, -0.16, 0.313, 0.165)
  head.scale.setScalar(1.34)
  head.rotation.z = -0.19
  head.rotation.y = 0.18
  const fur = (fleece ??= brushedFur()).clone()
  fur.color.set(coat)
  ball(head, fur, 0, 0, 0, 0.159, 0.139, 0.135, 14)
  for (const i of [-1, 1]) {
    ear(head, i, fur)
    ball(head, '#ffecdb', 0.034 * i, -0.058, 0.123, 0.049, 0.043, 0.04)
    line(
      head,
      '#351f2a',
      [
        [i * 0.031, -0.014, 0.139],
        [i * 0.068, -0.022, 0.126],
        [i * 0.104, -0.009, 0.105],
      ],
      0.005,
    )
    for (let j of [-1, 1])
      line(
        head,
        '#eee0cb',
        [
          [i * 0.063, -0.055, 0.16],
          [i * 0.118, -0.048 + j * 0.012, 0.16],
          [i * 0.199, -0.058 + j * 0.02, 0.139],
        ],
        0.0015,
      )
  }
  ball(head, '#b26061', 0, -0.039, 0.161, 0.021, 0.013, 0.012)
}
export function kitten(p) {
  const fur = (fleece ??= brushedFur()),
    g = group(p),
    body = group(g)
  const head = group(body, 0, 0.431, 0.239)
  const animateFace = face(head, fur)
  const tail = plume(body, fur)
  const legs = []
  pool(g, 0, 0.019, 0, 0.69, 1.12, '#20162e', 0.81)
  ball(body, fur, 0, 0.288, -0.023, 0.139, 0.133, 0.281, compact ? 14 : 20)
  fuzz(body, 0, 0.302, -0.177, 0.15, 0.158, 0.15, fur.color)
  ball(body, fur, 0, 0.318, 0.142, 0.135, 0.164, 0.141, 16)
  ball(body, fur, 0, 0.303, -0.177, 0.149, 0.158, 0.15, 16)
  const neck = group(body, 0, 0.347, 0.178)
  neck.rotation.x = 0.325
  cyl(neck, '#a51031', 0, 0, 0, 0.138, 0.049, 0.132, 24)
  bow(neck, 0, 0.056, -0.174, 0.43)
  const front = group(neck, 0, -0.014, 0.141)
  front.rotation.y = pi
  bow(front, 0, 0, 0, 0.38)
  ball(front, '#edb251', 0, -0.047, -0.019, 0.02, 0.021, 0.019)
  for (const side of [-1, 1]) {
    for (const back of [false, true]) {
      const hip = group(g, 0.081 * side, 0.296, back ? -0.174 : 0.149)
      const heel = group(hip, 0, -0.145, back ? 0.022 : -0.014)
      const paw = group(heel, 0, -0.112, back ? -0.018 : 0.026)
      ball(hip, fur, 0, -0.052, 0, back ? 0.069 : 0.052, 0.13, back ? 0.081 : 0.051, 12)
      cyl(heel, fur, 0, -0.056, 0, 0.033, 0.119, 0.044, 12)
      ball(heel, fur, 0, -0.037, 0, 0.04, 0.093, 0.041, 12)
      ball(paw, fur, 0, 0.002, 0.011, 0.044, 0.036, 0.061)
      for (let j = -1; j <= 1; j++) ball(paw, fur, j * 0.022, -0.007, 0.043, 0.019, 0.023, 0.031, 9)
      bind(paw)
      pool(g, side * 0.081, 0.018, back ? -0.174 : 0.149, 0.23, 0.26, '#261c28', 0.74)
      legs.push({ hip, heel, paw, offset: (side > 0 ? pi : 0) + (back ? 1.98 : 0), back })
    }
  }
  bind(body, front)
  // The same little paw salute greets Atrisa at the invitation and on stage.
  let greeting = -10
  g.greet = (t) => {
    greeting = t
  }
  g.mouth = (point) => head.localToWorld(point.set(0, -0.058, 0.163))
  g.tick = (t, walk, bow = 0) => {
    const age = t - greeting
    const idle = (1 - walk) * (1 - bow) * ease((age - 3) / 2)
    const groom = idle * Math.max(0, c(t * 0.42)) ** 12
    const stretch = idle * Math.max(0, -c(t * 0.42)) ** 10
    const curious = ease(age / 0.32) * (1 - ease((age - 0.91) / 0.67)) * (1 - walk)
    const blink = ease((age - 1.08) / 0.23) * (1 - ease((age - 1.4) / 0.27))
    const wave = curious * (0.78 + 0.22 * c(13 * age))
    body.position.y = 0.018 * Math.abs(s(t * 10)) * walk + 0.005 * s(t * 3) - 0.079 * bow
    body.rotation.x = 0.27 * stretch + bow * 0.37 + 0.026 * s(t * 10) * walk
    head.rotation.z = s(t * 1.79) * 0.092 - curious * 0.34
    head.rotation.y = c(t * 1.05) * (0.34 - 0.18 * walk)
    head.rotation.x =
      groom * (0.53 + 0.15 * s(10 * t)) + bow * 0.56 - 0.092 - curious * 0.31 + 0.059 * s(t * 2.15)
    animateFace(t, Math.max(bow, blink))
    tail(t, walk)
    for (const { hip, heel, paw, offset, back } of legs) {
      const phase = t * 10 + offset,
        f = s(phase) * walk,
        lift = Math.max(0, c(phase)) * walk
      hip.rotation.x = 0.49 * f + (back ? -0.21 : 0.12) * lift + 0.28 * bow
      heel.rotation.x = (back ? 0.48 : -0.54) * lift - 0.29 * bow
      hip.position.y = 0.296 + 0.029 * lift - 0.022 * f * f - (back ? 0.025 : 0.087) * bow
      const salute = hip.position.x < 0 && !back ? wave + groom * 0.94 : 0
      hip.rotation.x -= back ? 0 : 0.67 * stretch
      hip.rotation.x -= salute * 1.27
      heel.rotation.x += salute * 0.62
      paw.rotation.x = -hip.rotation.x - heel.rotation.x + salute * 0.74
    }
  }
  return g
}
