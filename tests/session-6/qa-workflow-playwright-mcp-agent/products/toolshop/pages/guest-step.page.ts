import type { Guest } from '../models/guest.model';
import { ToolshopBasePage } from './toolshop-base.page';

/** /checkout step 2 — the "Continue as Guest" tab (AC3a). */
export class GuestStepPage extends ToolshopBasePage {
  elements = {
    guestTab: () => this.page.getByRole('tab', { name: 'Continue as Guest' }),
    hintText: () => this.page.getByText('Checkout without creating an account'),
    emailInput: () => this.page.getByTestId('guest-email'),
    firstNameInput: () => this.page.getByTestId('guest-first-name'),
    lastNameInput: () => this.page.getByTestId('guest-last-name'),
    firstNameLabel: () => this.page.getByText('First name *', { exact: true }),
    lastNameLabel: () => this.page.getByText('Last name *', { exact: true }),
    submitButton: () => this.page.getByRole('button', { name: 'Continue as Guest' }),
    emailErrorText: () => this.page.getByTestId('guest-email-error'),
    firstNameErrorText: () => this.page.getByTestId('guest-first-name-error'),
    lastNameErrorText: () => this.page.getByTestId('guest-last-name-error'),
    anyConfirmationText: () => this.page.getByText(/Continuing as guest/),
    /** "Continuing as guest: <first> <last> (<email>)" */
    confirmationText: (guest: Guest) =>
      this.page.getByText(`Continuing as guest: ${guest.firstName} ${guest.lastName} (${guest.email})`),
    proceedButton: () => this.page.getByTestId('proceed-2-guest'),
  };

  async openTab(): Promise<void> {
    await this.elements.guestTab().click();
  }

  /** Fills the given fields (a missing one stays empty) and submits. */
  async submit(guest: Partial<Guest>): Promise<void> {
    if (guest.email !== undefined) await this.elements.emailInput().fill(guest.email);
    if (guest.firstName !== undefined) await this.elements.firstNameInput().fill(guest.firstName);
    if (guest.lastName !== undefined) await this.elements.lastNameInput().fill(guest.lastName);
    await this.elements.submitButton().click();
  }

  async proceed(): Promise<void> {
    await this.elements.proceedButton().click();
  }
}
