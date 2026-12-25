import { T, pi, s, c, ease, rod, group, mesh, glow } from '../world/craft.js'
import { $, panel } from '../ui/dom.js'
import { paperStar } from '../world/paper.js'
import { key, fx, score } from '../music.js'
const initialAngles = [-3, 4, -2]
const colors = ['#ff947b', '#ffe398', '#a4ccff']
export function createSpotlights(gallery, change) {
  const shine = glow(gallery.g, 0, 2.98, -4.64, 5, '#ffb341', 0)
  const wish = paperStar(gallery.g, 0, 2.98, -5.015, 1.56)
  wish.visible = shine.visible = false
  let reveal = 0
  let fragments = [],
    angles = [...initialAngles],
    selected = 0
  function setupPuzzle() {
    let path = (i, r = 1.56) => [
      s((i * pi) / 5) * r * (i % 2 ? 0.46 : 1),
      c((i * pi) / 5) * r * (i % 2 ? 0.46 : 1),
    ]
    const outline = group(gallery.g, 0, 2.98, 0)
    for (let i = 0; i < 10; i++) rod(outline, '!#a78256', [...path(i), -5.18], [...path(i + 1), -5.18], 0.019)
    for (let i = 0; i < 3; i++) {
      let q = group(gallery.g, 0, 2.98, -5.105 + i * 0.024)
      for (let j = i; j < 10; j += 3) {
        let shape = new T.Shape()
        shape.moveTo(0, 0)
        shape.lineTo(...path(j))
        shape.lineTo(...path(j + 1))
        shape.closePath()
        mesh(
          q,
          new T.ShapeGeometry(shape),
          new T.MeshBasicMaterial({
            color: colors[i],
            side: T.DoubleSide,
            transparent: true,
            opacity: 0.88,
          }),
          0,
          0,
          0,
        )
      }
      q.rotation.z = (angles[i] * pi) / 10
      fragments.push(q)
    }
  }
  function startLights() {
    change('lights')
    score('puzzle')
    panel(
      '<div class="card"><div class="label">The Art of Light</div><p>Turn each beam to fill the gold outline.</p><div id="lightControls">' +
        ['Rose', 'Gold', 'Blue']
          .map(
            (n, i) =>
              '<div><span id="beam' +
              i +
              '">' +
              n +
              '</span><button aria-label="' +
              n +
              ' left">‹</button><button aria-label="' +
              n +
              ' right">›</button></div>',
          )
          .join('') +
        '</div><button id="back" class="small">Step away</button></div>',
      'clear',
    )
    document
      .querySelectorAll('#lightControls button')
      .forEach((el, i) => (el.onclick = () => turn(Math.floor(i / 2), i % 2 ? 1 : -1)))
    $('back').onclick = () => {
      score('gallery')
      change('walk')
    }
    angles.forEach((a, i) => {
      if (!a) lock(i, true)
    })
  }
  function lock(i, silent = false) {
    $('beam' + i).textContent = '✦'
    document.querySelectorAll('#lightControls button').forEach((el, k) => {
      if (Math.floor(k / 2) === i) el.disabled = true
    })
    fragments[i].children.forEach((m) => m.material.color.set('#ffda72'))
    if (!silent) fx('lock' + i)
  }
  function turn(i, dir) {
    if (!angles[i]) return
    let a = (angles[i] += dir)
    if (Math.abs(a) >= 10) angles[i] = -Math.sign(a) * 9
    if (!a) lock(i)
    else key(i * 2)
    if (angles.every((a) => !a)) {
      change('solved')
      reveal = 0.001
    }
  }

  setupPuzzle()
  return {
    open: startLights,
    keyboard(k) {
      if (['1', '2', '3'].includes(k)) selected = Number(k) - 1
      if (k === 'arrowleft' || k === 'arrowright') turn(selected, k === 'arrowright' ? 1 : -1)
    },
    reset() {
      selected = 0
      angles = [...initialAngles]
      fragments.forEach((f, i) => f.children.forEach((m) => m.material.color.set(colors[i])))
      reveal = 0
      wish.visible = shine.visible = false
      gallery.lampGlow.intensity = 9
    },
    update(dt) {
      if (reveal > 0 && reveal < 2.6) {
        if (reveal < 0.44 && reveal + dt >= 0.44) fx('star')
        reveal += dt
        const rise = ease((reveal - 0.32) / 0.88)
        const pulse = s(pi * ease((reveal - 0.33) / 1.77))
        wish.visible = shine.visible = rise > 0
        wish.scale.setScalar(1.56 * rise)
        shine.material.opacity = 0.4 * rise + 0.55 * pulse
        shine.scale.setScalar(4.5 + 3 * pulse)
        gallery.lampGlow.intensity = 9 - 7 * rise + 7 * pulse
      }
      fragments.forEach(
        (q, i) => (q.rotation.z += ((angles[i] * pi) / 10 - q.rotation.z) * (1 - Math.exp(-dt * 11))),
      )
    },
  }
}
