import { test, expect } from '@playwright/test'

test.describe('Website', () => {
  test('home page shows the hero and the key facts', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page).toHaveTitle(/Stream Holding/)
    await expect(page.locator('h1').first()).toBeVisible()
    await expect(page.locator('.facts')).toBeVisible()
  })

  test('every page loads', async ({ page }) => {
    for (const path of ['/about', '/portfolio', '/media', '/contact', '/privacy']) {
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
})
