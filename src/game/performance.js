import { wings } from '../memories/reader.js'
import { s, pi, ease, vec } from '../world/craft.js'
import { show } from './direction.js'
import { fx, score } from '../music.js'
import { $, panel } from '../ui/dom.js'
export function createPerformance(
  { hero, cat, model, hall, hem, keyLight, rim, warm, stageCat },
  change,
  globe,
) {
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
  let shake = 0,
    spin = 0,
    page = 0,
    previous = -1
  const mouth = vec(),
    resting = vec(-0.15, 1.215, -2.14)
  function ending() {
    change('ending')
    score('hush')
    previous = -1
    spin = shake = 0
    hero.visible = true
    stageCat.greet(-10)
    model.envelope.visible = model.rain.visible = false
    hero.position.set(0, 0, 0.26)
    hero.rotation.y = pi
    cat.visible = false
    hall.chandeliers.visible = false
    model.g.visible = true
    model.g.rotation.set(0, 0, 0)
    model.turn.rotation.y = -1.24
    model.glass.visible = model.plaque.visible = model.flakes.visible = false
    model.envelope.scale.setScalar(1)
    model.g.position.set(0, 1.18, -6.23)
    model.g.scale.setScalar(1)
  }
  function read(i) {
    page = i
    if (i === verses.length) {
      score('hush')
      previous = -1
      change('transform')
      return
    }
    change('verse')
    score('hush')
    if (i === 2) fx('memory')
    if (i === 5) fx('resolve')

    panel(
      '<div>' +
        verses[i]
          .map(
            (l, j) =>
              (l.startsWith('메리') ? '<p lang="ko" class="' : '<p class="') +
              (l === 'Dear Atrisa,' || l === '— Pouya' ? 'writing' : '') +
              '" style="animation-delay:' +
              (j * 1.27 + (l === '— Pouya' ? 0.75 : 0.22)) +
              's">' +
              l +
              (l === '— Pouya' ? '<span class="signatureWing">' + wings() + '</span>' : '') +
              '</p>',
          )
          .join('') +
        '<button id="next" class="small" aria-label="Next lines">✦ &nbsp; ›</button></div>',
      'verse',
    )
    $('next').onclick = () => read(i + 1)
  }
  function stage(u, t) {
    const dim = ease((u - 1.6) / 3.12),
      light = ease((u - 5.22) / 2.2),
      open = ease((u - show.curtain) / 5.5)
    const close = u >= show.delivery && u < show.wide
    hall.ray.visible = dim < 1
    hall.ray.material.opacity = 0.123 * (1 - dim)
    hall.seatLight.intensity = 8 * (1 - dim)
    hem.intensity = 0.6 - 0.51 * dim + 0.13 * light
    keyLight.intensity = 0.62 - 0.57 * dim + 0.12 * light
    rim.intensity = 1.46 - 1.28 * dim + 0.76 * light
    warm.intensity = 2.7 * (1 - dim)
    hall.spot.visible = hall.poolLight.visible = light > 0
    hall.spot.material.opacity = light * 0.066
    hall.poolLight.material.opacity = light * 0.45
    hall.stageLight.intensity = light * 32
    hall.curtains.forEach((v, i) => {
      v.position.x = (i ? 1 : -1) * (4.51 + open * 3.85)
      v.scale.x = 1 - open * 0.83
    })
    // Steal the house special for the messenger once the audience is dark.
    if (close) {
      hall.seatLight.position.set(-0.62, 2.52, -1.34)
      hall.seatLight.intensity = 3.1
    } else hall.seatLight.position.set(0, 2.52, 0.53)
    const cue = (mark) => previous < mark && u >= mark
    if (cue(show.reaction + 0.44)) fx('flutter', -0.22)
    if (cue(show.curtain)) fx('curtain')
    if (cue(8.15)) fx('rise')
    if (cue(13.45)) fx('bell', -0.68)
    if (cue(show.release + 0.41)) fx('paper')
    if (cue(20.96)) stageCat.greet(t)
    if (cue(show.wide)) fx('applause')
    if (cue(show.wide + 0.33)) fx('memory')
    previous = u
    stageCat.visible = model.envelope.visible = u >= show.entrance
    if (stageCat.visible) {
      const cross = ease((u - show.entrance) / 4.78)
      const turn = ease((u - 16.04) / 1.44)
      const drop = ease((u - show.release) / 0.67)
      const bow = ease((u - show.bow) / 0.61) * (1 - ease((u - show.bow - 1.03) / 0.7))
      stageCat.position.set(-6.64 + cross * 6.84, 1.19, -2.56 + 0.077 * turn)
      stageCat.rotation.y = (pi / 2) * (1 - turn) - turn * 0.28
      stageCat.tick(t, Math.min(1, 4.6 * (1 - cross)), bow * 0.79 + 0.29 * s(pi * drop))
      // Top edge held at the muzzle, then hinge the invitation onto the boards.
      const letter = model.envelope
      stageCat.mouth(mouth)
      letter.rotation.order = 'YXZ'
      letter.rotation.set((1 - drop) * 1.28, (1 - drop) * stageCat.rotation.y, 0)
      letter.position.set(0, 0, 0.159).applyEuler(letter.rotation).add(mouth).lerp(resting, drop)
    }
    const snow = ease((u - 21.98) / 3.6)
    model.rain.visible = snow > 0
    model.snowfall(snow)
    model.turn.rotation.y = -1.24 + 1.53 * ease((u - 6.1) / 18.95)
  }
  function update({ elapsed: u, mode, drag, t }, dt) {
    if (mode === 'ending') {
      stage(u, t)
      if (u >= show.letter) read(0)
    } else if (mode === 'verse') {
      stageCat.tick(t, 0)
      if (u > verses[page].length * 1.35 + (page === verses.length - 1 ? 6.4 : 4.2)) read(page + 1)
    } else {
      const v = mode === 'globe' ? 1 : ease(u / 5)
      if (mode === 'transform') {
        if (previous < 1.17 && u >= 1.17) fx('glass')
        previous = u
        model.snowfall(1 - ease(u / 2.5))
        // The messenger slips offstage as the glass catches the light.
        stageCat.position.x = 0.2 + ease(u / 3.3) * 5.7
        stageCat.rotation.y = -0.28 + ease(u / 0.64) * 1.85
        stageCat.tick(t, ease(u / 0.67))
      }
      stageCat.visible = v < 0.7
      model.rain.visible = v < 0.5
      model.envelope.visible = v < 0.52
      model.envelope.scale.setScalar(1 - ease(u / 2.4))
      hero.visible = false
      model.glass.visible = model.flakes.visible = model.plaque.visible = true
      model.glass.material.uniforms.sweep.value = v
      model.flakes.material.opacity = 0.85 * v
      model.plaque.material.opacity = ease((v - 0.62) / 0.38)
      hall.spot.material.opacity = 0.066 * (1 - v)
      hall.stageLight.intensity = 32 + v * 15
      hem.intensity = 0.22 + 0.6 * v
      model.turn.rotation.y += dt * ((drag ? 0 : 0.048) + spin)
      spin *= Math.exp(-dt * 3)
      shake = Math.max(0, shake - dt * 0.48)
      model.g.rotation.z = 0.091 * shake * s(t * 21)
      model.g.position.x = 0.17 * shake * s(t * 21)
      if (mode === 'transform' && u > show.globe) {
        score('globe')
        globe()
      }
    }
    model.tick(dt, t, shake)
  }

  return {
    start: ending,
    update,
    shake() {
      shake = 1
      fx('shake')
    },
    rotate(dx) {
      model.turn.rotation.y += dx * 0.011
      spin = dx * 0.038
    },
  }
}
