// The tag and annotation rules every product shares (npm run lint:tags). Names no product:
// tagRulesFor(products) adds each registered product's tag and domain tags.
import type { ProductDefinition } from '../product';

export const LEVEL_TAGS = ['@UI', '@API'] as const;
export const TIER_TAGS = ['@smoke', '@regression'] as const;
/** Domains every product may use. @auth marks a spec that types credentials. */
export const SHARED_DOMAIN_TAGS = ['@auth'] as const;
export const MODIFIER_TAGS = ['@prod-safe', '@quarantine'] as const;
export const TICKET_TAG = /^@[A-Z][A-Z0-9]+-\d+$/;
/** jira and ac on the describe, tc on each test (either level is accepted). */
export const REQUIRED_ANNOTATIONS = ['jira', 'ac', 'tc'] as const;

export type Annotation = { type: string; description?: string };
export type TagRules = { productTags: string[]; domainTags: string[]; unlintedProjects: string[] };

export function tagRulesFor(products: readonly ProductDefinition[]): TagRules {
  return {
    productTags: products.map((p) => `@${p.name}`),
    domainTags: [...SHARED_DOMAIN_TAGS, ...products.flatMap((p) => p.domainTags)],
    unlintedProjects: ['foundation', 'unit', ...products.flatMap((p) => p.unlintedProjects)],
  };
}

const count = (tags: readonly string[], set: readonly string[]) => tags.filter((t) => set.includes(t)).length;

/** Problems of one test (empty when valid). `projectProduct` is the product that owns the project. */
export function lintTest(
  test: { title: string; tags: readonly string[]; annotations: readonly Annotation[] },
  rules: TagRules,
  projectProduct: string,
): string[] {
  const { title, tags, annotations } = test;
  const problems: string[] = [];
  if (count(tags, rules.productTags) !== 1 || !tags.includes(`@${projectProduct}`)) {
    problems.push(`needs exactly one product tag, @${projectProduct}`);
  }
  if (count(tags, LEVEL_TAGS) !== 1) problems.push(`needs exactly one level tag (${LEVEL_TAGS.join(', ')})`);
  if (count(tags, TIER_TAGS) !== 1) problems.push(`needs exactly one tier tag (${TIER_TAGS.join(', ')})`);
  if (count(tags, rules.domainTags) < 1) problems.push(`needs a domain tag (${rules.domainTags.join(', ')})`);
  if (!tags.some((t) => TICKET_TAG.test(t))) problems.push('needs a ticket tag such as @SCRUM-102');
  const known = new Set([...rules.productTags, ...LEVEL_TAGS, ...TIER_TAGS, ...rules.domainTags, ...MODIFIER_TAGS]);
  for (const t of tags) if (!known.has(t) && !TICKET_TAG.test(t)) problems.push(`unknown tag ${t}`);
  for (const type of REQUIRED_ANNOTATIONS) {
    if (!annotations.some((a) => a.type === type && a.description)) problems.push(`needs a "${type}" annotation`);
  }
  const tc = annotations.find((a) => a.type === 'tc')?.description;
  if (tc && !title.startsWith(`${tc}:`)) problems.push(`title must start with "${tc}:"`);
  if (tags.includes('@quarantine') && !annotations.some((a) => a.type === 'issue')) {
    problems.push('@quarantine needs an "issue" annotation');
  }
  return problems;
}

/**
 * The details of one test: its tier tag and its `tc` annotation (the title must start with the id).
 * `issue` adds an issue annotation (a known bug wrapped in test.fail(), or @quarantine).
 *   test('TC-1.1: Does a thing', tc('TC-1.1'), async ({ ui }) => { … });
 */
export function tc(
  id: string,
  options: { tier?: (typeof TIER_TAGS)[number]; tags?: string[]; issue?: string } = {},
): { tag: string[]; annotation: Annotation[] } {
  const annotation: Annotation[] = [{ type: 'tc', description: id }];
  if (options.issue) annotation.push({ type: 'issue', description: options.issue });
  return { tag: [options.tier ?? '@regression', ...(options.tags ?? [])], annotation };
}
