// Screenshots the built hero at 1200x630 into public/og.jpg (link-preview image, kept small for WhatsApp).
import { spawn } from 'node:child_process'
import { chromium } from '@playwright/test'

const PORT = 4174
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], {
  shell: true,
  stdio: 'ignore',
})
try {
  const url = `http://localhost:${PORT}/`
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(url)).ok) break
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(url)
  await page.locator('.scene-layer.ready').waitFor({ timeout: 20000 }).catch(() => {})
  await page.waitForTimeout(2500)
  await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 82 })
  await browser.close()
  console.log('wrote public/og.jpg')
} finally {
  if (process.platform === 'win32') spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { shell: true })
  else server.kill()
}
