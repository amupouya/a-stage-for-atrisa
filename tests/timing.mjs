import { browser, page, click, mode, advance } from './walkthrough.mjs'
try {
  await page.goto('http://127.0.0.1:8080/')
  await click('#begin')
  await mode('intro')
  await advance(8.5)
  const result = await page.evaluate(async () => {
    const canvas = document.querySelector('#world'),
      gl = canvas.getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'Unknown'
    const intervals = []
    for (let i = 0; i < 8; i++) {
      await new Promise((resolve) => requestAnimationFrame(resolve))
      const t = performance.now()
      game.advance(0.016)
      game.paint()
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
      if (i > 1) intervals.push(performance.now() - t)
    }
    return {
      gpu,
      buffer: [canvas.width, canvas.height],
      synchronousFrameMs: intervals,
      heapBytes: performance.memory?.usedJSHeapSize,
    }
  })
  console.log(result)
} finally {
  await browser.close()
}
