import { test, expect } from '@playwright/test';
import { AccountPage } from '../../../pages/account-page';
import { FavoritesPage } from '../../../pages/favorites-page';
import { HomePage } from '../../../pages/home-page';
import { LoginPage } from '../../../pages/login-page';
import { ProductPage } from '../../../pages/product-page';
import { RegisterPage } from '../../../pages/register-page';
import languages from './data/languages.json';
import { newUser } from './new-user';

// Session 3 homework — Parts B–D. Test cases and rules are in homework/session-3/README.md.
// Change test.fixme to test, then write the steps. Check each expected result right after its step.
// Use page objects from pages/ — no locators in this file.

const ADDED = 'Product added to your favorites list.';
const ALREADY_ADDED = 'Product already in your favorites list.';

test.describe('Session 3 homework · new customer', () => {
  test('HW3-01 a new customer can register and log in', async ({ page }) => {
    const user = newUser();
    const registerPage = new RegisterPage(page);
    const loginPage = new LoginPage(page);
    const accountPage = new AccountPage(page);

    // 1. register a new account
    await registerPage.goto();
    await registerPage.register(user);
    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(loginPage.title).toBeVisible();

    // 2. log in with it
    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL(/\/account$/);
    await expect(accountPage.title).toBeVisible();
    await expect(accountPage.header.accountMenu).toHaveText(`${user.firstName} ${user.lastName}`);
  });
});

test.describe('Session 3 homework · favourites', () => {
  // every test registers its own brand-new account, so its favourites list starts empty
  // and no other test (or classmate) can change it
  test.beforeEach(async ({ page }) => {
    // registering and logging in through the UI on the shared course server takes a while
    test.slow();

    const user = newUser();
    const registerPage = new RegisterPage(page);
    const loginPage = new LoginPage(page);
    const accountPage = new AccountPage(page);

    await registerPage.goto();
    await registerPage.register(user);
    await expect(page).toHaveURL(/\/auth\/login$/);
    await loginPage.login(user.email, user.password);
    await expect(accountPage.title).toBeVisible();
  });

  test('HW3-02 favourites lists exactly what you added', async ({ page }) => {
    const productPage = new ProductPage(page);
    const favoritesPage = new FavoritesPage(page);

    // 1. Thor Hammer
    await productPage.openFromHomePage('Thor Hammer');
    await productPage.addProductToFavorites();
    await expect(productPage.message(ADDED)).toBeVisible();

    // 2. Combination Pliers
    await productPage.openFromHomePage('Combination Pliers');
    await productPage.addProductToFavorites();
    await expect(productPage.message(ADDED)).toBeVisible();

    // 3. My favorites: exactly these two (newest first)
    await productPage.header.openMyFavorites();
    await expect(favoritesPage.title).toHaveText('Favorites');
    await expect(favoritesPage.productNames).toHaveText(['Combination Pliers', 'Thor Hammer']);
  });

  test('HW3-03 removing favourites, down to an empty list', async ({ page }) => {
    const productPage = new ProductPage(page);
    const favoritesPage = new FavoritesPage(page);

    // 1. add both
    await productPage.openFromHomePage('Thor Hammer');
    await productPage.addProductToFavorites();
    await expect(productPage.message(ADDED)).toBeVisible();
    await productPage.openFromHomePage('Combination Pliers');
    await productPage.addProductToFavorites();
    await expect(productPage.message(ADDED)).toBeVisible();

    // 2. remove Thor Hammer
    await productPage.header.openMyFavorites();
    await expect(favoritesPage.productNames).toHaveText(['Combination Pliers', 'Thor Hammer']);
    await favoritesPage.removeProduct('Thor Hammer');
    await expect(favoritesPage.productNames).toHaveText(['Combination Pliers']);

    // 3. remove Combination Pliers
    await favoritesPage.removeProduct('Combination Pliers');
    await expect(favoritesPage.cards).toHaveCount(0);
    await expect(favoritesPage.noFavoritesMessage).toBeVisible();
  });

  test('HW3-04 the same product cannot be added twice', async ({ page }) => {
    const productPage = new ProductPage(page);
    const favoritesPage = new FavoritesPage(page);

    // 1. Thor Hammer once
    await productPage.openFromHomePage('Thor Hammer');
    await productPage.addProductToFavorites();
    await expect(productPage.message(ADDED)).toBeVisible();

    // 2. and again
    await productPage.addProductToFavorites();
    await expect(productPage.message(ALREADY_ADDED)).toBeVisible();

    // 3. listed once
    await productPage.header.openMyFavorites();
    await expect(favoritesPage.productNames).toHaveText(['Thor Hammer']);
  });
});

// Part D — the menu in every language. Each generated test gets a fresh browser, so it starts in English
// and switches once.
test.describe('Session 3 homework · languages', () => {
  for (const row of languages) {
    test(`the menu is shown in ${row.language} (${row.code})`, async ({ page }) => {
      const homePage = new HomePage(page);
      const header = homePage.header;

      await homePage.goto();
      await expect(header.languageButton).toHaveText('EN');

      await header.switchLanguage(row.code);
      await expect(header.languageButton).toHaveText(row.code);
      await expect(header.home).toHaveText(row.home);
      await expect(header.categories).toHaveText(row.categories);
      await expect(header.contact).toHaveText(row.contact);
      await expect(header.signIn).toHaveText(row.signIn);
    });
  }
});
