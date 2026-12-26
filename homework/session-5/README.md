# Session 5 homework — UI + API scenarios

**Due:** 00:00 (midnight, Vietnam time, UTC+7) at the start of the day before Session 6.
Example: Session 6 on a Thursday → due 00:00 that Wednesday, so your last commit must be in by the end of Tuesday.
**Submit:** a pull request from branch `hw/s5` (see the course README)

Before you submit, run `npm run selfcheck`.

In class you tested brands and categories, one layer at a time. Real features cross layers: a change made in the
UI must be saved on the server, and data created on the server must show up correctly for the user. Every scenario
below uses **both** the UI and the API, and asserts on **both**.

Read the endpoints in Swagger before you write code: <http://45.77.169.70:8091/api/documentation>.
Explore each flow by hand in the browser first, and use the browser's DevTools → Network tab to see which API calls
the UI makes.

Put your tests in `tests/session-5/homework/`. Import `test` and `expect` from `../fixtures`
(you get `adminApi`, `newBrand`, `newCustomer`, `customerApi` and `unique()`), and add your own fixtures and page
objects as you need them.

---

### HW5-01 — A product's whole life, as a shopper sees it

| | |
|---|---|
| **Steps** | 1. **API:** create a brand, a category and a product that uses them (pick a `product_image_id` from `GET /images`). <br> 2. **UI:** open the product page `/product/<id>`. <br> 3. **API:** change the product's price. <br> 4. **UI:** reload the product page. <br> 5. **API:** delete the product (admin). <br> 6. **UI:** open the product page again. |
| **Expected result** | After step 2 the page shows the name, price and brand you created. After step 4 it shows the new price. After step 6 the product is no longer shown to shoppers. Every API call returns the status Swagger documents, and you assert the body as well as the status. |

Use `test.step` for the steps. Clean up the brand and category **even if the test fails**.

> **Watch out:** try steps 3–4 by hand first. A plain reload may still show the **old** price, and after step 6
> the deleted product may still be on screen, for up to 2 minutes. Look at the `Cache-Control` header of
> `GET /products/<id>` in DevTools to see why. Then decide how your test checks what a shopper *arriving now* sees
> (hint: a new browser context starts with an empty cache), and explain your choice in one or two sentences in your
> PR description.

### HW5-02 — Profile changes travel both ways

| | |
|---|---|
| **Steps** | 1. **API:** register a new customer (`newCustomer`). <br> 2. **UI:** log in as that customer and change the first name and phone number on the **Profile** page. <br> 3. **API:** read the customer with `GET /users/me`. <br> 4. **API:** change the customer's city. <br> 5. **UI:** reload the Profile page. |
| **Expected result** | After step 3 the API returns the first name and phone you typed in the UI. After step 5 the Profile page shows the city you set through the API. |

### HW5-03 — An order in the UI becomes the right invoice

| | |
|---|---|
| **Steps** | 1. **API:** register a new customer. <br> 2. **UI:** log in, add two different products to the cart (one of them with quantity 2), and check out with a payment method of your choice. Note the total shown in the cart. <br> 3. **API:** list the customer's invoices. <br> 4. **UI:** open that invoice under **My invoices**. |
| **Expected result** | After step 3 the customer has exactly one invoice. Its lines have the products, quantities and prices you bought, and its total equals the cart total from step 2. After step 4 the invoice page shows the same invoice number, total and payment method as the API. |

> Check out by hand first. The billing address step needs a **house number**, and it fills in the street and
> city by itself from the postal code. The payment step asks you to confirm before the order is placed.

### HW5-04 — Favourites, both directions

| | |
|---|---|
| **Steps** | 1. **API:** as a new customer, add two products to favourites. <br> 2. **UI:** open **My favorites**. <br> 3. **UI:** remove one of them. <br> 4. **API:** list the favourites. |
| **Expected result** | After step 2 both products are listed. After step 4 the API returns only the one you kept. |

### HW5-05 — Negative and authorization cases

Write **at least 4**. Assert the **status and the body** for every API case.

- **a.** Creating a product with a required field missing is rejected, with an error for that field.
- **b.** Creating a product with an invalid value (for example, a price that isn't a number) is rejected.
- **c. Investigate:** customer A tries to **read** and to **delete** customer B's favourite through the API (both are
  new customers). Don't stop at the status code: after the delete, check through B's API **or** B's
  **My favorites** page whether the favourite is really still there.
- **d. UI:** a logged-in customer who opens `/admin/dashboard` does not get the admin page.
- **e. Investigate:** can a customer change the **status** of an invoice through the API? Find the endpoint in
  Swagger and try it with a customer token on the invoice from HW5-03.

**When you find a bug (c and e):** write the test for the behaviour that *should* happen, and mark it with
`test.fail(true, 'BUG: <one line>')` at the start of the test. Playwright then reports it as an expected failure, so CI stays green, and the
test starts failing the day the bug is fixed, which tells you to remove the mark. Add a short bug report to your
PR description: steps, expected, actual.

---

## Rules

- **Your own data, always.** Every test creates the customer, brand, category and product it needs, with unique
  names (`unique()`). Never change or delete data you didn't create — other learners share this Toolshop.
- **Never log in with a wrong password to a shared demo account.** Customer accounts lock after 3 failed logins.
- Set up through the API, check what the user sees in the UI, and confirm what the server saved through the API.
  Don't set up through the UI when the API can do it, unless the UI step is what the scenario tests.
- **No credentials in code.** Import the demo accounts from `tests/session-4/support/env.ts`.
- No hard waits, no missing `await`, no `test.only`. Don't change `playwright.config.ts` or the CI workflow.
- The suite must pass with `--shuffle` and with parallel workers.

## How it's scored

| Criterion | Weight |
|---|---|
| Gate: green in CI, passes `--shuffle` | must pass |
| UI + API coverage: every scenario asserts on both layers, status **and** body checked | 35% |
| Negative and auth cases | 25% |
| Isolation and test data (own data, unique, cleaned up) | 25% |
| No secrets in code | 15% |
