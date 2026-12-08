import { test, expect } from '@playwright/test';
import { HomePage } from '../../../../pages/home-page';

// Session 2 homework — broken suite. Read homework/session-2/README.md first.
// Change test.describe.fixme to test.describe, then make every test pass reliably.
// A test can have MORE THAN ONE problem. Fix them all, with one CAUSE comment per problem.
// Session 3 Part A: the header locators now live in pages/components/header.ts.

test.describe('homework · language', () => {
  // test('switching to German translates the menu', async ({ page }) => {
  //   await page.goto('/');
  //   await page.getByRole('button', { name: 'Select language' }).click();
  //   await page.getByRole('menuitem', { name: 'DE' }).click();

  //   // translations take a moment to load
  //   await new Promise((resolve) => setTimeout(resolve, 300));

  //   const contactLink = await page.getByTestId('nav-contact').innerText();
  //   expect(contactLink.trim()).toBe('Kontakt');

  //   // and the English menu is gone
  //   await expect(page.getByRole('link', { name: 'Contact us' })).toBeHidden();
  // });

  // CAUSE: hard wait — a 300 ms setTimeout guessed how long translations take to load (too short on a slow server, wasted time on a fast one); a web-first assertion waits for the text itself
  // CAUSE: timing — innerText() read the link once and toBe() never retried, so it failed whenever the translation arrived after the read; use expect(locator).toHaveText(), which retries
  // CAUSE: weak assertion — the English link is "Contact", not "Contact us", so toBeHidden() passed even before switching language; check that "Contact" is gone and assert the language button shows DE
  test('switching to German translates the menu', async ({ page }) => {
    const homePage = new HomePage(page);
    const header = homePage.header;

    await homePage.goto();
    await expect(header.contact).toHaveText('Contact'); // English first

    await header.switchLanguage('DE');

    await expect(header.languageButton).toHaveText('DE');
    await expect(header.contact).toHaveText('Kontakt');

    // and the English menu is gone
    await expect(header.contact).not.toHaveText('Contact');
  });
});
