import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

// Page object for My account (/account), the page a customer lands on after logging in.

export class AccountPage {
  readonly header: Header;
  readonly title: Locator;

  constructor(page: Page) {
    this.header = new Header(page);
    this.title = page.getByRole('heading', { name: 'My account' });
  }
}
