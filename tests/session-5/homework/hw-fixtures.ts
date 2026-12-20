// Session 5 homework fixtures — built on ../fixtures (adminApi, newBrand, newCustomer, customerApi, unique()).
//
//   catalog          — a brand and a category of our own, plus createProduct() for products that use them.
//                      Teardown deletes the products, then the brand and the category, even if the test failed.
//   customerToken    — the login token of newCustomer (Toolshop keeps it in localStorage, not in a cookie).
//   customerPage     — `page`, already logged in as newCustomer.
//   favourites       — add favourites for newCustomer; teardown removes them all.
//   otherCustomer    — a second brand-new customer (customer B), with its own API client and favourites cleanup.
//   seedProducts     — two in-stock products from the shop's own catalogue, for checkout (read only, see below).
//   newInvoice       — an invoice of newCustomer, placed through the API.
//
// Toolshop rules found while exploring (they decide the teardown order):
//   - A product can't be deleted (409 "used elsewhere") while it is in a favourite, a cart or an invoice.
//   - A brand or category can't be deleted (409) while a product uses it.
//   - Only the owner can really remove a favourite.
//   So `favourites` and `otherCustomer` depend on `catalog`: Playwright tears fixtures down in reverse order,
//   so the favourites are removed first, then the products, then the brand and the category.
import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { test as s5, unique, type Brand, type Customer } from '../fixtures';
import { API_URL } from '../../session-4/support/env';

export { expect, unique };
export type { Brand, Customer };

export type Category = { id: string; name: string; slug: string };
export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  in_stock: boolean;
  brand: { id: string; name: string };
  category: { id: string; name: string };
};
export type ProductInput = {
  name: string;
  description: string;
  price: number;
  category_id: string;
  brand_id: string;
  product_image_id: string;
  is_location_offer: boolean;
  is_rental: boolean;
  co2_rating: string;
  in_stock: boolean;
};
export type Favourite = { id: string; user_id: string; product_id: string };
export type Invoice = {
  id: string;
  invoice_number: string;
  status: string;
  status_message?: string | null;
  total: number;
  invoicelines: { product_id: string; quantity: number; unit_price: number }[];
  payment: { payment_method: string };
};

export type Catalog = {
  brand: Brand;
  category: Category;
  /** Valid input for POST /products, using our brand and category. Override any field. */
  productInput: (overrides?: Partial<ProductInput>) => ProductInput;
  /** Creates a product through the API (asserts 201 and the body). It is deleted after the test. */
  createProduct: (overrides?: Partial<ProductInput>) => Promise<Product>;
};

export type OtherCustomer = {
  customer: Customer;
  api: APIRequestContext;
  token: string;
  /** Adds a favourite for customer B (asserts 201 and the body). */
  addFavourite: (productId: string) => Promise<Favourite>;
};

type Fixtures = {
  catalog: Catalog;
  customerToken: string;
  customerPage: Page;
  favourites: { add: (productId: string) => Promise<Favourite> };
  otherCustomer: OtherCustomer;
  seedProducts: [Product, Product];
  newInvoice: Invoice;
};

/** Registers a brand-new customer through the API. Never use the shared demo customers for writes. */
export async function registerCustomer(request: APIRequestContext): Promise<Customer> {
  const id = unique();
  const customer: Customer = {
    first_name: 'QA',
    last_name: `HW5-${id}`,
    email: `qa-hw5-${id}@example.com`,
    password: `Qa-${id}!9Zx`,
  };
  const res = await request.post(`${API_URL}/users/register`, {
    data: {
      ...customer,
      dob: '1990-01-01',
      phone: '0123456789',
      address: { street: 'Test street 1', city: 'Springfield', state: 'IL', country: 'US', postal_code: '62701' },
    },
  });
  expect(res.status()).toBe(201);
  expect(await res.json()).toMatchObject({ email: customer.email, first_name: customer.first_name });
  return customer;
}

/** Logs in through the API and returns the token. */
export async function loginToken(request: APIRequestContext, customer: Customer): Promise<string> {
  const res = await request.post(`${API_URL}/users/login`, {
    data: { email: customer.email, password: customer.password },
  });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body).toMatchObject({ access_token: expect.any(String) });
  return body.access_token;
}

/** Makes `page` start logged in: the app reads its token from localStorage on load. */
export async function logInPage(page: Page, token: string) {
  await page.addInitScript((t) => localStorage.setItem('auth-token', t), token);
}

async function addFavourite(api: APIRequestContext, productId: string): Promise<Favourite> {
  const res = await api.post('/favorites', { data: { product_id: productId } });
  expect(res.status()).toBe(201);
  const favourite: Favourite = await res.json();
  expect(favourite).toMatchObject({ id: expect.any(String), product_id: productId, user_id: expect.any(String) });
  return favourite;
}

/** Removes every favourite of the customer behind `api` (they are all test data of this customer). */
async function removeAllFavourites(api: APIRequestContext) {
  const res = await api.get('/favorites');
  expect(res.status()).toBe(200);
  for (const favourite of (await res.json()) as Favourite[]) {
    expect((await api.delete(`/favorites/${favourite.id}`)).status()).toBe(204);
  }
}

export const test = s5.extend<Fixtures>({
  catalog: async ({ adminApi, request }, use) => {
    const id = unique();

    const brandRes = await adminApi.post('/brands', { data: { name: `HW5 Brand ${id}`, slug: `hw5-brand-${id}` } });
    expect(brandRes.status()).toBe(201);
    const brand: Brand = await brandRes.json();
    expect(brand).toMatchObject({ id: expect.any(String), name: `HW5 Brand ${id}`, slug: `hw5-brand-${id}` });

    const categoryRes = await adminApi.post('/categories', {
      data: { name: `HW5 Category ${id}`, slug: `hw5-category-${id}` },
    });
    expect(categoryRes.status()).toBe(201);
    const category: Category = await categoryRes.json();
    expect(category).toMatchObject({ id: expect.any(String), name: `HW5 Category ${id}`, slug: `hw5-category-${id}` });

    // Any existing image will do; take the first one.
    const imagesRes = await request.get(`${API_URL}/images`);
    expect(imagesRes.status()).toBe(200);
    const images: { id: string }[] = await imagesRes.json();
    expect(images.length).toBeGreaterThan(0);

    const productIds: string[] = [];
    const productInput = (overrides: Partial<ProductInput> = {}): ProductInput => ({
      name: `HW5 Product ${unique()}`,
      description: 'Created by a Session 5 homework test.',
      price: 12.5,
      category_id: category.id,
      brand_id: brand.id,
      product_image_id: images[0].id,
      is_location_offer: false,
      is_rental: false,
      co2_rating: 'A',
      in_stock: true,
      ...overrides,
    });
    const createProduct = async (overrides: Partial<ProductInput> = {}): Promise<Product> => {
      const input = productInput(overrides);
      const res = await adminApi.post('/products', { data: input });
      expect(res.status()).toBe(201); // Swagger lists 200; Toolshop answers 201 Created
      const product: Product = await res.json();
      expect(product).toMatchObject({
        id: expect.any(String),
        name: input.name,
        price: input.price,
        brand: { id: brand.id, name: brand.name },
        category: { id: category.id, name: category.name },
      });
      productIds.push(product.id);
      return product;
    };

    await use({ brand, category, productInput, createProduct });

    // 404 = the test already deleted the product itself (HW5-01 does).
    for (const productId of productIds) {
      expect([204, 404]).toContain((await adminApi.delete(`/products/${productId}`)).status());
    }
    expect((await adminApi.delete(`/brands/${brand.id}`)).status()).toBe(204);
    expect((await adminApi.delete(`/categories/${category.id}`)).status()).toBe(204);
  },

  customerToken: async ({ request, newCustomer }, use) => {
    await use(await loginToken(request, newCustomer));
  },

  customerPage: async ({ page, customerToken }, use) => {
    await logInPage(page, customerToken);
    await use(page);
  },

  // `catalog` is listed so that this teardown (remove favourites) runs BEFORE the products are deleted.
  favourites: async ({ customerApi, catalog }, use) => {
    await use({ add: (productId) => addFavourite(customerApi, productId) });
    await removeAllFavourites(customerApi);
  },

  // Same ordering reason as `favourites`.
  otherCustomer: async ({ playwright, request, catalog }, use) => {
    const customer = await registerCustomer(request);
    const token = await loginToken(request, customer);
    const api = await playwright.request.newContext({
      baseURL: API_URL,
      extraHTTPHeaders: { Authorization: `Bearer ${token}` },
    });
    await use({ customer, api, token, addFavourite: (productId) => addFavourite(api, productId) });
    await removeAllFavourites(api);
    await api.dispose();
  },

  // Checkout uses the shop's own products, not products we create: a product that is on an invoice can never be
  // deleted (409), so our own products would stay on the shared Toolshop for ever. Buying doesn't change them.
  seedProducts: async ({ request }, use) => {
    const res = await request.get(`${API_URL}/products`);
    expect(res.status()).toBe(200);
    const { data }: { data: (Product & { is_rental: boolean })[] } = await res.json();
    const buyable = data.filter((p) => p.in_stock && !p.is_rental);
    expect(buyable.length, 'two in-stock products on the first page').toBeGreaterThanOrEqual(2);
    await use([buyable[0], buyable[1]]);
  },

  newInvoice: async ({ request, customerApi, seedProducts }, use) => {
    // The billing address must match the postal code, so take it from the same lookup the checkout page uses.
    const lookup = await request.get(`${API_URL}/postcode-lookup`, {
      params: { country: 'US', postcode: '62701', house_number: '12' },
    });
    expect(lookup.status()).toBe(200);
    const address = await lookup.json();
    expect(address).toMatchObject({ street: expect.any(String), city: expect.any(String), state: expect.any(String) });

    const cartRes = await request.post(`${API_URL}/carts`);
    expect(cartRes.status()).toBe(201);
    const { id: cartId } = await cartRes.json();
    const add = await request.post(`${API_URL}/carts/${cartId}`, {
      data: { product_id: seedProducts[0].id, quantity: 1 },
    });
    expect(add.status()).toBe(200);

    const res = await customerApi.post('/invoices', {
      data: {
        billing_street: address.street,
        billing_house_number: '12',
        billing_city: address.city,
        billing_state: address.state,
        billing_country: 'US',
        billing_postal_code: '62701',
        payment_method: 'cash-on-delivery',
        payment_details: {},
        cart_id: cartId,
      },
    });
    expect(res.status()).toBe(201);
    const created = await res.json();
    expect(created).toMatchObject({ id: expect.any(String), invoice_number: expect.stringMatching(/^INV-/) });

    const read = await customerApi.get(`/invoices/${created.id}`);
    expect(read.status()).toBe(200);
    const invoice: Invoice = await read.json();
    expect(invoice.status).toBe('AWAITING_FULFILLMENT');
    await use(invoice);
    // No cleanup possible: invoices can't be deleted. It belongs to this test's own new customer.
  },
});
