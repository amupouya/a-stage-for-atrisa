import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const host = '127.0.0.1'
const port = 8080
const root = new URL('./', import.meta.url)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

// Serve only the game. Keep Git metadata, dependencies and tooling private.
const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const path = req.url.split('?')[0]
  const file = path === '/' ? 'index.html' : path.slice(1)
  const type = types[extname(file)]
  if (!type || !/^(?:index\.html|(?:assets|src|styles)\/(?:[\w-]+\/)*[\w-][\w.-]*)$/.test(file)) {
    res.writeHead(404).end('Not found')
    return
  }
  try {
    const data = await readFile(new URL(file, root))
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': data.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(req.method === 'HEAD' ? undefined : data)
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end()
  }
})
server.listen(port, host, () => console.log(`A Stage for Atrisa • http://${host}:${port}/`))
