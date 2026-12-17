// Slide "Asserting the body" — check the contract you care about, not every field.
import { test, expect } from './fixtures';

test('a new brand has the name and slug we sent', { tag: '@session-5' }, async ({ adminApi, newBrand }) => {
  const res = await adminApi.get(`/brands/${newBrand.id}`);
  await expect(res).toBeOK();
  const brand = await res.json();

  // Exact values the test controls
  expect(brand.name).toBe(newBrand.name);

  // Shape and type for the rest — extra fields don't fail the test
  expect(brand).toMatchObject({
    id: expect.any(String),
    name: newBrand.name,
    slug: newBrand.slug,
  });
});
