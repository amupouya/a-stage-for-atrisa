import { $, wait, panel } from '../ui/dom.js'
import { score, fx, key } from '../music.js'
export function createPiano(change) {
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
    $('phrase').textContent = 'Phrase ' + (phrase + 1) + ' of ' + phrases.length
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
    if (playing) return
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
    if (++phrase < phrases.length) {
      demo()
      return
    }
    change('box')
    score('cafe')
    fx('star')
  }

  return {
    open: startPiano,
    pressKey,
    reset() {
      phrase = 0
      input = 0
      playing = false
    },
  }
}
