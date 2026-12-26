// npm run lint:tags — every scenario test of every product carries the tags and annotations of
// specs/FRAMEWORK-GUIDE.md §13.3. Lists the tests (runs nothing) and checks each one.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { PRODUCTS } from '../../products';
import { lintTest, tagRulesFor } from '../../shared/config/tags.config';
import { ROOT } from './source-files';

type JsonSpec = { title: string; file: string; line: number; tags: string[]; tests: { projectName: string; annotations: { type: string; description?: string }[] }[] };
type JsonSuite = { specs?: JsonSpec[]; suites?: JsonSuite[] };

test('tag lint: every scenario test has its tags and jira/ac/tc annotations', ({}, testInfo) => {
  const rules = tagRulesFor(PRODUCTS);
  const projects = PRODUCTS.flatMap((p) => p.projects.map((project) => ({ product: p.name, name: project.name ?? '' }))).filter(
    (p) => !rules.unlintedProjects.includes(p.name),
  );
  // Another config (the course repo's root playwright.config.ts) does not define the product projects.
  const configured = new Set(testInfo.config.projects.map((p) => p.name));
  test.skip(!projects.every((p) => configured.has(p.name)), 'the running config does not define the product projects');
  // List with the same config file this run uses (playwright.config.ts here, playwright.toolshop.config.ts in the course repo).
  const config = testInfo.config.configFile ? ['--config', testInfo.config.configFile] : [];
  // node + the Playwright CLI instead of npx: on Windows npx is npx.cmd, which execFileSync cannot start.
  const output = execFileSync(process.execPath, [path.join(ROOT, 'node_modules', 'playwright', 'cli.js'), 'test', '--list', '--reporter=json', ...config, ...projects.flatMap((p) => ['--project', p.name])], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  const report = JSON.parse(output) as { suites: JsonSuite[] };
  const productOf = new Map(projects.map((p) => [p.name, p.product]));

  const problems: string[] = [];
  let checked = 0;
  const walk = (suite: JsonSuite) => {
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests) {
        checked++;
        // The JSON reporter drops the leading @ of tags.
        const tags = spec.tags.map((tag) => (tag.startsWith('@') ? tag : `@${tag}`));
        const found = lintTest({ title: spec.title, tags, annotations: t.annotations }, rules, productOf.get(t.projectName) ?? '?');
        if (found.length) problems.push(`[${t.projectName}] ${spec.file}:${spec.line} ${spec.title}: ${found.join('; ')}`);
      }
    }
    (suite.suites ?? []).forEach(walk);
  };
  report.suites.forEach(walk);

  expect(checked, 'tests checked').toBeGreaterThan(0);
  expect(problems).toEqual([]);
});
