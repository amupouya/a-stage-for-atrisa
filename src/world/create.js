import { memoryRoom } from '../memories/rooms.js'
import { paperStar, displayOffset } from './paper.js'
import { keepsake } from './finale.js'
import { T, pi, s, c, ease, group, place, ball, box, rod, star, glow, pool, lamp, snow } from './craft.js'
import { street, sky, bend } from './seoul.js'
import { interior, auditorium } from './rooms.js'
import { atrisa, kitten } from './cast.js'
import { stops, entry } from '../game/locations.js'
export function createWorld(world) {
  const feet = [],
    mist = [],
    stars = []
  const skyline = sky(world)
  const streetFog = world.fog
  const outside = street(world)
  const cafe = interior(world, true)
  const gallery = interior(world, false)
  const hall = auditorium(world)
  const model = keepsake(hall.g, outside)
  const areas = { street: outside, cafe, gallery, theatre: hall }
  const hero = atrisa(world)
  const cat = kitten(world)
  const stageCat = kitten(hall.g)
  const hem = place(world, new T.HemisphereLight('#ffe9ff', '#ba94bd', 1.33))
  const keyLight = place(world, new T.DirectionalLight('#ffdfbc', 1.81), -7, 10, 5)
  const rim = place(world, new T.DirectionalLight('#95bfff', 1.46), 3, 5, -8)
  let warm = lamp(world, 0, 2, 0, '#ffb05d', 3.3, 5)
  hero.add(warm)
  warm.position.set(-1.6, 2.1, 1.12)
  const flakes = snow(outside.g, 2450, 24, 16, 44, 0.046)
  const foreground = snow(outside.g, 285, 13, 9, 16, 0.077)
  const powder = group(hero)
  for (let i = 0; i < 36; i++)
    ball(
      powder,
      '#fffafa',
      Math.sin(i * 17) * 0.22,
      1.994 - 0.079 * Math.abs(Math.sin(i * 17)),
      0.093 * Math.cos(i * 3),
      0.005 + 0.002 * (i % 3),
      0.003,
      0.008,
      6,
    )
  const dust = []
  for (let j = 0; j < 16; j++) dust.push(ball(outside.g, '#f1f3ff', 0, 0, 0, 0.011, 0.014, 0.011, 5))
  for (let i = 0; i < 28; i++) feet.push(pool(outside.g, 0, 0.024, 0, 0.143, 0.314, '#494477', 0))
  for (let a of [cafe, outside])
    for (let pos of a.steam)
      for (let i = 0; i < 5; i++) {
        let m = glow(a.g, ...pos.toArray(), 0.3, '#fff5eb', 0.43)
        mist.push({ m, pos, delay: i * 0.2 })
      }
  for (let i = 0; i < 3; i++) {
    let m = group(outside.g, ...stops[i].p.toArray())
    paperStar(m, 0, 0, 0, 0.266)
    glow(m, 0, 0, 0.12, 1.52, '#ffad38', 0.94)
    for (let j = 0; j < 7; j++) ball(m, '!#fffabb', 0.32 * s(j), 0.34 * c(j), 0.14 * s(j * 3), 0.015)
    stars.push(m)
    stops[i].obj = m
  }
  const letter = group(outside.g, entry.p.x, 0.59, entry.p.z)
  box(letter, '#fff0c8', 0, 0, 0, 0.573, 0.346, 0.04, 0.019)
  for (let i of [-1, 1]) rod(letter, '#bd8e59', [i * 0.28, 0.165, 0.025], [0, -0.031, 0.025], 0.006)
  ball(letter, '#b11129', 0, -0.03, 0.035, 0.067, 0.067, 0.021)
  star(letter, 0, -0.03, 0.058, 0.044)
  glow(letter, 0, 0, 0, 1.35)
  const wish = group(outside.g)
  wish.visible = false
  paperStar(wish, 0, 0, 0, 0.165)
  glow(wish, 0, 0, 0, 1.28, '#ffb346', 0.66)
  function animateWish(found, time) {
    wish.visible = !!found
    if (!found) return
    const u = ease((time - 0.18) / 1.58)
    const side = found.side
    wish.position.copy(found.display)
    wish.position.x -= side * (0.59 - 0.4 * u)
    wish.position.z += side * 0.31 * (1 - u)
    wish.position.y += (-0.57 + 1.074 * u) * displayOffset.scale
    wish.rotation.set(0, (-side * pi) / 2 + pi * 2 * u, 0.31 * s(u * pi))
    wish.scale.setScalar((0.82 + s(pi * u) * 0.45) * (1 - ease((u - 0.9) / 0.1)))
  }
  const marker = group(world)
  paperStar(marker, 0, 0, 0, 0.149)
  glow(marker, 0, 0, 0, 0.9)
  hero.position.set(0, 0, 18)
  hero.rotation.y = pi
  cat.position.set(1.63, 0, 16.35)
  cat.rotation.y = -0.52

  function showArea(name) {
    areas[name] ??= memoryRoom(world, name)
    for (let [n, a] of Object.entries(areas)) a.g.visible = n === name
    skyline.visible = name === 'street'
    world.fog = skyline.visible ? streetFog : null
    world.background.set(skyline.visible ? '#334371' : '#1f1123')
    const cafeLight = name === 'cafe'
    rim.color.set(cafeLight ? '#ffcd91' : '#95bfff')
    rim.intensity = cafeLight ? 1.12 : name === 'gallery' ? 1.59 : 1.46
    hem.color.set(skyline.visible ? '#c5d0ff' : cafeLight ? '#ffdfc8' : '#ffe9ff')
    warm.intensity = skyline.visible ? 3.3 : 2.7
    hem.intensity = skyline.visible ? 0.94 : name === 'theatre' ? 0.6 : 0.88
    keyLight.intensity = skyline.visible ? 1.33 : name === 'theatre' ? 0.62 : 1.25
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
      hall.seatLight.position.set(0, 2.52, 0.53)
      hall.seatLight.intensity = 8
      hall.curtains.forEach((v, i) => {
        v.position.x = (i ? 1 : -1) * 4.51
        v.scale.x = 1
      })
      hall.ray.material.opacity = 0.123
    }
  }

  function animateWeather(dt, t, area) {
    powder.visible = area === 'street'
    if (area === 'street') {
      foreground.position.z = hero.position.z - 1
      foreground.tick(dt, t * 0.71, 1.4)
      for (let j = 0; j < dust.length; j++) {
        const u = (t * 2.7 + j * 0.14) % 1,
          step = feet.find((f) => f.material.opacity > 0.535)
        dust[j].visible = !!step
        if (step)
          dust[j].position.set(
            step.position.x + 0.15 * u * s(j),
            0.02 + 0.089 * s(u * pi),
            step.position.z + 0.165 * u * c(j),
          )
      }
      outside.life.tick(t, hero.position.z)
      const storefront = Math.abs(hero.position.x - bend(hero.position.z))
      warm.intensity = 2.9 + storefront * 0.92 + 0.31 * c(hero.position.z * 0.785)
      flakes.position.z = hero.position.z - 5
      flakes.tick(dt, t)
      letter.position.y = 0.78 + s(t * 1.9) * 0.061
      letter.rotation.y = 0.19 * s(t)
      for (let m of feet) {
        m.material.opacity = Math.max(0, m.material.opacity - dt * 0.054)
        m.visible = m.material.opacity > 0
      }
      stars.forEach((m, i) => {
        m.position.y = 1.47 + 0.13 * s(t * 2 + i)
        m.rotation.y = 0.71 * s(t * 1.48 + i)
      })
    }
    for (let { m, pos, delay } of mist) {
      let f = (t * 0.54 + delay) % 1
      m.position.copy(pos)
      m.position.y += f * 0.78
      m.position.x += s(t * 2 + f * 5 + pos.z) * f * 0.23
      m.material.opacity = s(pi * f) * 0.54
      m.scale.set(0.19 + f * 0.42, 0.31 + f * 0.66, 1)
    }
  }
  return {
    areas,
    outside,
    cafe,
    gallery,
    hall,
    model,
    hero,
    cat,
    stageCat,
    hem,
    keyLight,
    rim,
    warm,
    marker,
    letter,
    feet,
    stars,
    showArea,
    animateWeather,
    animateWish,
  }
}
