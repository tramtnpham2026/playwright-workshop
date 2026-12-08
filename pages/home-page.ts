import type { Locator, Page, Response } from '@playwright/test';
import { Header } from './components/header';

// Page object for the home page: the product list with its search, filters, price range and sort.
//
// Every filter, sort or price change reloads the list (QUERY /api/products with the filter in the body).
// The answers can come back late and out of order, so each method waits for the reload that matches
// the change it made — not just any reload — before the test checks the list.

/** The filter the page sends in the body of QUERY /api/products. */
type ProductQuery = { between?: string; sort?: string; by_category?: string };

const isProductList = (url: string) => /\/api\/products(\?|$)/.test(url);
const queryOf = (res: Response) => JSON.parse(res.request().postData() ?? '{}') as ProductQuery;
const categoryCount = (q: ProductQuery) => String(q.by_category ?? '').split(',').filter(Boolean).length;
const exactly = (text: string) => new RegExp(`^\\s*${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);

export class HomePage {
  readonly header: Header;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  /** One link per product card (name, price, stock label...). */
  readonly productCards: Locator;
  readonly nextPage: Locator;
  readonly searchBox: Locator;
  readonly sort: Locator;
  readonly minPrice: Locator;
  readonly maxPrice: Locator;
  private categoriesTicked = 0;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.productNames = page.getByTestId('product-name');
    this.productPrices = page.getByTestId('product-price');
    this.productCards = page.locator('a').filter({ has: this.productNames });
    this.nextPage = page.getByRole('button', { name: 'Next' });
    this.searchBox = page.getByRole('textbox', { name: 'Search' });
    this.sort = page.getByTestId('sort');
    this.minPrice = page.getByRole('slider', { name: 'ngx-slider', exact: true });
    this.maxPrice = page.getByRole('slider', { name: 'ngx-slider-max' });
  }

  /** Opens the home page and waits for the first product list, so it can't overwrite a later one. */
  async goto() {
    const firstList = this.page.waitForResponse((res) => isProductList(res.url()));
    await this.page.goto('/');
    await firstList;
  }

  /** The card of one product, found by its exact name. */
  productCard(productName: string): Locator {
    return this.productCards.filter({ has: this.page.getByRole('heading', { name: productName, exact: true }) });
  }

  /** The "Out of stock" label on a product's card. */
  outOfStockLabel(productName: string): Locator {
    return this.productCard(productName).getByText('Out of stock');
  }

  /** The line above the results, e.g. "1 product found for 'long nose'". */
  searchResultInfo(text: string): Locator {
    return this.page.getByText(text);
  }

  async openProduct(productName: string) {
    await this.page.getByRole('heading', { name: productName, exact: true }).click();
  }

  /** Looks through the product list page by page, like a user, and opens the product. */
  async findAndOpenProduct(productName: string) {
    const product = this.page.getByRole('heading', { name: productName, exact: true });
    await this.productNames.first().waitFor();
    while ((await product.count()) === 0) {
      if (await this.nextPage.isDisabled()) throw new Error(`${productName} was not found on any page`);
      const firstNameOnPage = await this.productNames.first().innerText();
      await this.nextPage.click();
      // wait until the next page has replaced the list before looking again
      await this.productNames.first().filter({ hasNotText: exactly(firstNameOnPage) }).waitFor();
    }
    await product.click();
  }

  async search(term: string) {
    const results = this.page.waitForResponse((res) => res.url().includes('/api/products/search'));
    await this.searchBox.fill(term);
    await this.searchBox.press('Enter');
    await results;
  }

  /** Ticks a category, e.g. "Drill", and waits for the list filtered by it. */
  async filterByCategory(category: string) {
    const expected = ++this.categoriesTicked;
    await this.andWaitForList(
      () => this.page.getByRole('checkbox', { name: category, exact: true }).check(),
      (q) => categoryCount(q) === expected,
    );
  }

  /** Sorts by an option label, e.g. "Price (High - Low)", and waits for the sorted list. */
  async sortBy(label: string) {
    const value = await this.sort.locator('option', { hasText: label }).getAttribute('value');
    await this.andWaitForList(() => this.sort.selectOption({ label }), (q) => q.sort === value);
  }

  /** Moves the maximum price handle all the way to the top (keyboard End). */
  async moveMaxPriceToTop() {
    const top = await this.maxPrice.getAttribute('aria-valuemax');
    await this.andWaitForList(() => this.maxPrice.press('End'), (q) => String(q.between).endsWith(`,${top}`));
  }

  /**
   * Moves the minimum price handle up to a price. Each PageUp moves it 20 and reloads the list,
   * so it waits for each reload before the next key press (otherwise up to 100 reloads race each other).
   */
  async raiseMinPriceTo(price: number) {
    let current = Number(await this.minPrice.getAttribute('aria-valuenow'));
    while (current < price) {
      current += 20;
      const expected = `price,${current},`;
      await this.andWaitForList(() => this.minPrice.press('PageUp'), (q) => String(q.between).startsWith(expected));
    }
  }

  private async andWaitForList(action: () => Promise<unknown>, matches: (query: ProductQuery) => boolean) {
    const reloaded = this.page.waitForResponse((res) => isProductList(res.url()) && matches(queryOf(res)));
    await action();
    await reloaded;
  }
}
