// An eight-bar score, arranged live for bells, felt piano and bowed strings.
let ctx,
  master,
  music,
  air,
  noise,
  clock,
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
function schedule() {
  if (ctx.state !== 'running') return
  if (next < ctx.currentTime) next = ctx.currentTime + 0.03
  while (next < ctx.currentTime + 0.42) {
    let b = beat % 8,
      j = Math.floor(beat / 8) % 8,
      ch = progression[j],
      wide = scene === 'final',
      step = wide ? 0.32 : scene === 'cafe' ? 0.36 : 0.41
    let time = next
    if (scene !== 'puzzle') {
      note(ch[[0, 1, 2, 3, 1, 3, 2, 1][b]], 0.083, 2.79, time)
      let m = tune[Math.floor(beat / 2) % 32]
      if (!(b % 2) && m) {
        note(m, 0.081, 2.99, time, 'piano')
        if (scene !== 'theatre') note(m + 12, 0.027, 2.3, time + 0.034, 'bell')
      }
      if (b === 0) {
        for (let k of [0, 2, 3]) note(ch[k] - (k ? 0 : 12), wide ? 0.059 : 0.026, step * 11, time, 'strings')
        if (wide) note(ch[1] + 12, 0.047, step * 10, time, 'strings')
        if (scene === 'cafe') hiss(1.7, 0.038, 1700, -0.7)
      }
      if (wide && b % 2) note(ch[3 - (b % 3)] + 24, 0.029, 1.72, time, 'bell')
    }
    beat++
    next += step
  }
}
export function audio(on) {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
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
    air.gain.value = 0.076
    wind.connect(low)
    low.connect(air)
    air.connect(master)
    wind.start()
    clock = setInterval(schedule, 90)
  }
  enabled = on
  ctx.resume()
  master.gain.setTargetAtTime(on ? 0.67 : 0, ctx.currentTime, 0.12)
  schedule()
}
export function score(name) {
  scene = name
  if (!ctx) return
  air.gain.setTargetAtTime(name === 'street' ? 0.128 : name === 'cafe' ? 0.044 : 0.012, ctx.currentTime, 0.55)
  music.gain.setTargetAtTime(name === 'puzzle' ? 0.03 : name === 'theatre' ? 0.37 : 1, ctx.currentTime, 0.34)
  if (name === 'final') beat = 0
}
export function key(i) {
  if (ctx) note([60, 62, 64, 65, 67, 69, 71][i], 0.31, 2.48, ctx.currentTime, 'piano', master)
}
export function fx(name, pan = 0) {
  if (!ctx || !enabled) return
  let t = ctx.currentTime
  if (name === 'step') hiss(0.25, 0.143, scene === 'street' ? 2300 : 355, pan)
  if (name === 'curtain') hiss(4, 0.3, 482)
  if (name === 'applause')
    for (let i = 0; i < 155; i++)
      hiss(0.13, 0.027 + Math.random() * 0.09, 780 + Math.random() * 1800, Math.random() * 2 - 1, i * 0.027)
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
    star: [74, 78, 81, 86, 90],
    door: [88, 81],
    shake: [86, 90, 93, 98, 93, 90],
    glint: [86, 93],
  }[name]
  notes?.forEach((m, i) => note(m, 0.085, 2.2, t + 0.112 * i, 'bell', master))
}
