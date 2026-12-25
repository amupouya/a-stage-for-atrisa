import { texture, flat, box, group } from '../world/craft.js'
import { novels } from './writing.js'
export const sources = {
  photos: 'assets/photos.webp',
  hours: 'assets/hours.webp',
  novels: 'assets/novels.webp',
  city: 'assets/rooftops.webp',
}
const pictures = {},
  prints = new Map()
export async function prepareArt() {
  await Promise.all(
    Object.entries(sources).map(async ([name, url]) => {
      const img = new Image()
      img.src = url
      await img.decode()
      pictures[name] = img
    }),
  )
}
export function art(kind, i = 0) {
  const key = kind + i
  if (prints.has(key)) return prints.get(key)
  const book = kind === 'novels',
    city = kind === 'city'
  const result = texture(city ? 1536 : 396, city ? 864 : 594, (a, w, h) => {
    const image = pictures[kind]
    if (city) {
      a.drawImage(image, 0, 0, w, h)
      return
    }
    const sx = image.width / 3,
      sy = image.height / (book ? 3 : 2)
    a.drawImage(image, sx * (i % 3) + 3, sy * Math.floor(i / 3) + 3, sx - 6, sy - 6, 0, 0, w, h)
    if (!book) return
    const shade = a.createLinearGradient(0, 0, 0, h)
    for (const [u, col] of [
      [0, '#08050ce6'],
      [0.35, '#0e06133a'],
      [0.58, '#160b1400'],
      [1, '#08050aff'],
    ])
      shade.addColorStop(u, col)
    a.fillStyle = shade
    a.fillRect(0, 0, w, h)
    a.textAlign = 'center'
    a.strokeStyle = '#e2bc7e99'
    a.strokeRect(11, 11, w - 22, h - 22)
    a.shadowColor = '#080210'
    a.shadowBlur = 6
    a.fillStyle = '#ffe2a3'
    a.font = '22px Caps'
    a.fillText('Atrisa Ghafari', w / 2, 55)
    a.fillStyle = '#ffe9ce'
    a.font = i % 2 ? 'italic 45px SerifArt' : '36px Caps'
    let words = novels[i][0].split(' '),
      lines = ['']
    for (const word of words) {
      const phrase = (lines.at(-1) + ' ' + word).trim()
      if (a.measureText(phrase).width > w - 54) lines.push(word)
      else lines[lines.length - 1] = phrase
    }
    lines.reverse().forEach((line, j) => a.fillText(line, w / 2, h - 48 - j * 45))
    a.globalAlpha = 0.12
    for (let n = 0; n < 100; n++) a.fillRect(8 + ((n * 17 + i) % 6), (n * 83) % h, 1, (n * i) % 32)
  })
  prints.set(key, result)
  return result
}
export function framed(p, kind, i, x, y, z, w, frame = '#ac8555') {
  const g = group(p, x, y, z),
    h = w * 1.5
  box(g, '#1c1020', 0, 0, 0, w + 0.18, h + 0.18, 0.092, 0.032)
  for (const d of [0, 0.054]) {
    for (const side of [-1, 1]) {
      box(g, frame, side * (w / 2 + d), 0, 0.052, 0.025, h + 2 * d, 0.036)
      box(g, frame, 0, side * (h / 2 + d), 0.052, w + 2 * d, 0.025, 0.036)
    }
  }
  flat(g, art(kind, i), 0, 0, 0.066, w, h)
  return g
}
export function book(p, i, x, y, z, w) {
  const g = group(p, x, y, z),
    h = w * 1.5
  box(g, '#d7b890', 0, 0, 0, w * 0.968, h * 0.95, w * 0.166)
  for (const side of [-1, 1]) box(g, '#43182a', 0, 0, side * w * 0.094, w, h, w * 0.025)
  box(g, '#451e26', -w * 0.49, 0, 0, w * 0.061, h, w * 0.22)
  flat(g, art('novels', i), 0, 0, w * 0.109, w, h)
  return g
}
export function printHTML(kind, index) {
  const canvas = art(kind, index).image
  return (
    '<img draggable="false" alt="' +
    (kind === 'novels' ? novels[index][0] : 'Atrisa Ghafari') +
    '" src="' +
    canvas.toDataURL('image/jpeg', 0.95) +
    '">'
  )
}
