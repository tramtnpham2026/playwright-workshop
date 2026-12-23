// Foundation smoke (project `foundation`): install → config → browser → assertions, with no app and
// no network. Run it first when a product host is down, to tell a toolchain problem from an app one.
import { test, expect } from '@playwright/test';

test('Playwright launches a browser, renders a page and asserts on it', async ({ page }) => {
  // Arrange
  await page.setContent('<main><h1>Foundation</h1><button>OK</button><p hidden>clicked</p></main>');
  await page.getByRole('button', { name: 'OK' }).evaluate((b) =>
    b.addEventListener('click', () => b.nextElementSibling?.removeAttribute('hidden')),
  );

  // Act
  await page.getByRole('button', { name: 'OK' }).click();

  // Assert
  await expect(page.getByRole('heading', { name: 'Foundation' })).toBeVisible();
  await expect(page.getByText('clicked')).toBeVisible();
});
