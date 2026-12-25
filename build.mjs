import { build } from 'esbuild'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const html = readFileSync('index.html', 'utf8')
const result = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: true,
  write: false,
})
const css = readFileSync('styles/game.css', 'utf8').replace(
  /url\(["']?\.\.\/(assets\/[\w.-]+)["']?\)/g,
  (_, name) => {
    const mime = name.endsWith('.webp') ? 'image/webp' : name.endsWith('.png') ? 'image/png' : 'font/woff2'
    return 'url(data:' + mime + ';base64,' + readFileSync(name).toString('base64') + ')'
  },
)
const licenses = readdirSync('assets')
  .filter((f) => f.endsWith('-license.txt'))
  .map((f) => readFileSync('assets/' + f, 'utf8'))
  .join('\n')
const single = html
  .replace(/<link rel="preload"[^>]+>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace(
    /<script type="module"[^>]+><\/script>/,
    () =>
      '<script>' +
      result.outputFiles[0].text.replace(
        /assets\/[\w-]+\.(webp|png|glb)/g,
        (file, ext) =>
          'data:' +
          (ext === 'glb' ? 'model/gltf-binary' : 'image/' + ext) +
          ';base64,' +
          readFileSync(file).toString('base64'),
      ) +
      '<\/script>',
  )
  .replace(
    '</body>',
    () =>
      '<template id="licenses">' +
      licenses.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
      '</template></body>',
  )
writeFileSync('A Stage for Atrisa.html', single)
