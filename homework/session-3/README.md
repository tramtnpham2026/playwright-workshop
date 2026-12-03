# Session 3 homework — page objects, a fresh account per test, and a data-driven test

**Due:** 00:00 (midnight, Vietnam time, UTC+7) at the start of the day before Session 4.
Example: Session 4 on Thu 10 Dec → due 00:00 Wed 9 Dec, so your last commit must be in by the end of Tue 8 Dec.
**Submit:** a pull request from branch `hw/s3` (see the course README)
**Time:** about 3–4 hours

Before you submit, run `npm run selfcheck`.

This homework has four parts. Parts B–D are new features you haven't used in class — explore each one by hand
in the browser first.

---

## Part A — Refactor your earlier homework onto page objects

**Files:** your Session 1 and Session 2 homework tests, plus `pages/`.

1. Move every locator out of your Session 1 and 2 homework tests into page objects in `pages/`.
   Reuse and extend the `LoginPage` and `ProductPage` from class.
2. The header (Home, Categories, Contact, the account menu, the cart icon, the language button) is on **every** page.
   Put it in **one** component, `pages/components/header.ts`, and use it from your page objects — don't copy its
   locators into each page.
3. Methods are named after what the user does (`addToCart()`, not `clickButton2()`).
   Assertions stay in the tests.
4. Keep every assertion. A refactor changes the structure, not what is checked.

---

## Part B — A fresh account for every test

The demo accounts are **shared by the whole cohort**. Anything a test saves on the server under `customer2` —
favourites, profile changes — is visible to everyone else's tests. From now on, a test that changes data on the
server creates **its own** account.

1. Write a `RegisterPage` page object for `/auth/register`.
   Its `register(user)` method takes **one** object with all the fields.
2. Write a small helper that returns a new user with a **unique** email every time it's called, for example
   `qa-<random id>@example.com`. Two tests running at the same moment must never get the same email.
3. In Part C, create the account and log in with it in a **`beforeEach`**.

### HW3-01 — A new customer can register and log in

| | |
|---|---|
| **Steps** | 1. Register a new account with your helper's user <br> 2. Log in with that email and password |
| **Expected result** | After step 1: the login page is shown. <br> After step 2: the **My account** page is shown, and the account menu in the header shows the new customer's first and last name. |

> Registration has rules that aren't all on screen until you break them. Try a few passwords by hand first.
> Your helper must produce a password that is accepted **every** time.

---

## Part C — Favourites, isolated

Every test in this part starts from a **brand-new account** (Part B) — so its favourites list starts empty.
Find products like a user would (click them on the home page); product ids change when the data is reset.

### HW3-02 — Favourites lists exactly what you added

| | |
|---|---|
| **Steps** | 1. Add **Thor Hammer** to your favourites <br> 2. Add **Combination Pliers** to your favourites <br> 3. Open **My favorites** from the account menu |
| **Expected result** | After steps 1 and 2: "Product added to your favorites list." appears each time. <br> After step 3: exactly **two** products are listed — Thor Hammer and Combination Pliers. |

### HW3-03 — Removing favourites, down to an empty list

| | |
|---|---|
| **Steps** | 1. Add **Thor Hammer** and **Combination Pliers** to your favourites <br> 2. Open **My favorites** and remove Thor Hammer <br> 3. Remove Combination Pliers |
| **Expected result** | After step 2: only Combination Pliers is listed. <br> After step 3: no products are listed, and the page says there are no favorites yet. |

### HW3-04 — The same product can't be added twice

| | |
|---|---|
| **Steps** | 1. Add **Thor Hammer** to your favourites <br> 2. Click **Add to favourites** on Thor Hammer again <br> 3. Open **My favorites** |
| **Expected result** | After step 2: "Product already in your favorites list." appears. <br> After step 3: Thor Hammer is listed **once**. |

> In your pull request description, answer in two or three sentences:
> **why does Part C not need an `afterEach` to clean up favourites?** And what would break if you created the
> account once in a `beforeAll` instead?

---

## Part D — One data-driven test: the menu in every language

The **language button** in the header switches the whole site between several languages.

1. Explore it by hand. For **at least 5 languages**, write down what the **Home**, **Categories**, **Contact** and
   **Sign in** menu items say.
2. Put that in `tests/session-3/homework/data/languages.json`, one row per language.
3. Write **one** test that loops over the file: open the home page, switch **once** to the row's language, then
   check all four menu items. Use your header component from Part A.
   (Each generated test gets a fresh browser, so it always starts in English. Don't switch through every language
   in one test.)
4. Every generated test has a unique name that includes the language.

---

## Rules

- **Never log in with a wrong password on a demo account** (`customer`, `customer2`, `customer3`, `admin`).
  Toolshop locks an account after too many failed logins — for the whole cohort. Test failed logins with an
  email that doesn't exist.
- Never use a demo account for Part C.
- No hard waits, no `test.only`, and no changes to retries or timeouts in `playwright.config.ts`.
- The whole suite passes with the default workers, in random order, and repeated:
  ```bash
  npx playwright test --project=chromium --shuffle
  npx playwright test session-3/homework --project=chromium --repeat-each=5
  ```
- The CI run on your pull request is green.

**Files:** `tests/session-3/homework/` for Parts B–D (skeleton: `homework.spec.ts`), `pages/` for page objects.

---

## What's scored

| Criterion | Weight |
|---|---|
| Green in CI, passes `--shuffle` and `--repeat-each=5` | Gate |
| Structure — page objects, one header component, `RegisterPage`, no locators left in the tests | 35% |
| Isolation — a fresh account per test in `beforeEach`, no shared state, the PR answer about `afterEach` / `beforeAll` | 25% |
| Data-driven test — 5+ languages, data in JSON, unique test names | 20% |
| Assertions — every expected result checked right after its step, nothing dropped in the refactor | 20% |

Feedback arrives as a comment on your pull request within 24 hours of the deadline.

## Hints

- A user object with every field (`firstName`, `lastName`, `dob`, `country`, …) keeps `register()` to one argument.
  Look at each field's placeholder for the format it expects.
- Registering through the UI in every test is slow. That's fine for now — in Session 5 you'll replace it with a
  single API call and see the difference.
- On the favourites page each card's test id contains the product's id. Don't hard-code it; find the card by the
  product's name.
- Go through `docs/review-checklist.md` (Sessions 1–3) before you open the pull request.
