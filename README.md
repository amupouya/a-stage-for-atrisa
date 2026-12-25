# A Stage for Atrisa

**아트리사를 위한 무대** · A Christmas adventure in Seoul, made for Atrisa Ghafari by Pouya.

![Moonlight over the tiled roofs of Seoul](assets/rooftops.webp)

**[Play in your browser](https://amupouya.github.io/a-stage-for-atrisa/)**

A white cat waits beside a sealed envelope. Across the rooftops, a theatre is getting ready for a performance with an audience of one.

Follow the cat through snowy streets, search shop windows for folded stars, play a forgotten melody and light a stage. Take your time on the way. Some of the most personal moments happen when you wander away from the story or stand still for a little while.

| The invitation | The Street of Wishes |
| --- | --- |
| ![A blue butterfly rests on the letter beside the white cat](docs/images/invitation.jpg) | ![Atrisa faces a snowy street lined with lanterns and shops](docs/images/street.jpg) |

## Play locally

Use Node.js 20 or newer and a browser with WebGL 2. The game ships with its runtime assets, so you can play immediately after cloning.

```sh
git clone https://github.com/amupouya/a-stage-for-atrisa.git
cd a-stage-for-atrisa
npm start
```

Open **[localhost:8080](http://localhost:8080/)** and choose **Begin the Story**. The first interaction enables audio. Refresh to see source edits. Press Ctrl+C in the terminal to stop the server.

### Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | WASD, arrow keys or click the ground | Drag the stick or tap the ground |
| Run | Hold Shift while moving | Push the stick to its edge |
| Look around on the street | Drag across the scene | Swipe across the scene |
| Interact | E or click the action button | Tap the action button |
| Ask the cat for a hint | H or click the cat icon | Tap the cat icon |
| Pause | Escape or the pause button | Tap the pause button |

**At the piano**, play the notes with C–B or tap the keys. Use *Hear it again* and *Show notes* as often as you like. **In the gallery**, select a spotlight with 1–3 and adjust it with the arrow keys, or tap the arrows under each colour.

### Making memories

- **Continue** resumes at a street checkpoint. **Begin the Story** restarts the Christmas plot and keeps your discoveries. The pause menu lets you revisit places you have found.
- **Photo Mode** freezes the scene. Adjust the camera, focus, exposure, pose and expression. Save a PNG with a 2560-pixel long edge, optionally framed as a postcard. Tap the scene to bring back hidden controls.
- **Settings** includes sound, reduced motion and render resolution. Try *Light* on slower devices.
- **Saves** live in browser storage under `seoul.winter`. Keep using the same browser and address. Localhost, 127.0.0.1 and a hosted site each have separate saves. Clearing site data removes them.

## Develop

The browser loads native JavaScript modules from `index.html`. Three.js renders the world and Web Audio synthesizes the score and effects. The Node server is only used for local development.

| To change… | Start here |
| --- | --- |
| Startup, rendering and adaptive resolution | [src/main.js](src/main.js) and [src/game.js](src/game.js) |
| Story progression, movement and controls | [src/game/](src/game/) |
| Camera choreography and theatre cues | [camera.js](src/game/camera.js), [direction.js](src/game/direction.js) and [performance.js](src/game/performance.js) |
| Shop, piano and spotlight puzzles | [src/puzzles/](src/puzzles/) |
| Seoul, the cast, weather and stage models | [src/world/](src/world/) |
| Personal writing, optional rooms and artwork | [src/memories/](src/memories/) |
| Menus, photography and typography | [src/ui/](src/ui/) and [styles/game.css](styles/game.css) |
| Score, piano phrases and effects | [music.js](src/music.js) and [motif.js](src/motif.js) |

### Run the checks

Install the development tools with `npm ci`. Keep `npm start` running in another terminal for browser tests. Set `CHROME` to your Chrome executable if it differs from `/usr/bin/google-chrome`.

| Command | What it checks |
| --- | --- |
| `npm test` | All four acts, manual and automatic letter turns, replay and return to Seoul |
| `MOBILE=1 npm test` | The same story with touch input at 390 × 844 |
| `npm run memories` | Optional rooms, readable works, special interactions and saved progress |
| `npm run keepsakes` | Photo export, arcade checkpoints and post-story interactions |
| `npm run touch` | Joystick and keyboard input against the real animation loop |
| `npm run sound` | Stereo placement, dynamic range, silence and mute |
| `npm run art` | Fixed camera views, draw calls and triangle counts |
| `MOBILE=1 npm run timing` | Synchronous WebGL readback times, renderer identity and available heap data |
| `npm run build && npm run menu` | The local and offline menus, portrait layout and reduced motion |

The walkthroughs advance a simulation clock between shots. Use `OUT` to choose a screenshot directory. For a smaller visual review, run `MOBILE=1 npm run art -- /tmp/phone street cafe gallery hall`. Touch emulation and synchronous GPU readbacks cannot establish frame rates on a physical phone.

Run `npm run format` to format the source and tests. The checked-in café stoneware can be rebuilt with `python tools/porcelain.py` in a Python environment with Blender’s `bpy` 4.3 module.

## Offline and static hosting

**Offline copy** — Run `npm run build` to generate `A Stage for Atrisa.html`. This self-contained file is excluded from Git. Rebuild it after source changes.

**GitHub Pages** — The [deployment workflow](.github/workflows/pages.yml) publishes the static game whenever changes reach `main`. It packages only the entry point and runtime directories. You can also run it manually from the repository’s Actions tab. The site uses relative paths and can run from a project subdirectory. A static deployment needs only `index.html`, `src/`, `styles/` and `assets/`. The server and development dependencies can stay on your machine.

> [!IMPORTANT]
> This is a personal gift. The original reference photograph stays outside the repository. The game includes names, private messages and recognizable artwork based on that photograph. Anyone who can access a deployed site can also access those assets, even if they have not discovered them in the game. Review site visibility before enabling Pages.

Third-party notices for Three.js and the bundled fonts are in [assets/](assets/).
