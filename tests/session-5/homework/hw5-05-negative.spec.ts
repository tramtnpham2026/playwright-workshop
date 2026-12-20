// HW5-05 — Negative and authorization cases. Status AND body for every API case.
// Bugs are written as the behaviour that SHOULD happen, marked test.fail(true, 'BUG: …') — see the PR description.
import { test, expect, logInPage, type Favourite } from './hw-fixtures';
import { API_URL } from '../../session-4/support/env';

test.describe('HW5-05 products: validation', () => {
  test('a. creating a product without a name is rejected with a name error', async ({ adminApi, catalog }) => {
    const { name: _omitted, ...withoutName } = catalog.productInput();
    const res = await adminApi.post('/products', { data: withoutName });

    expect(res.status()).toBe(422);
    expect(await res.json()).toEqual({ name: ['The name field is required.'] });
  });

  test('b. creating a product with a price that is not a number is rejected', async ({ adminApi, catalog }) => {
    const res = await adminApi.post('/products', { data: { ...catalog.productInput(), price: 'twelve' } });

    expect(res.status()).toBe(422);
    expect(await res.json()).toEqual({ price: ['The price field must be a number.'] });
  });

  test('deleting a product needs a token (401), and a customer token is not enough (403)', async ({
    request,
    customerApi,
    catalog,
  }) => {
    const product = await catalog.createProduct();

    const anonymous = await request.delete(`${API_URL}/products/${product.id}`);
    expect(anonymous.status()).toBe(401);
    expect(await anonymous.json()).toEqual({ message: 'Unauthorized' });

    const asCustomer = await customerApi.delete(`/products/${product.id}`);
    expect(asCustomer.status()).toBe(403);
    expect(await asCustomer.json()).toEqual({ message: 'Forbidden' });

    const still = await request.get(`${API_URL}/products/${product.id}`);
    expect(still.status()).toBe(200);
    expect(await still.json()).toMatchObject({ id: product.id, name: product.name });
  });
});

test.describe('HW5-05 favourites: one customer and another', () => {
  test('adding the same favourite twice is a conflict', async ({ catalog, favourites, customerApi }) => {
    const product = await catalog.createProduct();
    await favourites.add(product.id);

    const again = await customerApi.post('/favorites', { data: { product_id: product.id } });
    expect(again.status()).toBe(409);
    expect(await again.json()).toEqual({ message: 'Duplicate Entry' });
  });

  test("c1. customer A cannot read customer B's favourite", async ({ catalog, customerApi, otherCustomer }) => {
    test.fail(true, "BUG: GET /favorites/{id} returns another customer's favourite (200) instead of 403/404");
    const product = await catalog.createProduct();
    const favouriteOfB = await otherCustomer.addFavourite(product.id);

    const res = await customerApi.get(`/favorites/${favouriteOfB.id}`); // customerApi = customer A
    expect([403, 404]).toContain(res.status());
    expect(await res.text()).not.toContain(favouriteOfB.user_id); // nothing of B's data in the answer
  });

  test("c2. customer A cannot delete customer B's favourite", async ({ page, catalog, customerApi, otherCustomer }) => {
    test.fail(true, "BUG: DELETE /favorites/{id} of another customer answers 204 No Content, but nothing is deleted");
    const product = await catalog.createProduct();
    const favouriteOfB = await otherCustomer.addFavourite(product.id);

    const res = await customerApi.delete(`/favorites/${favouriteOfB.id}`); // customerApi = customer A
    // Should be refused. Soft, so the checks below still run and show what really happened.
    expect.soft([403, 404], 'status of A deleting B’s favourite').toContain(res.status());

    // Through B's API: the favourite is still there.
    const list = await otherCustomer.api.get('/favorites');
    expect(list.status()).toBe(200);
    expect(((await list.json()) as Favourite[]).map((f) => f.id)).toEqual([favouriteOfB.id]);

    // Through B's "My favorites" page: still listed.
    await logInPage(page, otherCustomer.token);
    await page.goto('/account/favorites');
    await expect(page.getByTestId(`favorite-${favouriteOfB.id}`)).toContainText(product.name);
  });
});

test.describe('HW5-05 customers are not admins', () => {
  test('d. a logged-in customer who opens /admin/dashboard does not get the admin page', async ({
    customerPage: page,
    customerApi,
    newCustomer,
  }) => {
    // API: the customer token is refused on an admin endpoint.
    const users = await customerApi.get('/users');
    expect(users.status()).toBe(403);
    expect(await users.json()).toEqual({ message: 'Forbidden' });

    // UI: sent to the login page instead of the dashboard, still logged in as the customer.
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(page.getByTestId('nav-menu')).toHaveText(`${newCustomer.first_name} ${newCustomer.last_name}`);
    await expect(page.getByRole('heading', { name: 'Sales over the years' })).toHaveCount(0);
    await expect(page.getByText('Latest orders')).toHaveCount(0);
  });

  test('e. a customer cannot change the status of their invoice', async ({ customerApi, newInvoice }) => {
    test.fail(true, 'BUG: a customer can set their own invoice to COMPLETED through PUT /invoices/{id}/status');

    const res = await customerApi.put(`/invoices/${newInvoice.id}/status`, {
      data: { status: 'COMPLETED', status_message: 'Changed by the customer' },
    });
    // Should be refused. Soft, so the check below still runs and shows whether the status really changed.
    expect.soft([401, 403], 'status of a customer changing an invoice status').toContain(res.status());

    const read = await customerApi.get(`/invoices/${newInvoice.id}`);
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject({
      id: newInvoice.id,
      status: 'AWAITING_FULFILLMENT',
    });
  });
});
