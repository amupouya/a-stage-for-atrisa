export const $ = (id) => document.getElementById(id)
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
let toastId
export function say(text, ms = 4100) {
  clearTimeout(toastId)
  $('notice').textContent = text
  $('notice').style.opacity = 1
  toastId = setTimeout(() => ($('notice').style.opacity = 0), ms)
}
export function panel(html, style = '') {
  $('panel').className = style
  $('panel').innerHTML = html
  $('panel').hidden = false
}

export function showLetter(label, heading, body, button, onContinue, seal = false) {
  panel(`<div class="card paper">
   ${seal ? '<div class="seal">A</div>' : ''}
   <div class="label">${label}</div>
   <h2 class="writing">${heading}</h2>
   <p>${body}</p>
   <button class="jewel" id="next">${button}</button>
 </div>`)
  $('next').onclick = onContinue
}
