import { T, mesh, group, ball, cyl, ring, sign } from './craft.js'
// Fixed Blender export contract for tools/porcelain.py. No extra glTF runtime.
let pieces
export async function prepareCup() {
  const buffer = await (await fetch('assets/porcelain.glb')).arrayBuffer()
  const length = new DataView(buffer).getUint32(12, true)
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, length)))
  function attribute(id, width) {
    const a = doc.accessors[id],
      view = doc.bufferViews[a.bufferView]
    const Type =
      a.componentType === 5126 ? Float32Array : a.componentType === 5123 ? Uint16Array : Uint32Array
    return new T.BufferAttribute(
      new Type(buffer, 28 + length + view.byteOffset + (a.byteOffset || 0), a.count * width),
      width,
    )
  }
  pieces = doc.meshes[0].primitives.map(({ attributes, indices, material }) => {
    const geo = new T.BufferGeometry()
    geo.setIndex(attribute(indices, 1))
    geo.setAttribute('position', attribute(attributes.POSITION, 3))
    geo.setAttribute('normal', attribute(attributes.NORMAL, 3))
    geo.setAttribute('uv', attribute(attributes.TEXCOORD_0, 2))
    const m = doc.materials[material].pbrMetallicRoughness
    return [
      geo,
      new T.MeshStandardMaterial({
        color: new T.Color().fromArray(m.baseColorFactor),
        roughness: m.roughnessFactor,
        metalness: m.metallicFactor,
      }),
    ]
  })
}
export function latte(p, x, z) {
  const g = group(p, x, 1.097, z)
  g.scale.setScalar(1.16)
  for (const [geo, mat] of pieces) mesh(g, geo, mat, 0, 0, 0)
  cyl(g, '#ac6742', 0, 0.139, 0, 0.108, 0.008)
  ring(g, '#ffded0', 0.126, 0.076, 0, 0.046, 0.014)
  sign(g, 'Atrisa', 0, 0.079, 0.114, 0.116, 0.048, '#ffe9db', '#733829')
  for (let d of [-1, 1])
    for (let f of [-1, 1])
      ball(g, '#ffebc1', 0.032 * d, 0.144, 0.026 * f, 0.026, 0.004, f > 0 ? 0.025 : 0.043).rotation.y =
        -d * f * 0.54
}
