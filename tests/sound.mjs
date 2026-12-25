// Render the actual Web Audio graph to stereo samples without relying on
// wall-clock timing, a system sound card or a microphone.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox'],
})
try {
  const page = await browser.newPage()
  await page.route('**/src/main.js', (route) => route.fulfill({ body: '', contentType: 'text/javascript' }))
  await page.goto('http://127.0.0.1:8080/')
  const levels = await page.evaluate(async () => {
    const rate = 44100
    const render = new OfflineAudioContext(2, rate * 23, rate)
    const resume = render.resume.bind(render)
    // audio() unlocks the real-time context. Here we own the render clock.
    render.resume = () => Promise.resolve()
    window.AudioContext = function () {
      return render
    }
    const { audio, score, fx } = await import('./src/music.js')
    audio(true)
    score('hush')
    const cues = [
      [2, () => fx('distant')],
      [7, () => fx('rise')],
      [
        13,
        () => {
          fx('applause')
          fx('memory')
        },
      ],
      [
        17,
        () => {
          audio(false)
          fx('cat')
        },
      ],
      [
        19,
        () => {
          audio(true)
          fx('glass')
        },
      ],
    ]
    const events = cues.map(([time, play]) =>
      render.suspend(time).then(() => {
        play()
        return resume()
      }),
    )
    const result = await render.startRendering()
    await Promise.all(events)
    const left = result.getChannelData(0),
      right = result.getChannelData(1)
    function rms(begin, end, data = left) {
      let sum = 0
      const samples = data.subarray(Math.round(rate * begin), Math.round(rate * end))
      for (const value of samples) sum += value * value
      return Math.sqrt(sum / samples.length)
    }
    let peak = 0
    for (const channel of [left, right]) for (const x of channel) peak = Math.max(peak, Math.abs(x))
    return {
      peak,
      rest: rms(1.7, 1.98),
      left: rms(2.5, 4.7),
      right: rms(2.5, 4.7, right),
      rise: rms(7, 10),
      bow: rms(12.45, 12.95),
      applause: rms(13, 15),
      mute: rms(18, 18.95),
      glass: rms(19.2, 22),
    }
  })
  console.table(levels)
  assert.ok(levels.peak < 0.98)
  assert.ok(levels.left > levels.right * 1.35)
  for (const name of ['left', 'rise', 'applause', 'glass']) assert.ok(levels[name] > 0.002, name)
  for (const name of ['rest', 'bow', 'mute']) assert.ok(levels[name] < 0.0003, name)
  console.log('Stereo, dynamics, rests and mute passed.')
} finally {
  await browser.close()
}
