// Toolshop's Playwright projects and its product definition. Every project is named toolshop-<suffix>
// and its testDir is inside this folder. Retries, workers and trace stay in playwright.config.ts.
import { devices, type Project } from '@playwright/test';
import { Env } from '../../shared/config/env.global';
import type { ProductDefinition } from '../../shared/product';

// Optional at config load, so the app-free checks run without .env; the toolshop fixture then
// requires it (GlobalVars.BASE_URL) before any product test starts.
const baseURL = Env.BASE_URL_OR_UNSET;

const app = { baseURL, testIdAttribute: 'data-test' } as const;
const dir = (sub: string) => `${__dirname}/${sub}`;

const projects: Project[] = [
  { name: 'toolshop-regression', testDir: dir('specs/regression'), use: { ...devices['Desktop Chrome'], ...app } },
  { name: 'toolshop-regression-firefox', testDir: dir('specs/regression'), use: { ...devices['Desktop Firefox'], ...app } },
  { name: 'toolshop-integration', testDir: dir('specs/integration'), use: { ...devices['Desktop Chrome'], ...app } },
  { name: 'toolshop-integration-firefox', testDir: dir('specs/integration'), use: { ...devices['Desktop Firefox'], ...app } },
  // Seed for the planner/generator agents only.
  { name: 'toolshop-seed', testDir: __dirname, testMatch: 'seed.spec.ts', use: { ...devices['Desktop Chrome'], ...app } },
];

export const toolshop: ProductDefinition = {
  name: 'toolshop',
  projects,
  domainTags: ['@cart', '@guest', '@billing', '@payment', '@orders'],
  unlintedProjects: ['toolshop-seed'],
};
