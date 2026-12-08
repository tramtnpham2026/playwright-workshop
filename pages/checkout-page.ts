import type { Locator, Page, Request } from '@playwright/test';
import { Header } from './components/header';

export type Guest = { email: string; firstName: string; lastName: string };
export type BillingAddress = {
  country: string;
  postalCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
};
export type BankDetails = { bankName: string; accountName: string; accountNumber: string };

// Page object for the checkout steps after the cart: sign in / guest, billing address, payment.

const isLookup = (req: Request) => req.url().includes('/api/postcode-lookup');

export class CheckoutPage {
  readonly header: Header;
  readonly proceed: Locator;
  readonly guestTab: Locator;
  readonly guestForm: Locator;
  readonly billingAddressHeading: Locator;
  readonly country: Locator;
  readonly postalCode: Locator;
  readonly houseNumber: Locator;
  readonly street: Locator;
  readonly city: Locator;
  readonly state: Locator;
  readonly paymentHeading: Locator;
  readonly paymentMethod: Locator;
  readonly bankName: Locator;
  readonly accountName: Locator;
  readonly accountNumber: Locator;
  readonly confirm: Locator;
  private lookupsInFlight = 0;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.proceed = page.getByRole('button', { name: 'Proceed to checkout' });
    this.guestTab = page.getByRole('tab', { name: 'Continue as Guest' });
    this.guestForm = page.getByRole('tabpanel');
    this.billingAddressHeading = page.getByRole('heading', { name: 'Billing Address' });
    this.country = page.getByRole('combobox', { name: 'Country' });
    this.postalCode = page.getByRole('textbox', { name: 'Postal code' });
    this.houseNumber = page.getByRole('textbox', { name: 'House number' });
    this.street = page.getByRole('textbox', { name: 'Street' });
    this.city = page.getByRole('textbox', { name: 'City' });
    this.state = page.getByRole('textbox', { name: 'State' });
    this.paymentHeading = page.getByRole('heading', { name: 'Payment' });
    this.paymentMethod = page.getByTestId('payment-method');
    this.bankName = page.getByRole('textbox', { name: 'Bank Name' });
    this.accountName = page.getByRole('textbox', { name: 'Account Name' });
    this.accountNumber = page.getByRole('textbox', { name: 'Account Number' });
    this.confirm = page.getByRole('button', { name: 'Confirm' });

    // count the address lookups still in flight, to know when the page has finished filling in the address
    page.on('request', (req) => { if (isLookup(req)) this.lookupsInFlight++; });
    page.on('requestfinished', (req) => { if (isLookup(req)) this.lookupsInFlight--; });
    page.on('requestfailed', (req) => { if (isLookup(req)) this.lookupsInFlight--; });
  }

  /** "Continuing as guest: first last (email)". */
  guestConfirmation(guest: Guest): Locator {
    return this.page.getByText(`Continuing as guest: ${guest.firstName} ${guest.lastName} (${guest.email})`);
  }

  async proceedToNextStep() {
    await this.proceed.click();
  }

  /** Switches to the Continue as Guest tab (Sign in is open by default), fills it in and continues. */
  async continueAsGuest(guest: Guest) {
    await this.guestTab.click();
    await this.guestForm.getByRole('textbox', { name: 'Email address' }).fill(guest.email);
    await this.guestForm.getByRole('textbox', { name: 'First name' }).fill(guest.firstName);
    await this.guestForm.getByRole('textbox', { name: 'Last name' }).fill(guest.lastName);
    await this.guestForm.getByRole('button', { name: 'Continue as Guest' }).click();
  }

  /**
   * Fills in the billing address. After Postal code and House number the page looks the address up
   * (GET /api/postcode-lookup) and fills Street, City and State by itself, overwriting anything typed before
   * the lookup returns — so it lets every lookup finish first, then types street, city and state.
   */
  async fillBillingAddress(address: BillingAddress) {
    await this.country.selectOption({ label: address.country });
    await this.postalCode.fill(address.postalCode);
    await this.houseNumber.fill(address.houseNumber);
    await this.houseNumber.press('Tab'); // leaving the field also starts a lookup — let it start now
    await this.waitForAddressLookup();
    await this.street.fill(address.street);
    await this.city.fill(address.city);
    await this.state.fill(address.state);
  }

  async choosePaymentMethod(label: string) {
    await this.paymentMethod.selectOption({ label });
  }

  async fillBankDetails(bank: BankDetails) {
    await this.bankName.fill(bank.bankName);
    await this.accountName.fill(bank.accountName);
    await this.accountNumber.fill(bank.accountNumber);
  }

  /** Waits until the lookup has filled in its own street and no other lookup is still on its way. */
  private async waitForAddressLookup() {
    const street = await this.street.elementHandle();
    await this.page.waitForFunction((el) => (el as HTMLInputElement).value !== '', street);
    while (this.lookupsInFlight > 0) {
      await Promise.race([this.page.waitForEvent('requestfinished'), this.page.waitForEvent('requestfailed')]);
    }
  }
}
