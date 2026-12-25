import { pi, group, ball, box, cyl, ring, rod, pool, line, sign } from './craft.js'
const ink = '#20192a',
  red = '#b73337',
  steel = '#9996a3',
  white = '#e1ecff'
export function utilities(shop, i) {
  if (i % 3 === 1) {
    const ac = group(shop, 3.04, 3.18, 0.34)
    box(ac, steel, 0, 0, 0, 1.04, 0.59, 0.42, 0.045)
    ball(ac, ink, -0.166, 0, 0.203, 0.226, 0.226, 0.023)
    for (let j = 1; j <= 6; j++) ring(ac, steel, -0.166, 0, 0.24, 0.033 * j, 0.007)
    for (let j = -3; j <= 3; j++) box(ac, ink, 0.297, j * 0.056, 0.218, 0.204, 0.014, 0.017)
    ball(ac, white, 0, 0.311, 0, 0.554, 0.061, 0.23)
    line(
      ac,
      ink,
      [
        [0.492, 0, 0],
        [0.619, -0.24, 0],
        [0.619, -2.14, -0.138],
      ],
      0.026,
    )
  }
  if (i === 2 || i === 6) {
    const tank = group(shop, 1.74, 5.46, -2.88)
    cyl(tank, '#58758c', 0, 0.49, 0, 0.73, 1.17, 0.71)
    for (let j = 0; j < 4; j++) cyl(tank, steel, 0, j * 0.35, 0, 0.757, 0.041)
    ball(tank, white, 0, 1.076, 0, 0.769, 0.147, 0.76)
  }
}
export function scooter(street, x, z) {
  const p = group(street, x, 0, z)
  p.rotation.y = 1.49
  for (let d of [-1, 1]) {
    const wheel = group(p, d * 0.584, 0.249, 0)
    ring(wheel, ink, 0, 0, 0, 0.196, 0.059)
    ring(wheel, steel, 0, 0, 0.013, 0.131, 0.017)
    for (let j = 0; j < 5; j++) box(wheel, steel, 0, 0, 0, 0.268, 0.017, 0.024).rotation.z = (j * pi) / 5
    rod(p, steel, [d * 0.584, 0.25, 0], [d * 0.413, 0.637, 0], 0.042)
  }
  box(p, red, -0.27, 0.49, 0, 1.07, 0.35, 0.37, 0.129)
  box(p, ink, -0.243, 0.708, 0, 0.79, 0.147, 0.431, 0.071)
  ball(p, white, -0.274, 0.789, 0, 0.385, 0.042, 0.204)
  box(p, red, 0.41, 0.59, 0, 0.237, 0.727, 0.422, 0.096).rotation.z = 0.22
  rod(p, steel, [0.36, 0.798, 0], [0.306, 1.073, 0], 0.038)
  box(p, ink, 0.323, 1.056, 0, 0.094, 0.084, 0.698, 0.03)
  ball(p, red, 0.454, 1.067, 0, 0.16, 0.119, 0.162)
  ball(p, '#ffecaf', 0.59, 1.073, 0, 0.052, 0.092, 0.093)
  rod(p, steel, [0.32, 1.055, 0.245], [0.27, 1.314, 0.354], 0.011)
  ball(p, steel, 0.26, 1.32, 0.37, 0.075, 0.069, 0.023)
  box(p, ink, -0.787, 0.943, 0, 0.516, 0.521, 0.56, 0.056)
  sign(p, '배달', -0.79, 0.961, 0.292, 0.381, 0.218)
  ball(p, white, -0.787, 1.2, 0, 0.292, 0.052, 0.301)
  pool(p, 0, 0.02, 0, 2.4, 0.95)
}
