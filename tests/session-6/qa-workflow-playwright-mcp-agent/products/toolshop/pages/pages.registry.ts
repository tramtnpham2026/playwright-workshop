// The Toolshop registry, handed to the shared `ui` fixture. Toolshop has no shared (admin) screens,
// so there is no `ui.shared` here; add `...sharedPages(page)` when shared/pages gets one.
import type { Page } from '@playwright/test';
import { lazyPageLoader } from '../../../shared/pages/page-loader';

const TOOLSHOP_INDEX = () => require('./toolshop.index') as typeof import('./toolshop.index');

export function pagesRegistry(page: Page) {
  return {
    toolshop: lazyPageLoader(page, TOOLSHOP_INDEX), // ui.toolshop.<page>
  };
}

export type PageType = ReturnType<typeof pagesRegistry>;
export type ToolshopPages = PageType['toolshop'];
