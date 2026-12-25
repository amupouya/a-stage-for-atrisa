import { s, pi, ease, clamp } from '../world/craft.js'
import { fx, score } from '../music.js'
import { $, panel } from '../ui/dom.js'
export function createPerformance({ hero, cat, model, hall, hem, keyLight, stageCat }, change, globe) {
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
  function update({ elapsed, mode, drag, t }, dt) {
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
      const v = mode === 'globe' ? 1 : ease(u / 5)
      if (mode === 'transform' && v > 0.01) {
        const angle = model.turn.rotation.y
        model.turn.rotation.y += (Math.round(angle / (2 * pi)) * 2 * pi + 0.29 - angle) * dt * 1.42
      }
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
