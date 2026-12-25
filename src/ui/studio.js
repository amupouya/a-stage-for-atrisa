import { lens } from './lens.js'
import { $ } from './dom.js'
import { locations } from '../memories/writing.js'
import { T } from '../world/craft.js'
export function studio({ camera, renderer, world, hero, progress, freeze, visit, ending }) {
  const screen = document.createElement('section')
  screen.className = 'tools'
  screen.hidden = true
  document.body.append(screen)
  const saved = camera.clone()
  function close() {
    renderer.lens?.dispose()
    renderer.lens = null
    screen.hidden = true
    screen.innerHTML = ''
    document.body.classList.remove('posing')
    camera.copy(saved)
    hero.photo = 0
    hero.look = 0
    freeze(false)
  }
  function menu() {
    screen.innerHTML =
      '<div class="card"><div class="label">Intermission</div><h2>A Stage for Atrisa</h2><button id="continue">Continue</button><button id="memories">Memories</button><button id="settings">Settings</button><button id="photo">Photo Mode</button><button id="home">Return to Main Menu</button></div>'
    $('continue').onclick = close
    $('home').onclick = () => location.reload()
    $('photo').onclick = photo
    $('memories').onclick = () => {
      const places = Object.keys(locations).filter((id) => progress[id])
      screen.innerHTML =
        '<div class="card"><h2>Memories</h2>' +
        places.map((id) => '<button id="go' + id + '">' + locations[id][0] + '</button>').join('') +
        (progress.complete ? '<button id="finish">The snow globe</button>' : '') +
        (!places.length && !progress.complete ? 'Your memories will appear here.' : '') +
        '<button id="back">Back</button></div>'
      for (let id of places)
        $('go' + id).onclick = () => {
          close()
          visit(id)
        }
      if ($('finish'))
        $('finish').onclick = () => {
          close()
          ending()
        }
      $('back').onclick = menu
    }
    $('settings').onclick = () => {
      screen.innerHTML =
        '<div class="card"><h2>Settings</h2>Walk with WASD, arrows or the stick. Tap the ground to move. Tap an action or press E. Hold Shift to run. Drag to look around.<br><button id="audio">Toggle sound</button><button id="motion">Reduced motion · ' +
        (progress.reduce ? 'On' : 'Off') +
        '</button><label>Resolution <select id="quality"><option value="1.45">Fine</option><option value="1">Standard</option><option value=".75">Light</option></select></label><button id="back">Back</button></div>'
      $('quality').value = progress.quality || '1.45'
      $('quality').onchange = () => {
        progress.quality = $('quality').value
        renderer.quality = +progress.quality
        renderer.setPixelRatio(Math.min(devicePixelRatio, +progress.quality))
      }
      $('motion').onclick = () => {
        progress.reduce = !progress.reduce
        document.body.classList.toggle('still', progress.reduce)
        $('motion').textContent = 'Reduced motion · ' + (progress.reduce ? 'On' : 'Off')
      }
      $('audio').onclick = () => $('sound').click()
      $('back').onclick = menu
    }
  }
  function photo() {
    renderer.lens = lens(renderer, world, camera)
    const focus = hero.visible
      ? hero.position.clone().add(new T.Vector3(0, 1.3, 0))
      : new T.Vector3(0, 3, -6.23)
    const offset = saved.position.clone().sub(focus)
    const ranges = [
      ['Orbit', -180, 180, (Math.atan2(offset.x, offset.z) * 180) / Math.PI],
      ['Height', 0.16, 7, saved.position.y],
      ['Distance', 0.85, 13, Math.hypot(offset.x, offset.z)],
      ['Lens', 18, 100, saved.getFocalLength()],
      ['Exposure', 0.45, 1.8, 1],
      ['Focus', 0.3, 18, offset.length()],
      ['Blur', 0, 10, 0],
    ]
    screen.innerHTML =
      '<div class="cameraTools">' +
      ranges
        .map(
          ([k, min, max, v]) =>
            '<label>' +
            k +
            '<input type="range" min="' +
            min +
            '" max="' +
            max +
            '" step=".01" value="' +
            v +
            '"></label>',
        )
        .join('') +
      '<label><input id="frame" type="checkbox"> Postcard</label><button id="pose">Pose</button><button id="expression">Expression</button><button id="hide">Hide</button><button id="capture">Save PNG</button><button id="done">Done</button></div>'
    const inputs = [...screen.querySelectorAll('input[type=range]')]
    function update() {
      const [a, y, d, lens, light, distance, blur] = inputs.map((el) => +el.value)
      camera.position.set(
        focus.x + d * Math.sin((a * Math.PI) / 180),
        y,
        focus.z + d * Math.cos((a * Math.PI) / 180),
      )
      camera.lookAt(focus)
      camera.setFocalLength(lens)
      renderer.lens.set(distance, blur, light)
    }
    inputs.forEach((el) => (el.oninput = update))
    $('expression').onclick = () => {
      hero.look = ((hero.look || 0) + 1) % 3
      hero.tick(0, 2, 0)
    }
    $('pose').onclick = () => {
      hero.photo = (hero.photo + 1) % 3
      hero.tick(0, 2, 0)
    }
    $('capture').onclick = () => {
      const ratio = renderer.getPixelRatio()
      const canvas = document.createElement('canvas'),
        a = canvas.getContext('2d')
      try {
        renderer.setPixelRatio(2560 / Math.max(innerWidth, innerHeight))
        renderer.lens.draw()
        canvas.width = renderer.domElement.width
        canvas.height = renderer.domElement.height
        a.drawImage(renderer.domElement, 0, 0)
        a.filter = 'none'
        if ($('frame').checked) {
          a.strokeStyle = '#ffedcd'
          a.lineWidth = 44
          a.strokeRect(0, 0, canvas.width, canvas.height)
          a.fillStyle = '#ffedcd'
          a.fillRect(0, canvas.height - 130, canvas.width, 130)
          a.fillStyle = '#562637'
          a.textAlign = 'center'
          a.font = '68px Script'
          a.fillText('A winter in Seoul   ·   Atrisa', canvas.width / 2, canvas.height - 49)
        }
        canvas.toBlob((blob) => {
          if (!blob) return
          const link = document.createElement('a')
          link.download = 'Seoul.png'
          link.href = URL.createObjectURL(blob)
          link.click()
          setTimeout(() => URL.revokeObjectURL(link.href), 30000)
        })
      } finally {
        renderer.setPixelRatio(ratio)
      }
    }
    $('hide').onclick = () => {
      screen.firstChild.hidden = true
      screen.onclick = (e) => {
        if (e.target === screen) {
          screen.firstChild.hidden = false
          screen.onclick = null
        }
      }
    }
    $('done').onclick = close
  }
  $('pause').onclick = () => {
    saved.copy(camera)
    freeze(true)
    document.body.classList.add('posing')
    screen.hidden = false
    menu()
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('pause').hidden) {
      if (screen.hidden) $('pause').click()
      else close()
    }
  })
  document.body.classList.toggle('still', !!progress.reduce)
}
