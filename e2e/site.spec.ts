import { expect, test, type Page } from '@playwright/test'

async function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`)
  })
  return errors
}

test('hero actions above the fold on phone', async ({ page }) => {
  await page.goto('/')
  const vh = page.viewportSize()!.height
  await expect(page.getByRole('heading', { level: 1, name: 'Nadir Askarov' })).toBeVisible()
  const hero = page.locator('[data-stop="0"]')
  for (const name of ['Download CV', 'Email', 'LinkedIn', 'GitHub']) {
    const link = hero.getByRole('link', { name, exact: true })
    await expect(link).toBeVisible()
    const box = (await link.boundingBox())!
    expect(box.y + box.height).toBeLessThanOrEqual(vh)
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test('links are valid', async ({ page, request }) => {
  await page.goto('/')
  const hero = page.locator('[data-stop="0"]')
  const cvHref = await hero.getByRole('link', { name: 'Download CV' }).getAttribute('href')
  const cv = await request.get(cvHref!)
  expect(cv.status()).toBe(200)
  expect(cv.headers()['content-type']).toContain('application/pdf')

  await expect(hero.getByRole('link', { name: 'Email', exact: true })).toHaveAttribute(
    'href',
    'mailto:nadirr2609@gmail.com',
  )

  const external = page.locator('a[href^="http"]')
  const count = await external.count()
  expect(count).toBeGreaterThan(5)
  for (let i = 0; i < count; i++) {
    await expect(external.nth(i)).toHaveAttribute('target', '_blank')
    await expect(external.nth(i)).toHaveAttribute('rel', /noopener/)
  }

  const card = page.locator('[data-slug="ai-meeting-assistant"]')
  await expect(card).toContainText('Code available on request')
  await card.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('a[href*="github.com"]')).toHaveCount(0)
  await expect(dialog).toContainText('Code available on request')
})

test('no phone number in page', async ({ page }) => {
  await page.goto('/')
  const AZ_PHONE = /(?<!\d)(?:\+?994[\s-]*|\(?0)\(?(?:10|50|51|55|60|70|77|99)\)?[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}(?!\d)/
  expect(await page.content()).not.toMatch(AZ_PHONE)
  expect(await page.locator('body').innerText()).not.toMatch(AZ_PHONE)
})

test('detail panel keyboard', async ({ page }) => {
  await page.goto('/')
  const card = page.locator('[data-slug="claimlens"]')
  await card.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'ClaimLens' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('link', { name: /View code on GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/nadir2609/claimlens',
  )
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  expect(await page.evaluate(() => document.activeElement?.getAttribute('data-slug'))).toBe('claimlens')
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')
})

test('photo falls back to monogram', async ({ page }) => {
  await page.route('**/photo.jpg', (r) => r.fulfill({ status: 404 }))
  await page.goto('/')
  const about = page.locator('[data-stop="1"]')
  await about.scrollIntoViewIfNeeded()
  await expect(about.getByText('NA', { exact: true })).toBeVisible()
  const broken = await about.locator('img').evaluateAll((imgs) =>
    imgs.filter((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth === 0).length,
  )
  expect(broken).toBe(0)
})

test('sections in order', async ({ page }) => {
  await page.goto('/')
  const stops = await page.locator('main [data-stop]').evaluateAll((els) => els.map((e) => e.getAttribute('data-stop')))
  expect(stops).toEqual(['0', '1', '2', '3', '4', '5', '6'])
  await expect(page.getByText('Limaze', { exact: false }).first()).toBeAttached()
  await expect(page.getByText('More on GitHub')).toBeAttached()
})

test('meta tags', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Nadir Askarov · AI Engineer')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /AI Engineer/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://nadir-askarov.vercel.app/og.jpg')
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', 'https://nadir-askarov.vercel.app/og.jpg')
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://nadir-askarov.vercel.app/')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://nadir-askarov.vercel.app/')
})

test('no errors while scrolling the page', async ({ page }) => {
  const errors = await collectErrors(page)
  await page.goto('/')
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 30))
    }
  })
  expect(errors).toEqual([])
})

test('camera starts exactly at the hero stop', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => Number(document.documentElement.dataset.stopProgress))).toBe(0)
})

test.describe('3D background', () => {
  test('3D canvas renders on desktop', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'desktop only')
    const errors = await collectErrors(page)
    await page.goto('/')
    await expect(page.locator('.scene-layer canvas')).toBeVisible({ timeout: 20000 })
    await expect(page.locator('.scene-layer')).toHaveClass(/ready/, { timeout: 20000 })
    // The opaque-black canvas must be added onto the page; see the gl comment in Background3D.
    // (Headless renders in software, so it cannot catch the GPU-only invisible-canvas bug itself.)
    await expect(page.locator('.scene-layer')).toHaveCSS('mix-blend-mode', 'plus-lighter')
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 300) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 40))
      }
    })
    await page.waitForTimeout(500)
    expect(errors).toEqual([])
  })

  test('3D canvas survives a stretch of slow frames', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'desktop only')
    await page.goto('/')
    await expect(page.locator('.scene-layer')).toHaveClass(/ready/, { timeout: 20000 })
    // Once the scene is up, busy-wait ~45ms per frame for 10s (~20 fps): long enough
    // for the performance monitor to decline more than once. The background must stay.
    await page.evaluate(() => {
      const end = performance.now() + 10000
      const tick = () => {
        const t = performance.now()
        if (t > end) return
        while (performance.now() - t < 45) {}
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await page.waitForTimeout(13000)
    await expect(page.locator('.scene-layer canvas')).toBeVisible()
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('reduced motion loads and scrolls without errors', async ({ page }) => {
    const errors = await collectErrors(page)
    await page.goto('/')
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 30))
      }
    })
    await page.waitForTimeout(500)
    expect(errors).toEqual([])
  })
})

test.describe('final review fixes', () => {
  test('scroll hint sits inside the hero', async ({ page }) => {
    await page.goto('/')
    const box = (await page.locator('.scroll-hint').boundingBox())!
    expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height)
  })

  test('section eyebrows share one style', async ({ page }) => {
    await page.goto('/')
    const styles = await page.locator('.eyebrow').evaluateAll((els) =>
      els.map((e) => `${getComputedStyle(e).fontSize}|${getComputedStyle(e).color}`),
    )
    expect(styles.length).toBeGreaterThanOrEqual(4)
    expect(new Set(styles).size).toBe(1)
  })

  test('cards are solid enough to read over the scene', async ({ page }) => {
    await page.goto('/')
    const alphas = await page.locator('.panel, .project-card').evaluateAll((els) =>
      els.map((e) => {
        const m = getComputedStyle(e).backgroundColor.match(/rgba?\(([^)]+)\)/)
        const parts = m ? m[1].split(',').map(Number) : [0, 0, 0, 0]
        return parts.length === 4 ? parts[3] : 1
      }),
    )
    for (const a of alphas) expect(a).toBeGreaterThanOrEqual(0.85)
    const blur = await page.locator('.project-card').first().evaluate((e) => getComputedStyle(e).backdropFilter)
    expect(blur === 'none' || blur === '').toBe(true)
  })

  test('dialog closed by the browser releases the scroll lock', async ({ page }) => {
    await page.goto('/')
    const card = page.locator('[data-slug="claimlens"]')
    await card.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.evaluate(() => document.querySelector('dialog')!.close())
    await expect(page.getByRole('dialog')).toBeHidden()
    // The native 'close' event is async; the lock must release shortly after, not necessarily instantly.
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).overflow), { timeout: 2000 }).not.toBe('hidden')
    await card.click()
    await expect(page.getByRole('dialog', { name: 'ClaimLens' })).toBeVisible()
  })

  test('link preview image is a small JPEG', async ({ page, request }) => {
    await page.goto('/')
    const og = await page.locator('meta[property="og:image"]').getAttribute('content')
    expect(og).toMatch(/og\.jpg$/)
    const res = await request.get(new URL(og!, page.url()).pathname)
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('image/jpeg')
    expect((await res.body()).length).toBeLessThan(300_000)
  })
})
