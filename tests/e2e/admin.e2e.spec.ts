import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

test.describe('Admin Panel', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()

    const context = await browser.newContext()
    page = await context.newPage()

    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('can navigate to dashboard', async () => {
    await page.goto('http://localhost:3000/admin')
    await expect(page).toHaveURL('http://localhost:3000/admin')
    const dashboardArtifact = page.locator('span[title="Dashboard"]').first()
    await expect(dashboardArtifact).toBeVisible()
  })

  test('can navigate to list view', async () => {
    await page.goto('http://localhost:3000/admin/collections/users')
    // Payload may add its list settings to the address, such as ?limit=10.
    await expect(page).toHaveURL(/\/admin\/collections\/users(\?|$)/)
    const listViewArtifact = page.locator('h1', { hasText: 'Users' }).first()
    await expect(listViewArtifact).toBeVisible()
  })

  test('can navigate to edit view', async () => {
    await page.goto('http://localhost:3000/admin/collections/users/create')
    await expect(page).toHaveURL(/\/admin\/collections\/users\/[a-zA-Z0-9-_]+/)
    const editViewArtifact = page.locator('input[name="email"]')
    await expect(editViewArtifact).toBeVisible()
  })

  test('every page has settings for its background, fonts, sizes and colours', async () => {
    for (const slug of ['aboutPage', 'sectorsPage', 'portfolioPage', 'mediaPage', 'contactPage', 'privacyPage']) {
      await page.goto(`http://localhost:3000/admin/globals/${slug}`)
      await page.getByRole('button', { name: 'Background', exact: true }).click()
      await expect(page.getByText('Background photo', { exact: true })).toBeVisible()
      await page.getByRole('button', { name: 'Fonts, sizes and colours', exact: true }).click()
      await expect(page.getByLabel('Headline: font', { exact: true })).toBeAttached()
      await expect(page.getByRole('button', { name: 'Go back to the original fonts, sizes and colours' })).toBeVisible()
    }
  })

  test('warns before the 24 hours are up, then logs out by itself', async ({ browser }) => {
    const context = await browser.newContext()
    const tab = await context.newPage()
    await tab.clock.install()
    await login({ page: tab, user: testUser })
    await tab.clock.fastForward('23:59:30')
    await expect(tab.getByText('Save your work now, then sign in again.')).toBeVisible()
    await tab.clock.fastForward('01:00')
    await expect(tab).toHaveURL(/\/admin\/(logout-inactivity|login)/)
    await tab.goto('http://localhost:3000/admin')
    await expect(tab).toHaveURL(/\/admin\/login/)
    await context.close()
  })

  // Keep this last: it ends the session the other tests share.
  test('can log out from the button at the top of the page', async () => {
    await page.goto('http://localhost:3000/admin')
    await page.locator('.app-header').getByRole('link', { name: 'Log out', exact: true }).click()
    await expect(page).toHaveURL(/\/admin\/login/)
    await page.goto('http://localhost:3000/admin/collections/users')
    await expect(page).toHaveURL(/\/admin\/login/)
  })
})
