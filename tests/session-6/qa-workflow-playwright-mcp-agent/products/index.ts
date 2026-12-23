// The registered products. playwright.config.ts combines their projects; the tag check reads
// their domain tags. Adding a product: list its definition here.
import type { ProductDefinition } from '../shared/product';
import { toolshop } from './toolshop/projects';

export const PRODUCTS: ProductDefinition[] = [toolshop];
