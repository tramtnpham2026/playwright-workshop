// Reads the product catalogue from the Toolshop API. Product ids are never hard-coded: the shared
// environment's stock changes during the day as the cohort places orders ("Pliers" ran out on
// 2026-12-19). Retries when the shared server does not answer (ENV-01, connect ETIMEDOUT).
import { expect, type APIRequestContext } from '@playwright/test';
import { Wait } from '../../../shared/config/timeout.config';
import { Logger } from '../../../shared/utils/services/logger.service';
import type { Product } from '../models/product.model';
import { ToolshopApi } from '../models/toolshop-urls.const';

type ApiProductPage = {
  last_page: number;
  data: {
    id: string;
    name: string;
    price: number | string;
    description: string;
    in_stock: boolean;
    is_rental: boolean;
    is_eco_friendly: boolean;
  }[];
};

export class CatalogueService {
  constructor(private readonly request: APIRequestContext) {}

  /** Every product that can be bought (rentals are left out). */
  async loadAll(): Promise<Product[]> {
    const products: Product[] = [];
    for (let page = 1, last = 1; page <= last; page++) {
      const body = await this.getPage(page);
      last = body.last_page;
      for (const p of body.data) {
        if (p.is_rental) continue;
        products.push({
          id: p.id,
          name: p.name.trim(),
          price: Number(p.price),
          description: p.description,
          inStock: !!p.in_stock,
          ecoFriendly: !!p.is_eco_friendly,
        });
      }
    }
    Logger.debug(`catalogue: ${products.length} products`);
    return products;
  }

  private async getPage(page: number): Promise<ApiProductPage> {
    let body: ApiProductPage | undefined;
    await expect(async () => {
      const response = await this.request.get(ToolshopApi.products(page), { timeout: Wait.MEDIUM });
      expect(response.ok(), `GET ${ToolshopApi.products(page)}`).toBeTruthy();
      body = (await response.json()) as ApiProductPage;
    }).toPass({ intervals: [...Wait.RETRY_BACKOFF], timeout: Wait.LONG });
    return body ?? Logger.throw(`GET ${ToolshopApi.products(page)} returned no body`);
  }
}
