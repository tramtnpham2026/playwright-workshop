# Session 4 homework — fixtures, authentication, mocking

**Submit:** a pull request from branch `hw/s4`.
Three assignments, about 20–30 minutes each. Use the files in this folder as the starting point.

| # | Topic | File | Type |
|---|-------|------|------|
| 1 | Fixtures (theory) | `01-fixtures-theory.md` | written answers + 1 small code task |
| 2 | Authentication | `02-auth.spec.ts` | code |
| 3 | Mocking | `03-mocking.spec.ts` | code |

Run any of them with:

```bash
npx playwright test demo-session-4/home-work/02-auth --project=chromium
npx playwright test demo-session-4/home-work/03-mocking --project=chromium
```

Rules for all three:

- No hard waits (`waitForTimeout`, `setTimeout` promises).
- Every test needs at least one assertion that would fail if the feature broke.
- No credentials in code: import them from `../support/env`.
- Remove `test.fixme` / `test.skip` once you have implemented a test.
- Every test must pass 10 out of 10 with `--repeat-each=10`.
