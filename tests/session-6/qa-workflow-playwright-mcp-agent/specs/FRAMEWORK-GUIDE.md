# Framework Guide: Toolshop

> How to use the Playwright + TypeScript framework in this repo to test **Toolshop**, the course's practice web shop (<http://45.77.169.70:4200>).
> This guide explains *how the pieces fit and how to add to them*. The checks a change must pass are in [DEFINITION_OF_DONE.md](DEFINITION_OF_DONE.md). The short version for the agents is the skill `.github/skills/toolshop-playwright-framework/SKILL.md`. Where the code and this guide disagree, the code and its unit checks (`npm run test:unit`) win; fix the guide.

## Contents

1. [The idea in one minute](#1-the-idea-in-one-minute)
2. [Getting started](#2-getting-started)
3. [Layers and dependency direction](#3-layers-and-dependency-direction)
4. [Page objects, components and the registry](#4-page-objects-components-and-the-registry)
5. [Fixtures](#5-fixtures)
6. [Flows](#6-flows)
7. [Helper vs service](#7-helper-vs-service)
8. [Model vs template vs constant](#8-model-vs-template-vs-constant)
9. [Configuration: Env, GlobalVars, Wait](#9-configuration-env-globalvars-wait)
10. [Writing a test, step by step](#10-writing-a-test-step-by-step)
11. [Running and debugging](#11-running-and-debugging)
12. [Recipes](#12-recipes)
13. [Rules for the shared Toolshop](#13-rules-for-the-shared-toolshop)
14. [Facts about the Toolshop app](#14-facts-about-the-toolshop-app)
15. [The agentic QA workflow](#15-the-agentic-qa-workflow)

---

## 1. The idea in one minute

The framework is built so that more than one product could share one Playwright install. Each product has one folder, `products/<product>/`, that holds everything of its own: `pages/`, `components/`, `flows/`, `models/`, `specs/`, its fixture and its Playwright projects. Code that more than one product uses sits in `shared/`. Today there is one product: **`toolshop`**.

A test never builds a page object and never writes a locator. It asks the Toolshop fixture for `ui` and `checkout`, and reaches a page as `ui.toolshop.<page>`:

```typescript
// products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { money } from '../../../helpers/price.helper';
import { MESSAGES } from '../../../models/checkout-messages.const';

test('TC-1.1: Guest adds an in-stock product and sees it in the cart', tc('TC-1.1', { tier: '@smoke' }), async ({ ui, checkout, catalogue }) => {
  // Arrange
  const [product] = await catalogue.inStock();
  await checkout.openProduct(product);

  // Act
  await ui.toolshop.productPage.addToCart();

  // Assert
  await checkout.expectToast(MESSAGES.added);
  await checkout.expectCartBadge('1');
  await checkout.openCart();
  await expect(ui.toolshop.cartPage.elements.cartTotalText()).toHaveText(money(product.price));
});
```

Four pairs of concepts carry most of the design. Each has its own section below:

| Pair | Short version |
|---|---|
| **Index vs registry** | `toolshop.index.ts` lists Toolshop's pages; `pages.registry.ts` puts them behind `ui.toolshop`, loaded on first use |
| **Single fixture vs product fixture** | One small fixture file per purpose in `shared/fixtures/`; `toolshop.fixture.ts` merges them and adds Toolshop's own, so a spec needs one import |
| **Page vs flow** | A page object performs the actions of one screen. `CheckoutFlow` strings screens into the checkout journey and checks that each step was reached |
| **Model vs template** | Model = the shape of the data (a type). Template = a factory that returns valid, synthetic data of that shape |

---

## 2. Getting started

```bash
npm install
npx playwright install chromium firefox
cp .env.example .env        # then fill in the values
```

There is one environment file, `.env` in the repo root. It is gitignored, so never commit it. `.env.example` lists every key:

| Key | Value |
|---|---|
| `BASE_URL` | `http://45.77.169.70:4200`, the course Toolshop |
| `LOG_LEVEL` | `debug`, `info` (default) or `error` |
| `TEST_TOOLSHOP_CUSTOMER1_EMAIL` / `_PASSWORD` / `_NAME` | demo customer 1: `customer@practicesoftwaretesting.com`, Jane Doe |
| `TEST_TOOLSHOP_CUSTOMER2_EMAIL` / `_PASSWORD` / `_NAME` | demo customer 2: `customer2@practicesoftwaretesting.com`, Jack Howe |
| `WAIT_*` (optional) | overrides of the `Wait` durations, in ms ([section 9](#9-configuration-env-globalvars-wait)) |

The demo accounts and their passwords are public (they are in the course README and the upstream project). They are shared by the whole cohort: log in with them, never change them.

`shared/config/load-env.ts` loads `.env` whatever folder the command runs from. A variable that is already set in the shell or in CI wins over the file. To target another Toolshop instance, change `BASE_URL`:

```bash
BASE_URL=http://localhost:4200 npx playwright test --project=toolshop-regression     # bash
$env:BASE_URL = "http://localhost:4200"; npx playwright test --project=toolshop-regression  # PowerShell
```

> No `.env` is needed for `npm run preflight` (type check, unit checks, foundation smoke). Product specs need it, and a missing required key stops the test and names the key.

> **In the course repo** (`playwright-workshop`, branch `qa/s6`) the course's `playwright.config.ts` is the grader's template and stays untouched. The framework runs with its own config, `playwright.toolshop.config.ts`: add `-c playwright.toolshop.config.ts` to every command, or use the `npm run test:toolshop*` scripts, which already do.

---

## 3. Layers and dependency direction

The folders are organised by product:

```
.
├── playwright.config.ts     only combines the projects: foundation, unit, and each product's
├── tsconfig.json            strict; no path aliases
├── .env.example             every key name; local values go in .env (gitignored)
├── shared/                  code used by more than one product; names no product
│   ├── config/              load-env, Env, GlobalVars, Wait, tag rules
│   ├── fixtures/            ui (registry), network (API health), capture (screenshot on failure)
│   ├── pages/               BasePage, page-loader (lazy registry)
│   ├── utils/services/      Logger
│   ├── foundation/          app-free browser smoke test (project `foundation`)
│   └── product.ts           the ProductDefinition interface
├── products/
│   ├── index.ts             the registered products: [toolshop]
│   └── toolshop/
│       ├── projects.ts      its Playwright projects and its domain tags
│       ├── seed.spec.ts     empty seed test for the planner/generator agents (project toolshop-seed)
│       ├── fixtures/        toolshop.fixture.ts
│       ├── pages/           *.page.ts, toolshop-base.page.ts, toolshop.index.ts, pages.registry.ts
│       ├── components/      header.component.ts, toast.component.ts
│       ├── flows/           checkout.flow.ts
│       ├── helpers/         price.helper.ts, catalogue.helper.ts (pure functions)
│       ├── services/        catalogue.service.ts (reads the product API)
│       ├── models/          *.model.ts (types), *.template.ts (factories), *.const.ts
│       ├── specs/           regression/<domain>/, integration/<domain>/
│       └── unit/            unit checks of the pure helpers and templates
├── scripts/unit/            the layout rules, the tag check, the framework's own unit checks
└── specs/                   this guide, DEFINITION_OF_DONE.md, the test plans
```

Inside the product the layers are:

```
specs/                       describe, test, AAA, expect, tags
      │
fixtures/                    toolshop.fixture.ts
      │
flows/                       checkout.flow.ts drives the pages
      │
pages/, components/          pages compose components
      │
helpers/, services/, models/ pure functions, the product API, data shapes and factories
      │
shared/                      config (Env, GlobalVars, Wait), fixtures, pages, utils
```

Imports go **down only**: `pages/` never imports from `flows/` or `specs/`; `helpers/`, `services/` and `models/` never import from `pages/`, `flows/` or `specs/`.

Rules of the layout, checked by `npm run test:unit` (`scripts/unit/structure.spec.ts`):

- Imports are relative or packages: no root-based import, no path alias.
- `shared/` never imports from `products/`.
- A product never imports from another product.
- Imports inside a product go down only.
- Specs import `test` and `expect` from their product fixture, never from `@playwright/test`.
- Specs hold no raw locators and no navigation: no `page.getBy…`, `page.locator(` or `page.goto(`.
- `process.env` is read only in `shared/config/`.
- No hard waits: no `waitForTimeout(` and no `setTimeout(`.
- Every product project is named `<product>-<suffix>`, and its `testDir` is inside the product's folder.
- A page index exports page classes only, under camelCase aliases.

Imports are relative (`'../../../fixtures/toolshop.fixture'`), because the structure check reads the relative paths to find the product boundaries. A root-based import would escape the check.

| I need to add… | It goes in | File name |
|---|---|---|
| A Toolshop screen (or a checkout step) | `products/toolshop/pages/` | `<name>.page.ts`, plus one line in `toolshop.index.ts` |
| A UI block on several screens (navbar, toasts) | `products/toolshop/components/` | `<name>.component.ts` |
| A journey across screens | `products/toolshop/flows/` | `<journey>.flow.ts` |
| A UI test of one feature | `products/toolshop/specs/regression/<domain>/` | `<feature>.spec.ts` |
| An end-to-end test that places an order | `products/toolshop/specs/integration/<domain>/` | `<journey>.spec.ts` |
| A fixture only Toolshop uses | `products/toolshop/fixtures/toolshop.fixture.ts` | (extend it) |
| A fixture any product could use | `shared/fixtures/` | `<purpose>.fixture.ts` |
| A data shape | `products/toolshop/models/` | `<entity>.model.ts` |
| A data factory | `products/toolshop/models/` | `<entity>.template.ts` |
| Fixed texts, URLs, env keys | `products/toolshop/models/` | `<name>.const.ts` |
| A pure function | `products/toolshop/helpers/` | `<purpose>.helper.ts` |
| A client of the Toolshop API | `products/toolshop/services/` | `<domain>.service.ts` |
| A unit check of a helper or template | `products/toolshop/unit/` | `<name>.spec.ts` |

---

## 4. Page objects, components and the registry

### 4.1 Page object

One class per file. Every locator is a **lazy arrow function** inside a single `elements = {}` object. Methods perform actions; they do not assert. Every Toolshop page extends `ToolshopBasePage`, which composes the navbar (`header`) and the toasts (`toast`).

```typescript
// products/toolshop/pages/product.page.ts
import { ToolshopUrls } from '../models/toolshop-urls.const';
import { ToolshopBasePage } from './toolshop-base.page';

/** /product/:id — the product detail page (AC1). */
export class ProductPage extends ToolshopBasePage {
  elements = {
    productHeading: (name: string) => this.page.getByRole('heading', { level: 1, name }),
    quantityInput: () => this.page.getByRole('spinbutton', { name: 'Quantity' }),
    addToCartButton: () => this.page.getByRole('button', { name: 'Add to cart' }),
    outOfStockLabel: () => this.page.getByText('Out of stock'),
  };

  async open(productId: string): Promise<void> {
    await this.goto(ToolshopUrls.product(productId));
  }

  /** Types a quantity and leaves the field, so the page applies its 1–99 limits. */
  async setQuantity(quantity: number): Promise<void> {
    await this.elements.quantityInput().fill(String(quantity));
    await this.elements.quantityInput().blur();
  }

  async addToCart(): Promise<void> {
    await this.elements.addToCartButton().click();
  }
}
```

Points that are easy to get wrong:

- **The constructor takes `Page` and nothing else.** The registry builds every page as `new PageClass(page)`. A page that needs test data receives it as a method argument.
- **Element keys are `<purpose><ElementType>`**: `addToCartButton`, `quantityInput`, `cartTotalText`, `countrySelect`, `messageAlert`. Parameterised locators take the value that picks the element: `productRow(name)`, `columnHeader(name)`.
- **Locator priority**: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByTestId` → `locator()` with CSS. Toolshop gives most elements a `data-test` attribute, and the projects set `testIdAttribute: 'data-test'`, so `getByTestId('cart-total')` reads `data-test="cart-total"`. A CSS locator needs a comment saying why nothing better works, and is scoped to a parent (see `CartPage.rowDeleteButton`).
- **Scope to a row or a parent** instead of using `.first()` or `.nth()`: `productRow(name)` filters rows by the labelled quantity field, and every column locator chains from it.
- **Navigation goes through `this.goto(path)`** with a path from `ToolshopUrls`; `baseURL` is added by Playwright.
- **No waits inside pages.** Waiting for a step to be reached is the flow's job ([section 6](#6-flows)); timeouts use `Wait.*`, never a number.

### 4.2 Component

A component is a UI block that appears on more than one page. It defines a `root` locator, and its child locators chain from it. A page **composes** a component; it does not copy its locators.

```typescript
// products/toolshop/components/header.component.ts
export class HeaderComponent {
  constructor(protected page: Page) {}

  private root = () => this.page.getByRole('navigation');

  elements = {
    cartLink: () => this.root().getByRole('link', { name: 'cart' }),
    cartBadge: () => this.root().getByTestId('cart-quantity'),
  };

  async openCart(): Promise<void> {
    await this.elements.cartLink().click();
  }
}

// products/toolshop/pages/toolshop-base.page.ts
export abstract class ToolshopBasePage extends BasePage {
  header = new HeaderComponent(this.page);
  toast = new ToastComponent(this.page);
}
```

So any page reaches the badge as `ui.toolshop.cartPage.header.elements.cartBadge()`. `ToastComponent` has no root: Toolshop's toasts stack at page level, each its own `alert`, so `messageAlert(text)` filters the alerts by text and takes the newest.

### 4.3 The registry: three files, three jobs

```
products/toolshop/pages/toolshop.index.ts    1. lists Toolshop's pages
products/toolshop/pages/pages.registry.ts    2. puts them behind ui.toolshop
shared/pages/page-loader.ts                  3. builds a page the first time it is used
```

**1. `toolshop.index.ts`** exports each page class under the camelCase name tests use:

```typescript
export { ProductPage as productPage } from './product.page';
export { CartPage as cartPage } from './cart.page';
export { SignInStepPage as signInStepPage } from './sign-in-step.page';
export { GuestStepPage as guestStepPage } from './guest-step.page';
export { BillingAddressPage as billingAddressPage } from './billing-address.page';
export { PaymentPage as paymentPage } from './payment.page';
export { LoginPage as loginPage } from './login.page';
export { InvoicesPage as invoicesPage } from './invoices.page';
```

The alias is the property name: `cartPage` here is `ui.toolshop.cartPage`. `ToolshopBasePage` is abstract and is **not** listed.

**2. `pages.registry.ts`** holds a pointer to the index. A pointer is a function, so the index is loaded only when a test first touches `ui.toolshop`:

```typescript
const TOOLSHOP_INDEX = () => require('./toolshop.index') as typeof import('./toolshop.index');

export function pagesRegistry(page: Page) {
  return {
    toolshop: lazyPageLoader(page, TOOLSHOP_INDEX), // ui.toolshop.<page>
  };
}

export type PageType = ReturnType<typeof pagesRegistry>;
export type ToolshopPages = PageType['toolshop'];
```

Toolshop has no screens shared with another product, so there is no `ui.shared`. Add `...sharedPages(page)` when `shared/pages/` gets one.

**3. `page-loader.ts`** returns a `Proxy`. Nothing is built until a test reads `ui.toolshop.cartPage`. On that first read the loader runs `new CartPage(page)`, caches the instance, and returns the same instance on every later read in that test.

| Pattern | Where | What it buys |
|---|---|---|
| Registry | `pagesRegistry()` | One place that knows the product's pages |
| Lazy initialisation (virtual proxy) | `pageLoader()`, `lazyPageLoader()` | A test that touches 2 pages builds 2 objects |
| Cache per test | the `Map` in `pageLoader()` | The same page instance for the whole test |
| Factory | `new index[key](page)` in the loader | Tests never call `new` |
| Barrel with aliases | `toolshop.index.ts` | Adding a page is one line |
| Mapped types | `{ [K in keyof T]: InstanceType<T[K]> }` | Autocomplete and type checking on `ui.toolshop.<page>` |

Consequences worth knowing:

- **An index exports page classes and nothing else.** The loader treats every export as a constructor that takes the `Page`. A type, constant or helper exported from the index breaks the typing, or throws "is not a class constructor" at run time. The unit check refuses it.
- **An instance lives for one test.** The `ui` fixture calls `pagesRegistry(page)` for each test, so pages hold no state across tests.

### 4.4 Add a page

1. Create `products/toolshop/pages/<name>.page.ts`, extending `ToolshopBasePage`.
2. Add one line to `toolshop.index.ts`: `export { NewPage as newPage } from './new.page';`
3. Use it: `ui.toolshop.newPage`. No other wiring.

### 4.5 Add a product

Copy Toolshop's wiring and rename; nothing in `shared/` changes.

1. Create `products/<product>/pages/<product>.index.ts` and `pages.registry.ts`.
2. Create `products/<product>/fixtures/<product>.fixture.ts` that merges the shared fixtures over that registry (`createUiTest(pagesRegistry)`).
3. Create `products/<product>/projects.ts`: projects named `<product>-<suffix>` with their `testDir` inside the product, and a `ProductDefinition` with its `domainTags` and `unlintedProjects`.
4. List the definition in `products/index.ts`. The tag `@<product>` comes from its name.
5. Add its keys to `.env.example` as `TEST_<PRODUCT>_*`, read through a `<product>-vars.const.ts` in its `models/`.

---

## 5. Fixtures

Each shared fixture file has **one purpose** and stands on its own. `toolshop.fixture.ts` merges them with Playwright's `mergeTests` and adds Toolshop's own, so a spec imports once and gets everything.

| File | Provides | Notes |
|---|---|---|
| `shared/fixtures/ui.fixture.ts` | `createUiTest(registry)`: `ui` | `shared/` cannot import a product, so the product hands its registry in |
| `shared/fixtures/network.fixture.ts` | overrides `page` | Records `/api/` requests that failed at the network level or answered 5xx, as an `environment` annotation. Tells a shared-host failure apart from an app defect |
| `shared/fixtures/capture.fixture.ts` | `finalStateOnFailure` (automatic) | Attaches a full-page screenshot when a test did not end as expected |
| `products/toolshop/fixtures/toolshop.fixture.ts` | the three above, plus the Toolshop fixtures below | The one import of every Toolshop spec |

Toolshop's own fixtures:

| Fixture | What it gives | Why |
|---|---|---|
| `baseURL` | the project's `baseURL`, else `GlobalVars.BASE_URL` | a missing `BASE_URL` stops the test and names the key |
| `checkout` | `new CheckoutFlow(ui.toolshop, page)` | the checkout journey ([section 6](#6-flows)) |
| `catalogue` | `inStock(count)`, `outOfStock()` | products to buy, read from the API once per worker; each test gets its own slice, so stock is spread out |
| `uniqueId` | a per-test unique string | for unique emails and names |
| `guest` | `createGuest(uniqueId)` | a valid guest with a unique email |
| `customers` | `{ jane, jack }` from `.env` | both demo accounts |
| `customer` | Jack on Firefox, Jane otherwise | two browsers never race for the same invoice list |

A spec always imports `test` and `expect` from the product fixture:

```typescript
import { test, expect } from '../../../fixtures/toolshop.fixture';
```

The foundation smoke test, which belongs to no product, imports from `@playwright/test` directly.

### Add a fixture

```typescript
// in products/toolshop/fixtures/toolshop.fixture.ts
type ToolshopFixtures = {
  // …
  /** A product put in the cart before the test starts. */
  productInCart: Product;
};

export const test = base.extend<ToolshopFixtures>({
  // …
  productInCart: async ({ catalogue, checkout }, use) => {
    const [product] = await catalogue.inStock();
    await checkout.addToCart(product);
    await use(product);
    // teardown goes here, after use()
  },
});
```

Rules of thumb:

- Put setup that several specs repeat into a fixture, not into `beforeEach` blocks copied between files.
- Everything created before `use()` is cleaned up after `use()`. Orders cannot be deleted through the Toolshop UI or the public API, so do not place an order in a fixture.
- Two fixture files must not define the same fixture name with different meanings; `mergeTests` cannot reconcile them.
- A fixture file is one of the places where importing from `@playwright/test` is correct.
- A fixture that runs for every test (`auto: true`) must be cheap and must not touch the app.

---

## 6. Flows

A flow strings several pages into a journey and checks that each step was reached before the next action. It knows the order of the screens; a page knows only its own screen. Toolshop has one flow, `CheckoutFlow`, which follows the checkout wizard:

```
product page ──▶ cart (step 1) ──▶ sign in / guest (step 2) ──▶ billing address (step 3) ──▶ payment (step 4) ──▶ confirmation
```

| Method | Does |
|---|---|
| `openProduct(product)`, `addToCart(product, qty?, expectedBadge?)` | product page; waits for the toast and the badge |
| `expectToast(text)`, `expectCartBadge(text)` | the navbar and toast checks every cart test needs |
| `openCart()`, `proceedFromCart({ loggedIn })` | step 1 → step 2 |
| `signInOnStep2(customer)`, `signInOnLoginPage(customer)`, `submitRejectedLogin(email, pw)` | logging in during or before checkout |
| `continueAsGuest(guest)`, `proceedAsGuestToBilling()`, `proceedAsCustomerToBilling()` | step 2 → step 3 |
| `fillBillingAddress({ prefilled })`, `proceedToPayment()` | step 3; waits until the postcode lookups have settled |
| `reachBillingAsGuest(product, guest)`, `reachPaymentAsGuest(product, guest)` | the whole way to step 3 or 4, as a guest |
| `fillCreditCard/BankTransfer/GiftCard(overrides?)`, `payWith(method)` | step 4 with valid data from the payment templates |
| `expectFieldRejected(label, value, msg)`, `expectFieldAccepted(…)` | field validation on step 4 |
| `confirmOrder()` | clicks Confirm twice, checks the success text, the invoice text and the empty cart; returns `INV-…` |

Rules:

- A flow method **may assert** that a step was reached (`expect(...).toBeVisible()`), because the next action depends on it. The behaviour under test is still asserted in the spec.
- A flow method never works around a defect. If the app is wrong, the test fails ([section 13.4](#134-application-bugs-flaky-tests-and-the-environment)).
- Timing logic (waiting for the postcode lookup, retrying a login the shared host reset) lives in the flow, once, not in specs.

---

## 7. Helper vs service

| | Helper (`products/toolshop/helpers/`) | Service (`products/toolshop/services/`) |
|---|---|---|
| Form | Exported functions | A class |
| State | None | Holds a client (`APIRequestContext`) |
| Side effects | None: same input, same output | Yes: HTTP |
| File | `<purpose>.helper.ts` | `<domain>.service.ts` |
| Testable without the app | Yes, in `products/toolshop/unit/` | No |

```typescript
// products/toolshop/helpers/price.helper.ts
export function money(value: number): string                       // 14.15 → "$14.15"
export function lineTotal(price: number, quantity: number): number // rounded to 2 decimals (BR4)

// products/toolshop/helpers/catalogue.helper.ts
export function usableProducts(all: readonly Product[]): Product[]               // in stock, not eco-friendly, unambiguous names
export function pickSlice<T>(list: readonly T[], key: string, count: number): T[] // stable per test

// products/toolshop/services/catalogue.service.ts
export class CatalogueService {
  constructor(private readonly request: APIRequestContext) {}
  async loadAll(): Promise<Product[]>   // GET /api/products?page=n for every page; retries ENV-01
}
```

How to decide: **if it needs the network, it is a service. If it only turns inputs into outputs, it is a helper.** Neither imports from `pages/`, `flows/` or `specs/`.

`shared/utils/` is the framework's own infrastructure. Today it holds `Logger` (`debug`, `info`, `error`, and `throw(msg)`, which logs and then throws). Use it instead of `console.log`. A helper or service moves to `shared/` when a second product needs it.

---

## 8. Model vs template vs constant

All three live in `products/toolshop/models/`; the file suffix tells them apart.

| | Model (`*.model.ts`) | Template (`*.template.ts`) | Constant (`*.const.ts`) |
|---|---|---|---|
| What it is | A TypeScript `type` or `interface` | A factory function | Fixed values |
| Answers | "What does a guest look like?" | "Give me a valid guest" | "What exact text does the story require?" |
| Toolshop files | `product`, `customer`, `guest`, `address`, `payment` | `guest`, `address`, `payment` | `checkout-messages`, `toolshop-urls`, `toolshop-vars` |

```typescript
// products/toolshop/models/guest.model.ts
export type Guest = { email: string; firstName: string; lastName: string };

// products/toolshop/models/guest.template.ts
export function createGuest(uniquePart: string, overrides?: Partial<Guest>): Guest {
  return { email: `guest+${uniquePart}@example.com`, firstName: 'Gina', lastName: 'Guest', ...overrides };
}
```

A test states only what matters to it and lets the template fill the rest:

```typescript
await ui.toolshop.guestStepPage.submit({ ...guest, email: 'not-an-email' });
await checkout.fillCreditCard({ cvv: '12' });
```

The templates' defaults:

| Template | Valid default |
|---|---|
| `createGuest(id)` | `guest+<id>@example.com`, Gina Guest |
| `createUnknownEmail(id)` | `unknown+<id>@example.com`: an email with no account, for the rejected-login test |
| `createAddress()` | Netherlands, postcode `1011AB`, house number `1`; the lookup fills Street, City and State |
| `createCreditCard()` | `4111-1111-1111-1111`, `12/2030`, CVV `123`, Gina Guest |
| `createBankTransfer()` | First Bank, Gina O'Neil-Jr., `123456789` |
| `createGiftCard()` | `ABCD1234EFGH5678`, code `AB12` |

The constants:

- `checkout-messages.const.ts`: `MESSAGES` and `PAYMENT_ERRORS`, the exact texts of the user story, so a test fails when the app changes them; plus the payment and installment labels, the cart columns and `PAYMENT_METHODS`.
- `toolshop-urls.const.ts`: `ToolshopUrls` (app paths), `ToolshopApi` (API paths), `UrlPatterns`.
- `toolshop-vars.const.ts`: `ToolshopVars.CUSTOMER_1` / `CUSTOMER_2`, read from `TEST_TOOLSHOP_*` on first use.

Rules of thumb:

- A template returns **valid** data by default. A negative test overrides one field.
- Templates produce **synthetic** data only. The demo accounts come from `.env` through `ToolshopVars`.
- Values that must be unique (guest emails) are built from the `uniqueId` fixture, never hard-coded.
- No product ids, prices or names in specs: the `catalogue` fixture reads them from the API, because the shared stock changes during the day.
- No message literals in specs: use `MESSAGES` and `PAYMENT_ERRORS`.

---

## 9. Configuration: Env, GlobalVars, Wait

| Object | File | Holds | Use it for |
|---|---|---|---|
| `Env` | `shared/config/env.global.ts` | `required(key)`, `optional(key)`, `BASE_URL_OR_UNSET`, `CI`, `LOG_LEVEL` | Values that come straight from the environment |
| `GlobalVars` | `shared/config/global-vars.const.ts` | `BASE_URL` (required), `API_URL` (`<BASE_URL>/api`), as lazy getters | Every URL a test or fixture needs |
| `ToolshopVars` | `products/toolshop/models/toolshop-vars.const.ts` | the demo customers | Toolshop's own keys |
| `Wait` | `shared/config/timeout.config.ts` | Named durations, each overridable with `WAIT_<NAME>` | Every timeout |

- Tests, pages and flows never read `process.env`. Only `shared/config/` does (unit-checked).
- The getters are lazy on purpose: a key is read on first use, so the app-free checks run with no `.env`.
- To add a value: a getter in `GlobalVars` for a common key, or in `ToolshopVars` for a Toolshop key; add the key name to `.env.example`; document it here.
- `baseURL`, the device and `testIdAttribute` are per project, in `products/toolshop/projects.ts`. Retries, workers, reporter and trace stay in `playwright.config.ts`. **Do not change retries or timeouts to make a test pass** (in the course repo the grader compares the config with the template).

`Wait` values:

| Constant | Value | Use |
|---|---|---|
| `QUICK_CHECK` | 2 s | Does it exist right now? |
| `SHORT` | 5 s | Quick UI updates |
| `MEDIUM` | 15 s | Standard interactions; one API request |
| `LONG` | 30 s | Page loads, retried API setup |
| `EXTRA_LONG` | 60 s | API calls that may be slow on the shared host |
| `EXPECT` | 30 s | Assertions **only** |
| `POLL_INTERVAL` | 250 ms | Poll period of `expect.poll()` |
| `SETTLE` | 1 s | Quiet time after the last background request before a form counts as settled (postcode lookup) |
| `RETRY_BACKOFF` | 1 s, 2 s, 4 s | Intervals for `toPass` when the shared host drops a request (ENV-01) |

---

## 10. Writing a test, step by step

1. **Read the story.** List its acceptance criteria and business rules. Each AC needs at least one test, or a written reason why it has none. Cover the negative and edge cases, not only the happy path, unless the story says otherwise (the SCRUM-101 demo is happy path only).
2. **Look for what exists**: `pages/toolshop.index.ts`, `components/`, `flows/checkout.flow.ts`, `fixtures/toolshop.fixture.ts`, `models/`, `helpers/`, `services/`. Reuse comes before new code.
3. **Build from the bottom up**, only what is missing:
   model → template → helper or service → component → page → line in `toolshop.index.ts` → flow method → fixture.
4. **Write the spec** in `products/toolshop/specs/regression/<domain>/<feature>.spec.ts`, or in `specs/integration/<domain>/` when it places an order:

```typescript
// spec: specs/toolshop-checkout-test-plan.md
// seed: products/toolshop/seed.spec.ts
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { MESSAGES } from '../../../models/checkout-messages.const';

test.describe(
  'AC3a – Guest Checkout (Step 2)',
  {
    tag: ['@toolshop', '@UI', '@guest', '@SCRUM-102'],
    annotation: [
      { type: 'jira', description: 'SCRUM-102' },
      { type: 'ac', description: 'AC3a' },
    ],
  },
  () => {
    test.beforeEach(async ({ checkout, catalogue }) => {
      // Each test reaches step 2 with its own cart item.
      const [product] = await catalogue.inStock();
      await checkout.addToCart(product, 1, 1);
      await checkout.openCart();
      await checkout.proceedFromCart();
    });

    test('TC-4.3: Invalid guest email shows a format error', tc('TC-4.3'), async ({ ui, guest }) => {
      // Arrange
      const guestStep = ui.toolshop.guestStepPage;
      await guestStep.openTab();

      // Act
      await guestStep.submit({ ...guest, email: 'not-an-email' });

      // Assert
      await expect(guestStep.elements.emailErrorText()).toHaveText(MESSAGES.guestEmailInvalid);
      await expect(guestStep.elements.anyConfirmationText()).toBeHidden();
    });
  },
);
```

   - Arrange, Act, Assert, marked with comments. Steps from the test plan may be numbered comments.
   - The title starts with the TC id from the test plan, then describes behaviour in sentence case. No tags in the title.
   - `tc(id, { tier?, tags?, issue? })` builds the test's tier tag (default `@regression`) and its `tc` annotation (and `issue`, for a known bug).
   - The describe carries the product `@toolshop`, the level `@UI` (or `@API`), the domain, the ticket, and the `jira` and `ac` annotations.
   - Assertions are web-first: `await expect(locator).toHaveText(...)`, not `expect(await x.textContent()).toBe(...)`.
   - Long journeys are split with `test.step("…", async () => { … })`.
   - At most about 10 tests per file and 2 levels of `describe`.

5. **Check it against the Definition of Done**:

```bash
npm run typecheck
npm run test:unit                                   # layout rules + tag check
npx playwright test <spec> --project=toolshop-regression --repeat-each=2
```

   Then put the `AC → TC → spec file` table in the PR description or the run report.

---

## 11. Running and debugging

| Want | Command |
|---|---|
| Everything on both browsers, except `@quarantine` | `npm test` |
| Toolshop on Chromium | `npm run test:toolshop` |
| Toolshop on Firefox | `npm run test:toolshop:firefox` |
| Smoke only | `npm run test:toolshop:smoke` |
| One ticket | `npx playwright test --project=toolshop-regression --project=toolshop-integration --grep @SCRUM-101` |
| One file | `npx playwright test products/toolshop/specs/regression/cart/cart.spec.ts --project=toolshop-regression` |
| One test by id | `npx playwright test -g "TC-2.1:"` |
| The app-free checks | `npm run preflight` (type check, `test:unit`, `test:foundation`) |
| Layout rules and tag check | `npm run test:unit`, or only the tags: `npm run lint:tags` |
| List without running | add `--list` |
| Headed / step through | `--headed` / `--debug` |
| Stability check | `--repeat-each=2` (keep it low: the integration specs place orders) |
| Report | `npx playwright show-report` |

Projects:

| Project | testDir | Browser | Places orders |
|---|---|---|---|
| `toolshop-regression` | `products/toolshop/specs/regression` | Chromium | Only the payment happy paths |
| `toolshop-regression-firefox` | same | Firefox | same |
| `toolshop-integration` | `products/toolshop/specs/integration` | Chromium | Yes |
| `toolshop-integration-firefox` | same | Firefox | Yes |
| `toolshop-seed` | `products/toolshop` (`seed.spec.ts`) | Chromium | No; for the agents |
| `foundation` | `shared/foundation` | Chromium | No; app-free |
| `unit` | `scripts/unit`, `products/*/unit` | none | No; app-free |

Artifacts: the HTML report in `playwright-report/`; screenshots and traces in `test-results/`. Both are gitignored. A failed test has a `final-state` screenshot and, if the shared host misbehaved, an `environment` annotation in the report.

---

## 12. Recipes

**A locator that only CSS can reach**

```typescript
// CSS: the red delete button has no data-test, role name or label; it is scoped to its row.
rowDeleteButton: (name: string) => this.elements.productRow(name).locator('.btn-danger'),
```

**One row among many**

```typescript
productRow: (name: string) =>
  this.page.getByRole('row').filter({
    has: this.page.getByRole('spinbutton', { name: `Quantity for ${name}`, exact: true }),
  }),
```

**The same toast shown twice**

```typescript
messageAlert: (text: string) => this.page.getByRole('alert').filter({ hasText: text }).last(),
```

**Waiting for background requests to settle** (the postcode lookup fires on input and on blur, and a late answer overwrites the fields): count the requests and poll until none is in flight and none started for `Wait.SETTLE`. See `CheckoutFlow.trackPostcodeLookups()`. Never replace this with a fixed wait.

**A request the shared host may drop**

```typescript
await expect(async () => {
  const response = await this.request.get(ToolshopApi.products(page), { timeout: Wait.MEDIUM });
  expect(response.ok()).toBeTruthy();
}).toPass({ intervals: [...Wait.RETRY_BACKOFF], timeout: Wait.LONG });
```

Retry only when the host failed (no response, connection reset, 5xx). Never retry an assertion about the behaviour under test.

**A known application bug**

```typescript
test('TC-5.4: Street is optional', tc('TC-5.4', { issue: 'DEF-01: Street is required by the form although AC4 / BR5 say it is optional.' }), async ({ checkout }) => {
  // DEF-01: remove test.fail() once Street is optional again.
  test.fail();
  // … asserts the behaviour the story requires
});
```

**Behaviour that cannot be reproduced reliably in automation**

```typescript
test.fixme(true, 'KI-2 only occurs in a <300 ms window after choosing Buy Now Pay Later; not reproducible in automation');
```

---

## 13. Rules for the shared Toolshop

### 13.1 The environment

- The Toolshop at `45.77.169.70` is **shared by the whole cohort** and reset before every session. Data you see may have been created by someone else a minute ago.
- Do not change the demo accounts' passwords or profiles. Do not run load or security tests.

### 13.2 Test data

- **Every test creates its own data.** A guest gets a unique email (`guest` fixture). Products come from the `catalogue` fixture, each test with its own slice.
- **Orders cannot be deleted.** Place one only where the story requires it, and keep order-placing tests in `specs/integration/` or the payment happy paths. Keep `--repeat-each` low on them.
- **No hard-coded product ids, prices or names.** Stock changes during the day as the cohort orders ("Pliers" ran out on 2026-12-19).
- **Eco-friendly products are left out** (`usableProducts`), because the cart gives them an undocumented 5% discount (OBS-3) that breaks price checks.
- **Never send a wrong password to a demo account.** A rejected-login test uses an email with no account (`createUnknownEmail`).

### 13.3 Logins

- The demo customers come from `.env` through the `customers` and `customer` fixtures. The `customer` fixture gives Jane on Chromium and Jack on Firefox, so the two browsers never compete for the same invoice list.
- Log in through the UI (`checkout.signInOnStep2` or `signInOnLoginPage`). There is no stored session file.
- A spec that types credentials carries the shared domain tag `@auth`.

### 13.4 Application bugs, flaky tests and the environment

- **No silent retries.** Retries are 0 locally and 2 in CI, from the course template. A pass on retry is a flaky test and is reported as one.
- **An application bug** (DEF-…) is not worked around in a flow. The test asserts the behaviour the story requires and is wrapped in `test.fail()` with an `issue` annotation, so it turns red the day the bug is fixed.
- **Never weaken an assertion that matches the story** to make a test pass, and never add `waitForTimeout` or raise a timeout.
- **A flaky test** is reproduced with `--retries=0 --repeat-each=5`, then fixed, or tagged `@quarantine` with an `issue` annotation. `npm test` leaves `@quarantine` out.
- **The environment (ENV-01)**: under load the shared server sometimes resets a connection, times out, or answers 5xx. The `network` fixture records it as an `environment` annotation. The fix is a retry with `Wait.RETRY_BACKOFF` at the request that failed, in the flow or service. It is not a defect of the app.

### 13.5 Proof that a test can fail

Before a test counts as done: break the expectation (change an expected text or count), see the test go red, revert, then run it with `--repeat-each=2`.

---

## 14. Facts about the Toolshop app

Confirmed on `45.77.169.70` (Toolshop v6.0.0) while building the SCRUM-101 and SCRUM-102 suites. Re-check any you depend on.

**Test ids.** Most elements carry `data-test` (`cart-quantity`, `cart-total`, `product-title`, `product-price`, `line-price`, `proceed-1`, `nav-cart`…). The projects set `testIdAttribute: 'data-test'`. The Playwright MCP browser uses the default `data-testid`, so there use `locator('[data-test=…]')`.

**Navbar.** The cart link is `<a data-test="nav-cart" aria-label="cart">` inside a menu item; the badge `cart-quantity` disappears when the cart is empty.

**Toasts.** Each toast is its own `alert`, stacked at page level. Texts: "Product added to shopping cart.", "Product quantity updated.", "Product deleted.".

**Product page** (`/product/:id`). Quantity spinbutton "Quantity", limited to 1–99 when the field is left; "Add to cart"; "Out of stock" for products not in stock.

**Checkout wizard** (`/checkout`), four steps on one URL:

| Step | Screen | Notes |
|---|---|---|
| 1 | Cart | Columns Item, Quantity, Price, Total. Quantity saved when the field is left. An empty cart shows no table and no Proceed button, and no message either (OBS-5) |
| 2 | Sign in / Continue as guest | A logged-in customer sees "Hello <name>, you are already logged in…" (the name renders a moment later, OBS-2). The guest tab asks for email, first and last name |
| 3 | Billing address | Country, postcode and house number trigger a postcode lookup (`/postcode-lookup`) that fills Street, City and State. It fires on input and on blur. For a customer, the profile pre-fills the address asynchronously (OBS-4). Street is required, though the story says optional (DEF-01) |
| 4 | Payment | Bank Transfer, Cash on Delivery, Credit Card, Buy Now Pay Later (3/6/9/12 installments), Gift Card. Validated on `/payment/check`. Confirm is enabled on an untouched empty form (KI-1). Gift card inputs cut over-long values instead of showing the error (DEF-02) |

**Confirmation.** The first Confirm shows "Payment was successful"; the second shows "Thanks for your order! Your invoice number is INV-<n>." and empties the cart. A logged-in order appears in My account → Invoices (`/account/invoices`), except after a guest order in the same browser session (DEF-04).

**API.** The app proxies its API under `/api`. `GET /api/products?page=n` is paginated (`last_page`); rentals are skipped. `POST /api/users/login` answers 401 for an unknown email.

**Known issues to keep in mind**: DEF-01, DEF-02, DEF-04, DEF-05 (intermittent), KI-1, KI-2 and ENV-01. Details and evidence: `reports/SCRUM-102-checkout-test-report.md`.

---

## 15. The agentic QA workflow

The planner, generator and healer agents (`.github/agents/playwright-test-*.agent.md`) work in this framework. They read the skill `toolshop-playwright-framework`, and the prompt files in `.github/agents/user-stories/` drive them step by step:

| Prompt file | Story | Scope |
|---|---|---|
| `QAEnd2EndPromptFile.md` | SCRUM-102 | full checkout: negative and edge cases, both browsers |
| `QAEnd2EndWorkflowDemoPromptFile-SCRUM-101.md` | SCRUM-101 | happy path only, Chromium, one order, 5–10 minutes |

- **Planner**: explores the app from the seed `products/toolshop/seed.spec.ts` (project `toolshop-seed`) and saves the plan in `specs/<feature>-test-plan.md`, mapping each scenario to its spec file.
- **Generator**: writes specs that use the fixture, the registry and `CheckoutFlow`. It adds a page, flow method or template only when nothing existing fits, and adds the `// spec:` and `// seed:` header lines.
- **Healer**: fixes a failing test at the layer where the problem lives (locator in the page, timing in the flow, data in the fixture or template). It tells an app defect (`test.fail()` with an issue) from the environment (ENV-01 retry) and never weakens a story assertion.

If the planner cannot start the seed ("Project toolshop-seed not found"), the playwright-test MCP server still holds an older config: reconnect it with `/mcp`.
