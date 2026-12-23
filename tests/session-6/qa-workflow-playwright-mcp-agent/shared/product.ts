import type { Project } from '@playwright/test';

/** What a product registers in products/index.ts. */
export interface ProductDefinition {
  /** Folder name under products/ and the product tag (@<name>). */
  name: string;
  /** Its Playwright projects, each named `<name>-<suffix>` with a testDir inside its folder. */
  projects: Project[];
  /** Domain tags its specs may use, e.g. @cart. */
  domainTags: string[];
  /** Projects with no scenarios (seed, setup): not tag-linted. */
  unlintedProjects: string[];
}
