import { T, pi, s, c, vec, mesh, group, star, ball, texture, compact } from './craft.js'

function silk() {
  // Thin inked edges and broad bands of reflected sky follow the lock UVs.
  const map = texture(512, 512, (a, w, h) => {
    const g = a.createLinearGradient(0, 0, 0, h)
    ;[
      [0, '#a2522d'],
      [0.12, '#e7a74f'],
      [0.3, '#ffdb85'],
      [0.5, '#e9a34a'],
      [0.7, '#ffd57f'],
      [0.98, '#ffe9a8'],
    ].forEach(([t, color]) => g.addColorStop(t, color))
    a.fillStyle = g
    a.fillRect(0, 0, w, h)
    for (let i = 0; i < 512; i++) {
      const y = 125 + 11 * s(i * 0.032) + 4 * s(i * 0.162)
      a.fillStyle = '#fffadee5'
      a.fillRect(i, y, 1, 19 + 7 * c(i * 0.081))
      a.fillStyle = '#fffee0be'
      a.fillRect(i, y + 25, 1, 3)
      a.fillStyle = '#fffae043'
      a.fillRect(i, 335 + 14 * c(i * 0.047), 1, 24)
    }
    for (let j = 0; j < 68; j++) {
      a.strokeStyle = j % 3 ? '#fffbd549' : '#b5622a49'
      a.lineWidth = (j % 4) + 0.7
      let x = 512 * Math.abs(s(297 * j))
      a.beginPath()
      a.moveTo(x, 0)
      a.quadraticCurveTo(x + 19 * c(j), 240, x + 7 * s(j), 512)
      a.stroke()
    }
  })
  map.wrapS = T.RepeatWrapping
  return new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.72, vertexColors: true })
}
function cel(material, wind) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
     vec3 V=normalize(vViewPosition);
     float nL=dot(normal,normalize(vec3(-.25,.78,.56)));
     float silhouette=abs(dot(normal,V));
     vec3 warm=mix(vec3(.57,.36,.33),vec3(.94,.88,.86),smoothstep(.06,.22,nL));
     float glint=smoothstep(.72,.86,nL);
     float shineBand=smoothstep(.72,.79,nL)*(1.-smoothstep(.88,.94,nL));
     vec3 hair=diffuseColor.rgb*warm+vec3(.084,.071,.036)*glint+vec3(.117,.09,.045)*shineBand;
     float ink=smoothstep(.05,.52,silhouette);
     outgoingLight=mix(mix(hair*vec3(.54,.36,.29),hair,ink),outgoingLight,.39);
     #include <opaque_fragment>
   `,
    )
    if (!wind) return
    shader.uniforms.breeze = wind
    shader.vertexShader =
      'uniform vec2 breeze;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      float u = smoothstep(.01,.87,-position.y);
      float swing = sin(2.4*breeze.x - u*4. + position.x*8.);
      transformed.x += swing*u*(.024+.036*breeze.y);
      transformed.z += u*.031*sin(3.2*breeze.x - u*6. + position.x*12.);
   `,
      )
  }
  material.customProgramCacheKey = () => (wind ? 'silk-motion' : 'silk')
  return material
}
// Bundles have elliptical sections and taper to a point. Share a buffer for
// all the waves that move together so the strand count doesn't multiply draws.
function tresses(parent, material) {
  const positions = [],
    indices = [],
    uv = [],
    colors = []
  return {
    add(points, width, thickness, color, tilt = 0, steps = 22) {
      if (compact) steps = Math.ceil(steps * 0.68)
      const curve = new T.CatmullRomCurve3(points.map((point) => vec(...point)))
      const n = compact ? 7 : 10,
        base = positions.length / 3,
        shade = new T.Color(color)
      let axis = vec(c(tilt), 0, s(tilt))
      for (let i = 0; i <= steps; i++) {
        const u = i / steps,
          tangent = curve.getTangent(u),
          center = curve.getPoint(u)
        axis.addScaledVector(tangent, -axis.dot(tangent)).normalize()
        const normal = vec().crossVectors(tangent, axis).normalize()
        const taper = 0.004 + 0.996 * (0.22 + 0.78 * Math.min(1, u * 7)) * (1 - u ** 4.2) ** 0.99
        for (let j = 0; j <= n; j++) {
          const a = (j * 2 * pi) / n + 0.37 * s(5 * u + tilt)
          const k = base + i * (n + 1) + j
          const v = center
            .clone()
            .addScaledVector(axis, width * c(a) * taper)
            .addScaledVector(normal, thickness * s(a) * taper)
          positions.push(v.x, v.y, v.z)
          uv.push((j / n) * 0.69, 1 - u)
          colors.push(...shade.toArray())
          if (i * j) indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
        }
      }
    },
    finish() {
      const geo = new T.BufferGeometry()
      for (const [key, data, size] of [
        ['position', positions, 3],
        ['uv', uv, 2],
        ['color', colors, 3],
      ])
        geo.setAttribute(key, new T.Float32BufferAttribute(data, size))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      return mesh(parent, geo, material, 0, 0, 0)
    },
  }
}
function fringe(locks) {
  // A diagonal part flows into an asymmetrical fan. Each tip has its own length.
  const strands = [
    [-0.125, -0.228, -0.21, -0.218, -0.148, 0.051],
    [-0.137, -0.204, -0.172, -0.216, -0.034, 0.046],
    [-0.113, -0.161, -0.166, -0.191, 0.046, 0.047],
    [-0.084, -0.127, -0.119, -0.161, 0.091, 0.029],
    [-0.088, -0.106, -0.05, -0.076, 0.046, 0.033],
    [-0.093, -0.064, -0.037, 0.033, 0.02, 0.034],
    [-0.087, -0.048, -0.011, 0.089, 0.073, 0.047],
    [-0.079, 0.001, 0.019, 0.158, 0.037, 0.054],
    [-0.063, 0.01, 0.071, 0.187, -0.019, 0.051],
    [-0.051, 0.078, 0.152, 0.212, -0.068, 0.056],
    [0.047, 0.147, 0.206, 0.217, -0.185, 0.044],
  ]
  for (const [root, b, d, tip, end, width] of strands) {
    const path = []
    for (let i = 0; i <= 12; i++) {
      const u = i / 12,
        v = 1 - u
      const x = root * v ** 3 + 3 * b * v * v * u + 3 * d * v * u * u + tip * u ** 3
      const y = 0.326 * v + end * u + 0.045 * s(pi * u)
      const z = -0.009 + 0.289 * Math.sqrt(Math.max(0.12, 1 - (x / 0.295) ** 2 - ((y - 0.056) / 0.349) ** 2))
      path.push([x, y, z + 0.032 * s(pi * u) - 0.062 * v ** 5 + (Math.abs(tip) > 0.203 ? 0.052 * u ** 3 : 0)])
    }
    locks.add(path, width, 0.016, tip > 0 ? '#fff6d8' : '#ffedcd', -b * 1.6, 20)
    if (Math.abs(tip) < 0.205)
      locks.add(
        path.map(([x, y, z], i) => [x + width * 0.73, y - (0.026 * i) / 12, z + 0.007]),
        0.007,
        0.004,
        '#fff9e2',
        0,
        17,
      )
  }
}
function braids(locks) {
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const path = []
      for (let j = 0; j <= 32; j++) {
        const u = j / 32,
          a = 1.43 - u * 1.37,
          phase = 27 * u + (k * 2 * pi) / 3
        const radius = 0.237 + 0.027 * c(phase) + 0.119 * u
        path.push([side * s(a) * radius, 0.123 - 0.254 * u + 0.029 * s(phase), -0.018 - radius * c(a)])
      }
      locks.add(path, 0.033, 0.026, ['#ffe0ab', '#fff7d1', '#ffe5b6'][k], side * 0.99, 40)
    }
  }
}
export function blonde(head) {
  const mat = cel(silk())
  const cap = new T.SphereGeometry(1, 48, 25)
  const pos = cap.attributes.position,
    uv = cap.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const a = uv.getX(i) * 2 * pi
    const v = (1 - uv.getY(i)) * (1.88 - 0.75 * c(a) + 0.11 * c(a * 2))
    pos.setXYZ(i, 0.269 * s(v) * s(a), 0.045 + 0.31 * c(v), -0.022 + 0.262 * s(v) * c(a))
    uv.setXY(i, (a / pi) * 2.7, uv.getY(i))
  }
  cap.computeVertexNormals()
  const base = mat.clone()
  base.vertexColors = false
  base.color.set('#e5c290')
  mesh(head, cap, cel(base), 0, 0, 0)
  const fixed = tresses(head, mat)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const t = j / 7
      fixed.add(
        [
          [-0.036, 0.261 + 0.097 * t, 0.17 - 0.23 * t],
          [side * 0.078 - 0.019, 0.29 + 0.053 * t, 0.183 - 0.199 * t],
          [side * (0.167 + 0.051 * t), 0.211 + 0.063 * t, 0.186 - 0.191 * t],
          [side * (0.214 + 0.058 * t), 0.111 + 0.046 * t, 0.157 - 0.238 * t],
          [side * (0.238 + 0.018 * t), -0.011, 0.114 - 0.246 * t],
          [side * 0.213, -0.145, -0.057 - 0.149 * t],
          [side * 0.089, -0.208, -0.259],
        ],
        0.064,
        0.037,
        j % 3 === 0 ? '#ffe9b6' : '#fff7dd',
        side * (1.4 - t * 0.43),
      )
    }
    for (let j = 0; j < 7; j++) {
      const a = (j + 0.21) * 0.219 * side
      const X = s(a),
        Z = c(a)
      fixed.add(
        [
          [-0.034, 0.341, -0.05],
          [X * 0.126, 0.32, -0.027 - 0.151 * Z],
          [X * 0.236, 0.22, -0.032 - 0.234 * Z],
          [X * 0.262, 0.073, -0.026 - 0.269 * Z],
          [X * 0.222, -0.021, -0.088 - 0.201 * Z],
          [X * 0.087, -0.147, -0.28],
          [X * 0.064, -0.237, -0.297],
        ],
        0.068,
        0.037,
        j % 3 ? '#fff5d5' : '#eec988',
        a,
      )
    }
  }
  braids(fixed)
  for (const side of [-1, 1]) {
    fixed.add(
      [
        [-0.087, 0.288, 0.171],
        [side * 0.044, 0.353, 0.089],
        [side * 0.218, 0.3, 0.06],
        [side * 0.282, 0.131, 0.101],
      ],
      0.006,
      0.005,
      '#fff6bb',
      1.22,
      17,
    )
    fixed.add(
      [
        [side * 0.166, 0.229, 0.173],
        [side * 0.206, 0.144, 0.186],
        [side * 0.226, 0.024, 0.169],
        [side * 0.195, -0.121, 0.186],
      ],
      0.008,
      0.005,
      '#fff9c1',
      0.76,
      14,
    )
  }
  fringe(fixed)
  fixed.finish()
  const lengths = group(head, 0, -0.074, -0.187)
  const waves = tresses(lengths, mat)
  for (let j = -9; j <= 9; j++) {
    const x = j / 9,
      k = Math.abs(x)
    const path = []
    for (let i = 0; i <= 10; i++) {
      const u = i / 10
      path.push([
        x * (0.187 + 0.146 * s(2.51 * u)) + 0.088 * s(12.81 * u + 0.45 * j) * u,
        0.167 - u * (1.147 - 0.22 * k + 0.066 * s(j * 7.9)),
        -0.036 +
          0.084 * Math.exp(-32 * u * u) -
          0.108 * s(u * 1.98) +
          0.143 * k * k +
          0.039 * c(10 * u + j * 0.47) +
          0.023 * s(j * 9),
      ])
    }
    waves.add(
      path,
      0.059,
      0.046,
      ['#ffecc5', '#fffcf4', '#ffe29f', '#ffefcc'][(j + 9) % 4],
      x * 0.68,
      compact ? 17 : 28,
    )
  }
  for (const i of [-1, 1]) {
    for (const j of [0, 1, 2]) {
      const d = j * 0.014
      waves.add(
        [
          [i * 0.147, 0.313, 0.264 - d],
          [i * 0.192, 0.212, 0.373 - d],
          [i * (0.202 + d), 0.047, 0.361 - d],
          [i * (0.212 + d), -0.078, 0.388 - d],
          [i * (0.252 + d), -0.216, 0.424 - d],
          [i * (0.184 + d), -0.361, 0.468],
          [i * (0.24 + d), -0.533 - 0.043 * j, 0.431],
        ],
        j ? 0.024 : 0.046,
        j ? 0.012 : 0.016,
        j ? '#ffe3ab' : '#fffcec',
        i * 0.36,
      )
    }
  }
  for (const side of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      waves.add(
        [
          [side * 0.201, 0.168, 0.346],
          [side * (0.205 + 0.017 * k), 0.054, 0.388],
          [side * (0.201 + 0.01 * k), -0.105, 0.408],
          [side * (0.224 + 0.07 * k), -0.226, 0.446],
          [side * (0.156 + 0.119 * k), -0.394, 0.482],
          [side * (0.201 + 0.058 * k), -0.486, 0.484],
        ],
        0.008,
        0.005,
        '#fff6ca',
        side * 0.4,
        19,
      )
    }
  }
  // The pin echoes the gold paper stars. Give the long waves a delayed bend
  // from root to tip while keeping the tie and hairline anchored to the head.
  const pin = group(head, -0.207, 0.128, 0.26)
  pin.rotation.set(-0.19, -0.64, 0.23)
  star(pin, 0, 0, -0.006, 0.049, '#942239')
  star(pin, 0, 0, 0.002, 0.039, '!#fff0a5')
  star(pin, -0.043, -0.043, 0, 0.02, '!#fff4c9')
  ball(pin, '#ffefd2', 0.032, 0.035, 0, 0.009)
  const locks = waves.finish()
  const breeze = { value: new T.Vector2() }
  locks.material = cel(mat.clone(), breeze)
  return {
    lengths,
    animate(t, walk) {
      breeze.value.set(t, walk)
    },
  }
}
