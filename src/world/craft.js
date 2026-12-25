import * as T from '../../assets/three.module.min.js'
import { RoundedBoxGeometry } from '../../assets/RoundedBoxGeometry.js'
export { T }
export const pi = Math.PI,
  s = Math.sin,
  c = Math.cos,
  vec = (...a) => new T.Vector3(...a),
  clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)),
  ease = (n) => ((n = clamp(n)), n * n * (3 - 2 * n))
export const compact = matchMedia('(pointer:coarse), (max-width: 700px)').matches
let seed = 20261225
export function rand() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export function place(p, m, x = 0, y = 0, z = 0) {
  p.add(m)
  m.position.set(x, y, z)
  return m
}
export const group = (p, ...v) => place(p, new T.Group(), ...v)
const mats = new Map(),
  geos = new Map()
function geo(key, f) {
  if (!geos.has(key)) geos.set(key, f())
  return geos.get(key)
}
function mat(col) {
  if (col.isMaterial) return col
  if (!mats.has(col))
    mats.set(
      col,
      String(col).startsWith('!')
        ? new T.MeshBasicMaterial({ color: col.slice(1) })
        : new T.MeshStandardMaterial({ color: col, roughness: 0.72 }),
    )
  return mats.get(col)
}
export function mesh(p, g, col, x, y, z, w = 1, h = 1, d = 1) {
  let m = place(p, new T.Mesh(g, mat(col)), x, y, z)
  m.scale.set(w, h, d)
  return m
}
export const box = (p, col, x, y, z, w, h, d, r = 0) =>
  r
    ? mesh(
        p,
        geo([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r)),
        col,
        x,
        y,
        z,
      )
    : mesh(
        p,
        geo('b', () => new T.BoxGeometry()),
        col,
        x,
        y,
        z,
        w,
        h,
        d,
      )
export const ball = (p, col, x, y, z, w, h = w, d = w, n = 12) =>
  mesh(
    p,
    geo('o' + n + (w < 0.082 ? 'small' : ''), () =>
      n <= 8
        ? compact || w < 0.082
          ? new T.OctahedronGeometry(1)
          : new T.IcosahedronGeometry(1, 0)
        : new T.SphereGeometry(1, n, Math.max(5, n * 0.68)),
    ),
    col,
    x,
    y,
    z,
    w,
    h,
    d,
  )
export const cyl = (p, col, x, y, z, r, h, top = r, n = 16) =>
  mesh(
    p,
    geo('c' + [n, +(top / r).toFixed(3)], () => new T.CylinderGeometry(top / r, 1, 1, n)),
    col,
    x,
    y,
    z,
    r,
    h,
    r,
  )
export function rod(p, col, a, b, r = 0.025, n = 8) {
  let v = vec(...b).sub(vec(...a)),
    sides = compact ? Math.min(n, 6) : n,
    m = mesh(
      p,
      geo('rod' + sides, () => new T.CylinderGeometry(1, 1, 1, sides, 1, true)),
      col,
      ...vec(...a)
        .addScaledVector(v, 0.5)
        .toArray(),
      r,
      v.length(),
      r,
    )
  m.quaternion.setFromUnitVectors(vec(0, 1, 0), v.normalize())
  return m
}
export function line(p, col, points, r = 0.025) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((a) => vec(...a))),
      Math.min(32, points.length * 2),
      r,
      5,
      false,
    ),
    col,
    0,
    0,
    0,
  )
}
export function ring(p, col, x, y, z, r, t) {
  return mesh(
    p,
    geo('r' + t / r, () => new T.TorusGeometry(1, t / r, 5, 21)),
    col,
    x,
    y,
    z,
    r,
    r,
    r,
  )
}
export function star(p, x, y, z, r, col = '!#ffe79b') {
  let m = mesh(
    p,
    geo('star', () => {
      let sh = new T.Shape()
      for (let i = 0; i < 10; i++) {
        let a = (i * pi) / 5,
          q = i % 2 ? 0.46 : 1
        sh[i ? 'lineTo' : 'moveTo'](s(a) * q, c(a) * q)
      }
      sh.closePath()
      return new T.ExtrudeGeometry(sh, {
        depth: 0.1,
        bevelThickness: 0.05,
        bevelSize: 0.025,
        bevelSegments: 1,
      })
    }),
    col,
    x,
    y,
    z,
    r,
    r,
    r,
  )
  return m
}
export function texture(w, h, paint) {
  const cn = document.createElement('canvas')
  cn.width = w
  cn.height = h
  paint(cn.getContext('2d'), w, h)
  let t = new T.CanvasTexture(cn)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function flat(p, map, x, y, z, w, h, opacity = 1) {
  return mesh(
    p,
    geo('flat', () => new T.PlaneGeometry()),
    new T.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false }),
    x,
    y,
    z,
    w,
    h,
    1,
  )
}
export function sign(p, txt, x, y, z, w, h, bg = '#5b1d32', fg = '#ffdfa3', vertical = false) {
  let map = texture(vertical ? 160 : 768, vertical ? 480 : Math.ceil((768 * h) / w), (a, W, H) => {
    a.fillStyle = bg
    a.fillRect(0, 0, W, H)
    a.strokeStyle = fg
    a.lineWidth = 3
    a.strokeRect(7, 7, W - 14, H - 14)
    a.fillStyle = fg
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.shadowBlur = fg.startsWith('#ff') ? 5 : 0
    a.shadowColor = fg
    a.font =
      (vertical ? Math.min(105, 400 / txt.length) : Math.min(H * 0.61, 1190 / txt.length)) +
      'px Korea, Caps, serif'
    if (vertical) [...txt].forEach((l, i) => a.fillText(l, W / 2, (H * (i + 0.54)) / txt.length))
    else a.fillText(txt, W / 2, H * 0.54, W * 0.93)
  })
  let m = flat(p, map, x, y, z, w, h)
  m.material.transparent = false
  m.material.depthWrite = true
  return m
}
function radial(stops) {
  return texture(96, 96, (a) => {
    let g = a.createRadialGradient(48, 48, 0, 48, 48, 48)
    stops.forEach(([n, k]) => g.addColorStop(n, 'rgba(255,255,255,' + k + ')'))
    a.fillStyle = g
    a.fillRect(0, 0, 96, 96)
  })
}
export const halo = radial([
    [0, 1],
    [0.12, 0.59],
    [0.34, 0.19],
    [0.67, 0.054],
    [1, 0],
  ]),
  soft = radial([
    [0, 1],
    [0.3, 0.8],
    [1, 0],
  ])
export function glow(p, x, y, z, r, color = '#ff9b46', opacity = 0.5) {
  let m = place(
    p,
    new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
    x,
    y,
    z,
  )
  m.scale.setScalar(r)
  return m
}
export function pool(p, x, y, z, w, d, color = '#22183e', opacity = 0.65, add = false) {
  let m = flat(p, soft, x, y, z, w, d, opacity)
  m.rotation.x = -pi / 2
  m.material.color.set(color)
  m.userData.contact = true
  if (add) m.material.blending = T.AdditiveBlending
  return m
}
export function lamp(p, x, y, z, color, power, reach) {
  return place(p, new T.PointLight(color, power, reach, 1.6), x, y, z)
}
// Combine repeated geometry and retain unique textures and movable parts.
export function batch(root) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map()
  // Bake fixed lamp halos into camera-facing quads, with a small depth bias
  // so the light extends past the bulb instead of disappearing inside it.
  const halos = []
  root.traverse((m) => {
    if (m.isSprite && m.material.map === halo) halos.push(m)
  })
  if (halos.length > 1) {
    let positions = [],
      uv = [],
      colors = [],
      radii = [],
      indices = []
    halos.forEach((m, i) => {
      let matrix = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld),
        pos = vec().setFromMatrixPosition(matrix),
        size = vec().setFromMatrixScale(matrix)
      for (let j = 0; j < 4; j++) {
        positions.push(...pos.toArray())
        uv.push(j % 2, j >> 1)
        colors.push(...m.material.color.toArray(), m.material.opacity)
        radii.push((size.x + size.y) * 0.5)
      }
      let k = 4 * i
      indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3)
      m.removeFromParent()
    })
    let buf = new T.BufferGeometry()
    for (let [key, data, n] of [
      ['position', positions, 3],
      ['uv', uv, 2],
      ['tint', colors, 4],
      ['radius', radii, 1],
    ])
      buf.setAttribute(key, new T.Float32BufferAttribute(data, n))
    buf.setIndex(indices)
    mesh(
      root,
      buf,
      new T.ShaderMaterial({
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        vertexShader: `attribute vec4 tint;attribute float radius;varying vec4 col;varying vec2 coord;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);float w=radius*length(modelViewMatrix[0].xyz);
 p.xy+=(uv-.5)*w;p.z+=w*.149;gl_Position=projectionMatrix*p;col=tint;coord=uv;}`,
        fragmentShader: `varying vec4 col;varying vec2 coord;void main(){float r=length(coord-.5)*2.;gl_FragColor=vec4(col.rgb,col.a*pow(max(0.,1.-r),4.));}`,
      }),
      0,
      0,
      0,
    )
  }
  root.traverse((m) => {
    if (!m.isMesh || m.isInstancedMesh || (m.material.transparent && !m.userData.contact)) return
    const k =
      m.geometry.uuid +
      m.material.type +
      (m.material.map?.uuid ?? '') +
      ':' +
      m.material.opacity +
      ':' +
      m.material.blending
    if (!sets.has(k)) sets.set(k, [])
    sets.get(k).push(m)
  })
  // Sweep individual curves into one indexed, vertex-coloured draw per finish.
  const curves = new Map()
  for (const [key, items] of sets) {
    const m = items[0]
    if (m.geometry.type !== 'TubeGeometry') continue
    const type = m.material.type
    if (!curves.has(type)) curves.set(type, [])
    curves.get(type).push(...items)
    sets.delete(key)
  }
  for (const items of curves.values()) {
    const points = [],
      normals = [],
      colors = [],
      indices = []
    for (const m of items) {
      const offset = points.length / 3,
        geo = m.geometry.clone()
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))
      points.push(...geo.attributes.position.array)
      normals.push(...geo.attributes.normal.array)
      for (let j = 0; j < geo.attributes.position.count; j++) colors.push(...m.material.color.toArray())
      for (let i of geo.index.array) indices.push(i + offset)
      m.removeFromParent()
    }
    const geo = new T.BufferGeometry(),
      material = items[0].material.clone()
    material.vertexColors = true
    material.color.set(0xffffff)
    for (const [name, values] of [
      ['position', points],
      ['normal', normals],
      ['color', colors],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(values, 3))
    geo.setIndex(indices)
    mesh(root, geo, material, 0, 0, 0)
  }
  for (let ms of sets.values()) {
    if (ms.length < 2) continue
    let material = ms[0].material.clone()
    material.color.set(0xffffff)
    let inst = new T.InstancedMesh(ms[0].geometry, material, ms.length)
    ms.forEach((m, i) => {
      inst.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))
      inst.setColorAt(i, m.material.color)
      m.removeFromParent()
    })
    root.add(inst)
  }
  // Most former prop pivots are empty once their instances are baked.
  const groups = []
  root.traverse((m) => {
    if (m.isGroup && m !== root) groups.push(m)
  })
  for (const g of groups.reverse()) if (!g.children.length) g.removeFromParent()
  return root
}
export function snow(p, n, w, h, d, size) {
  const xyz = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) xyz.set([(rand() - 0.5) * w, rand() * h, (rand() - 0.5) * d], 3 * i)
  let geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(xyz, 3))
  let m = place(
    p,
    new T.Points(
      geo,
      new T.PointsMaterial({
        map: soft,
        color: 0xfffaff,
        transparent: true,
        opacity: 0.85,
        size,
        depthWrite: false,
      }),
    ),
  )
  m.frustumCulled = false
  m.tick = (dt, t, speed = 1) => {
    for (let i = 0; i < xyz.length; i += 3) {
      xyz[i] += (s(t + i) * 0.3 + 0.12) * dt
      xyz[i + 1] -= (0.35 + (i % 7) * 0.115) * dt * speed
      if (xyz[i + 1] < 0) xyz[i + 1] += h
      if (xyz[i] > w / 2) xyz[i] -= w
    }
    geo.attributes.position.needsUpdate = true
  }
  return m
}
