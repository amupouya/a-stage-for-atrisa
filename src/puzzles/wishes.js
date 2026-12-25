// Hand-drawn shop keepsakes. Each shop holds one piece of the play.
const wishes = [
  {
    prompt: '“I have a cast, but no broken bones. My pages come to life when someone speaks.”',
    items: ['An atlas', 'A play', 'A diary'],
    answer: 1,
    hint: 'Look for the little stage curtains.',
  },
  {
    prompt: '“Even on a winter night, I wear the colour of the scarf around your neck.”',
    items: ['Winter roses', 'Snowdrops', 'Golden bells'],
    answer: 0,
    hint: 'Which flowers match the burgundy wool?',
  },
  {
    prompt: '“The moon is on the wrapping. A star is hiding just beneath it.”',
    items: ['Pine', 'Snow', 'Moon'],
    answer: 2,
    hint: 'Look closely at the gold crescent.',
  },
]
const icons = [
  '<circle r="13"/><ellipse rx="6" ry="13"/><path d="M-12 -4H12M-12 5H12"/>',
  '<path d="M-14 12V-12H14V12M-14 -11Q-8 -3 0 -12Q6 -4 14 -11M-14 0Q-6 -1 -6 -8M-14 1Q-9 4 -8 12H-14M14 0Q6 -1 6 -8M14 1Q9 4 8 12H14"/>',
  '<path d="M-10 14L7 -7M-3 5Q-10 -12 12 -14Q12 6 -3 5ZM-6 10H11"/>',
  '<path d="M0 -16L-10 -3H-5L-14 8H14L5 -3H10ZM0 8V14"/>',
  '<path d="M0 -15V15M-13 8L13 -8M-13 -8L13 8M-4 -12L0 -8L4 -12M-4 12L0 8L4 12"/>',
  '<path fill="#fbe6a6" d="M6 -14A14 14 0 1 0 14 7Q-5 8 6 -14Z"/>',
]
function draw(shop, i) {
  let color = ['#365557', '#922744', '#374364'][i],
    gold = '#f5cb83'
  let art = ''
  if (!shop)
    art =
      '<rect x="22" y="12" width="57" height="75" rx="4" fill="' +
      color +
      '"/><path d="M29 12V87M22 22H29M22 75H29"/><rect x="33" y="17" width="41" height="64" rx="1"/><path d="M57 81V94L61 91L65 94V81" fill="#c4533d"/><g transform="translate(53 48)">' +
      icons[i] +
      '</g>'
  if (shop === 1) {
    for (let j = 0; j < 7; j++) {
      let x = [27, 66, 50, 37, 77, 22, 58][j],
        y = [33, 24, 18, 45, 43, 51, 39][j]
      art +=
        '<path stroke="#78a681" d="M50 86L' +
        x +
        ' ' +
        y +
        '"/><g transform="translate(' +
        x +
        ' ' +
        y +
        ')" stroke="#ffe0a6" stroke-width=".8" fill="' +
        ['#b32540', '#f9ebce', '#ec9e37'][i] +
        '">'
      for (let k = 0; k < 5; k++)
        art += '<ellipse cy="-6" rx="5.6" ry="7" transform="rotate(' + k * 72 + ')"/>'
      art += '<circle r="3" fill="#eba849"/></g>'
    }
    art +=
      '<path fill="#bd9262" d="M17 51Q47 75 82 48L55 91H45Z"/><path d="M29 67Q48 81 68 67M49 73L34 89M52 73L68 88" stroke="#951f35" stroke-width="4"/>'
  }
  if (shop === 2)
    art =
      '<path d="M51 31Q13 17 28 9Q41 4 51 31Q57 3 71 10Q85 22 51 31" fill="#b74143" stroke-width="3"/><rect x="14" y="35" width="72" height="51" fill="' +
      color +
      '"/><rect x="10" y="29" width="80" height="12" rx="2" fill="' +
      color +
      '"/><path d="M26 29V86H34V29" fill="#d59955"/><g transform="translate(59 63)">' +
      icons[i + 3] +
      '</g>'
  return (
    '<svg aria-hidden="true" viewBox="0 0 100 100"><g stroke="' +
    gold +
    '" stroke-width="1.5" stroke-linejoin="round" fill="none">' +
    art +
    '</g></svg>'
  )
}
export function searchShop(panel, index, name, found, back) {
  const clue = wishes[index]
  panel(
    '<div class="card"><div class="label">The Street of Wishes</div><h2>' +
      name +
      '</h2><p>' +
      clue.prompt +
      '</p><div class="keepsakes">' +
      clue.items.map((item, i) => '<button>' + draw(index, i) + item + '</button>').join('') +
      '</div><p id="whisper">Where is the paper star?</p><button id="back" class="small">Step away</button></div>',
  )
  document.querySelectorAll('.keepsakes button').forEach(
    (el, i) =>
      (el.onclick = () => {
        if (clue.answer === i) {
          found()
          return
        }
        el.disabled = true
        document.getElementById('whisper').textContent = clue.hint
      }),
  )
  document.getElementById('back').onclick = back
}
