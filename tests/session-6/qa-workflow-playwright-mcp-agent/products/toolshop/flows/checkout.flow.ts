// Checkout journeys of SCRUM-102. A flow drives pages and checks that each step arrived where the
// journey needs it (methods named expect… assert; the others wait only for the step they complete).
// Specs reach it through the `checkout` fixture.
import { expect, test, type Page } from '@playwright/test';
import { Wait } from '../../../shared/config/timeout.config';
import type { ToolshopPages } from '../pages/pages.registry';
import { createAddress } from '../models/address.template';
import { MESSAGES } from '../models/checkout-messages.const';
import type { Customer } from '../models/customer.model';
import type { Guest } from '../models/guest.model';
import type { BankTransfer, CreditCard, GiftCard, PaymentMethod } from '../models/payment.model';
import { createBankTransfer, createCreditCard, createGiftCard } from '../models/payment.template';
import type { Product } from '../models/product.model';
import { ToolshopApi } from '../models/toolshop-urls.const';

export class CheckoutFlow {
  constructor(
    private readonly ui: ToolshopPages,
    private readonly page: Page,
  ) {}

  // ------------------------------------------------------------ product and cart (AC1, AC2)

  /** Opens a product page and waits for its heading. */
  async openProduct(product: Product): Promise<void> {
    await this.ui.productPage.open(product.id);
    await expect(this.ui.productPage.elements.productHeading(product.name)).toBeVisible();
  }

  /** Adds a product through its page; waits for the toast and, if given, the badge total. */
  async addToCart(product: Product, quantity = 1, expectedBadge?: number): Promise<void> {
    await this.openProduct(product);
    if (quantity !== 1) await this.ui.productPage.elements.quantityInput().fill(String(quantity));
    await this.ui.productPage.addToCart();
    await this.expectToast(MESSAGES.added);
    if (expectedBadge !== undefined) await this.expectCartBadge(String(expectedBadge));
  }

  async expectToast(text: string): Promise<void> {
    await expect(this.ui.productPage.toast.elements.messageAlert(text)).toBeVisible();
  }

  async expectCartBadge(text: string): Promise<void> {
    await expect(this.ui.productPage.header.elements.cartBadge()).toHaveText(text);
  }

  /** Opens the cart from the navbar and waits for the total. */
  async openCart(): Promise<void> {
    await this.ui.cartPage.header.openCart();
    await expect(this.ui.cartPage.elements.cartTotalText()).toBeVisible();
  }

  // ------------------------------------------------------------ step 2: sign in / guest (AC3, AC3a)

  /** Cart (step 1) → step 2: the Sign in tabs for a visitor, the greeting for a logged-in customer. */
  async proceedFromCart({ loggedIn = false } = {}): Promise<void> {
    await this.ui.cartPage.proceed();
    const s = this.ui.signInStepPage.elements;
    await expect(loggedIn ? s.proceedButton() : s.signInTab()).toBeVisible();
  }

  /** Signs in on step 2 and waits for the full greeting (the name renders a moment later, OBS-2). */
  async signInOnStep2(customer: Customer): Promise<void> {
    await this.ui.signInStepPage.fillCredentials(customer.email, customer.password);
    await this.ui.signInStepPage.clickLogin();
    await expect(this.ui.signInStepPage.elements.greetingText(customer.name)).toBeVisible();
  }

  /**
   * Submits credentials that have no account and waits for the server's 401.
   * ENV-01: under load the shared server sometimes resets the login connection and the UI shows
   * "Login failed"; that is not what AC3 checks, so the click is repeated until the server answers.
   */
  async submitRejectedLogin(email: string, password: string): Promise<void> {
    await this.ui.signInStepPage.fillCredentials(email, password);
    await expect(async () => {
      const loginRequest = this.page.waitForRequest((r) => r.url().includes(ToolshopApi.usersLogin) && r.method() === 'POST');
      await this.ui.signInStepPage.clickLogin();
      const request = await loginRequest;
      const response = await request.response();
      if (!response) {
        test.info().annotations.push({ type: 'environment', description: `ENV-01 login request failed: ${request.failure()?.errorText}` });
      }
      expect(response?.status()).toBe(401);
    }).toPass({ intervals: [...Wait.RETRY_BACKOFF], timeout: Wait.LONG });
  }

  async continueAsGuest(guest: Guest): Promise<void> {
    await this.ui.guestStepPage.openTab();
    await this.ui.guestStepPage.submit(guest);
    await expect(this.ui.guestStepPage.elements.confirmationText(guest)).toBeVisible();
  }

  /** Step 2 (guest) → step 3. */
  async proceedAsGuestToBilling(): Promise<void> {
    await this.ui.guestStepPage.proceed();
    await expect(this.ui.billingAddressPage.elements.countrySelect()).toBeVisible();
  }

  /** Step 2 (logged in) → step 3. */
  async proceedAsCustomerToBilling(): Promise<void> {
    await this.ui.signInStepPage.proceed();
    await expect(this.ui.billingAddressPage.elements.countrySelect()).toBeVisible();
  }

  // ------------------------------------------------------------ step 3: billing address (AC4)

  /**
   * Fills a valid address and waits for the postcode lookup to fill Street, City and State.
   * For a logged-in customer pass `prefilled`: the profile pre-fill arrives asynchronously and would
   * otherwise overwrite the values typed here (OBS-4).
   */
  async fillBillingAddress({ prefilled = false } = {}): Promise<void> {
    const b = this.ui.billingAddressPage;
    if (prefilled) await expect(b.elements.cityInput()).not.toHaveValue('');
    const lookups = this.trackPostcodeLookups();
    try {
      await b.fillLookupFields(createAddress());
      // The lookup can fire more than once (on input and on blur), and a late answer overwrites
      // the fields, so wait until all lookups have settled.
      await lookups.settled();
    } finally {
      lookups.stop();
    }
    for (const field of [b.elements.streetInput(), b.elements.cityInput(), b.elements.stateInput()]) {
      await expect(field).not.toHaveValue('');
    }
    await expect(b.elements.proceedButton()).toBeEnabled();
  }

  /** Step 3 → step 4. */
  async proceedToPayment(): Promise<void> {
    await this.ui.billingAddressPage.proceed();
    await expect(this.ui.paymentPage.elements.paymentHeading()).toBeVisible();
  }

  /** From an empty cart: adds `product` and walks to the Billing Address step as `guest`. */
  async reachBillingAsGuest(product: Product, guest: Guest): Promise<void> {
    await this.addToCart(product, 1, 1);
    await this.openCart();
    await this.proceedFromCart();
    await this.continueAsGuest(guest);
    await this.proceedAsGuestToBilling();
  }

  /** As reachBillingAsGuest, then fills a valid address and opens the Payment step. */
  async reachPaymentAsGuest(product: Product, guest: Guest): Promise<void> {
    await this.reachBillingAsGuest(product, guest);
    await this.fillBillingAddress();
    await this.proceedToPayment();
  }

  /**
   * From an empty cart, not logged in: adds `product`, signs in on step 2, fills a valid address over
   * the profile pre-fill and opens the Payment step. Returns the Street the order will be billed to.
   */
  async reachPaymentAsCustomer(product: Product, customer: Customer): Promise<string> {
    await this.addToCart(product, 1, 1);
    await this.openCart();
    await this.proceedFromCart();
    await this.signInOnStep2(customer);
    await this.proceedAsCustomerToBilling();
    await this.fillBillingAddress({ prefilled: true });
    const street = await this.ui.billingAddressPage.elements.streetInput().inputValue();
    await this.proceedToPayment();
    return street;
  }

  // ------------------------------------------------------------ step 4: payment and order (AC5, AC6)

  async fillCreditCard(overrides?: Partial<CreditCard>): Promise<void> {
    await this.ui.paymentPage.fillCreditCard(createCreditCard(overrides));
  }

  async fillBankTransfer(overrides?: Partial<BankTransfer>): Promise<void> {
    await this.ui.paymentPage.fillBankTransfer(createBankTransfer(overrides));
  }

  async fillGiftCard(overrides?: Partial<GiftCard>): Promise<void> {
    await this.ui.paymentPage.fillGiftCard(createGiftCard(overrides));
  }

  /** Chooses a method and enters valid data for it. */
  async payWith(method: PaymentMethod): Promise<void> {
    await this.ui.paymentPage.chooseMethod(method);
    switch (method) {
      case 'bank-transfer':
        return this.fillBankTransfer({ accountName: 'Gina Guest' });
      case 'credit-card':
        return this.fillCreditCard();
      case 'gift-card':
        return this.fillGiftCard();
      case 'buy-now-pay-later':
        return this.ui.paymentPage.chooseInstallments('3');
      case 'cash-on-delivery':
        return;
    }
  }

  /** Enters a value, leaves the field, and expects the message and a disabled Confirm. */
  async expectFieldRejected(label: string, value: string, message: string): Promise<void> {
    await test.step(`${label} = "${value}" is rejected`, async () => {
      await this.ui.paymentPage.enterAndLeave(label, value);
      await expect(this.ui.paymentPage.elements.validationText(message)).toBeVisible();
      await expect(this.ui.paymentPage.elements.confirmButton()).toBeDisabled();
    });
  }

  /** Enters a value, leaves the field, and expects no message and an enabled Confirm. */
  async expectFieldAccepted(label: string, value: string, message: string): Promise<void> {
    await test.step(`${label} = "${value}" is accepted`, async () => {
      await this.ui.paymentPage.enterAndLeave(label, value);
      await expect(this.ui.paymentPage.elements.validationText(message)).toBeHidden();
      await expect(this.ui.paymentPage.elements.confirmButton()).toBeEnabled();
    });
  }

  /** Clicks Confirm twice (payment, then order) and returns the invoice number. BR7: the cart empties. */
  async confirmOrder(): Promise<string> {
    const p = this.ui.paymentPage;
    await expect(p.elements.confirmButton()).toBeEnabled();
    await p.confirm();
    await expect(p.elements.successMessageText()).toHaveText(MESSAGES.paymentSuccess);
    await p.confirm();
    await expect(p.elements.orderConfirmationText()).toHaveText(MESSAGES.invoice);
    await expect(p.header.elements.cartBadge()).toBeHidden();
    return p.readInvoiceNumber();
  }

  // ------------------------------------------------------------ internals

  /** Counts postcode-lookup requests so the flow can wait until none is running or about to start. */
  private trackPostcodeLookups() {
    const page = this.page;
    let started = 0;
    let finished = 0;
    let lastActivity = Date.now();
    const isLookup = (r: { url(): string }) => r.url().includes(ToolshopApi.postcodeLookup);
    const onStart = (r: { url(): string }) => {
      if (isLookup(r)) {
        started++;
        lastActivity = Date.now();
      }
    };
    const onEnd = (r: { url(): string }) => {
      if (isLookup(r)) {
        finished++;
        lastActivity = Date.now();
      }
    };
    page.on('request', onStart);
    page.on('requestfinished', onEnd);
    page.on('requestfailed', onEnd);
    return {
      settled: () =>
        expect
          .poll(() => started > 0 && started === finished && Date.now() - lastActivity > Wait.SETTLE, {
            message: 'postcode lookups have settled',
            intervals: [Wait.POLL_INTERVAL],
          })
          .toBe(true),
      stop: () => {
        page.off('request', onStart);
        page.off('requestfinished', onEnd);
        page.off('requestfailed', onEnd);
      },
    };
  }
}
