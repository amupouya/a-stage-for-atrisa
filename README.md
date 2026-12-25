# A Stage for Atrisa
아트리사를 위한 무대

A winter theatre adventure for Atrisa Ghafari, from Pouya.

## Play

Open **A Stage for Atrisa.html** in a recent desktop browser with WebGL 2 enabled. This single file includes the game, artwork, fonts, Three.js and license notices. Sound starts when you begin. The speaker in the corner also lets you play music on the title screen.

For iPhone, serve the site over HTTPS and open the link in Safari. A file preview in a messaging app may block JavaScript.

- **Desktop** — Move with WASD or the arrows, hold Shift to run, drag to turn the camera, or click the ground to walk. Press E to interact. Press H or click the cat for a hint.
- **Touch** — Drag the lower-left stick farther to run. Tap the action button by an object. Tap the cat for a hint.
- **Shops** — Choose the illustrated object that answers the clue. Keyboard players can press 1, 2 or 3.
- **Piano** — Tap the ivory keys or type the note names. Use “Hear it again” or “Show notes” as often as you like.
- **Gallery** — Use the two arrows beneath each colour. On a keyboard, select a beam with 1, 2 or 3, then use the left and right arrows. Each beam locks when it fits.
- **Finale** — The letter advances automatically. Press E or use the arrow to continue sooner. Drag the globe, shake it, replay the finale or revisit the street. Reloading starts a new story.

## Host the game

Unzip **Atrisa-static.zip** into the root of any static site, with index.html at the top level. All paths are relative, so a subdirectory works too. No backend, remote fonts, API keys or CDN requests are needed.

For a local preview, run `npm start` in the project directory with Python 3 installed. Open [the local game](http://127.0.0.1:8080/).

## Development

The browser loads the source modules directly. Three.js and RoundedBoxGeometry are vendored under assets. Run `npm ci` for the development tools, then `npm run build` to recreate the single-file edition. The static ZIP uses the source modules and assets directly.

With the preview server running, run `npm test` for a scripted story walkthrough with an accelerated simulation clock, then `npm run touch` for a real-time touch and keyboard check. The tests expect Chrome at /usr/bin/google-chrome. Set CHROME to use a different local executable. Screenshots are saved in /tmp.

The title uses original generated artwork with a Three.js snowfall and light layer. All playable models are built from procedural geometry. The miniature on stage reuses the street models. Web Audio synthesizes the score and effects in the browser. Third-party library and font licenses are in assets.
