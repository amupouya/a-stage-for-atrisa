import { T, pi, s, c, ball, texture, mesh, group, compact } from './craft.js'

const gaussian = (x, y) => Math.exp(-x * x - y * y)
const profile = [
  // Height, half-width, depth, forward offset. The jaw tapers faster than the temples.
  [-0.272, 0.001, 0.002, 0.138],
  [-0.266, 0.034, 0.064, 0.126],
  [-0.257, 0.054, 0.091, 0.109],
  [-0.23, 0.099, 0.141, 0.079],
  [-0.19, 0.15, 0.189, 0.048],
  [-0.118, 0.207, 0.221, 0.027],
  [-0.06, 0.224, 0.236, 0.021],
  [0.005, 0.228, 0.234, 0.019],
  [0.081, 0.241, 0.234, 0.025],
  [0.163, 0.23, 0.223, 0.022],
  [0.224, 0.201, 0.19, 0.015],
  [0.28, 0.145, 0.145, 0.004],
  [0.316, 0.064, 0.071, 0],
  [0.324, 0.001, 0.001, 0],
]
function section(y) {
  const j = Math.max(
    1,
    profile.findIndex((row) => row[0] >= y),
  )
  const a = profile[j - 1],
    b = profile[j]
  const f = Math.max(0, (y - a[0]) / (b[0] - a[0]))
  return [1, 2, 3].map((i) => a[i] + f * (b[i] - a[i]))
}
function features(x, y) {
  const u = Math.abs(x)
  return (
    0.012 * gaussian(x / 0.031, (y + 0.045) / 0.09) +
    0.023 * gaussian(x / 0.037, (y + 0.092) / 0.031) +
    0.004 * gaussian((u - 0.033) / 0.02, (y + 0.1) / 0.021) -
    0.005 * gaussian((u - 0.099) / 0.056, (y + 0.017) / 0.042) +
    0.017 * gaussian((u - 0.14) / 0.075, (y + 0.08) / 0.052) +
    0.014 * gaussian((u - 0.086) / 0.076, (y - 0.038) / 0.03) +
    0.012 * gaussian(x / 0.092, (y + 0.162) / 0.057) +
    0.003 * gaussian(x / 0.065, (y + 0.164) / 0.013) +
    0.005 * gaussian(x / 0.067, (y + 0.234) / 0.029)
  )
}
function surface(x, y) {
  const [w, d, z] = section(y)
  return z + d * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) + features(x, y)
}
function oval(a, color, x, y, rx, ry) {
  a.fillStyle = color
  a.beginPath()
  a.ellipse(x, y, rx, ry, 0, 0, pi * 2)
  a.fill()
}
function makeup() {
  return texture(1024, 512, (a, w, h) => {
    a.fillStyle = '#ffe0cc'
    a.fillRect(0, 0, w, h)
    a.translate(w / 2, (h * 0.324) / 0.606)
    a.scale(w / (2 * pi * 0.234), -h / 0.606)
    function blush(x, y, rx, ry, col) {
      a.save()
      a.translate(x, y)
      a.scale(rx, ry)
      const g = a.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, col)
      g.addColorStop(1, col.slice(0, 7) + '00')
      a.fillStyle = g
      a.fillRect(-1, -1, 2, 2)
      a.restore()
    }
    blush(0, 0.177, 0.37, 0.191, '#bf5b468e')
    blush(0, -0.064, 0.108, 0.13, '#fffada6b')
    for (let i of [-1, 1]) {
      blush(0.159 * i, -0.091, 0.097, 0.066, '#fc768495')
      blush(0.105 * i, 0.002, 0.091, 0.044, '#ae485a68')
      blush(0.123 * i, -0.045, 0.067, 0.017, '#9b4a4540')
      blush(0.32 * i, -0.104, 0.15, 0.13, '#c15a4245')
      for (let j = 0; j < 4; j++) {
        const x = i * (0.143 + 0.013 * j)
        a.strokeStyle = '#ec857ea6'
        a.lineWidth = 0.0025
        a.beginPath()
        a.moveTo(x, -0.088)
        a.lineTo(x + 0.005, -0.076)
        a.stroke()
      }
      // Feathered brows taper to fine points at the temple.
      for (let j = 0; j < 21; j++) {
        const h = 0.048 + 0.00041 * j
        a.strokeStyle = '#9b503975'
        a.lineWidth = 0.0015
        a.beginPath()
        a.moveTo(i * 0.046, h)
        a.bezierCurveTo(i * 0.092, h + 0.011, i * 0.119, h + 0.019, i * 0.186, 0.036 + j * 0.00012)
        a.stroke()
      }
      for (let j = 0; j < 16; j++)
        oval(
          a,
          '#b4664854',
          i * (0.087 + 0.088 * Math.abs(s(j * 61))),
          -0.082 + 0.012 * c(j * 79),
          0.0017,
          0.0011,
        )
    }
    blush(0, -0.093, 0.055, 0.041, '#f77c705e')
    blush(0, -0.133, 0.033, 0.02, '#ba69564d')
    // Rose watercolour at the centre of the lips and a fine upward smile.
    blush(0, -0.157, 0.081, 0.024, '#f77d899b')
    blush(0, -0.167, 0.043, 0.012, '#e9747b86')
    a.fillStyle = '#9f4b52'
    a.beginPath()
    a.moveTo(-0.062, -0.147)
    a.bezierCurveTo(-0.039, -0.155, -0.016, -0.153, 0, -0.155)
    a.quadraticCurveTo(0.039, -0.155, 0.061, -0.144)
    a.bezierCurveTo(0.037, -0.161, -0.031, -0.171, -0.062, -0.147)
    a.fill()
    a.fillStyle = '#fff3e7'
    a.beginPath()
    a.moveTo(-0.034, -0.155)
    a.quadraticCurveTo(0, -0.158, 0.039, -0.152)
    a.quadraticCurveTo(0.005, -0.163, -0.034, -0.155)
    a.fill()
    blush(-0.008, -0.166, 0.021, 0.005, '#fff6e2ef')
    blush(0.004, -0.096, 0.013, 0.008, '#fffbe8ff')
    blush(-0.008, -0.106, 0.011, 0.005, '#af5c52ae')
    blush(0, -0.215, 0.066, 0.023, '#ffefe0a5')
  })
}

function eyeMap(side) {
  return texture(576, 384, (a) => {
    a.scale(1.5, 1.5)
    function path(d, col) {
      a.fillStyle = col
      a.fill(new Path2D(d))
    }
    function shine(x, y, r) {
      a.fillStyle = '#fffef5'
      a.beginPath()
      for (let j = 0; j <= 8; j++) {
        const q = j % 2 ? r * 0.25 : r
        a.lineTo(x + 0.72 * q * s((j * pi) / 4), y - q * c((j * pi) / 4))
      }
      a.fill()
    }
    const lid = 'M18 157 C52 48 219 9 336 87 Q316 165 235 194 Q109 238 18 157'
    a.save()
    a.clip(new Path2D(lid))
    const white = a.createLinearGradient(0, 49, 0, 205)
    white.addColorStop(0, '#a391af')
    white.addColorStop(0.52, '#f9f2f5')
    white.addColorStop(1, '#fff7ed')
    a.fillStyle = white
    a.fillRect(0, 0, 384, 256)
    const x = 171
    oval(a, '#252036', x, 117, 95, 101)
    const iris = a.createLinearGradient(0, 50, 0, 218)
    ;['#1b1225', '#392031', '#633d36', '#b07550', '#f6d69d'].forEach((col, i) =>
      iris.addColorStop(i / 4, col),
    )
    oval(a, iris, x, 115, 85, 96)
    for (let j = 0; j < 52; j++) {
      let u = j * 0.124,
        q = 62 + 8 * s(9 * j)
      a.strokeStyle = j % 3 ? '#b8fcfd60' : '#3e5e9a80'
      a.lineWidth = (j % 4) + 1
      a.beginPath()
      a.moveTo(x + q * c(u), 116 + q * s(u))
      a.lineTo(x + 81 * c(u), 116 + 89 * s(u))
      a.stroke()
    }
    oval(a, '#18213c', x, 102, 48, 69)
    oval(a, '#161328', x, 80, 40, 47)
    oval(a, '#5185a6', x, 163, 26, 10)
    const shade = a.createLinearGradient(0, 68, 0, 122)
    shade.addColorStop(0, '#23152eaa')
    shade.addColorStop(1, '#26193000')
    a.fillStyle = shade
    a.fillRect(0, 0, 384, 125)
    oval(a, '#ffe9ee', x - side * 47, 80, 21, 19)
    oval(a, '#ffffff', x - side * 45, 78, 15, 14)
    oval(a, '#fffbef', x - side * 13, 66, 8, 7)
    shine(x + side * 54, 143, 24)
    oval(a, '#a2edfa', x + side * 42, 88, 10, 6)
    for (let i = 0; i < 5; i++) oval(a, '#e0fffd', x - side * (28 + 9 * i), 184 - i * 5, 3 + (i % 2), 3)
    a.restore()
    const ink = '#322033'
    path(
      'M17 160 C37 62 180 -13 321 59 Q350 70 381 32 Q374 62 349 81 L375 74 Q368 92 338 97 L360 101 L330 112 L305 141 C335 68 209 44 154 62 Q65 74 17 160',
      ink,
    )
    path('M301 60 Q336 63 342 26 Q346 61 322 71 M257 46 Q282 49 289 21 Q292 42 278 52', ink)
    path('M91 202 Q246 229 322 131 Q264 227 91 202', '#744044')
    path('M272 175 L290 190 L281 170 M300 152 L316 164 L307 145 M248 188 L259 201 L254 185', '#763f44')
    path('M44 76 Q132 3 247 26 Q138 11 44 76', '#b16c63')
    oval(a, '#fffdf5', 224, 213, 16, 3)
  })
}
function porcelain() {
  const map = makeup()
  const mat = new T.MeshStandardMaterial({ map, roughness: 0.89 })
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
     float softKey = smoothstep(-.4,.62,dot(normal, normalize(vec3(-.4,.5,.75))));
     float edge = pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
     vec3 tone= mix(vec3(.78,.54,.58),vec3(1.,.927,.919),softKey);
     outgoingLight=mix(diffuseColor.rgb*tone,outgoingLight,.252)+vec3(.09,.041,.016)*edge;
     #include <opaque_fragment>
   `,
    )
  }
  return mat
}
export function portrait(head) {
  const geo = new T.PlaneGeometry(1, 1, compact ? 64 : 96, compact ? 44 : 62)
  const pos = geo.attributes.position,
    uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const a = (uv.getX(i) - 0.5) * 2 * pi,
      y = Math.max(-0.272, uv.getY(i) * 0.606 - 0.282)
    const [w, d, offset] = section(Math.min(y, 0.324))
    const x = w * s(a)
    pos.setXYZ(i, x, y, offset + d * c(a) + (c(a) > 0 ? features(x, y) : 0))
  }
  geo.computeVertexNormals()
  const face = mesh(head, geo, porcelain(), 0, 0, 0)
  const smile = pos.clone()
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i),
      y = pos.getY(i)
    if (pos.getZ(i) > 0.1) smile.setY(i, y + 0.016 * gaussian((Math.abs(x) - 0.051) * 37, (y + 0.15) * 23))
  }
  geo.morphAttributes.position = [smile]
  face.updateMorphTargets()
  const eyes = []
  for (const side of [-1, 1]) {
    const eyeMaterial = new T.MeshBasicMaterial({
      map: eyeMap(side),
      color: '#fffafe',
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
    })
    const eye = group(head, side * 0.099, -0.019, 0)
    eyes.push(eye)
    const geo = new T.PlaneGeometry(1, 1, 16, 6)
    const p = geo.attributes.position,
      uv = geo.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i) - 0.5,
        v = uv.getY(i) - 0.5
      const x = side * u * 0.155,
        y = v * 0.098
      p.setXYZ(i, x, y, surface(x + side * 0.099, y - 0.019) + 0.004 + 0.005 * gaussian(u * 2.7, v * 2.1))
    }
    mesh(eye, geo, eyeMaterial, 0, 0, 0)
    ball(head, '#f5b194', side * 0.229, -0.061, 0.012, 0.033, 0.067, 0.048)
    ball(head, '#efaa56', side * 0.238, -0.121, 0.044, 0.014, 0.019, 0.014)
    ball(head, '#fff0ce', side * 0.238, -0.147, 0.044, 0.016, 0.02, 0.016)
  }
  return (t, walk, look = 0) => {
    face.morphTargetInfluences[0] = look === 1 ? 1 : 0.21 + 0.16 * s(0.89 * t)
    const blink = Math.max(0, 1 - Math.abs((t % 4.17) - 0.15) / 0.126, 1 - Math.abs((t % 7.5) - 3.68) / 0.104)
    for (const eye of eyes)
      eye.scale.y = (look === 2 ? 0.1 : 1) * (1 - 0.94 * blink) * (1 - 0.05 * walk + 0.035 * s(t * 1.7))
  }
}
