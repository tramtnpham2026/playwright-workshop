# Demo Run – SCRUM-101 Toolshop Checkout (happy path)

| | |
|---|---|
| **Date** | 2026-12-22 |
| **Environment** | http://45.77.169.70:4200 (Toolshop v6.0.0), Chromium (Desktop Chrome), Playwright 1.66.1, Node 24.20.0, macOS |
| **Story** | [SCRUM-101-toolshop-checkout-story-demo.md](../.github/agents/user-stories/SCRUM-101-toolshop-checkout-story-demo.md) |
| **Plan** | [specs/toolshop-checkout-demo-test-plan.md](../specs/toolshop-checkout-demo-test-plan.md) |
| **Specs under test** | commit `a843eb3` (regenerated demo specs) |

## AC → TC → file
| AC | TC | File |
|---|---|---|
| AC1 Add to cart | TC-1.1 | `products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts` |
| AC2 Guest checkout and billing address | TC-2.1 | `products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts` |
| AC3 Cash on Delivery and order confirmation (also the end-to-end test) | TC-3.1 | same file; the only test that places an order |

## Results
| Run | Scope | Result | Duration |
|---|---|---|---|
| – | `npm run typecheck` | no errors | not recorded |
| – | `npm run test:unit` (layout rules and tag lint) | **22 passed** | 1.2 s |
| 1 | `npm run test:toolshop` (TC-1.1, TC-2.1, TC-3.1) | **3 passed** | 9.6 s |
| 2 | TC-1.1 and TC-2.1, `--repeat-each=2` (no order) | **4 passed** | 6.7 s |

No test failed or was skipped.

| Test | Run 1 | Run 2 (two repeats) |
|---|---|---|
| TC-1.1 | 6.4 s | 4.3 s, 4.7 s |
| TC-2.1 | 8.5 s | 6.0 s, 6.0 s |
| TC-3.1 | 9.0 s | not repeated |

- **Healing:** none needed; every test passed on the first run.
- **Defects:** none found.
- **Orders placed:** 1 in these runs (TC-3.1). Two earlier runs the same day, on previous versions of the specs, placed 1 order each.
- **Not repeated:** TC-3.1. Each repeat places a real order, and the story allows at most 1 order per browser per run.
- **Not run:** Firefox (out of scope for the demo).
- **Time per workflow step:** not recorded for this run, so the 5–10 minute budget was not checked.

## Notes
- **Planner seed ("Project toolshop-seed not found").** Cause: the playwright-test MCP server reads `playwright.config.ts` once, at start-up, and the running server was started before the framework restructure. A fresh `npx playwright run-test-mcp-server` in this workspace lists `toolshop-seed`, and `planner_setup_page` (project `toolshop-seed`, seed `products/toolshop/seed.spec.ts`) succeeds. Fix: reconnect the server (Claude Code: `/mcp` → playwright-test → Reconnect; VS Code: "MCP: List Servers" → playwright-test → Restart). Until then, exploration uses the Playwright MCP browser.
- **Test ids in the MCP browser.** The MCP browser uses Playwright's default `data-testid`. Toolshop uses `data-test`, so use `locator('[data-test=…]')` there; the framework sets `testIdAttribute: 'data-test'`.

## Definition of Done
- [x] AC1–AC3 each have one happy-path test case
- [ ] Automated tests pass on Chromium with `--repeat-each=2`: TC-1.1 and TC-2.1 do; TC-3.1 passed once and was not repeated, to keep to 1 order (exception to be accepted by the reviewer)
- [x] `npm run test:unit` (layout rules and tag lint) stays green
- [x] Short run summary recorded

## Previous run
2026-12-19, on the earlier specs: 3 passed in 6.5 s, and AC1 with `--repeat-each=2` passed in 4.5 s. The full report is in the git history of this file.
