import {
  T,
  pi,
  s,
  c,
  rand,
  vec,
  clamp,
  ease,
  mesh,
  group,
  place,
  ball,
  box,
  cyl,
  ring,
  line,
  rod,
  star,
  glow,
  pool,
  texture,
  flat,
  sign,
  batch,
  lamp,
  snow,
} from './craft.js'
import { street, sky, bend } from './seoul.js'
import { interior, auditorium } from './rooms.js'
import { atrisa, kitten } from './cast.js'
import { keepsake } from './finale.js'
import { searchShop } from './wishes.js'
import { audio, score, fx, key } from './music.js'
const $ = (id) => document.getElementById(id)
let mode = 'title',
  area = 'street',
  chapter = 0,
  t = 0,
  elapsed = 0,
  muted = null,
  ready = false,
  shake = 0,
  spin = 0,
  orbit = 0,
  drag,
  walkTo,
  reach = 0
let renderer
try {
  renderer = new T.WebGLRenderer({
    canvas: $('world'),
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
} catch (e) {
  $('begin').textContent = 'Please enable WebGL 2 to play'
  throw e
}
const camera = new T.PerspectiveCamera(51, 1, 0.045, 220),
  menu = new T.Scene(),
  world = new T.Scene()
const menuCamera = new T.PerspectiveCamera(51, 1, 0.1, 60),
  flurry = snow(menu, 710, 31, 16, 15, 0.054)
flurry.position.set(0, -8, -11)
const glitter = group(menu)
for (let i = 0; i < 32; i++)
  glow(glitter, (rand() - 0.5) * 17, rand() * 8 - 4, -9, 0.12 + rand() * 0.23, '#ffd57f', 0.68)
function resize() {
  let a = innerWidth / innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio, a < 1 ? 1.55 : 1.45))
  renderer.setSize(innerWidth, innerHeight, false)
  for (let m of [camera, menuCamera]) {
    m.aspect = a
    m.updateProjectionMatrix()
  }
}
resize()
addEventListener('resize', resize)
function sound(on) {
  muted = !on
  audio(on)
  $('sound').classList.toggle('playing', on)
  $('sound').setAttribute('aria-label', on ? 'Mute music' : 'Play music')
}
$('sound').onclick = () => sound(muted !== false)
if (!document.fullscreenEnabled) $('full').hidden = true
$('full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
let outside,
  cafe,
  gallery,
  hall,
  model,
  hero,
  cat,
  flakes,
  hem,
  keyLight,
  skyline,
  moon,
  areas,
  marker,
  letter,
  stageCat
const feet = [],
  mist = [],
  stars = [],
  held = new Set(),
  stick = vec(),
  focus = vec(),
  dest = vec(),
  look = vec(),
  ray = new T.Raycaster()
const stops = [
  [
    'The bookshop',
    -1,
    16,
    'A pressed camellia marks a page in a book of plays. A paper star slips out from between the lines.',
  ],
  [
    'The florist',
    -1,
    8,
    'Someone folded a florist’s receipt into a star. It smells faintly of pine and winter roses.',
  ],
  [
    'The gift shop',
    1,
    0,
    'A star hangs from a parcel tied with velvet. The tag has only one word on it. “Atrisa.”',
  ],
  ['Starlight Café', -1, -8],
  ['The gallery', 1, -16],
  ['The Midnight Theatre', 0, -30],
].map(([name, side, z, text], i) => ({
  name,
  text,
  p: vec(bend(z) + side * (i < 3 ? 3.29 : 3.64), 0, z + (i < 3 ? -side * 1.65 : i === 5 ? 1.89 : 0)),
  side,
}))
const location = (x, z, name) => ({ p: vec(x, 0, z), name })
const entry = location(1.03, 16.51, 'Open the letter'),
  piano = location(0, -2.14, 'Play the piano'),
  lights = location(0, -1.23, 'Adjust the lights'),
  seat = location(0, 1.52, 'Sit in A1'),
  exit = location(0, 4.35, 'Return to the street')
const chores = [
  'Open the letter',
  'Find the three paper stars',
  'Enter Starlight Café',
  'Enter the art gallery',
  'Enter the Midnight Theatre',
]
const acts = [
  'Prologue',
  'Ⅰ · The Street of Wishes',
  'Ⅱ · The Forgotten Music',
  'Ⅲ · The Art of Light',
  'Ⅳ · The Midnight Theatre',
]
function build() {
  if (ready) return
  skyline = sky(world)
  moon = world.fog
  outside = street(world)
  cafe = interior(world, true)
  gallery = interior(world, false)
  hall = auditorium(world)
  model = keepsake(hall.g, outside)
  areas = { street: outside, cafe, gallery, theatre: hall }
  hero = atrisa(world)
  cat = kitten(world)
  stageCat = kitten(hall.g)
  hem = place(world, new T.HemisphereLight('#ffe9ff', '#ba94bd', 1.33))
  keyLight = place(world, new T.DirectionalLight('#ffdfbc', 1.81), -7, 10, 5)
  place(world, new T.DirectionalLight('#95bfff', 1.46), 3, 5, -8)
  let warm = lamp(world, 0, 2, 0, '#ffb05d', 3.3, 5)
  hero.add(warm)
  warm.position.set(-1.6, 2.1, 1.12)
  flakes = snow(outside.g, 3600, 24, 16, 44, 0.052)
  for (let i = 0; i < 28; i++) feet.push(pool(outside.g, 0, 0.024, 0, 0.143, 0.314, '#494477', 0))
  for (let a of [cafe, outside])
    for (let pos of a.steam)
      for (let i = 0; i < 5; i++) {
        let m = glow(a.g, ...pos.toArray(), 0.3, '#fff5eb', 0.43)
        mist.push({ m, pos, delay: i * 0.2 })
      }
  for (let i = 0; i < 3; i++) {
    let m = group(outside.g, ...stops[i].p.toArray())
    star(m, 0, 0, 0, 0.266)
    glow(m, 0, 0, 0.12, 1.52, '#ffad38', 0.94)
    for (let j = 0; j < 7; j++) ball(m, '!#fffabb', 0.32 * s(j), 0.34 * c(j), 0.14 * s(j * 3), 0.015)
    stars.push(m)
    stops[i].obj = m
  }
  letter = group(outside.g, entry.p.x, 0.59, entry.p.z)
  box(letter, '#fff0c8', 0, 0, 0, 0.573, 0.346, 0.04, 0.019)
  for (let i of [-1, 1]) rod(letter, '#bd8e59', [i * 0.28, 0.165, 0.025], [0, -0.031, 0.025], 0.006)
  ball(letter, '#b11129', 0, -0.03, 0.035, 0.067, 0.067, 0.021)
  glow(letter, 0, 0, 0, 1.35)
  marker = group(world)
  star(marker, 0, 0, 0, 0.149)
  glow(marker, 0, 0, 0, 0.9)
  setupPuzzle()
  hero.position.set(0, 0, 18)
  hero.rotation.y = pi
  cat.position.set(1, 0, 16.3)
  switchArea('street')
  ready = true
}
function switchArea(name) {
  area = name
  for (let [n, a] of Object.entries(areas)) a.g.visible = n === name
  skyline.visible = name === 'street'
  world.fog = skyline.visible ? moon : null
  world.background.set(skyline.visible ? '#334371' : '#1f1123')
  hem.intensity = skyline.visible ? 1.12 : name === 'theatre' ? 0.6 : 1
  keyLight.intensity = skyline.visible ? 1.33 : name === 'theatre' ? 0.62 : 1.25
  orbit = 0
  walkTo = null
  stick.set(0, 0, 0)
  held.clear()
  score(name)
  if (name === 'theatre') {
    model.g.visible =
      model.rain.visible =
      model.envelope.visible =
      hall.spot.visible =
      hall.poolLight.visible =
      stageCat.visible =
        false
    hall.chandeliers.visible = true
    hall.stageLight.intensity = 0
    hall.ray.visible = true
    hall.seatLight.intensity = 8
    hall.curtains.forEach((v, i) => (v.position.x = (i ? 1 : -1) * 4.51))
  }
}
function change(name) {
  resetStick()
  drag = null
  mode = name
  elapsed = 0
  walkTo = null
  held.clear()
  $('panel').hidden = true
  $('hud').hidden = $('controls').hidden = name !== 'walk'
  $('action').hidden = true
  $('notice').style.opacity = 0
  if (name === 'walk') updateHud()
}
function updateHud() {
  $('act').textContent = acts[chapter]
  $('task').textContent =
    area === 'street'
      ? chores[chapter] + (chapter === 1 ? '  ·  ' + stars.filter((v) => !v.visible).length + ' / 3' : '')
      : area === 'cafe'
        ? 'Find the old piano'
        : area === 'gallery'
          ? 'Align the three spotlights'
          : 'Find your seat  ·  A1'
}
let toastId
function say(text, ms = 4100) {
  clearTimeout(toastId)
  $('notice').textContent = text
  $('notice').style.opacity = 1
  toastId = setTimeout(() => ($('notice').style.opacity = 0), ms)
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
async function fade(fn) {
  change('fade')
  $('fade').style.opacity = 1
  await wait(600)
  fn()
  $('fade').style.opacity = 0
}
$('begin').onclick = async () => {
  if (mode !== 'title') return
  sound(muted !== true)
  mode = 'loading'
  $('fade').style.opacity = 1
  await Promise.all([wait(630), document.fonts.load('20px Korea'), document.fonts.load('18px Caps')])
  build()
  $('title').hidden = true
  change('intro')
  $('fade').style.opacity = 0
}
function panel(html, style = '') {
  $('panel').className = style
  $('panel').innerHTML = html
  $('panel').hidden = false
}
function card(label, heading, body, button, fn, seal = false) {
  change('card')
  panel(
    '<div class="card paper">' +
      (seal ? '<div class="seal">A</div>' : '') +
      '<div class="label">' +
      label +
      '</div><h2 class="writing">' +
      heading +
      '</h2><p>' +
      body +
      '</p><button class="jewel" id="next">' +
      button +
      '</button></div>',
  )
  $('next').onclick = fn
}
function objectives() {
  if (area !== 'street') return area === 'cafe' ? [piano, exit] : area === 'gallery' ? [lights, exit] : [seat]
  if (!chapter) return [entry]
  if (chapter === 1) return stops.slice(0, 3).filter((a) => a.obj.visible)
  return [stops[chapter + 1]]
}
function gap(a) {
  return Math.hypot(hero.position.x - a.p.x, hero.position.z - a.p.z)
}
function closest() {
  return objectives().sort((a, b) => gap(a) - gap(b))[0]
}
let guideUntil = 0
$('guide').onclick = () => {
  let a = area === 'street' ? closest() : objectives()[0]
  guideUntil = t + 12
  fx('cat', clamp(cat.position.x - hero.position.x, -1, 1))
  say(
    a.name +
      '  ·  ' +
      (gap(a) < 2
        ? 'Right here'
        : a.p.z > hero.position.z + 1
          ? 'Behind you'
          : a.side < 0
            ? 'On the left'
            : a.side > 0
              ? 'On the right'
              : 'Straight ahead') +
      '  ·  ' +
      Math.ceil(gap(a)) +
      ' m',
  )
}
function enter(name) {
  fx('door')
  fade(() => {
    switchArea(name)
    hero.position.set(0, 0, name === 'theatre' ? 10.94 : 2.86)
    hero.rotation.y = pi
    cat.position.set(0.66, 0, hero.position.z - 0.71)
    change('walk')
    frameCamera(1, true)
  })
}
function leave() {
  fx('door')
  let a = area === 'cafe' ? stops[3] : stops[4]
  fade(() => {
    switchArea('street')
    hero.position.copy(a.p)
    hero.position.x -= a.side * 1.37
    hero.rotation.y = pi
    cat.position.copy(hero.position)
    cat.position.x -= a.side
    change('walk')
    frameCamera(1, true)
    guideUntil = t + 7
  })
}
function collect(a) {
  const i = stops.indexOf(a)
  a.obj.visible = false
  outside.strings[2 * i + 1].visible = true
  fx('star')
  card(
    'Paper star  ·  ' + stars.filter((m) => !m.visible).length + ' of 3',
    a.name,
    a.text,
    'Light the street',
    () => {
      if (stars.some((m) => m.visible)) {
        change('walk')
        guideUntil = t + 6
        return
      }
      card(
        'The Midnight Theatre  ·  Script Ⅰ',
        'The Street of Wishes',
        '[ The last string of lights wakes up. ]\n\nFrom a café down the hill, a piano plays the first few notes of a song.\nThen, quite suddenly, it stops.',
        'Follow the music',
        () => {
          chapter = 2
          change('walk')
          guideUntil = t + 8
        },
      )
    },
  )
}
function interact() {
  if (mode !== 'walk') return
  const a = closest()
  if (gap(a) > (a === exit ? 0.81 : 2.17)) {
    $('guide').click()
    return
  }
  reach = 1
  walkTo = null
  if (a === entry) {
    letter.visible = false
    fx('glint')
    card(
      'Seoul  ·  December 25, 2026',
      'To Atrisa Ghafari,',
      'Tonight, somewhere in Seoul,\na little theatre is waiting for you.',
      'Follow the cat',
      follow,
      true,
    )
    function follow() {
      chapter = 1
      change('walk')
      guideUntil = t + 7
      fx('cat')
      say('Look for folded stars by the bookshop, florist and gift shop.', 5700)
    }
  } else if (a === exit) leave()
  else if (a === piano) startPiano()
  else if (a === lights) startLights()
  else if (a === seat) ending()
  else if (chapter === 1) {
    change('search')
    searchShop(
      panel,
      stops.indexOf(a),
      a.name,
      () => collect(a),
      () => change('walk'),
    )
  } else if (chapter === 4) {
    change('doors')
    fx('curtain')
  } else enter(chapter === 2 ? 'cafe' : 'gallery')
}
$('action').onclick = interact
const phrases = [
  [0, 2, 4],
  [0, 2, 4, 5, 4],
  [5, 4, 2, 1, 2, 0],
]
let phrase = 0,
  input = 0,
  playing = false,
  litTimers = []
function startPiano() {
  change('piano')
  score('puzzle')
  panel(
    '<div class="card"><div class="label">The Forgotten Music</div><h2 id="phrase"></h2><p id="listen"></p><div class="keys">' +
      [...'CDEFGAB'].map((l, i) => '<button data-key="' + i + '">' + l + '</button>').join('') +
      '</div><button class="small" id="again">Hear it again</button><button class="small" id="hint">Show notes</button><button class="small" id="back">Step away</button></div>',
  )
  document.querySelectorAll('[data-key]').forEach((el, i) => (el.onclick = () => pressKey(i)))
  $('again').onclick = demo
  $('hint').onclick = () => {
    $('listen').textContent = phrases[phrase].map((n) => 'CDEFGAB'[n]).join('  ·  ')
  }
  $('back').onclick = () => {
    score('cafe')
    change('walk')
  }
  demo()
}
function hit(i) {
  key(i)
  let el = document.querySelectorAll('[data-key]')[i]
  el.classList.add('lit')
  clearTimeout(litTimers[i])
  litTimers[i] = setTimeout(() => el.classList.remove('lit'), 384)
}
async function demo() {
  if (playing) return
  playing = true
  input = 0
  let el = $('listen')
  el.textContent = 'Watch the keys and listen…'
  $('phrase').textContent = 'Phrase ' + (phrase + 1) + ' of 3'
  for (let b of ['back', 'again', 'hint']) $(b).disabled = true
  await wait(630)
  for (let i of phrases[phrase]) {
    hit(i)
    await wait(680)
  }
  el.textContent = 'Your turn  ·  Tap the keys or use C D E F G A B'
  for (let b of ['back', 'again', 'hint']) $(b).disabled = false
  playing = false
}
async function pressKey(i) {
  if (playing || mode !== 'piano') return
  hit(i)
  let seq = phrases[phrase]
  if (i !== seq[input]) {
    $('listen').textContent = 'Try that note again  ·  ' + 'CDEFGAB'[seq[input]]
    return
  }
  input++
  $('listen').textContent = seq.map((n, j) => (j < input ? 'CDEFGAB'[n] : '·')).join('   ')
  if (input < seq.length) return
  playing = true
  for (let b of ['back', 'again', 'hint']) $(b).disabled = true
  await wait(660)
  playing = false
  if (++phrase < 3) {
    demo()
    return
  }
  change('box')
  score('cafe')
  fx('star')
}
let fragments = [],
  angles = [-3, 4, -2],
  selected = 0
function setupPuzzle() {
  let path = (i, r = 1.56) => [
    s((i * pi) / 5) * r * (i % 2 ? 0.46 : 1),
    c((i * pi) / 5) * r * (i % 2 ? 0.46 : 1),
  ]
  for (let i = 0; i < 10; i++) rod(gallery.g, '!#a78256', [...path(i), -5.18], [...path(i + 1), -5.18], 0.019)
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
          color: ['#ff947b', '#ffe398', '#a4ccff'][i],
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
  // Lift the outline to the center of the projection screen.
  gallery.g.children
    .filter((m) => m.isMesh && m.material.color.getHex() === 0xa78256)
    .forEach((m) => (m.position.y += 2.98))
}
function startLights() {
  change('lights')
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
  $('back').onclick = () => change('walk')
  angles.forEach((a, i) => {
    if (!a) lock(i)
  })
}
function lock(i) {
  $('beam' + i).textContent = '✦'
  document.querySelectorAll('#lightControls button').forEach((el, k) => {
    if (Math.floor(k / 2) === i) el.disabled = true
  })
  fragments[i].children.forEach((m) => m.material.color.set('#ffda72'))
  fx('glint')
}
function turn(i, dir) {
  if (!angles[i] || mode !== 'lights') return
  let a = (angles[i] += dir)
  if (Math.abs(a) >= 10) angles[i] = -Math.sign(a) * 9
  if (!a) lock(i)
  else key(i * 2)
  if (angles.every((a) => !a)) {
    change('solved')
    fx('star')
    glow(gallery.g, 0, 2.98, -5.04, 5, '#ffb341', 0.84)
  }
}
function ticket() {
  card(
    'Admit one  ·  December 25, 2026',
    'THE MIDNIGHT THEATRE',
    'Seat A1\n\nReserved exclusively for Atrisa Ghafari.',
    'Take the ticket',
    () => {
      chapter = 4
      leave()
    },
  )
  document.querySelector('#panel h2').className = 'ticket'
}
const verses = [
  ['Dear Atrisa,', 'You spend so much of your heart', 'bringing stories to life.'],
  ['So, this Christmas,', 'I wanted to give you a story of your own.'],
  ['A little city.', 'A little magic.', 'And a theatre with just one seat.'],
  [
    'May the coming year bring you',
    'beautiful roles, unexpected adventures,',
    'and moments worth a standing ovation.',
  ],
  [
    'And whenever the world feels a little too ordinary,',
    'I hope you remember that somewhere,',
    'someone imagined an entire world',
    'just to make you smile.',
  ],
  ['Merry Christmas, Atrisa Ghafari.', '메리 크리스마스, 아트리사.', '— Pouya'],
]
let page = 0,
  verseTimer,
  curtainSound,
  applause
function ending() {
  change('ending')
  score('theatre')
  curtainSound = applause = false
  hero.position.set(0, 0, 0.26)
  hero.rotation.y = pi
  cat.visible = false
  hall.chandeliers.visible = false
  model.g.visible = true
  model.g.rotation.set(0, 0, 0)
  model.turn.rotation.y = -1.24
  model.glass.visible = model.plaque.visible = model.flakes.visible = false
  model.g.position.set(0, 1.18, -6.23)
  model.g.scale.setScalar(1)
}
function read(i) {
  clearTimeout(verseTimer)
  if (i === verses.length) {
    change('transform')
    return
  }
  change('verse')
  page = i
  panel(
    '<div>' +
      verses[i]
        .map(
          (l, j) =>
            '<p class="' +
            (l === 'Dear Atrisa,' || l === '— Pouya' ? 'writing' : '') +
            '" style="animation-delay:' +
            j * 1.25 +
            's">' +
            l +
            '</p>',
        )
        .join('') +
      '<button id="next" class="small" aria-label="Next lines">✦ &nbsp; ›</button></div>',
    'verse',
  )
  $('next').onclick = () => read(i + 1)
  verseTimer = setTimeout(() => read(i + 1), verses[i].length * 1350 + 4200)
}
function globe() {
  change('globe')
  panel(
    '<div class="globeButtons"><div class="label">Drag to rotate</div><button id="shake" class="jewel">Shake the globe</button><br><button class="small" id="replay">Replay ending</button><button class="small" id="revisit">Revisit Seoul</button></div>',
    'clear',
  )
  $('shake').onclick = () => {
    shake = 1
    fx('shake')
  }
  $('replay').onclick = () =>
    fade(() => {
      switchArea('theatre')
      hero.visible = true
      ending()
      frameCamera(1, true)
    })
  $('revisit').onclick = () =>
    fade(() => {
      chapter = 1
      phrase = 0
      angles = [-3, 4, -2]
      fragments.forEach((f, i) => {
        f.children.forEach((m) => m.material.color.set(['#ff947b', '#ffe398', '#a4ccff'][i]))
      })
      if (gallery.g.children.at(-1).isSprite) gallery.g.children.at(-1).removeFromParent()
      stars.forEach((m) => (m.visible = true))
      outside.strings.forEach((m) => (m.visible = false))
      outside.doors.forEach((m) => (m.rotation.y = 0))
      cafe.boxLid.rotation.x = 0
      cafe.lampGlow.intensity = 12
      hero.visible = cat.visible = true
      hero.position.set(0, 0, 18)
      hero.rotation.y = pi
      cat.position.set(1, 0, 17)
      switchArea('street')
      change('walk')
      frameCamera(1, true)
    })
}
function finaleTick(dt) {
  let u = elapsed,
    endingNow = mode === 'ending',
    onstage = endingNow || mode === 'verse'
  if (endingNow) {
    let dim = ease((u - 1) / 3),
      light = ease((u - 3.7) / 2),
      open = ease((u - 5.8) / 5.5)
    hall.ray.visible = dim < 0.96
    hall.seatLight.intensity = (1 - dim) * 8
    hem.intensity = 0.6 - dim * 0.43
    keyLight.intensity = 0.62 - dim * 0.52
    hall.spot.visible = hall.poolLight.visible = light > 0
    hall.spot.material.opacity = light * 0.076
    hall.stageLight.intensity = light * 31
    if (u > 5.8 && !curtainSound) {
      curtainSound = true
      fx('curtain')
      score('final')
    }
    hall.curtains.forEach((v, i) => {
      v.position.x = (i ? 1 : -1) * (4.51 + open * 3.85)
      v.scale.x = 1 - open * 0.83
    })
    stageCat.visible = u > 11
    stageCat.position.set(-5.3 + ease((u - 11) / 4) * 5.73, 1.19, -2.56)
    stageCat.rotation.y = (pi / 2) * (1 - ease((u - 14) / 1.3))
    stageCat.tick(t, u < 15 ? 1 : 0, s(pi * clamp((u - 15.5) / 2.3)))
    model.envelope.visible = u > 17
    model.rain.visible = u > 17.35
    if (u > 17.4 && !applause) {
      applause = true
      fx('applause')
    }
    if (u > 21) read(0)
  }
  if (onstage) {
    model.turn.rotation.y += dt * 0.102
    if (!endingNow) stageCat.tick(t, 0)
  } else {
    let v = mode === 'globe' ? 1 : ease(u / 5)
    stageCat.visible = model.rain.visible = model.envelope.visible = v < 0.25
    hero.visible = false
    model.glass.visible = model.flakes.visible = model.plaque.visible = true
    model.glass.scale.setScalar(Math.max(0.001, v))
    model.g.position.y = 1.18
    hall.spot.material.opacity = 0.076 * (1 - v)
    hall.stageLight.intensity = 31 + v * 16
    hem.intensity = 0.17 + 0.65 * v
    model.turn.rotation.y += dt * ((drag ? 0 : 0.048) + spin)
    spin *= Math.exp(-dt * 3)
    shake = Math.max(0, shake - dt * 0.48)
    model.g.rotation.z = 0.091 * shake * s(t * 21)
    model.g.position.x = 0.17 * shake * s(t * 21)
    if (mode === 'transform' && u > 5.1) globe()
  }
  model.tick(dt, t, shake)
}
let stepDist = 0,
  foot = 0,
  speed = 0,
  mousePoint
function move(dt) {
  const p = hero.position,
    dir = vec(
      Number(held.has('d') || held.has('arrowright')) -
        Number(held.has('a') || held.has('arrowleft')) +
        stick.x,
      0,
      Number(held.has('s') || held.has('arrowdown')) - Number(held.has('w') || held.has('arrowup')) + stick.z,
    )
  if (dir.lengthSq() > 0.01) {
    walkTo = null
    dir.applyAxisAngle(vec(0, 1, 0), orbit)
  } else if (walkTo) {
    dir.subVectors(walkTo, p)
    if (dir.length() < 0.135) {
      dir.set(0, 0, 0)
      walkTo = null
    }
  }
  speed = dir.lengthSq() > 0.01 ? (held.has('shift') || stick.length() > 0.91 ? 4.14 : 2.14) : 0
  if (speed) {
    dir.normalize()
    let desired = Math.atan2(dir.x, dir.z)
    hero.rotation.y +=
      Math.atan2(s(desired - hero.rotation.y), c(desired - hero.rotation.y)) * (1 - Math.exp(-dt * 13))
    let before = p.clone()
    p.addScaledVector(dir, walkTo ? Math.min(dt * speed, walkTo.distanceTo(p)) : dt * speed)
    if (area === 'street') {
      p.z = clamp(p.z, -28.45, 19.5)
      p.x = clamp(p.x, bend(p.z) - 3.56, bend(p.z) + 3.56)
      if (Math.abs(p.z - 4) < 1.48 && p.x > bend(4) + 2.36) p.x = bend(4) + 2.36
      for (let j = 0; j < 6; j++) {
        let z = 16 - j * 8,
          x = bend(z)
        for (let side of [-1, 1])
          if ((j % 2 === 0 || side < 0) && Math.abs(p.z - z + 2.85) < 1.05 && (p.x - x) * side > 2.66)
            p.x = x + side * 2.66
      }
    } else if (area === 'theatre') {
      p.z = clamp(p.z, 1.24, 11.67)
      p.x = clamp(p.x, -1.03, 1.03)
    } else {
      p.x = clamp(p.x, -2.09, 2.09)
      p.z = clamp(p.z, area === 'cafe' ? -2.01 : -1.47, 4.71)
    }
    if (walkTo && before.distanceTo(p) < 0.001) walkTo = null
    stepDist += before.distanceTo(p)
    if (stepDist > 0.53) {
      stepDist = 0
      fx('step', foot % 2 ? 0.13 : -0.13)
      if (area === 'street') {
        let m = feet[foot % feet.length]
        m.position.set(
          p.x - dir.x * 0.21 + dir.z * (foot % 2 ? 0.115 : -0.115),
          0.019,
          p.z - dir.z * 0.21 - dir.x * (foot % 2 ? 0.115 : -0.115),
        )
        m.rotation.z = desired
        m.material.opacity = 0.56
      }
      foot++
    }
  }

  let a = closest(),
    range = gap(a) < (a === exit ? 0.81 : 2.17)
  $('action').hidden = !range
  if (range) {
    let label =
      (matchMedia('(pointer:coarse)').matches ? '' : 'E  ·  ') +
      (a.obj ? 'Search ' + a.name.toLowerCase() : a.name)
    if ($('action').textContent !== label) $('action').textContent = label
  }
  marker.visible = chapter > 1 && !a.obj && a !== exit
  if (marker.visible) {
    marker.position.copy(a.p)
    marker.position.y = 1.76 + 0.11 * s(t * 2.7)
    marker.rotation.y = 0.54 * s(t)
  }
  let target = area === 'street' ? a : objectives()[0],
    lead = guideUntil > t || gap(target) < 5.4
  let goal = target.p.clone().sub(p)
  goal.y = 0
  goal.clampLength(0, lead ? 2.45 : 0.79)
  if (!lead) goal.set(0.77, 0, 0.62)
  goal.add(p)
  goal.x += goal.x > p.x ? -0.41 : 0.41
  if (area === 'theatre') goal.x = 0.84
  if (area === 'street') goal.x = clamp(goal.x, bend(goal.z) - 2.62, bend(goal.z) + 2.62)
  let v = goal.sub(cat.position)
  let dist = v.length()
  if (dist > 0.12) {
    let a = Math.atan2(v.x, v.z) - cat.rotation.y
    cat.rotation.y += Math.atan2(s(a), c(a)) * (1 - Math.exp(-dt * 9))
    cat.position.addScaledVector(v.normalize(), Math.min(dist, dt * (dist > 1 ? 4.74 : 2.31)))
  }
  cat.tick(t, Math.min(1, dist * 3))
}
function frameCamera(dt, snap = false) {
  const p = hero.position,
    a = camera.aspect,
    portrait = a < 0.91,
    zoom = portrait ? 1.27 : 1
  let fov = portrait ? 60 : 51
  if (area === 'street') {
    const cx = bend(p.z)
    dest.set(cx + (p.x - cx) * 0.44 + s(orbit) * 3.94, 2.45, p.z + (portrait ? 4.59 : 4.48) * c(orbit))
    look.set(p.x * 0.91 + cx * 0.09 - s(orbit) * 1.6, 1.26, p.z - 1.6 * c(orbit))
    if (chapter === 4 && p.z < -19) {
      let q = ease((-p.z - 19) / 6)
      dest.z += q * 1.4
      dest.y += q * 0.93
      look.y += q * 0.68
    }
    if (mode === 'intro') {
      let u = ease(elapsed / 7.6)
      dest.lerp(vec(-5.5, 14.4, 32), 1 - u)
      look.lerp(vec(2, 7, -10), 1 - u)
    } else if (mode === 'doors') {
      let v = ease(elapsed / 3.3)
      dest.lerp(vec(bend(-30), 1.79, -30.13), v)
      look.set(bend(-30), 1.8, -33)
    }
  } else if (area === 'theatre') {
    dest.set(p.x * 0.38, 2.38, p.z + 4.79)
    look.set(0, 1.61, p.z - 2.03)
    if (mode === 'ending' || mode === 'verse') {
      let v = mode === 'verse' ? 1 : ease(elapsed / 12.5)
      dest.set(0.54 * (1 - v), 2.13 + v * 4.25, 4.44 + zoom * 1.29 - v * 2.32 + (portrait ? 3 : 0))
      look.set(0, 2.47 + v * 0.31, -5.64)
    } else if (['globe', 'transform'].includes(mode)) {
      let v = mode === 'globe' ? 1 : ease(elapsed / 5)
      dest.set(
        0,
        6.38 - v * (portrait ? 2.71 : 0.57),
        3.42 + v * (portrait ? 6.25 : 1.98) + (1 - v) * (portrait ? 3 : 0),
      )
      look.set(0, 2.78 + v * (portrait ? -0.3 : -0.39), -6.23)
      if (v > 0.01 && mode === 'transform')
        model.turn.rotation.y +=
          (Math.round(model.turn.rotation.y / (2 * pi)) * 2 * pi + 0.29 - model.turn.rotation.y) * dt * 1.42
    }
  } else {
    dest.set(p.x * 0.46, 2.46, p.z + 3.99)
    look.set(p.x * 0.56, 1.47, p.z - 2.17)
    if (mode === 'lights' || mode === 'solved') {
      dest.set(0, 3.14, portrait ? Math.max(2.47, 3.18 / a - 5) : 2.12)
      look.set(0, portrait ? 1.78 : 1.72, -5.2)
    } else if (mode === 'box') {
      dest.set(1.71, 3.49, -2.18)
      look.set(0.86, 2.78, -4.41)
    }
  }
  if (mode === 'card') {
    dest.lerp(p, 0.13)
    dest.y += 0.36
  }
  let f = snap || mode === 'intro' ? 1 : 1 - Math.exp(-dt * 5.7)
  camera.position.lerp(dest, f)
  focus.lerp(look, f)
  camera.lookAt(focus)
  if (camera.fov !== fov) {
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
}
function tick(dt) {
  elapsed += dt
  speed = 0
  if (mode === 'intro' && elapsed > 7.72) {
    change('walk')
    say(
      matchMedia('(pointer:coarse)').matches
        ? 'Use the stick to walk. Tap the letter to open it.'
        : 'WASD or arrows to walk  ·  Shift to run  ·  E to interact',
      5700,
    )
  }
  if (mode === 'walk') move(dt)
  else {
    marker.visible = false
    cat.tick(t, 0)
  }
  if (mode === 'doors') {
    outside.doors.forEach((q, i) => (q.rotation.y = (i ? 1 : -1) * ease(elapsed / 2.5) * 1.62))
    if (elapsed > 3.32) enter('theatre')
  }
  if (mode === 'box') {
    cafe.lampGlow.intensity = 12 + ease(elapsed / 2) * 25
    cafe.boxLid.rotation.x = -ease((elapsed - 0.56) / 1.69) * 1.84
    if (elapsed > 3.7)
      card(
        'The Midnight Theatre  ·  Script Ⅱ',
        'The Forgotten Music',
        "Some people don't just enter a room.\nThey change its atmosphere.",
        'Visit the gallery',
        () => {
          chapter = 3
          leave()
        },
      )
  }
  if (mode === 'solved' && elapsed > 2.5)
    card(
      'The Midnight Theatre  ·  Script Ⅲ',
      'The Art of Light',
      '[ A star hangs in the darkness. ]\n\nThe house is ready. There’s only one name on the guest list.',
      'Unfold the ticket',
      ticket,
    )
  if (['ending', 'verse', 'transform', 'globe'].includes(mode)) finaleTick(dt)
  cat.visible = chapter > 0 && !['ending', 'verse', 'transform', 'globe'].includes(mode)
  if (chapter === 1 && elapsed < 1 && mode === 'walk') cat.scale.setScalar(0.7 + ease(elapsed) * 0.3)
  reach = Math.max(0, reach - dt * 1.7)
  hero.tick(dt, t, speed, mode === 'ending' ? ease(elapsed / 1.26) : mode === 'verse' ? 1 : 0, s(reach * pi))
  if (area === 'street') {
    flakes.position.z = hero.position.z - 5
    flakes.tick(dt, t)
    letter.position.y = 0.78 + s(t * 1.9) * 0.061
    letter.rotation.y = 0.19 * s(t)
    for (let m of feet) m.material.opacity = Math.max(0, m.material.opacity - dt * 0.054)
    stars.forEach((m, i) => {
      m.position.y = 1.47 + 0.13 * s(t * 2 + i)
      m.rotation.y = 0.71 * s(t * 1.48 + i)
    })
  }
  for (let { m, pos, delay } of mist) {
    let f = (t * 0.47 + delay) % 1
    m.position.copy(pos)
    m.position.y += f * 0.78
    m.position.x += s(t + f * 2) * f * 0.16
    m.material.opacity = s(pi * f) * 0.31
    m.scale.setScalar(0.14 + f * 0.42)
  }
  fragments.forEach(
    (q, i) => (q.rotation.z += ((angles[i] * pi) / 10 - q.rotation.z) * (1 - Math.exp(-dt * 11))),
  )
  frameCamera(dt)
}
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase()
  if (mode === 'piano' && k.length === 1 && 'cdefgab'.includes(k)) {
    if (!e.repeat) pressKey('cdefgab'.indexOf(k))
    return
  }
  if (mode === 'search' && ['1', '2', '3'].includes(k)) {
    document.querySelectorAll('.keepsakes button')[Number(k) - 1].click()
    return
  }
  if (mode === 'lights') {
    if (['1', '2', '3'].includes(k)) selected = Number(k) - 1
    if (k === 'arrowleft' || k === 'arrowright') turn(selected, k === 'arrowright' ? 1 : -1)
    return
  }
  if (e.repeat) return
  if (k === 'enter' || k === ' ' || k === 'e') {
    if (e.target.tagName === 'BUTTON' && k === 'enter' && e.target.matches(':focus-visible')) return
    e.preventDefault()
    if (mode === 'title') $('begin').click()
    else if (mode === 'walk') interact()
    else if (mode === 'card' || mode === 'verse') $('next').click()
    else if (mode === 'globe') $('shake').click()
  }
  if (k === 'h' && mode === 'walk') $('guide').click()
  if (mode === 'walk') held.add(k)
})
addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()))
addEventListener('blur', () => {
  held.clear()
  resetStick()
  drag = null
})
function steer(e) {
  let r = $('stick').getBoundingClientRect()
  stick.set((e.clientX - r.left - 55) / 38, 0, (e.clientY - r.top - 55) / 38).clampLength(0, 1)
  $('stick').firstChild.style.transform = 'translate(' + stick.x * 34 + 'px,' + stick.z * 34 + 'px)'
}
function resetStick() {
  stick.set(0, 0, 0)
  $('stick').firstChild.style.transform = ''
}
$('stick').onpointerdown = (e) => {
  $('stick').setPointerCapture(e.pointerId)
  steer(e)
}
$('stick').onpointermove = (e) => {
  if ($('stick').hasPointerCapture(e.pointerId)) steer(e)
}
$('stick').onlostpointercapture = resetStick
$('world').onpointerdown = (e) => {
  if (!['walk', 'globe'].includes(mode)) return
  $('world').setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, last: e.clientX }
}
$('world').onpointermove = (e) => {
  if (!drag) return
  let dx = e.clientX - drag.last
  drag.last = e.clientX
  if (mode === 'globe') {
    model.turn.rotation.y += dx * 0.011
    spin = dx * 0.038
  }
  if (mode === 'walk' && area === 'street') orbit = clamp(orbit - dx * 0.004, -0.51, 0.51)
}
$('world').onpointerup = (e) => {
  if (drag && mode === 'walk' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) {
    let mouse = new T.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    ray.setFromCamera(mouse, camera)
    let a = closest()
    let q = a.p.clone()
    q.y = a === entry ? 0.78 : 1.51
    if (gap(a) < 2.17 && ray.ray.distanceToPoint(q) < 1.04) interact()
    else {
      let p = ray.ray.intersectPlane(new T.Plane(vec(0, 1, 0), 0), vec())
      if (p) walkTo = p
    }
  }
  drag = null
}
$('world').onpointercancel = () => (drag = null)
let last = performance.now(),
  lastPaint = 0,
  slowFrames = 0
document.addEventListener('visibilitychange', () => {
  last = performance.now()
})
function animate(now) {
  const raw = Math.max(0, (now - last) / 1000)
  last = now
  const dt = Math.min(0.5, raw)
  if (!ready) {
    t += dt
    flurry.tick(dt, t, 0.57)
    glitter.children.forEach((m, i) => (m.material.opacity = 0.42 + 0.39 * s(t * 1.7 + i)))
    menuCamera.position.x = 0.2 * s(t * 0.23)
    renderer.render(menu, menuCamera)
  } else {
    // Keep camera easing and collisions stable on slower GPUs.
    let remaining = mode === 'walk' ? Math.min(0.18, dt) : dt
    while (remaining > 0) {
      const step = Math.min(remaining, 0.05)
      remaining -= step
      t += step
      tick(step)
    }
    if (raw > 0.055 && mode !== 'fade') slowFrames++
    else slowFrames = Math.max(0, slowFrames - 1)
    if (slowFrames === 25 && renderer.getPixelRatio() > 0.84) renderer.setPixelRatio(0.84)
    // Avoid redrawing the entire diorama behind a letter or keyboard.
    if (!['card', 'piano', 'search'].includes(mode) || elapsed < 0.75 || now - lastPaint > 230) {
      renderer.render(world, camera)
      lastPaint = now
    }
  }
  requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
