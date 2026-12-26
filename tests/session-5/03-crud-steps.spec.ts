// Slide "A CRUD flow" — create → read → update → delete in one test, with test.step for a readable report.
import { test, expect, unique } from './fixtures';
import { API_URL } from '../session-4/support/env';

test('brand lifecycle', { tag: '@session-5' }, async ({ adminApi }) => {
  const id = unique(); // one id per test: unique across parallel workers
  const name = `Brand ${id}`;
  let brandId = '';

  await test.step('create', async () => {
    const created = await adminApi.post('/brands', { data: { name, slug: `brand-${id}` } });
    expect(created.status()).toBe(201);
    brandId = (await created.json()).id;
  });

  await test.step('read', async () => {
    const read = await adminApi.get(`/brands/${brandId}`);
    await expect(read).toBeOK();
    expect((await read.json()).name).toBe(name);
  });

  await test.step('update', async () => {
    const updated = await adminApi.put(`/brands/${brandId}`, {
      data: { name: `${name} v2`, slug: `brand-${id}-v2` },
    });
    await expect(updated).toBeOK();
    expect(await updated.json()).toEqual({ success: true }); // Toolshop answers PUT with { success: true }
    expect((await (await adminApi.get(`/brands/${brandId}`)).json()).name).toBe(`${name} v2`);
  });

  await test.step('delete', async () => {
    const deleted = await adminApi.delete(`/brands/${brandId}`);
    expect(deleted.status()).toBe(204);
    expect((await adminApi.get(`/brands/${brandId}`)).status()).toBe(404);
  });
});

test('creating a brand needs no token (observed behaviour)', { tag: '@session-5' }, async ({ request, adminApi }) => {
  // Discussion: only DELETE is protected on /brands. Is an open POST a bug or a design decision?
  // A QA's job is to notice it and ask. This test documents what the API does today.
  const id = unique();
  const res = await request.post(`${API_URL}/brands`, { data: { name: `Open ${id}`, slug: `open-${id}` } });
  expect(res.status()).toBe(201);

  const { id: brandId } = await res.json();
  expect((await adminApi.delete(`/brands/${brandId}`)).status()).toBe(204); // clean up
});
