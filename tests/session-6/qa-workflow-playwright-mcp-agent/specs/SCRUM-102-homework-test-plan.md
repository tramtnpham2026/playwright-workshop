# SCRUM-102 – Toolshop Cart & Checkout: homework test plan

**Story:** `.github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md`
**Workflow:** `../homework/SCRUM-102-workflow.md` (step 2)
**App:** `BASE_URL` (course Toolshop v6.0.0), explored on 2026-12-26 with the Playwright MCP browser
**Seed:** `products/toolshop/seed.spec.ts`

## Scope

- In scope: AC1, AC2, AC3, AC3a, AC4, AC5, AC6, business rules 1–8, Known Issue 1.
- Out of scope, with reason:
  - Known Issue 2 ("Unknown error" for Buy Now Pay Later): it only happens in a window of under 300 ms (report of 2026-12-19), so it cannot be reproduced reliably. Manual only.
  - The "already logged in" state when the customer signed in **before** opening the cart (AC3, last line): there is no login page object yet, and the homework table does not ask for it. Named as a gap in the coverage table.
  - Load and security testing: forbidden on the shared host.
  - Firefox: the homework runs on Chromium only.
- Orders: only the two AC6 scenarios (7.1, 7.2) place an order. Every other scenario stops before the second "Confirm".

## Test data

| Data | Source |
|---|---|
| Products | `catalogue.inStock(n)` / `catalogue.outOfStock()` (API, never hard-coded) |
| Guest | `guest` fixture: `guest+<uniqueId>@example.com`, Gina Guest |
| Unknown email (rejected sign-in) | `createUnknownEmail(uniqueId)`; never a wrong password for a demo account |
| Customer | `customer` fixture: Jane Doe on Chromium, Jack Howe on Firefox (from `.env`) |
| Address | `createAddress()`: NL, 1011AB, house 1; the lookup fills Street, City, State |
| Payment | `createCreditCard()`, `createBankTransfer()`, `createGiftCard()` |

## Facts found while exploring

- Out-of-stock product page: "Out of stock" text; `add-to-cart` button and `quantity` input are both `disabled`.
- `/account/invoices`: a table with columns Invoice Number, Billing Address, Invoice Date, Total and a "Details" link; newest first; 15 rows per page; dates in UTC (`YYYY-MM-DD HH:MM:SS`). Jane's list already has 13 pages, filled by the whole cohort.
- No page object exists for the Invoices page.

## AC → scenario table

| AC / rule | Scenarios |
|---|---|
| AC1, BR3, BR8 | 1.1, 1.2, 1.3, 1.4, 1.5 |
| AC2, BR2, BR4 | 2.1, 2.2, 2.3, 2.4 |
| AC3 | 3.1, 3.2, 3.3 |
| AC3a, BR1 | 4.1, 4.2, 4.3, 4.4 |
| AC4, BR5 | 5.1, 5.2, 5.3, 5.4 (DEF-01) |
| AC5, BR6 | 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7 (Known Issue 1) |
| AC6, AC3a, BR7 | 7.1, 7.2 |

## Scenarios

### AC1 – Add Product to Cart → `regression/cart/add-to-cart.spec.ts`

**1.1 Product page shows name, price, description, quantity 1 and an enabled Add to cart** (smoke)
1. Open an in-stock product. → Heading = product name; price `$x.xx`; description; quantity spinbutton = `1`; "Add to cart" enabled.

**1.2 Adding a quantity above 1 updates the badge to that quantity**
1. Open an in-stock product, set quantity 3, click "Add to cart". → Toast "Product added to shopping cart."; badge `3`.
2. Open the cart. → The product's row has quantity `3`.

**1.3 The badge shows the total quantity across products**
1. Add product A with quantity 2, then product B with quantity 1. → Badge `2`, then `3`.

**1.4 An out-of-stock product cannot be added** (BR8)
1. Open an out-of-stock product. → "Out of stock" shown; "Add to cart" disabled.

**1.5 Quantity above 99 is limited to 99 when the field is left** (BR3)
1. Open an in-stock product, type `100`, leave the field. → Quantity = `99`.

### AC2 – Cart Review & Update → `regression/cart/cart.spec.ts` (2.4 added after comparing with the existing plan)

**2.1 Cart shows the columns, each line total and the sum as cart total** (smoke)
1. Add product A (qty 2) and product B (qty 1); open the cart. → Columns Item, Quantity, Price, Total; line A = price × 2; line B = price; cart total = sum (BR4); "Continue Shopping" and "Proceed to checkout" visible.

**2.2 Changing a quantity updates line total, cart total and badge**
1. Add product A (qty 1); open the cart; change the quantity to 3. → Toast "Product quantity updated."; line total and cart total = price × 3; badge `3`.

**2.3 Deleting an item removes it and updates totals and badge**
1. Add product A and product B (qty 1 each); open the cart; delete A. → Toast "Product deleted."; row A gone; cart total = price B; badge `1`.

**2.4 An empty cart offers no way to proceed** (BR2)
1. Open `/checkout` in a new session. → The wizard shows, but no cart table, no "Proceed to checkout" and no badge.

### AC3 – Sign in → `regression/auth/sign-in.spec.ts`

**3.1 Step 2 shows the Sign in and Continue as Guest tabs and the sign-in form**
1. Add a product, open the cart, proceed. → Tabs "Sign in" and "Continue as Guest"; "Email address *", "Password *", "Login", "Register your account", "Forgot your Password?".

**3.2 A valid customer signs in and can proceed** (smoke)
1. On step 2 enter the customer's email and password; Login. → "Hello <First Last>, you are already logged in. You can proceed to checkout."; "Proceed to checkout" visible.

**3.3 An email with no account is rejected and the user stays on the sign-in step**
1. On step 2 enter an unknown email and any password; Login. → "Invalid email or password"; Login button still visible; no greeting.

### AC3a – Guest → `regression/guest/guest-checkout.spec.ts`

**4.1 The guest tab shows the hint, the three fields and the button**
**4.2 Empty fields show the three "required" errors and stay on step 2**
**4.3 An invalid email shows "Email format is invalid"**
**4.4 A valid guest sees the confirmation, and step 3 starts empty** (smoke)
1. Submit a valid guest. → "Continuing as guest: Gina Guest (<email>)"; "Proceed to checkout".
2. Proceed. → Country, Postal code, House number, Street, City, State are all empty.

### AC4 – Billing address → `regression/billing/billing-address.spec.ts`

**5.1 Step 3 shows the six fields and the lookup hint**
**5.2 The postcode lookup fills Street, City and State, and Proceed opens Payment** (smoke)
**5.3 Each empty mandatory field disables Proceed, without an inline error**
1. Fill a valid address. For Postal code, House number, City and State in turn: clear it. → Proceed disabled; no inline error. Put the value back. → Proceed enabled.
**5.4 Street is optional** — expected to fail, **DEF-01** (Street is required by the app)

### AC5 – Payment → `regression/payment/payment.spec.ts`

Every scenario reaches step 4 as a new guest and does **not** confirm.

**6.1 Confirm is disabled until a method is chosen, and the five methods are offered**
**6.2 Each method shows its own fields** (Bank: 3 fields; Cash on Delivery: none; Credit Card: 4; BNPL: installments 3/6/9/12; Gift Card: 2)
**6.3 Invalid Credit Card values show their error and keep Confirm disabled**: `1234567812345678`, `13/2020`, `12/2020`, CVV `12`, `abc` and `12345` (then `1234`, the 4-digit boundary, is accepted); each valid value afterwards clears the error and enables Confirm
**6.4 Invalid Bank Transfer values**: `Bank 123`, `Bank@#`, `Guest@#`, `abc123`, `12-34 56`
**6.5 Invalid Gift Card values**: number `12`, `1234-5678`, `ABC 123`; code `12`, `12-3` (the over-long values of DEF-02 are left out)
**6.6 Values are kept when switching method and back**
**6.7 Confirm stays disabled on an untouched Credit Card form** — expected to fail, **Known Issue 1**

### AC6 – Confirmation → `integration/orders/order-confirmation.spec.ts` (places 2 orders)

**7.1 A guest pays by Credit Card and gets an invoice number; the cart empties** (smoke)
1. Reach step 4 as a guest, pay by Credit Card, Confirm. → "Payment was successful". Confirm again. → "Thanks for your order! Your invoice number is INV-<digits>."; badge hidden.

**7.2 A logged-in customer's order appears in My account → Invoices**
1. Sign in on step 2, fill the address, pay by Bank Transfer, confirm twice. → Invoice number `INV-<digits>`; badge hidden.
2. Open `/account/invoices`. → The row **with that invoice number** shows the billing street, today's date (UTC) and the product price as total.
   - The story says "at the top", but the demo account is shared by the cohort: another student's order can be on top. The test finds its own invoice by number on the first page (newest first, 15 rows), which still proves it is among the newest invoices without depending on what the cohort ordered meanwhile.
