// Hands-on 2 — a CRUD flow for categories (about 15 min).
// Read the category endpoints in Swagger first: create, read (/categories/tree/{id}), update, delete.
import { test, expect, unique } from '../fixtures';

type Category = { id: string; name: string; slug: string; parent_id: string | null; sub_categories: unknown[] };

// The id of the category the test created and has not deleted yet. Each worker runs one test at a time,
// so one variable per file is enough.
let categoryId = '';

// Clean up even when a step failed half-way: don't leave the category on the shared Toolshop.
test.afterEach(async ({ adminApi }) => {
  if (!categoryId) return; // nothing created, or the delete step already removed it
  expect((await adminApi.delete(`/categories/${categoryId}`)).status()).toBe(204);
  categoryId = '';
});

test('category lifecycle', async ({ adminApi }) => {
  // TODO: one test, four test.step blocks: create → read → update → delete.
  //  - Use unique() from ../fixtures for the name and slug.
  //  - Assert the status AND the body at every step.
  //  - After delete, reading the category again must fail. Check which status Toolshop returns.
  // ANSWER: after delete, GET /categories/tree/{id} returns 404 with { message: 'Requested item not found' }.
  const id = unique(); // one id per test: unique across parallel workers and other trainees
  const name = `QA Category ${id}`;
  const slug = `qa-category-${id}`;

  await test.step('create', async () => {
    const created = await adminApi.post('/categories', { data: { name, slug } });
    expect(created.status()).toBe(201);
    const body: Category = await created.json();
    expect(body).toMatchObject({ id: expect.any(String), name, slug });
    categoryId = body.id;
  });

  await test.step('read', async () => {
    const read = await adminApi.get(`/categories/tree/${categoryId}`);
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject({ id: categoryId, name, slug, parent_id: null, sub_categories: [] });
  });

  await test.step('update', async () => {
    const updated = await adminApi.put(`/categories/${categoryId}`, {
      data: { name: `${name} v2`, slug: `${slug}-v2` },
    });
    expect(updated.status()).toBe(200);
    expect(await updated.json()).toEqual({ success: true }); // Toolshop answers PUT with { success: true }

    // The PUT body says nothing about the new values, so read the category again.
    const read = await adminApi.get(`/categories/tree/${categoryId}`);
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject({ id: categoryId, name: `${name} v2`, slug: `${slug}-v2` });
  });

  await test.step('delete', async () => {
    const del = await adminApi.delete(`/categories/${categoryId}`);
    expect(del.status()).toBe(204);
    expect(await del.text()).toBe(''); // 204 = No Content
    const deletedId = categoryId;
    categoryId = ''; // deleted: nothing left for afterEach to clean up

    // Observed: Toolshop answers 404 with { message: 'Requested item not found' } for a deleted category.
    const gone = await adminApi.get(`/categories/tree/${deletedId}`);
    expect(gone.status()).toBe(404);
    expect(await gone.json()).toEqual({ message: 'Requested item not found' });
  });
});
