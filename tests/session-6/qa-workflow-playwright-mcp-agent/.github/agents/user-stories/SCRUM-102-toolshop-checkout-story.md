# User Story: SCRUM-102 - Toolshop Cart & Checkout Process

## Story Title
As a customer, I want to add tools to my cart and complete checkout with my preferred payment method so that I can order products from the Toolshop online.

## Story Description
Implement the end-to-end purchase flow on the Toolshop web shop. Customers browse products, add them to the cart, review and adjust the cart, sign in (or continue as a guest), confirm their billing address, choose a payment method, and receive an order confirmation with an invoice number. The checkout is a 4-step wizard on `/checkout` (Cart → Sign in → Billing Address → Payment), and each step should give clear feedback and validation.

## Application URL
- Web UI: http://45.77.169.70:4200
- API docs (Swagger): http://45.77.169.70:8091/api/documentation

## Test Credentials
| Role     | Email                                  | Password    |
|----------|----------------------------------------|-------------|
| Customer | `customer@practicesoftwaretesting.com`  | `welcome01` |
| Customer | `customer2@practicesoftwaretesting.com` | `welcome01` |
| Customer | `customer3@practicesoftwaretesting.com` | `pass123`   |

> The environment is shared by the whole cohort and reset before every session. Do not change these accounts' passwords, and do not run load or security tests against it.

## Acceptance Criteria

### AC1: Add Product to Cart
- GIVEN I am on a product detail page of an in-stock product
- THEN I should see the product name, price, description, a quantity selector (default 1, range 1–99) and an "Add to cart" button
- WHEN I set a quantity and click "Add to cart"
- THEN I should see the toast message "Product added to shopping cart."
- AND the cart badge in the navigation bar should show the total quantity of items in the cart
- GIVEN a product is marked "Out of stock"
- THEN the "Add to cart" button should be disabled

### AC2: Cart Review & Update (Step 1 – Cart)
- GIVEN I have one or more products in my cart
- WHEN I open the cart (`/checkout`)
- THEN I should see a table with Item, Quantity, Price and Total for each product
- AND I should see the cart Total calculated as the sum of all line totals
- WHEN I change the quantity of an item
- THEN I should see "Product quantity updated." and the line total, cart total and cart badge should update
- WHEN I click the delete (red) button of an item
- THEN I should see "Product deleted." and the item should disappear, with totals and cart badge updated
- AND I should have the options "Continue Shopping" and "Proceed to checkout"

### AC3: Sign In or Continue as Guest (Step 2 – Sign in)
- GIVEN I am not logged in and I proceed from the cart
- THEN I should see two tabs: "Sign in" and "Continue as Guest"
- AND the "Sign in" tab should show Email address *, Password *, a "Login" button and links "Register your account" / "Forgot your Password?"
- WHEN I enter valid customer credentials and click "Login"
- THEN I should see "Hello <First Last>, you are already logged in. You can proceed to checkout." and a "Proceed to checkout" button
- WHEN I enter invalid credentials
- THEN I should see the error "Invalid email or password" and remain on the sign-in step
- GIVEN I am already logged in, step 2 should show the "already logged in" message and let me proceed directly

### AC3a: Guest Checkout (Step 2 – Continue as Guest)
- GIVEN I am not logged in and on step 2
- WHEN I open the "Continue as Guest" tab
- THEN I should see "Checkout without creating an account" and the fields Email address *, First name *, Last name * with a "Continue as Guest" button
- WHEN I click "Continue as Guest" with all fields empty
- THEN I should see "Email is required", "First name is required" and "Last name is required" and stay on step 2
- WHEN I enter an invalid email (e.g. `not-an-email`)
- THEN I should see "Email format is invalid"
- WHEN all fields are valid and I click "Continue as Guest"
- THEN I should see "Continuing as guest: <First Last> (<email>)" and a "Proceed to checkout" button
- AND the billing address on step 3 should start empty (no pre-filled values)
- AND I can complete the order and receive an invoice number, the same as a logged-in customer

### AC4: Billing Address (Step 3 – Billing Address)
- GIVEN I am on step 3
- THEN I should see the fields Country, Postal code, House number, Street, City and State
- AND for a logged-in customer some fields may be pre-filled from the profile (e.g. Street, City); for a guest all fields start empty
- AND I should see the hint "Enter country, postal code and house number. We will fill in the rest automatically."
- WHEN I select a Country and enter Postal code and House number
- THEN Street, City and State should be filled in automatically by the postcode lookup
- AND Country, Postal code, House number, City and State are mandatory (Street is optional)
- WHEN any mandatory field is empty
- THEN the "Proceed to checkout" button should be disabled (no inline error message is shown)
- WHEN all mandatory fields are filled and I click "Proceed to checkout"
- THEN I should move to step 4 (Payment)

### AC5: Payment Method Selection (Step 4 – Payment)
- GIVEN I am on step 4
- THEN the "Confirm" button should be disabled until a payment method is chosen
- AND once a method is chosen, "Confirm" should be disabled while any of its fields shows a validation error
- WHEN I open the Payment Method dropdown
- THEN I should be able to choose: Bank Transfer, Cash on Delivery, Credit Card, Buy Now Pay Later, Gift Card
- AND each method should display its own fields:
  - Bank Transfer: Bank Name, Account Name, Account Number
  - Cash on Delivery: no additional fields
  - Credit Card: Credit Card Number (`0000-0000-0000-0000`, hyphens required), Expiration Date (`MM/YYYY`), CVV (3 or 4 digits), Card Holder Name
  - Buy Now Pay Later: Monthly Installments (3 / 6 / 9 / 12)
  - Gift Card: Gift Card Number, Validation Code
- WHEN I enter invalid Credit Card data
- THEN I should see the matching error and "Confirm" stays disabled:
  - wrong card format → "Invalid card number format."
  - wrong date format (e.g. `13/2020`) → "Invalid date format. Use MM/YYYY."
  - past date (e.g. `12/2020`) → "Expiration date must be in the future."
  - non-numeric or wrong-length CVV → "CVV must be 3 or 4 digits."
- WHEN I enter invalid Bank Transfer data
- THEN I should see the matching error and "Confirm" stays disabled:
  - Bank Name empty or containing digits/symbols (e.g. `Bank 123`, `Bank@#`) → "Bank name can only contain letters and spaces."
  - Account Name empty or containing symbols (e.g. `Guest@#`) → "Account name can contain letters, numbers, spaces, periods, apostrophes, and hyphens."
  - Account Number empty or not purely numeric (e.g. `abc123`, `12-34 56`) → "Account number must be numeric."
- WHEN I enter invalid Gift Card data
- THEN I should see the matching error and "Confirm" stays disabled:
  - Gift Card Number not exactly 16 letters/digits (e.g. empty, `12`, `1234-5678`, `ABC 123`, 25 characters) → "Please enter a valid gift card number: exactly 16 letters and/or digits."
  - Validation Code not exactly 4 letters/digits (e.g. empty, `12`, `12345`, `12-3`) → "Please enter a valid validation code: exactly 4 letters and/or digits."
- AND values entered for a payment method are kept when I switch to another method and back

### AC6: Order Confirmation
- GIVEN I have entered valid payment details
- WHEN I click "Confirm"
- THEN I should see the message "Payment was successful"
- WHEN I click "Confirm" again
- THEN I should see "Thanks for your order! Your invoice number is INV-<digits>." (e.g. `INV-2026000025`)
- AND the cart badge should disappear (cart is empty)
- AND the new invoice should appear at the top of "My account → Invoices" (`/account/invoices`) with the billing street, date and total

## Business Rules
1. Customers can check out either logged in or as a guest (guest requires Email, First name, Last name).
2. The cart cannot be empty when proceeding to checkout.
3. Product quantity must be an integer between 1 and 99.
4. Cart total = Σ (unit price × quantity) for all items, rounded to 2 decimals.
5. Billing address requires Country, Postal code, House number, City and State; Street is optional.
6. Exactly one payment method must be selected, and all of its fields must be valid.
7. A successful order empties the cart and creates exactly one invoice.
8. Out-of-stock products cannot be added to the cart.

## Known Issues (observed on 2026-12-19)
1. **Confirm is enabled on an untouched, empty payment form.** After choosing Credit Card, Bank Transfer, Gift Card or Buy Now Pay Later, "Confirm" is clickable before any field is filled, because validation only runs once a field has been touched.
2. **Submitting that empty form shows "Unknown error".** Confirming Buy Now Pay Later without choosing installments sends the request and shows "Unknown error" instead of a field validation message; "Confirm" becomes disabled. After a valid value is chosen, "Confirm" is re-enabled but the "Unknown error" text stays until the next successful submit.

Expected: "Confirm" should stay disabled (or show field-level errors) until all required fields of the chosen method are valid.

## Technical Notes
- Use Playwright (v1.65.1, TypeScript) for test automation.
- Prefer locators in this order: `getByRole` → `getByLabel` → `getByPlaceholder`/`getByText` → `getByTestId` (the config sets `testIdAttribute: 'data-test'`).
- Useful `data-test` attributes: `add-to-cart`, `quantity`, `cart-quantity`, `product-quantity`, `line-price`, `cart-total`, `proceed-1`/`proceed-2`/`proceed-3`, `email`, `password`, `login-submit`, `login-error`, `guest-email`/`guest-first-name`/`guest-last-name`/`guest-submit`, `guest-email-error`/`guest-first-name-error`/`guest-last-name-error`, `proceed-2-guest`, `country`, `postal_code`, `house_number`, `street`, `city`, `state`, `payment-method`, `bank_name`, `account_name`, `account_number`, `credit_card_number`, `expiration_date`, `cvv`, `card_holder_name`, `monthly_installments`, `gift_card_number`, `validation_code`, `finish`, `payment-success-message`.
- Guest tests should use a unique email per run (e.g. with a timestamp) so they do not collide with other students.
- The cart row delete button has no `data-test` attribute — locate it within the row (e.g. by role inside the item's row).
- The whole wizard stays on `/checkout`; assert on visible step content, not on URL changes.
- No `page.waitForTimeout()` — wait for conditions (toast text, cart badge, success message) instead.
- Run on Chromium and Firefox (the course projects).
- Tests must create their own data (e.g. add their own items to the cart) and not depend on state left by other users; use API calls (Swagger) for setup where it speeds tests up.
- Do not hard-code the base URL — use `baseURL` / the `BASE_URL` env variable.

## Definition of Done
- [ ] All acceptance criteria have test cases
- [ ] Manual exploratory testing completed
- [ ] Automated test scripts created and passing (`npm run selfcheck` green)
- [ ] Test results documented
- [ ] Bugs logged for any failures
- [ ] Code committed to repository
