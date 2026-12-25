import { prepareCup } from '../world/porcelain.js'
import { studio } from '../ui/studio.js'
import { vec, group, ring, box, flat, texture } from '../world/craft.js'
import { bend } from '../world/seoul.js'
import { prepareArt } from '../memories/art.js'
import { archive, wings } from '../memories/reader.js'
import { locations, birthday, floating, engraving } from '../memories/writing.js'
import { companion, sapphire } from '../world/butterfly.js'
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
export function createStory(camera, world, beginMusic, renderer) {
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
  const doors = Object.entries(locations).map(([id, [name, , side, z]]) => ({
    id,
    name,
    side,
    p: vec(bend(z) + side * 3.35, 0, z),
  }))
  let progress = {},
    fly,
    key,
    stage = 'cake',
    hold = 0,
    pressed = false,
    dark = 0,
    tilt = 0,
    paused = false
  try {
    progress = JSON.parse(localStorage.getItem('seoul.winter')) || {}
  } catch {}
  const unlocked = () => doors.slice(0, 4).every((d) => progress[d.id])
  function save() {
    if (!ready || !chapter) return
    Object.assign(progress, {
      chapter,
      stars: stars.map((m) => !m.visible),
      z:
        area === 'street'
          ? hero.position.z
          : (doors.find((d) => d.id === area)?.p.z ?? stops[Math.min(chapter + 1, 5)]?.p.z),
    })
    try {
      localStorage.setItem('seoul.winter', JSON.stringify(progress))
    } catch {}
  }
  $('resume').hidden = !progress.chapter
  $('resume').onclick = () => start(true)
  $('depart').onclick = () => {
    if (mode === 'walk') leave()
  }
  function inspect() {
    if (area === 'float') {
      change('silk')
      hero.position.set(0, 0.27, -2.9)
      hero.rotation.y = 0
      hero.studio = true
      panel(
        '<div><div class="poem" hidden id="poem">' +
          floating +
          '</div><button class="jewel" id="land">Return to the floor</button></div>',
        'clear',
      )
      $('land').onclick = () => {
        hero.studio = false
        hero.position.set(0, 0, -1)
        hero.rotation.y = pi
        change('walk')
      }
    } else if (area === 'birthday') {
      if (stage === 'cake') {
        change('candles')
        hold = 0
        pressed = false
        panel(
          '<div class="poem">Make a wish, Atrisa.<br><button class="jewel" id="hold">Hold to blow</button></div>',
          'clear',
        )
        $('hold').onpointerdown = (e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          pressed = true
        }
        $('hold').onlostpointercapture = () => (pressed = false)
      } else {
        stage = 'open'
        change('unwrap')
        fx('box')
        panel('<div><button class="jewel" id="fold">Unfold the letter</button></div>', 'clear')
        $('fold').onclick = () => {
          change('inspect')
          fx('paper')
          panel(
            '<article class="card paper folio birthday">' +
              birthday
                .split('\n\n')
                .map(
                  (paragraph, i) =>
                    '<span style="animation-delay:' + Math.min(3, i * 0.42) + 's">' + paragraph + '</span>',
                )
                .join('\n\n') +
              wings() +
              '<br><button id="seal" class="jewel">Fold the letter</button></article>',
          )
          $('seal').onclick = () => {
            progress.birthday = true
            save()
            change('unwrap')
            fx('flutter')
            panel(
              '<div class="poem">' +
                engraving +
                '<br><button class="jewel" id="keep">Keep it close</button></div>',
              'clear',
            )
            $('keep').onclick = () => change('walk')
          }
        }
      }
    } else {
      change('inspect')
      archive(area, () => change('walk'), save, progress)
    }
  }
  addEventListener('keydown', (e) => {
    if (mode === 'candles' && e.code === 'Space') {
      e.preventDefault()
      pressed = true
    }
  })
  addEventListener('keyup', (e) => {
    if (e.code === 'Space') pressed = false
  })
  addEventListener('blur', () => (pressed = false))
  function memories(dt) {
    const room = scene.areas[area]
    const guiding = area === 'street' && chapter && unlocked() && !progress.birthday
    key.visible = !!guiding
    cat.destination = guiding ? doors[4] : null
    if (locations[area] || (mode === 'walk' && area === 'street' && chapter && closest()?.id))
      marker.visible = false
    if (mode === 'silk') $('poem').hidden = elapsed < 7
    if (mode === 'candles') {
      hold = pressed ? hold + dt : 0
      $('hold').style.background = 'linear-gradient(90deg,#b67832 ' + hold * 66 + '%,#491b32 0)'
      if (hold >= 1.5) {
        stage = 'gift'
        progress.blown = true
        change('walk')
        dark = 0
        fx('flutter')
        save()
      }
    }
    if (area === 'birthday') {
      dark = Math.max(dark, ease((3.05 - hero.position.z) / 2.8))
      if (stage === 'gift') dark = ease(elapsed / 3.8)
      $('world').style.filter = 'brightness(' + (0.038 + 0.962 * dark) + ')'
    }
    room.tick?.(t, area === 'float' ? (mode === 'silk' ? elapsed : 0) : dark, stage)
    fly({ area, chapter, reduce: progress.reduce, mode, elapsed, t, speed, room, key: cat.destination }, dt)
    hero.silkTime = elapsed
    hero.outside = area === 'street'
    if (mode === 'globe') {
      const pitch = -Math.abs(tilt)
      scene.model.g.rotation.x = pitch
      scene.model.g.position.y = 1.18 + 2.03 * (1 - Math.cos(tilt))
      scene.model.g.position.z = -6.23 - 2.03 * s(pitch)
      scene.inscription.visible = !!progress.birthday && Math.cos(tilt) < -0.79
    }
  }
  function build() {
    scene = createWorld(world)
    ;({ outside, cafe, hero, cat, marker, letter, stars } = scene)
    fly = companion(world, hero)
    key = group(cat, 0, 0.37, 0.31)
    ring(key, '!#ffcf51', 0, 0, 0, 0.067, 0.017)
    box(key, '!#ffcf51', 0, -0.139, 0, 0.032, 0.17, 0.025)
    box(key, '!#ffcf51', 0.034, -0.2, 0, 0.08, 0.033, 0.026)
    const blue = sapphire(scene.model.g, 2.1)
    blue.position.set(0.9, 2, 2.18)
    scene.blue = blue
    scene.inscription = flat(
      scene.model.g,
      texture(1024, 512, (a) => {
        a.shadowColor = '#220e12'
        a.shadowBlur = 6
        a.shadowOffsetY = 3
        a.fillStyle = '#ffda90'
        a.textAlign = 'center'
        a.font = '59px SerifArt'
        ;['I could have just sent you a message.', "But where's the fun in that?", '— P. 🦋'].forEach(
          (line, i) => a.fillText(line, 512, 140 + i * 122, 970),
        )
      }),
      0,
      -0.072,
      0,
      5.88,
      2.94,
    )
    scene.inscription.rotation.x = pi / 2
    scene.inscription.visible = false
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
    hero.photo = 0
    renderer.quality = +progress.quality || undefined
    if (progress.quality) renderer.setPixelRatio(Math.min(devicePixelRatio, +progress.quality))
    studio({
      camera,
      renderer,
      world,
      hero,
      progress,
      freeze(v) {
        controls.reset()
        paused = v
        if (!v) {
          $('world').style.filter = ''
          hero.tick(0, t, 0)
          frameCamera(1, true)
          save()
        }
      },
      visit(name) {
        hero.visible = true
        hero.studio = false
        enter(name)
      },
      ending() {
        hero.studio = false
        switchArea('theatre')
        finale.start()
        finale.update({ mode: 'ending', elapsed: 23, t, drag: false }, 0.01)
        finale.update({ mode: 'transform', elapsed: 6, t, drag: false }, 0.01)
        frameCamera(1, true)
      },
    })
  }
  function frameCamera(dt, snap = false) {
    rig({ hero, area, chapter, mode, elapsed, orbit, found }, dt, snap)
  }
  function card(...args) {
    change('card')
    showLetter(...args)
  }
  function switchArea(name) {
    $('world').style.filter = ''
    if (locations[name]) {
      dark = 0
      stage = progress.birthday ? 'open' : progress.blown ? 'gift' : 'cake'
      if (name !== 'birthday') progress[name] = true
    }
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
    $('depart').hidden = name !== 'walk' || !locations[area]
    $('pause').hidden = !['walk', 'silk', 'globe'].includes(name)
    if (name === 'piano') hero.playing = true
    else hero.playing = false
    mode = name
    elapsed = 0
    walkTo = null
    $('panel').hidden = true
    $('hud').hidden = $('controls').hidden = name !== 'walk'
    $('action').hidden = true
    $('notice').style.opacity = 0
    if (name === 'walk') {
      updateHud()
      save()
      if (locations[area]) $('hud').hidden = true
    }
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
  $('begin').onclick = () => start(false)
  async function start(resume) {
    if (mode !== 'title') return
    beginMusic()
    score('intro')
    mode = 'loading'
    $('fade').innerHTML = '<div class="openingArt">' + wings() + '</div>'
    $('fade').style.opacity = 1
    try {
      await Promise.all([
        wait(630),
        prepareArt(),
        prepareCup(),
        document.fonts.load('20px Korea'),
        document.fonts.load('18px Caps'),
      ])
    } catch (error) {
      console.error('Loading the local art failed', error)
      mode = 'title'
      $('fade').replaceChildren()
      $('fade').style.opacity = 0
      $('begin').textContent = 'Retry loading the story'
      return
    }
    build()
    $('fade').replaceChildren()
    $('title').hidden = true
    if (resume) {
      chapter = progress.chapter
      stars.forEach((v, i) => {
        v.visible = !progress.stars[i]
        outside.strings[2 * i + 1].visible = !v.visible
      })
      letter.visible = false
      hero.position.set(bend(progress.z), 0, progress.z)
      cat.position.copy(hero.position)
      cat.position.x += 1
      score('street')
      change('walk')
      frameCamera(1, true)
    } else change('intro')
    $('fade').style.opacity = 0
  }
  function objectives() {
    if (locations[area]) {
      const present = area === 'birthday' && stage !== 'cake'
      return [
        {
          memory: true,
          name: present
            ? stage === 'open'
              ? 'Visit the music box'
              : 'Open the present'
            : locations[area][4],
          p: vec(area === 'birthday' ? (present ? 1 : -0.78) : 0, 0, -1.47),
        },
        exit,
      ]
    }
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
    const nearby =
      area === 'street' && chapter && doors.find((d) => (d.id !== 'birthday' || unlocked()) && gap(d) < 2.16)
    if (nearby) return nearby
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
    let a = doors.find((d) => d.id === area) ?? (area === 'cafe' ? stops[3] : stops[4])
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
    if (a.id) enter(a.id)
    else if (a.memory) inspect()
    else if (a === entry) {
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
    tilt = 0
    progress.complete = true
    save()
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
    if (paused) return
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
      if (chapter && Math.floor(t / 5) !== Math.floor((t - dt) / 5)) save()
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
    memories(dt)
    scene.blue.fly(t, 0.78)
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
    getMode: () => (paused ? 'pause' : mode),
    interact,
    closest,
    gap,
    playNote: pianoPuzzle.pressKey,
    adjustLight: (k) => lightsPuzzle.keyboard(k),
    rotateGlobe: (dx, dy) => {
      if (progress.birthday) tilt = clamp(tilt + dy * 0.013, -pi, pi)
      finale.rotate(dx)
    },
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
      return objectives().sort((a, b) => (area === 'street' ? gap(a) - gap(b) : 0))[0]
    },
    walkTo(point) {
      walkTo = point.clone()
    },
  }
}
