# SCRUM-102 – Toolshop Cart & Checkout Test Plan

## Application Overview

Test plan for user story SCRUM-102 (Toolshop Cart & Checkout Process) on http://45.77.169.70:4200 (API: http://45.77.169.70:8091/api/documentation). The checkout is a 4-step wizard on /checkout (Cart → Sign in → Billing Address → Payment) that ends with an order confirmation and invoice number. The plan covers AC1–AC6 incl. AC3a (guest checkout), Business Rules 1–8 and the two Known Issues on the Payment step.

Test data: in-stock products Pliers ($12.01, /product/01M7PV27770SJQYB0E0EHXQRAQ), Bolt Cutters ($48.41, /product/01M7PV277AY9Y9Y434DFMKPT19), Slip Joint Pliers ($9.17, /product/01M7PV277E3F11WFDV39CFEG76); out-of-stock product Long Nose Pliers (/product/01M7PV277C2RHJRD9RPQVBGF9Q). Accounts: customer@practicesoftwaretesting.com / welcome01, customer2@practicesoftwaretesting.com / welcome01 (login only – never change passwords). Guest: unique email guest+<timestamp>@example.com, First name Gina, Last name Guest. Billing: Country Netherlands (NL), Postal code 1011AB, House number 1 (postcode lookup fills Street/City/State). Payment: Credit Card 4111-1111-1111-1111, 12/2030, CVV 123, holder Gina Guest; Bank Transfer First Bank / Gina Guest / 123456789; Gift Card ABCD1234EFGH5678 / AB12; Buy Now Pay Later 3 installments.

Assumptions: every scenario starts from a fresh browser context with an empty cart and creates its own cart items; the wizard stays on /checkout so expectations are on visible step content. Scenarios marked [KNOWN ISSUE] or [DEFECT] document behaviour that differs from the story; their expectation is the story's expected behaviour.

Traceability: AC1 → 1.x; AC2 → 2.x; AC3 → 3.x; AC3a → 4.x; AC4 → 5.x; AC5 → 6.x; AC6 → 4.5, 7.x. BR1 → 3.2, 4.4; BR2 → 2.6; BR3 → 1.3, 2.4; BR4 → 2.1–2.3; BR5 → 5.3, 5.4; BR6 → 6.x; BR7 → 7.1, 7.2; BR8 → 1.5. Known Issue 1 → 6.15; Known Issue 2 → 6.16.

## Test Scenarios

### 1. AC1 – Add Product to Cart

**Seed:** `products/toolshop/seed.spec.ts`

#### 1.1. 1.1 Product detail page shows name, price, description, quantity selector and Add to cart

**File:** `products/toolshop/specs/regression/cart/add-to-cart.spec.ts`

**Steps:**
  1. Open the Pliers product page (/product/01M7PV27770SJQYB0E0EHXQRAQ)
    - expect: Heading "Pliers" is visible
    - expect: Price "$12.01" and the product description are visible
    - expect: Quantity spinbutton shows 1 with min 1 and max 99
    - expect: "Add to cart" button is enabled

#### 1.2. 1.2 Adding an in-stock product shows a toast and updates the cart badge

**File:** `products/toolshop/specs/regression/cart/add-to-cart.spec.ts`

**Steps:**
  1. Open the Pliers product page and set Quantity to 2
    - expect: Quantity shows 2
  2. Click "Add to cart"
    - expect: Toast "Product added to shopping cart." is shown
    - expect: Cart badge in the navigation bar shows 2

#### 1.3. 1.3 Quantity boundaries: 99 is accepted and 100 is limited to 99

**File:** `products/toolshop/specs/regression/cart/add-to-cart.spec.ts`

**Steps:**
  1. Open the Pliers product page, enter 100 in Quantity and leave the field
    - expect: Quantity is corrected to 99 (BR3)
  2. Click "Add to cart"
    - expect: Toast "Product added to shopping cart." is shown
    - expect: Cart badge shows 99

#### 1.4. 1.4 Cart badge shows the total quantity of several products

**File:** `products/toolshop/specs/regression/cart/add-to-cart.spec.ts`

**Steps:**
  1. Add Pliers with quantity 2
    - expect: Cart badge shows 2
  2. Open the Bolt Cutters product page and add it with quantity 1
    - expect: Toast "Product added to shopping cart." is shown
    - expect: Cart badge shows 3

#### 1.5. 1.5 Out-of-stock product cannot be added to the cart

**File:** `products/toolshop/specs/regression/cart/add-to-cart.spec.ts`

**Steps:**
  1. Open the Long Nose Pliers product page (/product/01M7PV277C2RHJRD9RPQVBGF9Q)
    - expect: "Out of stock" is shown
    - expect: "Add to cart" button is disabled (BR8)
    - expect: Quantity selector is disabled

### 2. AC2 – Cart Review & Update (Step 1)

**Seed:** `products/toolshop/seed.spec.ts`

#### 2.1. 2.1 Cart shows item, quantity, price and line totals with the correct cart total

**File:** `products/toolshop/specs/regression/cart/cart.spec.ts`

**Steps:**
  1. Add Pliers (quantity 2) and Bolt Cutters (quantity 1) to the cart
    - expect: Cart badge shows 3
  2. Click the cart icon in the navigation bar
    - expect: Table headers Item, Quantity, Price, Total are visible
    - expect: Pliers row: price $12.01, total $24.02
    - expect: Bolt Cutters row: price $48.41, total $48.41
    - expect: Cart total is $72.43 (BR4)
    - expect: "Continue Shopping" and "Proceed to checkout" buttons are visible

#### 2.2. 2.2 Changing a quantity updates line total, cart total and badge

**File:** `products/toolshop/specs/regression/cart/cart.spec.ts`

**Steps:**
  1. Add Pliers (quantity 1) and open the cart
    - expect: Cart total is $12.01
  2. Change the Pliers quantity to 3 and leave the field
    - expect: Toast "Product quantity updated." is shown
    - expect: Line total is $36.03
    - expect: Cart total is $36.03
    - expect: Cart badge shows 3

#### 2.3. 2.3 Deleting an item removes it and updates totals and badge

**File:** `products/toolshop/specs/regression/cart/cart.spec.ts`

**Steps:**
  1. Add Pliers (quantity 1) and Bolt Cutters (quantity 1) and open the cart
    - expect: Two rows are shown, cart total $60.42
  2. Click the red delete button in the Bolt Cutters row
    - expect: Toast "Product deleted." is shown
    - expect: Bolt Cutters row disappears
    - expect: Cart total is $12.01
    - expect: Cart badge shows 1

#### 2.4. 2.4 Cart quantity below 1 is corrected to 1

**File:** `products/toolshop/specs/regression/cart/cart.spec.ts`

**Steps:**
  1. Add Pliers (quantity 2), open the cart, enter 0 as quantity and leave the field
    - expect: Quantity is corrected to 1 (BR3)
    - expect: Line total is $12.01

#### 2.5. 2.5 Continue Shopping returns to the shop

**File:** `products/toolshop/specs/regression/cart/cart.spec.ts`

**Steps:**
  1. Add Pliers to the cart, open the cart and click "Continue Shopping"
    - expect: The home page with the product list is shown
    - expect: Cart badge still shows 1

#### 2.6. 2.6 An empty cart cannot proceed to checkout

**File:** `products/toolshop/specs/regression/cart/cart.spec.ts`

**Steps:**
  1. With an empty cart, open /checkout
    - expect: No cart table is shown
    - expect: No "Proceed to checkout" button is available (BR2)
    - expect: No cart badge is shown

### 3. AC3 – Sign In (Step 2)

**Seed:** `products/toolshop/seed.spec.ts`

#### 3.1. 3.1 Step 2 shows the Sign in and Continue as Guest tabs

**File:** `products/toolshop/specs/regression/auth/sign-in.spec.ts`

**Steps:**
  1. Add Pliers to the cart, open the cart and click "Proceed to checkout"
    - expect: Tabs "Sign in" and "Continue as Guest" are visible
    - expect: Fields "Email address *" and "Password *" and the "Login" button are visible
    - expect: Links "Register your account" and "Forgot your Password?" are visible

#### 3.2. 3.2 Valid credentials show the already-logged-in message

**File:** `products/toolshop/specs/regression/auth/sign-in.spec.ts`

**Steps:**
  1. On step 2 enter customer@practicesoftwaretesting.com / welcome01 and click "Login"
    - expect: "Hello Jane Doe, you are already logged in. You can proceed to checkout." is shown
    - expect: "Proceed to checkout" button is visible
  2. Click "Proceed to checkout"
    - expect: Step 3 Billing Address is shown

#### 3.3. 3.3 Invalid credentials show an error and stay on step 2

**File:** `products/toolshop/specs/regression/auth/sign-in.spec.ts`

**Steps:**
  1. On step 2 enter customer@practicesoftwaretesting.com / wrongpass1 and click "Login"
    - expect: Error "Invalid email or password" is shown
    - expect: Email and Password fields are still visible (still on step 2)

#### 3.4. 3.4 A customer who is already logged in can proceed directly from step 2

**File:** `products/toolshop/specs/regression/auth/sign-in.spec.ts`

**Steps:**
  1. Sign in on /auth/login as customer2@practicesoftwaretesting.com / welcome01
    - expect: My account page is shown
  2. Add Pliers to the cart, open the cart and click "Proceed to checkout"
    - expect: "Hello Jack Howe, you are already logged in. You can proceed to checkout." is shown without a login form
    - expect: "Proceed to checkout" leads to step 3

### 4. AC3a – Guest Checkout (Step 2)

**Seed:** `products/toolshop/seed.spec.ts`

#### 4.1. 4.1 Continue as Guest tab shows its form

**File:** `products/toolshop/specs/regression/guest/guest-checkout.spec.ts`

**Steps:**
  1. Reach step 2 with Pliers in the cart and open the "Continue as Guest" tab
    - expect: "Checkout without creating an account" is shown
    - expect: Fields Email address *, First name *, Last name * and the "Continue as Guest" button are visible

#### 4.2. 4.2 Empty guest form shows the required-field errors

**File:** `products/toolshop/specs/regression/guest/guest-checkout.spec.ts`

**Steps:**
  1. On the guest tab click "Continue as Guest" without filling any field
    - expect: "Email is required", "First name is required" and "Last name is required" are shown
    - expect: Still on step 2 (guest form visible)

#### 4.3. 4.3 Invalid guest email shows a format error

**File:** `products/toolshop/specs/regression/guest/guest-checkout.spec.ts`

**Steps:**
  1. Enter "not-an-email" as guest Email address, First name Gina, Last name Guest and click "Continue as Guest"
    - expect: "Email format is invalid" is shown
    - expect: No "Continuing as guest" message

#### 4.4. 4.4 Valid guest data continues with an empty billing address

**File:** `products/toolshop/specs/regression/guest/guest-checkout.spec.ts`

**Steps:**
  1. Enter a unique email guest+<timestamp>@example.com, First name Gina, Last name Guest and click "Continue as Guest"
    - expect: "Continuing as guest: Gina Guest (<email>)" is shown
    - expect: "Proceed to checkout" button is visible
  2. Click "Proceed to checkout"
    - expect: Step 3 is shown with Country, Postal code, House number, Street, City and State all empty

#### 4.5. 4.5 Guest completes the order and receives an invoice number

**File:** `products/toolshop/specs/regression/guest/guest-checkout.spec.ts`

**Steps:**
  1. Continue as a unique guest, fill the billing address (NL, 1011AB, 1) and proceed
    - expect: Step 4 Payment is shown
  2. Choose Cash on Delivery and click "Confirm"
    - expect: "Payment was successful" is shown
  3. Click "Confirm" again
    - expect: "Thanks for your order! Your invoice number is INV-<digits>." is shown
    - expect: Cart badge disappears

### 5. AC4 – Billing Address (Step 3)

**Seed:** `products/toolshop/seed.spec.ts`

#### 5.1. 5.1 Billing step shows all fields and the lookup hint

**File:** `products/toolshop/specs/regression/billing/billing-address.spec.ts`

**Steps:**
  1. Reach step 3 as a unique guest
    - expect: Fields Country, Postal code, House number, Street, City, State are visible
    - expect: Hint "Enter country, postal code and house number. We will fill in the rest automatically." is shown
    - expect: "Proceed to checkout" is disabled while fields are empty (no inline error)

#### 5.2. 5.2 Postcode lookup fills Street, City and State

**File:** `products/toolshop/specs/regression/billing/billing-address.spec.ts`

**Steps:**
  1. Select Country Netherlands, enter Postal code 1011AB and House number 1
    - expect: Street, City and State are filled in automatically
    - expect: "Proceed to checkout" becomes enabled

#### 5.3. 5.3 Proceed is disabled while any mandatory field is empty

**File:** `products/toolshop/specs/regression/billing/billing-address.spec.ts`

**Steps:**
  1. Fill a valid address, then clear each of Postal code, House number, City and State in turn (restoring it afterwards)
    - expect: "Proceed to checkout" is disabled whenever one of them is empty (BR5)
    - expect: No inline error message is shown

#### 5.4. 5.4 [DEFECT DEF-01] Street is optional

**File:** `products/toolshop/specs/regression/billing/billing-address.spec.ts`

**Steps:**
  1. Fill a valid address and clear only Street
    - expect: "Proceed to checkout" stays enabled (BR5: Street is optional)

#### 5.5. 5.5 Valid billing address proceeds to the Payment step

**File:** `products/toolshop/specs/regression/billing/billing-address.spec.ts`

**Steps:**
  1. Fill a valid address and click "Proceed to checkout"
    - expect: Step 4 with the "Payment" heading and the Payment Method dropdown is shown

### 6. AC5 – Payment Method Selection (Step 4)

**Seed:** `products/toolshop/seed.spec.ts`

#### 6.1. 6.1 Confirm is disabled until a payment method is chosen and all 5 methods are offered

**File:** `products/toolshop/specs/regression/payment/payment-methods.spec.ts`

**Steps:**
  1. Reach step 4 as a unique guest
    - expect: "Confirm" is disabled
    - expect: Payment Method offers Bank Transfer, Cash on Delivery, Credit Card, Buy Now Pay Later, Gift Card

#### 6.2. 6.2 Each payment method shows its own fields

**File:** `products/toolshop/specs/regression/payment/payment-methods.spec.ts`

**Steps:**
  1. Choose each method in turn
    - expect: Bank Transfer: Bank Name, Account Name, Account Number
    - expect: Cash on Delivery: no additional fields and Confirm enabled
    - expect: Credit Card: Credit Card Number, Expiration Date, CVV, Card Holder Name
    - expect: Buy Now Pay Later: Monthly Installments with 3/6/9/12
    - expect: Gift Card: Gift Card Number, Validation Code

#### 6.3. 6.3 Credit Card number in a wrong format is rejected

**File:** `products/toolshop/specs/regression/payment/credit-card.spec.ts`

**Steps:**
  1. Choose Credit Card and enter 1234567812345678 (no hyphens)
    - expect: "Invalid card number format." is shown
    - expect: "Confirm" is disabled

#### 6.4. 6.4 Credit Card expiration date validation

**File:** `products/toolshop/specs/regression/payment/credit-card.spec.ts`

**Steps:**
  1. Fill valid card data, then enter 13/2020 as Expiration Date
    - expect: "Invalid date format. Use MM/YYYY." is shown
    - expect: "Confirm" is disabled
  2. Enter 12/2020
    - expect: "Expiration date must be in the future." is shown
    - expect: "Confirm" is disabled

#### 6.5. 6.5 Credit Card CVV must be 3 or 4 digits

**File:** `products/toolshop/specs/regression/payment/credit-card.spec.ts`

**Steps:**
  1. Fill valid card data and enter CVV abc, 12 and 12345 in turn
    - expect: "CVV must be 3 or 4 digits." is shown each time
    - expect: "Confirm" is disabled
  2. Enter CVV 123, then 1234
    - expect: No CVV error and "Confirm" is enabled for both (boundaries)

#### 6.6. 6.6 Bank Transfer bank name validation

**File:** `products/toolshop/specs/regression/payment/bank-transfer.spec.ts`

**Steps:**
  1. Choose Bank Transfer, fill valid Account Name/Number and enter Bank Name empty, "Bank 123" and "Bank@#" in turn
    - expect: "Bank name can only contain letters and spaces." is shown
    - expect: "Confirm" is disabled

#### 6.7. 6.7 Bank Transfer account name validation

**File:** `products/toolshop/specs/regression/payment/bank-transfer.spec.ts`

**Steps:**
  1. Enter Account Name empty and "Guest@#" in turn
    - expect: "Account name can contain letters, numbers, spaces, periods, apostrophes, and hyphens." is shown
    - expect: "Confirm" is disabled

#### 6.8. 6.8 Bank Transfer account number validation

**File:** `products/toolshop/specs/regression/payment/bank-transfer.spec.ts`

**Steps:**
  1. Enter Account Number empty, "abc123" and "12-34 56" in turn
    - expect: "Account number must be numeric." is shown
    - expect: "Confirm" is disabled

#### 6.9. 6.9 Gift Card number validation and 16-character boundary

**File:** `products/toolshop/specs/regression/payment/gift-card.spec.ts`

**Steps:**
  1. Choose Gift Card, enter Validation Code AB12 and Gift Card Number empty, 12, 1234-5678, "ABC 123" and 15 characters in turn
    - expect: "Please enter a valid gift card number: exactly 16 letters and/or digits." is shown
    - expect: "Confirm" is disabled
  2. Enter exactly 16 characters ABCD1234EFGH5678
    - expect: No error and "Confirm" is enabled

#### 6.10. 6.10 [DEFECT DEF-02] Gift Card number of 25 characters shows an error

**File:** `products/toolshop/specs/regression/payment/gift-card.spec.ts`

**Steps:**
  1. Enter a 25-character Gift Card Number
    - expect: "Please enter a valid gift card number: exactly 16 letters and/or digits." is shown and "Confirm" is disabled (actual: input is silently cut to 16 characters)

#### 6.11. 6.11 Gift Card validation code validation and 4-character boundary

**File:** `products/toolshop/specs/regression/payment/gift-card.spec.ts`

**Steps:**
  1. With a valid Gift Card Number enter Validation Code empty, 12 and 12-3 in turn
    - expect: "Please enter a valid validation code: exactly 4 letters and/or digits." is shown
    - expect: "Confirm" is disabled
  2. Enter exactly 4 characters AB12
    - expect: No error and "Confirm" is enabled

#### 6.12. 6.12 [DEFECT DEF-02] Validation code of 5 characters shows an error

**File:** `products/toolshop/specs/regression/payment/gift-card.spec.ts`

**Steps:**
  1. Enter Validation Code 12345
    - expect: "Please enter a valid validation code: exactly 4 letters and/or digits." is shown (actual: input is silently cut to 1234)

#### 6.13. 6.13 Payment values are kept when switching methods

**File:** `products/toolshop/specs/regression/payment/payment-methods.spec.ts`

**Steps:**
  1. Fill valid Bank Transfer data, switch to Credit Card and fill valid data, then switch back to Bank Transfer
    - expect: Bank Name, Account Name and Account Number keep their values
  2. Switch back to Credit Card
    - expect: Card number and expiration date keep their values

#### 6.14. 6.14 [KNOWN ISSUE 1] Confirm stays disabled on an untouched empty form

**File:** `products/toolshop/specs/regression/payment/payment-methods.spec.ts`

**Steps:**
  1. Choose Credit Card, Bank Transfer, Gift Card and Buy Now Pay Later in turn without touching any field
    - expect: "Confirm" is disabled for each (actual: enabled)

#### 6.15. 6.15 [KNOWN ISSUE 2] Buy Now Pay Later without installments shows a field validation

**File:** `products/toolshop/specs/regression/payment/payment-methods.spec.ts`

**Steps:**
  1. Choose Buy Now Pay Later and click "Confirm" without choosing installments
    - expect: No "Unknown error" is shown (actual: "Unknown error" is shown and Confirm becomes disabled)

### 7. AC6 – Order Confirmation

**Seed:** `products/toolshop/seed.spec.ts`

#### 7.1. 7.1 Logged-in customer order appears in My account → Invoices

**File:** `products/toolshop/specs/integration/orders/order-confirmation.spec.ts`

**Steps:**
  1. Sign in on step 2 as a demo customer, fill a valid billing address, pay with Credit Card and click "Confirm"
    - expect: "Payment was successful" is shown
  2. Click "Confirm" again
    - expect: "Thanks for your order! Your invoice number is INV-<digits>." is shown
    - expect: Cart badge disappears (BR7)
  3. Open /account/invoices
    - expect: The new invoice number is listed at the top with the billing street, today's date and the order total

#### 7.2. 7.2 Guest order succeeds with every payment method

**File:** `products/toolshop/specs/integration/orders/order-confirmation.spec.ts`

**Steps:**
  1. For each of Bank Transfer, Cash on Delivery, Credit Card, Buy Now Pay Later and Gift Card: continue as a unique guest, fill a valid address and valid payment data, click "Confirm"
    - expect: "Payment was successful" is shown
  2. Click "Confirm" again
    - expect: "Thanks for your order! Your invoice number is INV-<digits>." is shown
    - expect: Cart badge disappears
