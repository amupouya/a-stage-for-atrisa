import { opening } from './direction.js'
import { bindControls } from './controls.js'
import { pi, s, clamp, ease } from '../world/craft.js'
import { createWorld } from '../world/create.js'
import { stops, entry, piano, lights, seat, exit, chores, acts, reachOf } from './locations.js'
import { createMovement } from './movement.js'
import { createCameraRig } from './camera.js'
import { createPerformance } from './performance.js'
import { createPiano } from '../puzzles/piano.js'
import { createSpotlights } from '../puzzles/spotlights.js'
import { searchShop } from '../puzzles/wishes.js'
import { $, say, panel, showLetter, wait } from '../ui/dom.js'
import { score, fx } from '../music.js'
export function createStory(camera, world, beginMusic) {
  const rig = createCameraRig(camera)

  const pianoPuzzle = createPiano(change)
  let lightsPuzzle,
    finale,
    move,
    speed = 0
  let mode = 'title',
    area = 'street',
    chapter = 0,
    t = 0,
    elapsed = 0,
    ready = false,
    orbit = 0,
    walkTo,
    reach = 0
  let found
  let scene, outside, cafe, hero, cat, marker, letter, stars
  function build() {
    scene = createWorld(world)
    ;({ outside, cafe, hero, cat, marker, letter, stars } = scene)
    lightsPuzzle = createSpotlights(scene.gallery, change)
    finale = createPerformance(scene, change, globe)
    move = createMovement({
      held: controls.held,
      stick: controls.stick,
      feet: scene.feet,
      closest,
      gap,
      objectives,
    })
    switchArea('street')
    ready = true
  }
  function frameCamera(dt, snap = false) {
    rig({ hero, area, chapter, mode, elapsed, orbit, found }, dt, snap)
  }
  function card(...args) {
    change('card')
    showLetter(...args)
  }
  function switchArea(name) {
    area = name
    scene.showArea(name)
    orbit = 0
    walkTo = null
    controls.reset()
    if (ready) score(name)
  }
  function change(name) {
    controls.reset()
    document.body.toggleAttribute(
      'data-shot',
      ['intro', 'wish', 'box', 'solved', 'doors', 'ending', 'verse', 'transform'].includes(name),
    )
    mode = name
    elapsed = 0
    walkTo = null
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
  async function fade(fn) {
    change('fade')
    $('fade').style.opacity = 1
    await wait(600)
    fn()
    $('fade').style.opacity = 0
  }
  $('begin').onclick = async () => {
    if (mode !== 'title') return
    beginMusic()
    score('intro')
    mode = 'loading'
    $('fade').style.opacity = 1
    await Promise.all([wait(630), document.fonts.load('20px Korea'), document.fonts.load('18px Caps')])
    build()
    $('title').hidden = true
    change('intro')
    $('fade').style.opacity = 0
  }
  function objectives() {
    if (area !== 'street')
      return area === 'cafe' ? [piano, exit] : area === 'gallery' ? [lights, exit] : [seat]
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
    cat.greet(t)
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
    found = a
    change('wish')
    a.obj.visible = false
    fx('paper', a.side * 0.4)
  }
  function starCard(a) {
    const i = stops.indexOf(a)
    card(
      'Paper star  ·  ' + stars.filter((m) => !m.visible).length + ' of 3',
      a.name,
      a.text,
      'Light the street',
      () => {
        outside.strings[2 * i + 1].visible = true
        cat.greet(t)
        if (stars.some((m) => m.visible)) {
          change('walk')
          guideUntil = t + 6
          return
        }
        score('hush')
        fx('distant')
        card(
          'The Midnight Theatre  ·  Script Ⅰ',
          'The Street of Wishes',
          '[ The last string of lights wakes up. ]\n\nFrom a café down the hill, a piano plays the first few notes of a song.\nThen, quite suddenly, it stops.',
          'Follow the music',
          () => {
            chapter = 2
            score('street')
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
    if (gap(a) > reachOf(a)) {
      $('guide').click()
      return
    }
    reach = 1
    walkTo = null
    if (a === entry) {
      letter.visible = false
      fx('paper')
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
        cat.greet(t)
        fx('cat', 0.35)
        say('Look for folded stars by the bookshop, florist and gift shop.', 5700)
      }
    } else if (a === exit) leave()
    else if (a === piano) pianoPuzzle.open()
    else if (a === lights) lightsPuzzle.open()
    else if (a === seat) finale.start()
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
      score('hush')
      change('doors')
      fx('curtain')
    } else enter(chapter === 2 ? 'cafe' : 'gallery')
  }
  $('action').onclick = interact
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
  function globe() {
    change('globe')
    panel(
      '<div class="globeButtons"><div class="label">Drag to rotate</div><button id="shake" class="jewel">Shake the globe</button><br><button class="small" id="replay">Replay ending</button><button class="small" id="revisit">Revisit Seoul</button></div>',
      'clear',
    )
    $('shake').onclick = () => {
      finale.shake()
    }
    $('replay').onclick = () =>
      fade(() => {
        switchArea('theatre')
        hero.visible = true
        finale.start()
        frameCamera(1, true)
      })
    $('revisit').onclick = () =>
      fade(() => {
        chapter = 1
        pianoPuzzle.reset()
        lightsPuzzle.reset()
        stars.forEach((m) => (m.visible = true))
        outside.strings.forEach((m) => (m.visible = false))
        outside.doors.forEach((m) => (m.rotation.y = 0))
        cafe.openBox(0)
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
  function tick(dt) {
    t += dt
    elapsed += dt
    speed = 0
    if (mode === 'intro' && elapsed - dt < opening.paw && elapsed >= opening.paw) {
      cat.greet(t)
      fx('bell', 0.28)
    }
    if (mode === 'intro' && elapsed > opening.walk) {
      score('street')
      change('walk')
      say(
        matchMedia('(pointer:coarse)').matches
          ? 'Use the stick to walk. Tap the letter to open it.'
          : 'WASD or arrows to walk  ·  Shift to run  ·  E to interact',
        5700,
      )
    }
    if (mode === 'walk') {
      ;({ speed, walkTo } = move({ area, chapter, hero, cat, marker, guideUntil, t, orbit, walkTo }, dt))
    } else {
      marker.visible = false
      cat.tick(t, 0)
    }
    if (mode === 'wish') {
      if (elapsed - dt < 0.44 && elapsed >= 0.44) fx('star')
      if (elapsed > 2.12) starCard(found)
    }
    if (mode === 'doors') {
      outside.doors.forEach((q, i) => (q.rotation.y = (i ? 1 : -1) * ease(elapsed / 2.5) * 1.62))
      if (elapsed > 3.32) enter('theatre')
    }
    if (mode === 'box') {
      cafe.lampGlow.intensity = 12 + ease(elapsed / 2) * 25
      cafe.openBox(elapsed)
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
    const onStage = ['ending', 'verse', 'transform', 'globe'].includes(mode)
    if (onStage) finale.update({ elapsed, mode, drag: controls.dragging, t }, dt)
    cat.visible = !onStage && mode !== 'wish'
    if (area === 'street') hero.visible = mode !== 'wish'
    reach = Math.max(0, reach - dt * 1.7)
    hero.tick(
      dt,
      t,
      speed,
      mode === 'ending' ? ease(elapsed / 1.26) : mode === 'verse' ? 1 : 0,
      s(reach * pi),
    )
    scene.animateWeather(dt, t, area)
    scene.animateWish(mode === 'wish' ? found : null, elapsed)
    lightsPuzzle.update(dt)
    frameCamera(dt)
  }
  const controls = bindControls({
    camera,
    getMode: () => mode,
    interact,
    closest,
    gap,
    playNote: pianoPuzzle.pressKey,
    adjustLight: (k) => lightsPuzzle.keyboard(k),
    rotateGlobe: (dx) => finale.rotate(dx),
    rotateView(dx) {
      if (area === 'street') orbit = clamp(orbit - dx * 0.004, -0.51, 0.51)
    },
    moveTo: (point) => {
      walkTo = point
    },
  })
  return {
    tick,
    get mode() {
      return mode
    },
    get ready() {
      return ready
    },
    get area() {
      return area
    },
    get position() {
      return hero.position.clone()
    },
    get objective() {
      return area === 'street' ? closest() : objectives()[0]
    },
    walkTo(point) {
      walkTo = point.clone()
    },
  }
}
