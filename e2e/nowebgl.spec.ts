import { expect, test } from '@playwright/test'

test.use({ launchOptions: { args: ['--disable-webgl', '--disable-webgl2', '--disable-3d-apis'] } })

test('works without WebGL', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`)
  })
  await page.goto('/')
  await page.waitForTimeout(1500)
  expect(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl'))).toBe(false)
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1, name: 'Nadir Askarov' })).toBeVisible()
  for (const id of ['about-title', 'timeline-title', 'projects-title', 'contact-title']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded()
    await expect(page.locator(`#${id}`)).toBeVisible()
  }
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundImage)
  expect(bg).toContain('gradient')
  expect(errors).toEqual([])
})
