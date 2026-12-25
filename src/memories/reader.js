import { $, panel } from '../ui/dom.js'
import { fx } from '../music.js'
import { printHTML } from './art.js'
import { novels, locations, press, manuscript, caption, dedication, postcard } from './writing.js'
import { wingMap } from '../world/butterfly.js'
let imageURL
export function wings() {
  const url = (imageURL ??= wingMap().image.toDataURL())
  return '<span class="wings"><img src="' + url + '"><img src="' + url + '"></span>'
}
export function archive(name, close, save, progress) {
  let i = 0,
    books = name === 'books',
    arcade = name === 'hours',
    kind = books ? 'novels' : name
  function display() {
    const [title, blurb, story] = novels[i]
    panel(
      '<div class="archive"><div class="label">' +
        locations[name][0] +
        '　·　Atrisa Ghafari</div><div class="print">' +
        (books
          ? '<div id="volume"><div>' +
            printHTML(kind, i) +
            '</div><aside>' +
            title +
            '　·　Atrisa Ghafari</aside><article>' +
            blurb +
            '</article></div>'
          : printHTML(kind, i) + (i === 0 && !arcade ? wings() : '')) +
        '</div>' +
        (name === 'photos' && !i ? '<div class="inscription">' + caption + '</div>' : '') +
        '<div><button id="prev">‹</button>' +
        (books
          ? '<button id="spin">Turn over</button><button id="read">Open book</button>'
          : arcade
            ? '<button id="drive">Drive</button>'
            : '<button id="zoom">View print</button>') +
        '<button id="later">›</button></div>' +
        (books ? '<button id="type">Typewriter</button><button id="press">Newspaper</button>' : '') +
        (arcade && progress.race ? '<button id="post">Postcard</button>' : '') +
        '<button id="close">Put back</button></div>',
      'collection',
    )
    $('close').onclick = close
    for (let d of [-1, 1])
      $(d === 1 ? 'later' : 'prev').onclick = () => {
        i = (i + d + (books ? 9 : 6)) % (books ? 9 : 6)
        fx('paper')
        display()
      }
    function read(body, header = '') {
      fx('paper')
      panel(
        '<article class="card paper folio"><h2>' +
          header +
          '</h2>' +
          body +
          '<br><button class="jewel" id="back">Close</button></article>',
      )
      $('back').onclick = display
    }
    if (books) {
      let angle = 0,
        x
      const book = $('volume')
      function turn(a) {
        angle = a
        book.style.transform = 'rotateY(' + angle + 'deg)'
      }
      book.onpointerdown = (e) => {
        x = e.clientX
        book.setPointerCapture(e.pointerId)
      }
      book.onpointermove = (e) => {
        if (book.hasPointerCapture(e.pointerId)) {
          turn(angle + e.clientX - x)
          x = e.clientX
        }
      }
      $('spin').onclick = () => turn(Math.round(angle / 180) * 180 + 180)
      $('read').onclick = () =>
        read(
          (i === 8
            ? '<div class="inscription"><span class="bookmark">' +
              wings() +
              '</span><br>' +
              dedication +
              '</div>'
            : '') +
            story +
            wings(),
          title,
        )
      $('type').onclick = () => read(manuscript, 'Unfinished')
      $('press').onclick = () => read(press, 'The Sunday Review')
    } else if (arcade) {
      const prize = () => read(printHTML('hours', 5) + '<div class="inscription">' + postcard + '</div>')
      if ($('post')) $('post').onclick = prize
      $('drive').onclick = () =>
        race(display, () => {
          progress.race = true
          save()
          prize()
        })
    } else $('zoom').onclick = () => read(printHTML(kind, i))
  }
  display()
}
function race(back, finish) {
  panel(
    '<div class="archive"><canvas id="road" width="720" height="510"></canvas><div>Steer through the gates · Hold to drift</div><button id="left">◀</button><button id="quit">Leave</button><button id="right">▶</button></div>',
    'collection',
  )
  const road = $('road'),
    a = road.getContext('2d'),
    held = new Set(),
    controller = new AbortController()
  let x = 0,
    v = 0,
    t = 0,
    last = performance.now(),
    gate = 0,
    flash = 0
  function exit() {
    controller.abort()
    back()
  }
  $('quit').onclick = exit
  for (const [id, key] of [
    ['left', 'ArrowLeft'],
    ['right', 'ArrowRight'],
  ]) {
    $(id).onpointerdown = (e) => {
      $(id).setPointerCapture(e.pointerId)
      held.add(key)
    }
    $(id).onlostpointercapture = () => held.delete(key)
  }
  for (const type of ['keydown', 'keyup'])
    addEventListener(type, (e) => held[type === 'keydown' ? 'add' : 'delete'](e.key), {
      signal: controller.signal,
    })
  const rect = (color, ...args) => {
    a.fillStyle = color
    a.fillRect(...args)
  }
  function frame(now) {
    if (controller.signal.aborted) return
    let dt = Math.min(0.07, (now - last) / 1000)
    last = now
    t += dt
    v +=
      ((Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'))) * 1.45 - v) * (1 - Math.exp(-dt * 5))
    x = Math.max(-1, Math.min(1, x + v * dt))
    const sky = a.createLinearGradient(0, 0, 0, 210)
    sky.addColorStop(0, '#1c1549')
    sky.addColorStop(1, '#ff7388')
    rect(sky, 0, 0, 720, 510)
    a.beginPath()
    a.arc(360, 144, 72, 0, 7)
    a.fillStyle = '#ffcb74'
    a.fill()
    for (let j = 0; j < 52; j++) {
      let h = 92 + 57 * Math.sin(j * 51.31)
      rect('#241e4c', 14 * j, 210 - h, 16, h)
      for (let k = 1; k < h / 9; k++) rect(k % 3 ? '#a95b97' : '#ffd699', 14 * j, 210 - k * 9, 8, 3)
    }
    rect('#190f33', 0, 210, 720, 300)
    const target = [-0.55, 0.5, -0.35, 0.61, 0][gate],
      u = t / 3
    for (let j = 0; j < 300; j++) {
      const z = j / 300,
        w = 42 + 410 * z,
        m = 360 + Math.sin(t * 1.6 + z * 2) * 52 * (1 - z)
      rect('#36274d', m - w, 210 + j, 2 * w, 1)
      for (let d of [-1, 1]) {
        rect(d < 0 ? '#ff5093' : '#47ecff', m + d * w, 210 + j, 4 + 10 * z, 1)
        if ((1 / (z + 0.05) + t * 3) % 1 < 0.47) rect('#eadbff', m + d * w * 0.31, 210 + j, 2 + 3 * z, 1)
      }
    }
    let scale = 0.13 + 0.87 * u * u,
      y = 210 + 220 * u * u,
      m = 360 + target * 279 * scale
    a.shadowBlur = 14
    a.shadowColor = '#36ffff'
    for (let d of [-1, 1]) rect('#76ffff', m + d * 125 * scale, y - 145 * scale, 8 * scale, 145 * scale)
    rect('#76ffff', m - 125 * scale, y - 145 * scale, 258 * scale, 9 * scale)
    a.save()
    a.translate(360 + x * 279, 430)
    a.rotate(-v * 0.14)
    rect('#ea4835', -49, -29, 98, 46)
    rect('#fc8041', -36, -51, 72, 30)
    rect('#29183d', -31, -47, 62, 20)
    for (let d of [-1, 1]) {
      rect('#201833', d * 39 - 10, 9, 20, 16)
      rect('#fff39b', d * 32 - 13, -15, 26, 8)
    }
    a.restore()
    a.shadowBlur = 0
    a.font = 'bold 24px sans-serif'
    a.fillStyle = 'white'
    a.fillText(flash > now ? 'PERFECT  ✦' : 'SEOUL    /    ' + (gate + 1) + '   OF   5', 26, 44)
    if (u >= 1) {
      t = 0
      if (Math.abs(target - x) < 0.46) {
        gate++
        fx('bell')
        flash = now + 800
      } else fx('paper')
    }
    if (gate === 5) {
      controller.abort()
      finish()
      return
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
