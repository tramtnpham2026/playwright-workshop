import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

// Session 3 · Exercise 2 — page object for the login page (/auth/login).
// Fill in the TODOs, then use this class in tests/session-3/ex2-page-objects.spec.ts.
// Rules: locators are defined once, in the constructor. Methods are named after what the user does.
// Assertions stay in the tests, not in the page object.

export class LoginPage {
  readonly header: Header;
  readonly title: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.title = page.getByRole('heading', { name: 'Login' });
    this.email = page.getByLabel('Email address');
    // getByLabel('Password') also matches the "Forgot your Password?" link, so one rung down: the placeholder
    this.password = page.getByPlaceholder('Your password');
    this.submit = page.getByRole('button', { name: 'Login' });
    // the message shown when the email or password is wrong
    this.error = page.getByTestId('login-error');
  }

  async goto() {
    await this.page.goto('/auth/login');
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
