import { test, expect } from '@playwright/test'

test('user can open the app and switch its language', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByText('سجّلي الدخول لعرض مجوهراتك وإدارتها.')
  ).toBeVisible()

  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')

  await page.getByRole('button', { name: 'English' }).click()

  await expect(
    page.getByText('Sign in to view and manage your jewelry.')
  ).toBeVisible()

  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})