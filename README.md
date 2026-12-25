# A Stage for Atrisa
아트리사를 위한 무대

A winter theatre adventure for Atrisa Ghafari, from Pouya.

## Local development

Run `npm start` with Node.js 20 or newer, then open [localhost:8080](http://localhost:8080/). The server uses built-in Node modules and serves the source files directly. Refresh after an edit. Press Ctrl+C to stop the server.

Start with `index.html` and `src/main.js`. The app uses WebGL 2 and starts audio on the first interaction. No build step or external service is required to play.

| Location | Responsibility |
| --- | --- |
| `src/game.js` | Renderer, viewport, audio controls and animation clock |
| `src/game/` | Story progression, camera, controls, movement and theatre performance |
| `src/game/direction.js` | Opening and finale timings shared by the camera, actors and sound cues |
| `src/motif.js` | Piano phrases heard in the street, café, theatre and snow globe |
| `src/puzzles/` | Shop clues, piano and gallery spotlights |
| `src/world/` | Three.js models, materials, weather, rooms and stage miniature |
| `src/ui/` | Title animation, pause menu, dialogue, photo controls and depth-of-field shader |
| `src/memories/` | Additional rooms, original writing, artwork, book viewer and driving game |
| `tools/porcelain.py` | Optional Blender 4.3 source for the café stoneware |
| `src/music.js` | Original score and sound effects synthesized with Web Audio |
| `styles/game.css` | Typography, responsive controls and title transitions |
| `assets/` | Menu painting, local fonts, Three.js and license notices |

## Play

- **Desktop** — Move with WASD or the arrows, hold Shift to run, drag to turn the camera, or click the ground to walk. Press E to interact. Press H or click the cat for a hint.
- **Touch** — Drag the lower-left stick farther to run. Tap the action button by an object. Tap the cat for a hint.
- **Shops** — Choose the illustrated object that answers the clue. Keyboard players can press 1, 2 or 3.
- **Piano** — Tap the ivory keys or type the note names. Use “Hear it again” or “Show notes” as often as you like.
- **Gallery** — Use the two arrows beneath each colour. On a keyboard, select a beam with 1, 2 or 3, then use the left and right arrows. Each beam locks when it fits.
- **Finale** — The letter advances automatically. Press E or use the arrow to continue sooner. Drag the globe, shake it, replay the finale or revisit the street. Continue resumes from a street checkpoint. Begin the Story restarts the Christmas plot and retains the memories you found.

- **Intermission** — Press Escape or the pause button while exploring. Memories returns to places you have already visited. Settings includes sound, reduced motion and render resolution.
- **Photography** — Pause and choose Photo Mode. Use the sliders to frame the scene, change focus and adjust exposure. Tap the screen to return after hiding the controls. Save PNG exports an image with a 2560-pixel long edge.
- **Books and prints** — Use the two arrows to browse. Drag a book to inspect its cover and spine. The two sides of the arcade controls steer left and right, as do the keyboard arrows.
- **Saving** — The browser stores checkpoints and discoveries under `seoul.winter`. Saves are specific to the browser and site address. A different hostname or a later deployment starts with separate storage. Clearing site data removes these saves.

## Checks and optional offline build

Run `npm ci` once for the development tools. Keep the local server running for the browser checks. Set `CHROME` if Chrome is installed somewhere other than `/usr/bin/google-chrome`.

| Command | Purpose |
| --- | --- |
| `npm test` | Walk through all four acts, replay and revisit with an accelerated simulation clock |
| `MOBILE=1 npm test` | Repeat the story at 390 × 844 with touch actions, including the puzzles, letter and globe |
| `npm run memories` | Walk the side streets, read the collection and verify the birthday sequence and local save. Use `MOBILE=1` for the touch version |
| `npm run keepsakes` | Load a completed test save, export a photo, drive through all five gates and inspect the globe |
| `npm run sound` | Render stereo audio in Chrome and check panning, rests, peaks and mute |
| `npm run art` | Render 41 fixed camera views and report draw calls and triangles |
| `MOBILE=1 npm run timing` | Measure six synchronous WebGL frame readbacks, renderer identity and available JS heap data. Readbacks force a GPU stall and do not measure display FPS |
| `npm run touch` | Check movement and interaction with touch emulation and keyboard input |
| `npm run build` | Regenerate the standalone offline file `A Stage for Atrisa.html` |
| `npm run menu` | Check the local and offline menus, portrait layout and reduced motion after building |
| `npm run format` | Format project code with Prettier |

The walkthrough uses scripted walking and advances the game clock between shots. It checks both manual and automatic page turns. Set `OUT` to choose where to save screenshots. The separate touch check runs the real animation loop and drives the joystick through the first shop.

The art check writes screenshots to `/tmp/atrisa-art/review`. Use `MOBILE=1 npm run art -- /tmp/phone street cafe gallery hall globe` for selected views at 390 × 844. Use `face portrait profile hair stride run kitten paws tail` for the character studies. Use `invitation wish0 wish1 wish2 reaction curtains delivery bow salute letter globe` to review the story shots. Omit the view names to capture all of them. The review camera uses the game’s models, animation and lighting with the HUD hidden. Draw counts measure scene complexity. Use a physical phone for frame timing.

The offline file and preview image are generated locally and excluded from Git. Make edits to the source files and rebuild the offline copy when needed.

## Static hosting

The site entry point is `index.html` at the repository root. The browser only needs that file and the `src/`, `styles/` and `assets/` directories. Relative paths support hosting under a GitHub Pages project subdirectory. The local Node server is only for development.


## Art and privacy

The two portrait sheets are original interpretations created using a private likeness reference. The reference photograph is outside the project. The illustrated sheets, personal writing and names are part of the static game and will be accessible to visitors if published.

The browser uses the checked-in WebP sheets and GLB directly. To recreate the ceramic asset, run `python tools/porcelain.py` in a Python environment containing Blender’s `bpy` 4.3 module. The runtime reader supports the specific uncompressed mesh layout exported by that script.
