// The one import of every Toolshop spec: test and expect, with
//   ui         the page registry: ui.toolshop.<page>
//   checkout   the checkout journeys (flows/checkout.flow.ts)
//   catalogue  products to buy, from the API (services/catalogue.service.ts)
//   guest      a valid guest with a unique email; uniqueId for other unique values
//   customer   one demo account per browser; customers for both
// plus the shared network (API health) and capture (screenshot on failure) fixtures.
import { mergeTests } from '@playwright/test';
import { GlobalVars } from '../../../shared/config/global-vars.const';
import { test as capture } from '../../../shared/fixtures/capture.fixture';
import { test as network } from '../../../shared/fixtures/network.fixture';
import { createUiTest } from '../../../shared/fixtures/ui.fixture';
import { CheckoutFlow } from '../flows/checkout.flow';
import { pickSlice, usableProducts } from '../helpers/catalogue.helper';
import type { Customer } from '../models/customer.model';
import type { Guest } from '../models/guest.model';
import { createGuest } from '../models/guest.template';
import type { Product } from '../models/product.model';
import { ToolshopVars } from '../models/toolshop-vars.const';
import { pagesRegistry } from '../pages/pages.registry';
import { CatalogueService } from '../services/catalogue.service';

export type Catalogue = {
  /** `count` different in-stock products; each test gets its own slice, so stock is spread out. */
  inStock(count?: number): Promise<Product[]>;
  /** A product marked out of stock (BR8). */
  outOfStock(): Promise<Product>;
};

type ToolshopFixtures = {
  toolshopProjectGuard: void;
  checkout: CheckoutFlow;
  catalogue: Catalogue;
  uniqueId: string;
  guest: Guest;
  customers: { jane: Customer; jack: Customer };
  customer: Customer;
};

// One catalogue load per worker. A failed load is not kept, so the next test tries again.
let catalogueCache: Promise<Product[]> | undefined;

const base = mergeTests(network, createUiTest(pagesRegistry), capture);

export const test = base.extend<ToolshopFixtures>({
  // Toolshop specs run only in the toolshop-<suffix> projects of this folder's config. Under another
  // config (the course repo's root playwright.config.ts, whose testDir also covers this folder) they
  // are skipped, so a plain CI run neither needs .env nor places orders on the shared Toolshop.
  toolshopProjectGuard: [
    async ({}, use, testInfo) => {
      testInfo.skip(!testInfo.project.name.startsWith('toolshop-'), `not a toolshop project: ${testInfo.project.name}`);
      await use();
    },
    { auto: true },
  ],

  // A missing BASE_URL stops the test here, naming the key (projects.ts tolerates it for preflight).
  baseURL: async ({ baseURL }, use) => {
    await use(baseURL ?? GlobalVars.BASE_URL);
  },

  checkout: async ({ ui, page }, use) => {
    await use(new CheckoutFlow(ui.toolshop, page));
  },

  catalogue: async ({ request }, use, testInfo) => {
    const all = () =>
      (catalogueCache ??= new CatalogueService(request).loadAll().catch((error: unknown) => {
        catalogueCache = undefined;
        throw error;
      }));
    await use({
      inStock: async (count = 1) => {
        const usable = usableProducts(await all());
        test.expect(usable.length, 'in-stock products available').toBeGreaterThanOrEqual(count);
        return pickSlice(usable, `${testInfo.titlePath.join('>')}${testInfo.project.name}`, count);
      },
      outOfStock: async () => {
        const product = (await all()).find((p) => !p.inStock);
        test.expect(product, 'an out-of-stock product exists in the catalogue').toBeDefined();
        return product as Product;
      },
    });
  },

  uniqueId: async ({}, use, testInfo) => {
    await use(`${Date.now()}${testInfo.workerIndex}${testInfo.repeatEachIndex}${Math.floor(Math.random() * 1000)}`);
  },

  guest: async ({ uniqueId }, use) => {
    await use(createGuest(uniqueId));
  },

  customers: async ({}, use) => {
    await use({ jane: ToolshopVars.CUSTOMER_1, jack: ToolshopVars.CUSTOMER_2 });
  },

  /** One account per browser, so Chromium and Firefox never race for the same invoice list (AC6). */
  customer: async ({ customers, browserName }, use) => {
    await use(browserName === 'firefox' ? customers.jack : customers.jane);
  },
});

export const expect = test.expect;
