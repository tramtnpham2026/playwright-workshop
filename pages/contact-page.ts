import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

export type ContactMessage = {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
};

// Page object for the Contact page (/contact). Open it with header.openContact().

export class ContactPage {
  readonly header: Header;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly subject: Locator;
  readonly message: Locator;
  readonly send: Locator;
  /** The validation errors under the fields. */
  readonly errors: Locator;
  readonly thankYouMessage: Locator;

  constructor(page: Page) {
    this.header = new Header(page);
    this.firstName = page.getByRole('textbox', { name: 'First name' });
    this.lastName = page.getByRole('textbox', { name: 'Last name' });
    this.email = page.getByRole('textbox', { name: 'Email address' });
    this.subject = page.getByRole('combobox', { name: 'Subject' });
    this.message = page.getByRole('textbox', { name: 'Message' });
    this.send = page.getByRole('button', { name: 'Send' });
    this.errors = page.getByRole('alert');
    this.thankYouMessage = page.getByText('Thanks for your message! We will contact you shortly.');
  }

  async fillIn(contact: ContactMessage) {
    await this.firstName.fill(contact.firstName);
    await this.lastName.fill(contact.lastName);
    await this.email.fill(contact.email);
    await this.subject.selectOption(contact.subject);
    await this.message.fill(contact.message);
  }

  async fixEmailAndMessage(email: string, message: string) {
    await this.email.fill(email);
    await this.message.fill(message);
    // the form re-validates when a field loses focus
    await this.message.press('Tab');
  }

  async sendMessage() {
    await this.send.click();
  }
}
