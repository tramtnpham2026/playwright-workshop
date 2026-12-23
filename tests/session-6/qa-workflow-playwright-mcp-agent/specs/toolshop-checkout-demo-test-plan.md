# SCRUM-101 – Toolshop Checkout Demo Test Plan (happy path)

## Application Overview

Happy-path plan for user story SCRUM-101: a guest buys one in-stock product with Cash on Delivery on http://45.77.169.70:4200. The checkout is a 4-step wizard that stays on `/checkout` (Cart → Sign in → Billing Address → Payment), so expectations are on visible step content, not on URLs.

**Scope:** 3 positive scenarios, Chromium only. Negative, boundary and validation cases, sign-in and other payment methods belong to SCRUM-102.

**Test data:**
- Product: any in-stock product from the API (`catalogue.inStock()`), quantity 1. Stock changes during the day, so no product is hard-coded.
- Guest: a unique email per test (`guest+<unique>@example.com`), Gina Guest (`guest` fixture).
- Billing address: Netherlands (`NL`), postal code `1011AB`, house number `1`.

**Assumptions:** every scenario starts in a fresh browser context with an empty cart. Only scenario 3.1 places an order (one per run).

**Exploration note:** all steps up to choosing Cash on Delivery were checked in the live app on 2026-12-22. The two "Confirm" clicks were not made, to avoid placing an order; their expected results come from the story. The postcode lookup returns an arbitrary street, city and state, so check that they are filled, not their values.

## Test Scenarios

### 1. AC1 – Add Product to Cart

**Seed:** `products/toolshop/seed.spec.ts`

#### 1.1 Guest adds an in-stock product and sees it in the cart (Smoke)

**File:** `products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts`
**Covers:** AC1, BR2

**Steps:**
1. Open the detail page of an in-stock product
   - expect: the product name is the page heading
2. Click "Add to cart" (quantity 1)
   - expect: toast "Product added to shopping cart."
   - expect: the cart badge shows `1`
3. Open the cart from the navigation bar
   - expect: the product is in the table with quantity 1
   - expect: the cart Total equals the product price

### 2. AC2 – Guest Checkout and Billing Address

**Seed:** `products/toolshop/seed.spec.ts`

#### 2.1 Guest continues to the Payment step with a looked-up billing address (Smoke)

**File:** `products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts`
**Covers:** AC2, BR1

**Steps:**
1. Add an in-stock product, open the cart and click "Proceed to checkout"
   - expect: the "Sign in" and "Continue as Guest" tabs are shown
2. Open "Continue as Guest", enter email, first name and last name, and click "Continue as Guest"
   - expect: "Continuing as guest: Gina Guest (<email>)"
   - expect: a "Proceed to checkout" button
3. Proceed to step 3, select Netherlands and enter postal code and house number
   - expect: Street, City and State are filled in automatically
   - expect: "Proceed to checkout" is enabled
4. Click "Proceed to checkout"
   - expect: step 4 shows the "Payment" heading and the Payment Method list

### 3. AC3 – Pay and Receive the Order Confirmation

**Seed:** `products/toolshop/seed.spec.ts`

#### 3.1 Guest pays with Cash on Delivery and receives an invoice number (Smoke, places 1 order)

**File:** `products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts`
**Covers:** AC3, BR3 (cart emptied)

**Steps:**
1. Reach the Payment step as a guest with one in-stock product
   - expect: the "Payment" heading is visible
2. Choose "Cash on Delivery" and click "Confirm"
   - expect: "Payment was successful"
3. Click "Confirm" again
   - expect: "Thanks for your order! Your invoice number is INV-<digits>."
   - expect: the cart badge disappears

## Traceability

| AC | Scenario | Test | File |
|---|---|---|---|
| AC1 | 1.1 | TC-1.1 | `products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts` |
| AC2 | 2.1 | TC-2.1 | `products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts` |
| AC3 | 3.1 | TC-3.1 | `products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts` |

There is no separate end-to-end scenario: 3.1 already walks the whole journey, and a second one would place a second order.
