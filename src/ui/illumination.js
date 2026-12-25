// Positions on the 1672 × 941 painting. The projection below matches CSS background-size.
const lanterns = [
  [197, 400, 97],
  [167, 780, 130],
  [496, 481, 65],
  [1634, 485, 80],
  [645, 739, 41],
  [1185, 360, 35],
]
const branches = [
  [1425, 257],
  [1409, 295],
  [1457, 314],
  [1393, 382],
  [1444, 405],
  [1404, 458],
  [1350, 493],
  [1431, 496],
  [1323, 584],
  [1388, 550],
  [1365, 619],
  [1438, 588],
  [1303, 652],
  [1400, 695],
  [1332, 711],
]
const garland = [
  [494, 400],
  [511, 412],
  [526, 429],
  [544, 446],
  [562, 461],
  [579, 474],
  [596, 486],
  [613, 497],
  [631, 507],
  [649, 516],
  [666, 526],
  [684, 535],
  [700, 543],
  [716, 550],
  [730, 556],
  [744, 561],
  [1519, 334],
  [1540, 338],
  [1565, 335],
  [1590, 325],
  [1614, 311],
  [1639, 294],
  [1663, 266],
]
const { sin, cos, PI } = Math

function makeGlow() {
  const image = document.createElement('canvas')
  image.width = image.height = 128
  const ctx = image.getContext('2d')
  const light = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  light.addColorStop(0, '#fff8d6')
  light.addColorStop(0.24, '#ffb94b88')
  light.addColorStop(1, '#ff812000')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, 128, 128)
  return image
}

export function createIllumination(canvas) {
  const ctx = canvas.getContext('2d')
  const light = makeGlow()
  let sx,
    sy,
    dx,
    dy,
    pixelRatio,
    time = 0
  const trail = []
  const stars = Array.from({ length: 44 }, () => [
    290 + Math.random() * 1100,
    Math.random() * 230,
    3 + Math.random() * 8,
  ])
  function resize() {
    pixelRatio = Math.min(devicePixelRatio, 1.5)
    canvas.width = innerWidth * pixelRatio
    canvas.height = innerHeight * pixelRatio
    sx = innerWidth / 1672
    sy = innerHeight / 941
    if (innerWidth / innerHeight < 1.8) sx = sy = Math.max(sx, sy)
    dx = (innerWidth - 1672 * sx) / 2
    dy = (innerHeight - 941 * sy) / 2
  }
  function glow(x, y, r, alpha) {
    ctx.globalAlpha = alpha
    ctx.drawImage(light, x - r, y - r, 2 * r, 2 * r)
  }
  function twinkle(x, y, r, alpha, turn = 0) {
    if (alpha < 0.025) return
    glow(x, y, r * 1.6, alpha * 0.6)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(turn)
    ctx.globalAlpha = alpha
    ctx.fillStyle = '#ffedb5'
    ctx.beginPath()
    ctx.moveTo(0, -r)
    for (let i = 0; i < 4; i++) {
      ctx.quadraticCurveTo(0, 0, r, 0)
      ctx.rotate(PI / 2)
    }
    ctx.fill()
    ctx.restore()
  }
  function meteor(t, startX, startY) {
    if (t > 1) return
    const x = startX - t * 390,
      y = startY + t * 157
    const streak = ctx.createLinearGradient(x, y, x + 170, y - 68)
    streak.addColorStop(0, '#ffe4ac')
    streak.addColorStop(1, '#ffc47100')
    ctx.globalAlpha = sin(PI * t)
    ctx.strokeStyle = streak
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 170, y - 68)
    ctx.stroke()
    twinkle(x, y, 10, sin(PI * t))
  }
  function paint(t) {
    time = t
    ctx.resetTransform()
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    ctx.globalCompositeOperation = 'lighter'
    ctx.save()
    ctx.translate(dx, dy)
    ctx.scale(sx, sy)
    stars.forEach(([x, y, r], i) => twinkle(x, y, r, Math.max(0, sin(i * 11 + t * 1.51)) ** 12 * 0.86))
    meteor(((t + 1.2) % 9) / 1.6, 1320, 12)
    meteor(((t + 6) % 13) / 1.3, 739, -12)
    glow(296, 76, 94, 0.12 + 0.065 * sin(t * 1.6))
    glow(1185, 309, 14, Math.max(0, sin(t * 4)) ** 4)
    lanterns.forEach(([x, y, r], i) =>
      glow(x, y, r, 0.22 + 0.12 * sin(t * 2.7 + i) + 0.05 * cos(t * 5.8 + i)),
    )
    branches.forEach(([x, y], i) =>
      twinkle(x, y, 10 + (i % 6), Math.max(0, sin(t * 2 + i * 17)) ** 6, t * 0.24),
    )
    twinkle(1434, 203, 44, 0.23 + 0.19 * sin(t * 2.2), t * 0.24)
    garland.forEach(([x, y], i) => glow(x, y, 24, 0.23 + 0.22 * cos(t * 3.4 - i * 0.64)))
    // Narrow glints reflected in the cobbles.
    ctx.scale(1, 0.125)
    for (const [x, y] of [
      [462, 866],
      [1043, 757],
      [1272, 859],
      [648, 814],
    ]) {
      for (let i = 0; i < 9; i++)
        glow(x + sin(i * 4 + x) * 24, (y + i * 5) * 8, 10 + i, 0.24 + 0.21 * sin(i + t * 2.4 + x))
    }
    ctx.restore()
    while (trail.length && t - trail[0].born > 0.88) trail.shift()
    trail.forEach(({ x, y, born }, i) => {
      const age = (t - born) / 0.88
      twinkle(x + sin(i * 2) * age * 11, y - age * 35, (1 - age) * 8, (1 - age) * 0.8, age)
    })
  }
  function spark(x, y) {
    const last = trail.at(-1)
    if (last && Math.hypot(last.x - x, last.y - y) < 17) return
    if (trail.length > 24) trail.shift()
    trail.push({ x, y, born: time })
  }
  return { resize, paint, spark }
}
