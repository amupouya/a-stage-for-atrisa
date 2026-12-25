// Alternate browser entry point for the walkthrough. The test owns the clock.
import { createGame } from '../src/game.js'
import { bend } from '../src/world/seoul.js'

const { story, update, draw } = createGame()
window.game = {
  get mode() {
    return story.mode
  },
  advance: update,
  paint() {
    update(0.01)
    draw()
  },
  walk() {
    const target = story.objective
    const here = story.position
    if (story.area === 'street' && Math.abs(here.z - target.p.z) > 4) {
      here.x = bend(here.z)
      story.walkTo(here)
      update(2)
    }
    story.walkTo(target.p)
    for (let i = 0; i < 550 && story.position.distanceTo(target.p) > 1.19; i++) update(0.025)
    update(0.22)
    return [story.position.distanceTo(target.p), target.name]
  },
}
