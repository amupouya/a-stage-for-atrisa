import { phrases, pitches } from './motif.js'
// An eight-bar score, arranged live for bells, felt piano and bowed strings.
let ctx,
  master,
  music,
  melody,
  air,
  noise,
  beat = 0,
  next = 0,
  scene = 'title',
  enabled = false
const progression = [
  [50, 57, 61, 66],
  [47, 54, 57, 62],
  [43, 50, 59, 62],
  [45, 52, 57, 61],
  [42, 49, 57, 62],
  [43, 50, 54, 59],
  [40, 47, 55, 62],
  [45, 52, 55, 61],
]
const tune = [
  78,
  81,
  83,
  81,
  78,
  76,
  74,
  null,
  71,
  74,
  78,
  81,
  76,
  74,
  73,
  null,
  74,
  78,
  81,
  85,
  83,
  81,
  78,
  76,
  74,
  71,
  69,
  74,
  73,
  71,
  69,
  null,
]
function channel(dest, pan) {
  let q = ctx.createStereoPanner()
  q.pan.value = pan
  q.connect(dest)
  return q
}
function note(midi, vol, duration, start = ctx.currentTime, type = 'piano', out = music) {
  let hz = 440 * 2 ** ((midi - 69) / 12)
  let partials = type === 'strings' ? [1, 1.005, 2] : type === 'bell' ? [1, 2.01, 3.98] : [1, 2, 3.01, 4.03]
  partials.forEach((f, i) => {
    let osc = ctx.createOscillator(),
      v = ctx.createGain(),
      a = v.gain
    osc.type = type === 'strings' ? 'triangle' : 'sine'
    osc.frequency.value = hz * f
    let peak = vol * (i === 0 ? 1 : type === 'strings' ? 0.38 : 0.46 / i ** 1.58)
    a.setValueAtTime(0.00001, start)
    a.exponentialRampToValueAtTime(peak, start + (type === 'strings' ? 0.61 : 0.012))
    a.exponentialRampToValueAtTime(0.00001, start + duration / (type === 'strings' ? 1 : 1 + 0.27 * i))
    osc.connect(v)
    v.connect(out)
    osc.start(start)
    osc.stop(start + duration + 0.01)
  })
}
function hiss(duration, vol, freq, pan = 0, delay = 0) {
  if (!ctx) return
  let n = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(),
    v = ctx.createGain(),
    t = ctx.currentTime + delay
  n.buffer = noise
  n.loop = true
  f.type = 'bandpass'
  f.frequency.value = freq
  v.gain.setValueAtTime(0, t)
  v.gain.linearRampToValueAtTime(vol, t + duration * 0.13)
  v.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  n.connect(f)
  f.connect(v)
  v.connect(channel(master, pan))
  n.start(t)
  n.stop(t + duration)
}
// A missing arrangement is a rest. Keep the effects bus open for the
// floorboards, paper, cat and hand-played notes.
const arrangements = {
  books: { step: 0.69, level: 0.48 },
  photos: { step: 0.82, level: 0.31 },
  hours: { step: 0.36, level: 0.65 },
  float: { step: 0.84, level: 0.38 },
  birthday: { step: 0.61, level: 0.48 },
  title: { step: 0.51, level: 0.74 },
  street: { step: 0.48, level: 0.78 },
  cafe: { step: 0.56, level: 0.72 },
  gallery: { step: 0.62, level: 0.56 },
  globe: { step: 0.73, level: 0.5 },
}
function schedule() {
  const part = arrangements[scene]
  if (!enabled || ctx.state !== 'running' || !part) return
  if (next < ctx.currentTime) next = ctx.currentTime + 0.03
  while (next < ctx.currentTime + 0.36) {
    const b = beat % 8,
      j = Math.floor(beat / 8) % 8,
      ch = progression[j]
    if (scene === 'birthday' && b % 2 === 0) note(ch[b / 2] + 24, 0.056, 3.8, next, 'bell')
    const sparse = scene === 'birthday' || scene === 'float' || scene === 'gallery' || scene === 'globe'
    const rest = j % 4 === 3 && b >= 4
    if (!rest) {
      if ((!sparse && b !== 3 && b !== 7) || b === 0 || b === 4)
        note(ch[[0, 1, 2, 3, 1, 3, 2, 1][b]], 0.071, 2.95, next)
      const m = tune[Math.floor(beat / 2) % 32]
      if (m && !(b % 2) && (!sparse || b === 2 || b === 6)) {
        note(m, 0.065, 3.8, next, scene === 'gallery' ? 'bell' : 'piano')
        if (scene === 'street' && b === 0) note(m + 12, 0.017, 2.5, next + 0.065, 'bell')
      }
      if (!b && !sparse) {
        for (const k of [0, 2]) note(ch[k] - (k ? 0 : 12), 0.023, part.step * 10, next, 'strings')
        if (scene === 'cafe' && j % 2 === 0) hiss(1.7, 0.034, 1700, -0.7)
      }
    }
    beat++
    next += part.step
  }
}
export function audio(on) {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    melody = ctx.createGain()
    melody.connect(master)
    music = ctx.createGain()
    music.connect(master)
    let echo = ctx.createDelay(),
      send = ctx.createGain()
    echo.delayTime.value = 0.34
    send.gain.value = 0.185
    music.connect(echo)
    echo.connect(send)
    send.connect(master)
    send.connect(echo)
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
    let a = noise.getChannelData(0)
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    let wind = ctx.createBufferSource(),
      low = ctx.createBiquadFilter()
    wind.buffer = noise
    wind.loop = true
    low.frequency.value = 335
    air = ctx.createGain()
    air.gain.value = 0.046
    wind.connect(low)
    low.connect(air)
    air.connect(master)
    wind.start()
    setInterval(schedule, 90)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) ctx.suspend()
      else if (enabled) ctx.resume()
    })
  }
  enabled = on
  ctx.resume()
  master.gain.setTargetAtTime(on ? 0.67 : 0, ctx.currentTime, 0.12)
  schedule()
}
export function score(name) {
  scene = name
  if (!ctx) return
  // Release unsounded notes when a player turns a page early.
  melody.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
  melody = ctx.createGain()
  melody.connect(master)
  const airLevel = { intro: 0.11, street: 0.125, cafe: 0.04, gallery: 0.019, theatre: 0.008 }[name] ?? 0
  air.gain.setTargetAtTime(airLevel, ctx.currentTime, 0.38)
  const part = arrangements[name]
  music.gain.setTargetAtTime(part?.level ?? 0, ctx.currentTime, part ? 0.36 : 0.17)
  beat = 0
  next = ctx.currentTime + (name === 'globe' ? 3.4 : 0.64)
}
function phrase(index, delay, volume, pace, type = 'piano', transpose = 0, pan = 0) {
  const out = channel(melody, pan)
  phrases[index].forEach((key, i) => {
    const last = i === phrases[index].length - 1
    note(
      pitches[key] + transpose,
      volume * (last ? 0.83 : 1),
      last ? 4.7 : 3.26,
      ctx.currentTime + delay + i * pace,
      type,
      out,
    )
  })
}
export function key(i) {
  if (ctx && enabled) note(pitches[i], 0.31, 2.48, ctx.currentTime, 'piano', master)
}
export function fx(name, pan = 0) {
  if (!ctx || !enabled) return
  let t = ctx.currentTime
  if (name === 'step') hiss(0.25, 0.143, scene === 'street' ? 2300 : 355, pan)
  if (name === 'curtain') {
    for (const side of [-1, 1]) hiss(4.32, 0.16, 442, side * 0.68, 0.18)
    hiss(1.65, 0.058, 1800, 0, 1.98)
  }
  if (name === 'applause') {
    // A few staggered handclaps in the balconies, falling away before the letter.
    for (let i = 0; i < 34; i++) {
      const v = Math.sin((Math.PI * (i + 1)) / 35)
      hiss(
        0.13 + Math.random() * 0.06,
        0.043 * v,
        850 + Math.random() * 1080,
        Math.random() * 1.7 - 0.85,
        i * 0.058 + Math.random() * 0.038,
      )
    }
  }
  if (name === 'paper') {
    hiss(0.33, 0.072, 3660, pan)
    hiss(0.48, 0.061, 1450, pan, 0.13)
  }
  if (name === 'bell') {
    note(95, 0.037, 1.56, t, 'bell', channel(master, pan))
    note(88, 0.025, 1.3, t + 0.116, 'bell', channel(master, pan))
  }
  if (name === 'flutter')
    [76, 83, 81].forEach((n, i) => note(n, 0.043, 2.9, ctx.currentTime + i * 0.31, 'bell'))
  if (name === 'distant') phrase(0, 0.52, 0.115, 0.68, 'piano', 0, -0.47)
  if (name === 'box') phrase(1, 0.87, 0.071, 0.43, 'bell', 12, 0.28)
  if (name === 'memory') phrase(0, 0.21, 0.091, 0.87)
  if (name === 'resolve') phrase(2, 0.18, 0.081, 0.71)
  if (name === 'rise' || name === 'glass') {
    for (const pitch of [36, 48, 55, 64]) note(pitch, 0.036, 6.3, t, 'strings', melody)
    phrase(1, 0.41, 0.064, 0.69, name === 'rise' ? 'piano' : 'bell', name === 'rise' ? 0 : 12)
  }
  if (name === 'cat') {
    let o = ctx.createOscillator(),
      v = ctx.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(510, t)
    o.frequency.exponentialRampToValueAtTime(837, t + 0.134)
    o.frequency.exponentialRampToValueAtTime(439, t + 0.56)
    v.gain.setValueAtTime(0.001, t)
    v.gain.linearRampToValueAtTime(0.087, t + 0.13)
    v.gain.exponentialRampToValueAtTime(0.001, t + 0.6)
    o.connect(v)
    v.connect(channel(master, pan))
    o.start()
    o.stop(t + 0.62)
  }
  let notes = {
    lock0: [72],
    lock1: [76],
    lock2: [79],
    star: [72, 76, 79],
    door: [88, 81],
    shake: [86, 90, 93, 98, 93, 90],
  }[name]
  notes?.forEach((m, i) => note(m, 0.085, 2.2, t + 0.112 * i, 'bell', master))
}
