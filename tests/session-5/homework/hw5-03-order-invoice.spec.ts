// HW5-03 — An order placed in the UI becomes the right invoice.
// The products bought are the shop's own (see `seedProducts` in hw-fixtures.ts for why).
import { test, expect, type Invoice } from './hw-fixtures';

const money = (n: number) => `$${n.toFixed(2)}`;

test('HW5-03 an order placed in the UI becomes an invoice with the same lines, total and payment method', async ({
  customerPage: page,
  customerApi,
  seedProducts: [first, second],
}) => {
  let cartTotal = 0;
  let invoiceNumber = '';
  let invoice: Invoice;

  await test.step('1. API: a new customer is registered, with no invoices yet', async () => {
    const res = await customerApi.get('/invoices');
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ total: 0, data: [] });
  });

  await test.step('2a. UI: add two products to the cart, the second with quantity 2', async () => {
    await page.goto(`/product/${first.id}`);
    await expect(page.getByTestId('product-name')).toContainText(first.name);
    await page.getByTestId('add-to-cart').click();
    await expect(page.getByTestId('cart-quantity')).toHaveText('1');

    await page.goto(`/product/${second.id}`);
    await expect(page.getByTestId('product-name')).toContainText(second.name);
    await page.getByTestId('increase-quantity').click();
    await expect(page.getByTestId('quantity')).toHaveValue('2');
    await page.getByTestId('add-to-cart').click();
    await expect(page.getByTestId('cart-quantity')).toHaveText('3');
  });

  await test.step('2b. UI: the cart shows both lines and the total', async () => {
    await page.getByTestId('nav-cart').click();
    await expect(page.getByTestId('product-title')).toHaveText([first.name, second.name]);
    await expect(page.getByTestId('product-quantity').nth(0)).toHaveValue('1');
    await expect(page.getByTestId('product-quantity').nth(1)).toHaveValue('2');
    await expect(page.getByTestId('line-price')).toHaveText([money(first.price), money(second.price * 2)]);

    cartTotal = Math.round((first.price + second.price * 2) * 100) / 100;
    await expect(page.getByTestId('cart-total')).toHaveText(money(cartTotal)); // note the total shown in the cart
  });

  await test.step('2c. UI: check out with Cash on Delivery', async () => {
    await page.getByTestId('proceed-1').click();
    await page.getByTestId('proceed-2').click(); // already logged in

    // Billing address: the house number makes the page look the street and city up from the postal code.
    await expect(page.getByTestId('postal_code')).toHaveValue('62701');
    // CAUSE of a flake seen under load: the form was still filling itself from the profile and wiped the house
    // number typed into it, so the lookup never ran. Type it again until the lookup has replaced the street.
    await expect(async () => {
      await page.getByTestId('house_number').fill('12');
      await expect(page.getByTestId('street')).not.toHaveValue('Test street 1', { timeout: 3000 });
    }).toPass({ timeout: 20_000 });
    await expect(page.getByTestId('house_number')).toHaveValue('12');
    await expect(page.getByTestId('city')).not.toHaveValue('');
    await page.getByTestId('proceed-3').click();

    await page.getByTestId('payment-method').selectOption({ label: 'Cash on Delivery' });
    await page.getByTestId('finish').click();
    await expect(page.getByText('Payment was successful')).toBeVisible();

    // The payment step asks to confirm once more before the order is placed.
    const placed = page.waitForResponse((r) => r.url().endsWith('/api/invoices') && r.request().method() === 'POST');
    await page.getByTestId('finish').click();
    expect((await placed).status()).toBe(201);

    const thanks = page.getByText(/Thanks for your order! Your invoice number is INV-\d+\./);
    await expect(thanks).toBeVisible();
    invoiceNumber = (await thanks.textContent())?.match(/INV-\d+/)?.[0] ?? '';
    expect(invoiceNumber).toMatch(/^INV-\d+$/);
  });

  await test.step('3. API: the customer has exactly one invoice, with the right lines and total', async () => {
    const res = await customerApi.get('/invoices');
    expect(res.status()).toBe(200);
    const page1: { total: number; data: Invoice[] } = await res.json();
    expect(page1.total).toBe(1);
    expect(page1.data).toHaveLength(1);

    invoice = page1.data[0];
    expect(invoice).toMatchObject({
      invoice_number: invoiceNumber,
      status: 'AWAITING_FULFILLMENT',
      total: cartTotal,
      payment: { payment_method: 'cash-on-delivery' },
    });
    expect(invoice.invoicelines).toHaveLength(2);
    expect(invoice.invoicelines).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ product_id: first.id, quantity: 1, unit_price: first.price }),
        expect.objectContaining({ product_id: second.id, quantity: 2, unit_price: second.price }),
      ]),
    );
  });

  await test.step('4. UI: My invoices shows the same number, total and payment method as the API', async () => {
    await page.getByTestId('nav-menu').click();
    await page.getByTestId('nav-my-invoices').click();
    const row = page.getByRole('row').filter({ hasText: invoiceNumber });
    await expect(row).toContainText(money(invoice.total));
    await row.getByRole('link', { name: 'Details' }).click();

    await expect(page).toHaveURL(new RegExp(`/account/invoices/${invoice.id}$`));
    await expect(page.getByTestId('invoice-number')).toHaveValue(invoice.invoice_number);
    await expect(page.getByTestId('total')).toHaveValue(`$ ${invoice.total.toFixed(2)}`);
    await expect(page.getByTestId('payment-method')).toHaveValue('Cash on Delivery');
  });
});
