# User Story: SCRUM-101 - Toolshop Checkout (Demo, happy path)

> Demo cut of [SCRUM-102](SCRUM-102-toolshop-checkout-story.md). It keeps one happy path through the checkout: a guest buys one in-stock product with Cash on Delivery. It is for showing the agent workflow (planner → generator → healer) in **5–10 minutes**. For full coverage (sign in, validation, edge cases, known issues) use SCRUM-102.

## Story Title
As a guest customer, I want to add a tool to my cart and complete checkout so that I can order from the Toolshop without creating an account.

## Story Description
A guest opens an in-stock product, adds it to the cart, proceeds through the 4-step checkout wizard on `/checkout` (Cart → Sign in → Billing Address → Payment), continues as a guest, lets the postcode lookup fill the address, pays with Cash on Delivery and receives an invoice number.

## Application URL
- Web UI: http://45.77.169.70:4200
- API docs (Swagger): http://45.77.169.70:8091/api/documentation

## Test Data
- No account is needed: the story uses guest checkout only.
- Guest: a **unique email per run** (e.g. `guest+<timestamp>@example.com`), First name `Gina`, Last name `Guest`.
- Billing address: Country `Netherlands` (`NL`), Postal code `1011AB`, House number `1`.
- Product: any **in-stock** product, read from the API or catalogue. Do not hard-code a product: stock on the shared environment changes during the day.

> The environment is shared by the whole cohort and reset before every session. Do not change demo accounts, and do not run load or security tests against it.

## Acceptance Criteria

### AC1: Add Product to Cart
- GIVEN I am on the detail page of an in-stock product
- WHEN I click "Add to cart" (quantity 1)
- THEN I should see the toast message "Product added to shopping cart."
- AND the cart badge in the navigation bar should show `1`
- WHEN I open the cart (`/checkout`)
- THEN I should see the product in the table, and the cart Total equals its price

### AC2: Guest Checkout and Billing Address
- GIVEN my cart has one product and I click "Proceed to checkout"
- WHEN I open the "Continue as Guest" tab, enter a valid email, first name and last name, and click "Continue as Guest"
- THEN I should see "Continuing as guest: <First Last> (<email>)" and a "Proceed to checkout" button
- WHEN I proceed to step 3, select a Country and enter Postal code and House number
- THEN Street, City and State should be filled in automatically
- AND "Proceed to checkout" should be enabled and take me to step 4 (Payment)

### AC3: Pay and Receive the Order Confirmation
- GIVEN I am on step 4
- WHEN I choose "Cash on Delivery" and click "Confirm"
- THEN I should see "Payment was successful"
- WHEN I click "Confirm" again
- THEN I should see "Thanks for your order! Your invoice number is INV-<digits>."
- AND the cart badge should disappear (the cart is empty)

## Business Rules
1. A guest needs Email, First name and Last name.
2. Cart total = unit price × quantity, rounded to 2 decimals.
3. A successful order empties the cart and creates exactly one invoice.

## Scope for the Agents (demo constraints)
- **Happy path only.** Plan, generate and run positive scenarios only. Out of scope:
  - negative cases, boundaries and validation errors;
  - sign-in and logged-in checkout;
  - other payment methods;
  - the Known Issues of SCRUM-102.
- **Size.** 3 to 4 scenarios in total, at most 1 test per AC plus at most 1 end-to-end test. Each test should run in under 30 s.
- **Orders.** At most **1 order per browser per run**, from the AC3 or end-to-end test only. The shared environment's stock is limited.
- **Browser.** Chromium only (`toolshop-regression` / `toolshop-integration`). Firefox is not needed for the demo.
- **Time budget (about 5–10 minutes for the whole workflow):**

  | Step | Agent | Budget |
  |---|---|---|
  | Plan | playwright-test-planner | ~2 min: explore only the pages of the 3 ACs, no screenshots unless needed |
  | Generate | playwright-test-generator | ~3–4 min: reuse the existing framework (`checkout` flow, `ui.toolshop` pages, `catalogue` and `guest` fixtures); add no new page objects unless a locator is missing |
  | Run and heal | playwright-test-healer | ~2–3 min: at most 2 heal rounds; if a test still fails, mark it `test.fixme()` with the reason and stop |

## Artifacts
| Artifact | Path |
|---|---|
| Test plan | `specs/toolshop-checkout-demo-test-plan.md` |
| Automation | `products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts` (AC1), `products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts` (AC2, AC3, end-to-end) |
| Run | `npx playwright test <files> --project=toolshop-regression --project=toolshop-integration` (in the course repo add `-c playwright.toolshop.config.ts`) |

## Technical Notes
- Follow the framework skill `.github/skills/toolshop-playwright-framework/SKILL.md`:
  - specs import `test`/`expect` from `products/toolshop/fixtures/toolshop.fixture.ts`;
  - locators live in page objects;
  - titles start with `TC-<id>:`;
  - tags are `@toolshop @UI @<domain> @SCRUM-101`, and the tier is `@smoke` (`tc(id, { tier: '@smoke' })`);
  - annotations are `jira: SCRUM-101` and `ac`.
- Most steps already exist in `CheckoutFlow`:
  - `addToCart`, `openCart`, `proceedFromCart`, `continueAsGuest`, `proceedAsGuestToBilling`, `fillBillingAddress`, `proceedToPayment`, `payWith('cash-on-delivery')`, `confirmOrder`;
  - shortcut: `reachPaymentAsGuest`.
- Use web-first assertions and exact messages from `products/toolshop/models/checkout-messages.const.ts`.
- The wizard stays on `/checkout`: assert on visible step content, not on URL changes.
- No `page.waitForTimeout()` and no hard-coded base URL.

## Definition of Done
- [ ] AC1–AC3 each have one happy-path test case
- [ ] Automated tests pass on Chromium (`--repeat-each=2` green)
- [ ] `npm run test:unit` (layout rules and tag lint) stays green
- [ ] Short run summary (passed/failed, duration) recorded
