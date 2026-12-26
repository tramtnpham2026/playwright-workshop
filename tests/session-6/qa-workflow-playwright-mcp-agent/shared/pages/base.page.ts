import type { Page } from '@playwright/test';

/**
 * Optional base of a page object. The constructor takes the Page and nothing else (the registry
 * builds every page as `new PageClass(page)`). Subclass fields such as `elements = {}` are
 * initialised after this constructor, so `this.page` is set when they are built.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Navigates to a path relative to baseURL. */
  protected async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }
}
