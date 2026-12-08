import type { Locator, Page } from '@playwright/test';

// The header is on every page: Home, Categories, Contact, Sign in / the account menu, the cart icon
// and the language button. Page objects use this one component instead of copying its locators.

const CART_URL = /\/api\/carts\/[^/]+$/;

export class Header {
  readonly home: Locator;
  readonly categories: Locator;
  readonly contact: Locator;
  readonly signIn: Locator;
  /** The account menu button; it shows the logged-in customer's first and last name. */
  readonly accountMenu: Locator;
  readonly myFavorites: Locator;
  readonly cart: Locator;
  /** The number on the cart icon. */
  readonly cartQuantity: Locator;
  /** The language button; it shows the current language code, e.g. EN. */
  readonly languageButton: Locator;

  constructor(private readonly page: Page) {
    this.home = page.getByTestId('nav-home');
    this.categories = page.getByTestId('nav-categories');
    this.contact = page.getByTestId('nav-contact');
    this.signIn = page.getByTestId('nav-sign-in');
    // the button's text is the customer's name, which differs per account, so it is found by test id
    this.accountMenu = page.getByTestId('nav-menu');
    this.myFavorites = page.getByRole('link', { name: 'My favorites' });
    this.cart = page.getByTestId('nav-cart');
    this.cartQuantity = page.getByTestId('cart-quantity');
    this.languageButton = page.getByTestId('language-select');
  }

  async openContact() {
    await this.contact.click();
  }

  async openMyFavorites() {
    await this.accountMenu.click();
    await this.myFavorites.click();
  }

  /** Opens the cart and waits until it has been loaded (the course server is sometimes slow). */
  async openCart() {
    const cartLoaded = this.page.waitForResponse(
      (res) => res.request().method() === 'GET' && CART_URL.test(res.url()),
    );
    await this.cart.click();
    await cartLoaded;
  }

  /** Switches the site language, e.g. switchLanguage('DE'). */
  async switchLanguage(code: string) {
    await this.languageButton.click();
    await this.page.getByTestId(`lang-${code.toLowerCase()}`).click();
  }
}
