import { test, expect } from '@playwright/test'

import { PAGE_TEXTS, textStylesCss, type PageName, type TextStyle } from '../../src/lib/textStyles'

/** Where the texts of each page can be seen. */
const PLACES: Record<PageName, [path: string, scope: string]> = {
  home: ['/', '.page-home'],
  homeFacts: ['/', '.page-home .facts'],
  about: ['/about', '.page-about'],
  sectors: ['/sectors', '.page-sectors'],
  portfolio: ['/portfolio', '.page-portfolio'],
  media: ['/media', '.page-media'],
  contact: ['/contact', '.page-contact'],
  privacy: ['/privacy', '.page-privacy'],
  missing: ['/no-such-page', '.page-missing'],
  menu: ['/about', ':is(.site-header, .site-footer)'],
}

test.describe('Website', () => {
  test('home page shows the hero and the key facts', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page).toHaveTitle(/Stream Holding/)
    await expect(page.locator('h1').first()).toBeVisible()
    await expect(page.locator('.facts')).toBeVisible()
  })

  test('every page loads', async ({ page }) => {
    for (const path of ['/about', '/sectors', '/portfolio', '/media', '/contact', '/privacy']) {
      const res = await page.goto(`http://localhost:3000${path}`)
      expect(res?.status()).toBe(200)
      await expect(page.locator('h1').first()).toBeVisible()
    }
  })

  test('contact form explains what is missing', async ({ page }) => {
    await page.goto('http://localhost:3000/contact')
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByText('Please enter your name.')).toBeVisible()
  })

  test('everyone starts in the light theme, and choosing dark is remembered', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' })
    const page = await context.newPage()
    await page.goto('http://localhost:3000/about')
    const html = page.locator('html')
    await expect(html).toHaveAttribute('data-theme', 'light')

    // The switch works once the page's scripts have started, so try again if the first click comes too early.
    await expect(async () => {
      if ((await html.getAttribute('data-theme')) !== 'dark') await page.getByRole('button', { name: 'Dark theme' }).click()
      await expect(html).toHaveAttribute('data-theme', 'dark', { timeout: 1000 })
    }).toPass()
    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'dark')
    await context.close()
  })

  test('an address that does not exist shows our own page', async ({ page }) => {
    const res = await page.goto('http://localhost:3000/no-such-page')
    expect(res?.status()).toBe(404)
    await expect(page.getByRole('heading', { name: 'We could not find that page.' })).toBeVisible()
    await expect(page.locator('.site-header')).toBeVisible()
  })

  // Tries each setting on the open page, without saving anything.
  test('every font, size, weight and colour that can be chosen changes its text', async ({ page }) => {
    const first: TextStyle = { font: 'lora', size: 80, weight: 400, colour: '#b0105a' }
    const second: TextStyle = { font: 'cairo', size: 100, weight: 700, colour: '#0b6b3a' }
    const without: string[] = []
    for (const [name, [path, scope]] of Object.entries(PLACES) as [PageName, [string, string]][]) {
      await page.goto(`http://localhost:3000${path}`)
      for (const { key, fill } of PAGE_TEXTS[name] as { key: string; fill?: boolean }[]) {
        const styles = [first, second].map((style) => textStylesCss(scope, name, { [key]: style }, null))
        const changed = await page.evaluate(
          ([styles, colour]) => {
            const looks = styles.map((css) => {
              const style = document.head.appendChild(document.createElement('style'))
              style.textContent = `${css} * { transition: none !important; }`
              const look = [...document.querySelectorAll('body *')].map((e) => {
                const s = getComputedStyle(e)
                return [s.fontFamily, s.fontSize, s.fontWeight, s.getPropertyValue(colour)]
              })
              style.remove()
              return look
            })
            return ['font', 'size', 'weight', 'colour'].filter((_, i) => looks[0].some((look, e) => look[i] !== looks[1][e][i]))
          },
          [styles, fill ? 'background-color' : 'color'] as const,
        )
        for (const setting of ['font', 'size', 'weight', 'colour']) if (!changed.includes(setting)) without.push(`${name}: ${setting} of ${key}`)
      }
    }
    expect(without).toEqual([])
  })
})
