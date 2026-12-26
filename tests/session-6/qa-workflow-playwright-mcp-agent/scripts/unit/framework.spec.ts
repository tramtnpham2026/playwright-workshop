// Unit tests of the shared framework pieces: tag rules and the lazy page loader.
import { test, expect, type Page } from '@playwright/test';
import { lintTest, tagRulesFor, tc } from '../../shared/config/tags.config';
import { lazyPageLoader } from '../../shared/pages/page-loader';

const rules = tagRulesFor([{ name: 'shop', projects: [], domainTags: ['@cart'], unlintedProjects: [] }]);
const ok = {
  title: 'TC-1: Works',
  tags: ['@shop', '@UI', '@regression', '@cart', '@SCRUM-1'],
  annotations: [
    { type: 'jira', description: 'SCRUM-1' },
    { type: 'ac', description: 'AC1' },
    { type: 'tc', description: 'TC-1' },
  ],
};

test('a fully tagged test passes the tag rules', () => {
  expect(lintTest(ok, rules, 'shop')).toEqual([]);
});

test('missing tags and annotations are reported', () => {
  const problems = lintTest({ title: 'x', tags: [], annotations: [] }, rules, 'shop').join('\n');
  for (const part of ['product tag', 'level tag', 'tier tag', 'domain tag', 'ticket tag', '"jira"', '"ac"', '"tc"']) {
    expect(problems).toContain(part);
  }
});

test('the title must start with the tc id, and @quarantine needs an issue', () => {
  expect(lintTest({ ...ok, title: 'Works' }, rules, 'shop').join()).toContain('must start with "TC-1:"');
  expect(lintTest({ ...ok, tags: [...ok.tags, '@quarantine'] }, rules, 'shop').join()).toContain('"issue"');
});

test('tc() builds the tier tag and the tc/issue annotations', () => {
  expect(tc('TC-9', { issue: 'BUG-1' })).toEqual({
    tag: ['@regression'],
    annotation: [
      { type: 'tc', description: 'TC-9' },
      { type: 'issue', description: 'BUG-1' },
    ],
  });
});

test('the page loader builds a page on first read and caches it for the test', () => {
  let built = 0;
  let indexLoads = 0;
  class DemoPage {
    constructor(readonly page: Page) {
      built++;
    }
  }
  const pages = lazyPageLoader({} as Page, () => {
    indexLoads++;
    return { demoPage: DemoPage };
  });
  expect(indexLoads).toBe(0);
  const first = pages.demoPage;
  expect(pages.demoPage).toBe(first);
  expect(built).toBe(1);
  expect(indexLoads).toBe(1);
});
