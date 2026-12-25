import { kitten } from './kitten.js'
import { filigree } from './scenery.js'
import {
  T,
  pi,
  s,
  c,
  rand,
  mesh,
  group,
  ball,
  box,
  rod,
  cyl,
  star,
  glow,
  sign,
  snow,
  batch,
} from './craft.js'
import { bend } from './seoul.js'
// The audience sees the full street at about one tenth scale. Keep the same
// silhouettes and painted surfaces, with fewer subdivisions on the tiny props.
function miniature(houses) {
  const model = houses.clone()
  const bead = new T.OctahedronGeometry(1),
    sphere = new T.IcosahedronGeometry(1, 0)
  const reduced = new Map()
  model.traverse((m) => {
    if (!m.isInstancedMesh) return
    const g = m.geometry
    if (g.type === 'IcosahedronGeometry') m.geometry = bead
    if (g.type === 'SphereGeometry') m.geometry = sphere
    if (g.type === 'CylinderGeometry' && g.parameters.radialSegments > 6) {
      if (!reduced.has(g)) {
        const { radiusTop, radiusBottom, height, openEnded } = g.parameters
        reduced.set(g, new T.CylinderGeometry(radiusTop, radiusBottom, height, 6, 1, openEnded))
      }
      m.geometry = reduced.get(g)
    }
    if (g.type === 'PlaneGeometry' && g.parameters.widthSegments >= 30) {
      const { widthSegments: w, heightSegments: h } = g.parameters
      const index = []
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i += 2) {
          const k = j * (w + 1) + i,
            next = k + w + 1
          index.push(k, next, k + 2, next, next + 2, k + 2)
        }
      m.geometry = g.clone().setIndex(index)
    }
  })
  return model
}
export function keepsake(parent, street) {
  let g = group(parent, 0, 1.18, -6.23),
    turn = group(g, 0, 0.49, 0),
    base = group(g),
    city = group(turn, 0, 0, 0.58)
  city.scale.set(0.165, 0.187, 0.099)
  city.add(miniature(street.houses))
  for (let i = 1; i < 6; i += 2) {
    let lights = street.strings[i].clone()
    lights.visible = true
    city.add(lights)
  }
  cyl(base, '#5e2630', 0, 0.22, 0, 3.54, 0.56, 3.28, 96)
  for (let y of [0.04, 0.15, 0.43]) cyl(base, '#dfa047', 0, y, 0, 3.59 - y * 0.44, 0.076, 3.59 - y * 0.44, 96)
  cyl(turn, '#dae9ff', 0, -0.013, 0, 3.31, 0.092, 3.3, 96)
  const edgeSnow = group(turn)
  for (let j = 0; j < 68; j++)
    ball(edgeSnow, '#dbe5ff', 3.13 * s(j * 0.0924), 0.024, 3.13 * c(j * 0.0924), 0.185, 0.071, 0.18, 7)
  batch(edgeSnow)
  filigree(base, turn)
  let tower = group(turn, 0.39, 0.032, -2.75)
  cyl(tower, '#edc3b9', 0, 1.36, 0, 0.086, 2.69, 0.048)
  cyl(tower, '!#f5829c', 0, 2.55, 0, 0.177, 0.23, 0.198)
  cyl(tower, '!#ffc698', 0, 2.92, 0, 0.022, 0.66, 0.013)
  glow(tower, 0, 3.25, 0, 0.4)
  batch(base)
  batch(tower)
  const winterCat = kitten(turn)
  winterCat.scale.setScalar(0.45)
  winterCat.position.set(-0.27, 0.048, 2.68)
  let figures = []
  for (let i = 0; i < 5; i++) {
    let m = group(city)
    cyl(m, ['#c92338', '#4d7694', '#fff4c9', '#345441', '#bd6541'][i], 0, 0.69, 0, 0.47, 1.24, 0.286)
    ball(m, '#ffc4a5', 0, 1.57, 0, 0.377)
    ball(m, i === 2 ? '#f9cd78' : '#392332', 0, 1.738, 0, 0.398, 0.297, 0.401)
    figures.push(batch(m))
  }
  let plaque = sign(g, 'For Atrisa — Christmas 2026', 0, 0.271, 3.556, 3.13, 0.37, '#ffcb78', '#592333')
  plaque.material.transparent = true
  const glass = mesh(
    g,
    new T.SphereGeometry(3.66, 72, 48, 0, pi * 2, 0, pi * 0.638),
    new T.ShaderMaterial({
      uniforms: { sweep: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      vertexShader:
        'varying float height;varying vec3 N,V;void main(){height=normal.y;vec4 v=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;V=-v.xyz;gl_Position=projectionMatrix*v;}',
      fragmentShader: `uniform float sweep;
 varying float height; varying vec3 N,V;void main(){
 float edge=mix(-.52,1.13,sweep)-height;
 float reveal=smoothstep(-.052,.035,edge);
 float frost=1.-smoothstep(.0,.026,abs(edge));
 vec3 n=normalize(N),v=normalize(V);float fres=pow(1.-abs(dot(n,v)),3.6);
 float a=pow(max(0.,dot(n,normalize(vec3(-.57,.67,.43)))),100.);
 float b=pow(max(0.,dot(n,normalize(vec3(.8,.32,.49)))),200.);
 vec3 reflection=reflect(-v,n);
 float panel=pow(max(0.,dot(reflection,normalize(vec3(-.84,.49,-.41)))),39.);
 float glint=pow(max(0.,dot(reflection,normalize(vec3(.83,.4,-.54)))),79.);
 gl_FragColor=vec4(vec3(.69,.85,1.)+frost*vec3(.31,.1,0.),reveal*(.012+.52*fres+.52*a+.31*b+.29*panel+.42*glint)+.21*frost);}`,
    }),
    0,
    1.96,
    0,
  )
  let flakes = snow(g, 1100, 6.4, 5.08, 6.4, 0.046)
  flakes.position.y = 0.54
  flakes.material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nif(distance(position,vec3(0.,1.42,0.))>3.56)gl_Position=vec4(3.,3.,3.,1.);',
    )
  }
  let rain = group(parent),
    stars = []
  for (let i = 0; i < 74; i++)
    stars.push(star(rain, rand() * 13 - 6.5, rand() * 10 + 1, -rand() * 8 - 2, 0.04 + rand() * 0.1))
  const falling = new T.InstancedMesh(stars[0].geometry, stars[0].material, stars.length)
  falling.instanceMatrix.setUsage(T.DynamicDrawUsage)
  falling.frustumCulled = false
  rain.clear()
  rain.add(falling)
  const indoor = snow(rain, 1500, 16, 11, 14, 0.054)
  indoor.position.z = -4
  let envelope = group(parent, -0.23, 1.22, -2.24)
  box(envelope, '#fff0bd', 0, 0, 0, 0.56, 0.035, 0.329)
  for (const side of [-1, 1]) rod(envelope, '#be8741', [side * 0.276, 0.02, -0.16], [0, 0.02, 0.035], 0.005)
  cyl(envelope, '#a7102e', 0, 0.033, 0, 0.063, 0.021)
  const seal = star(envelope, 0, 0.045, 0, 0.041)
  seal.rotation.x = -pi / 2
  glow(envelope, 0, 0.07, 0, 0.7, '#ffda88', 0.26)
  return {
    g,
    turn,
    rain,
    glass,
    plaque,
    envelope,
    flakes,
    snowfall(amount) {
      falling.count = Math.floor(amount * stars.length)
      indoor.geometry.setDrawRange(0, Math.floor(amount * 1500))
    },
    tick(dt, t, shake) {
      winterCat.tick(t, 0)
      figures.forEach((f, i) => {
        let z = 18 * s(t * 0.2 + i * 2) - 4
        f.position.set(bend(z) + (i % 2 ? 1 : -1) * 1.24, 0.32 + Math.abs(s(t * 5 + i)) * 0.11, z)
      })
      if (rain.visible) {
        indoor.tick(dt, t)
        stars.forEach((m, i) => {
          m.position.y -= dt * (0.44 + (i % 7) * 0.084)
          if (m.position.y < 1) m.position.y += 9
          m.rotation.y = t * 1.76 + i
          m.rotation.z = t * 0.39 + i
          m.updateMatrix()
          falling.setMatrixAt(i, m.matrix)
        })
        falling.instanceMatrix.needsUpdate = true
      }
      if (flakes.visible) flakes.tick(dt, t, 1 + shake * 8)
    },
  }
}
