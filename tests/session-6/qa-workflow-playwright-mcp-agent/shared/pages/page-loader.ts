// Builds page objects on first use and caches them for one test (virtual proxy + per-test cache).
import type { Page } from '@playwright/test';

export type PageConstructor = new (page: Page) => object;
export type PageIndex = Record<string, PageConstructor>;
export type LoadedPages<T extends PageIndex> = { [K in keyof T]: InstanceType<T[K]> };

/** Every export of `index` must be a page class: `new Export(page)` is how it is built. */
export function pageLoader<T extends PageIndex>(page: Page, index: T): LoadedPages<T> {
  const cache = new Map<string, object>();
  return new Proxy({} as LoadedPages<T>, {
    get(_target, key) {
      if (typeof key !== 'string' || !(key in index)) return undefined;
      if (!cache.has(key)) cache.set(key, new index[key](page));
      return cache.get(key);
    },
  });
}

/** As pageLoader, but the index module itself is loaded only when the product is first used. */
export function lazyPageLoader<T extends PageIndex>(page: Page, loadIndex: () => T): LoadedPages<T> {
  let loaded: LoadedPages<T> | undefined;
  return new Proxy({} as LoadedPages<T>, {
    get(_target, key) {
      loaded ??= pageLoader(page, loadIndex());
      return (loaded as Record<string | symbol, unknown>)[key];
    },
  });
}
