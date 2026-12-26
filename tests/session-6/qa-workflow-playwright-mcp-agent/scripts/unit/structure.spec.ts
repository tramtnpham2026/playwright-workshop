// The layout rules of specs/FRAMEWORK-GUIDE.md §3, checked on every run of `npm run test:unit`.
import { test, expect } from '@playwright/test';
import { PRODUCTS } from '../../products';
import { resolveImport, sources } from './source-files';

const all = sources('shared', 'products');
const productOf = (rel: string) => rel.match(/^products\/([^/]+)\//)?.[1];
const layerOf = (rel: string) => rel.match(/^products\/[^/]+\/([^/]+)\//)?.[1];

test('imports are relative or packages (no root-based imports)', () => {
  const bad = all.flatMap((f) =>
    f.imports.filter((i) => !i.startsWith('.') && !i.startsWith('node:') && !i.startsWith('@playwright/')).map((i) => `${f.rel}: ${i}`),
  );
  expect(bad).toEqual([]);
});

test('shared/ never imports from products/', () => {
  const bad = all
    .filter((f) => f.rel.startsWith('shared/'))
    .flatMap((f) => f.imports.filter((i) => i.startsWith('.') && resolveImport(f, i).startsWith('products/')).map((i) => `${f.rel}: ${i}`));
  expect(bad).toEqual([]);
});

test('a product never imports from another product', () => {
  const bad = all
    .filter((f) => productOf(f.rel))
    .flatMap((f) =>
      f.imports
        .filter((i) => i.startsWith('.'))
        .map((i) => resolveImport(f, i))
        .filter((target) => target.startsWith('products/') && productOf(target) && productOf(target) !== productOf(f.rel))
        .map((target) => `${f.rel} -> ${target}`),
    );
  expect(bad).toEqual([]);
});

test('imports inside a product go down only', () => {
  // A layer may not import from the layers listed for it.
  const forbidden: Record<string, string[]> = {
    pages: ['specs', 'flows', 'fixtures'],
    components: ['specs', 'flows', 'fixtures', 'pages'],
    flows: ['specs', 'fixtures'],
    helpers: ['specs', 'flows', 'fixtures', 'pages', 'components', 'services'],
    services: ['specs', 'flows', 'fixtures', 'pages', 'components'],
    models: ['specs', 'flows', 'fixtures', 'pages', 'components', 'services'],
    fixtures: ['specs'],
  };
  const bad = all.flatMap((f) => {
    const layer = layerOf(f.rel);
    if (!layer || !forbidden[layer]) return [];
    return f.imports
      .filter((i) => i.startsWith('.'))
      .map((i) => resolveImport(f, i))
      .filter((target) => productOf(target) === productOf(f.rel) && forbidden[layer].includes(layerOf(target) ?? ''))
      .map((target) => `${f.rel} (${layer}) -> ${target}`);
  });
  expect(bad).toEqual([]);
});

test('specs import test/expect from their product fixture, never from @playwright/test', () => {
  const bad = all.filter((f) => /^products\/[^/]+\/specs\//.test(f.rel) && f.imports.includes('@playwright/test')).map((f) => f.rel);
  expect(bad).toEqual([]);
});

test('specs hold no raw locators and no navigation', () => {
  const bad = all
    .filter((f) => /^products\/[^/]+\/specs\//.test(f.rel))
    .filter((f) => /page\.(getBy|locator\(|goto\()/.test(f.text))
    .map((f) => f.rel);
  expect(bad).toEqual([]);
});

test('process.env is read only in shared/config/', () => {
  const bad = all.filter((f) => !f.rel.startsWith('shared/config/') && /process\.env/.test(f.text)).map((f) => f.rel);
  expect(bad).toEqual([]);
});

test('no hard waits', () => {
  const bad = all.filter((f) => /waitForTimeout\(|setTimeout\(/.test(f.text)).map((f) => f.rel);
  expect(bad).toEqual([]);
});

test('every product project is named <product>-<suffix> and its testDir is inside the product', () => {
  for (const product of PRODUCTS) {
    for (const project of product.projects) {
      expect(project.name).toMatch(new RegExp(`^${product.name}-`));
      expect(project.testDir?.split('\\').join('/')).toContain(`/products/${product.name}`);
    }
  }
});

test('a page index exports page classes only, under camelCase aliases', () => {
  const indexes = all.filter((f) => /^products\/[^/]+\/pages\/[^/]+\.index\.ts$/.test(f.rel));
  expect(indexes.length).toBeGreaterThan(0);
  for (const index of indexes) {
    const lines = index.text.split(/\r?\n/).filter((l) => /^export /.test(l));
    for (const line of lines) expect(line, index.rel).toMatch(/^export \{ [A-Z]\w*Page as [a-z]\w*Page \} from '\.\/[\w-]+\.page';$/);
  }
});
