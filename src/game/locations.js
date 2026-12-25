import { displayOffset } from '../world/paper.js'
import { vec } from '../world/craft.js'
import { bend } from '../world/seoul.js'
const stops = [
  [
    'The bookshop',
    -1,
    16,
    'A pressed camellia marks a page in a book of plays. A paper star slips out from between the lines.',
  ],
  [
    'The florist',
    -1,
    8,
    'Someone folded a florist’s receipt into a star. It smells faintly of pine and winter roses.',
  ],
  [
    'The gift shop',
    1,
    0,
    'A star hangs from a parcel tied with velvet. The tag has only one word on it. “Atrisa.”',
  ],
  ['Starlight Café', -1, -8],
  ['The gallery', 1, -16],
  ['The Midnight Theatre', 0, -30],
].map(([name, side, z, text], i) => ({
  name,
  text,
  display:
    i < 3
      ? vec(
          bend(z) + side * (5.45 - displayOffset.z),
          displayOffset.y + 0.56 * displayOffset.scale,
          z + side * displayOffset.x,
        )
      : null,
  p: vec(bend(z) + side * (i < 3 ? 3.29 : 3.64), 0, z + (i < 3 ? -side * 1.65 : i === 5 ? 1.89 : 0)),
  side,
}))
const location = (x, z, name) => ({ p: vec(x, 0, z), name })
const entry = location(1.03, 16.51, 'Open the letter'),
  piano = location(0, -2.14, 'Play the piano'),
  lights = location(0, -1.23, 'Adjust the lights'),
  seat = location(0, 1.52, 'Sit in A1'),
  exit = location(0, 4.35, 'Return to the street')
const chores = [
  'Open the letter',
  'Find the three paper stars',
  'Enter Starlight Café',
  'Enter the art gallery',
  'Enter the Midnight Theatre',
]
const acts = [
  'Prologue',
  'Ⅰ · The Street of Wishes',
  'Ⅱ · The Forgotten Music',
  'Ⅲ · The Art of Light',
  'Ⅳ · The Midnight Theatre',
]

export { stops, entry, piano, lights, seat, exit, chores, acts }
export function reachOf(objective) {
  return objective === exit ? 0.81 : 2.17
}
