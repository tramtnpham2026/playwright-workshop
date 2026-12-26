# Session 6 homework — build a workflow that turns a user story into tests

**Due:** the date your instructor gives you
**Submit:** a pull request from branch `hw/s6` (see the course README)

In class you watched agents turn SCRUM-101, a small happy-path story, into two spec files. Now you build the
workflow yourself, for a real-size story: **SCRUM-102 – Toolshop Cart & Checkout Process**.

Use **Claude Code** or **GitHub Copilot in VS Code**, whichever you have. The task, the rules and the scoring are the same.

You write the **instructions** and the agents write the tests. You are still responsible for the result: read every
generated test as if a colleague had sent it to you for review.

| | |
|---|---|
| **User story** | [`SCRUM-102-toolshop-checkout-story.md`](../qa-workflow-playwright-mcp-agent/.github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md) |
| **Reference workflow** | [`QAEnd2EndPromptFile.md`](../qa-workflow-playwright-mcp-agent/.github/agents/user-stories/QAEnd2EndPromptFile.md) |
| **Framework rules** | [the skill](../qa-workflow-playwright-mcp-agent/.github/skills/toolshop-playwright-framework/SKILL.md) and [`FRAMEWORK-GUIDE.md`](../qa-workflow-playwright-mcp-agent/specs/FRAMEWORK-GUIDE.md) |
| **Your starting point** | [`SCRUM-102-workflow.md`](SCRUM-102-workflow.md), a skeleton with TODOs |

---

## Before you start

"The framework folder" below is `tests/session-6/qa-workflow-playwright-mcp-agent`. Run every command from there.

1. Follow **Set up (once per clone)** in the Session 6 section of the course README.
2. Fill in the `TEST_TOOLSHOP_CUSTOMER…` values in `.env`: AC3 needs a customer who can sign in. The demo accounts are
   in the user story; `…_NAME` is the full name Toolshop greets that customer with. Never commit `.env`.
3. Start your agent tool **from the framework folder**, not from the repo root. The agents and the MCP servers are set up
   in that folder.

### With Claude Code

```bash
cd tests/session-6/qa-workflow-playwright-mcp-agent
claude --add-dir ../homework
```

1. Approve the `playwright-test` server when asked.
2. Check that `/mcp` shows it as connected, and that `/agents` lists the planner, generator and healer.
3. Paste your workflow one step at a time, or ask Claude to follow `../homework/SCRUM-102-workflow.md`.

### With GitHub Copilot (VS Code)

```bash
cd tests/session-6/qa-workflow-playwright-mcp-agent
code . ../homework/SCRUM-102-workflow.md
```

1. Check that VS Code opened the framework folder itself, so that `.github/` and `.vscode/` are at the top of the Explorer.
2. Open the Command Palette → **Chat: Open Customizations** → **MCP Servers** (**MCP: List Servers** in some versions).
   Start `playwright-test` if it isn't running, and approve it when asked.
3. In the Chat view, check that the **Agent** dropdown lists `playwright-test-planner`, `playwright-test-generator` and
   `playwright-test-healer`.
4. Run your workflow one step at a time: choose the agent for that step in the dropdown, then paste the step's prompt.
   For the steps without an agent (1, 4 and 6), use the built-in **Agent**. You can also run the step 4 commands in the
   terminal yourself.

### What is different

| | Claude Code | GitHub Copilot |
|---|---|---|
| Agent files | `.claude/agents/` | `.github/agents/` |
| MCP servers | `.mcp.json` | `.vscode/mcp.json` |
| Choosing an agent | name it in the prompt | choose it in the **Agent** dropdown |
| Framework skill | the same file: `.github/skills/toolshop-playwright-framework/SKILL.md` | the same file |

Write prompts that work in both: use file paths instead of tool-specific commands, and tell each agent to read the
skill file. Don't rely on the tool to load it for you.

---

## Part A — Write the workflow

**File:** `tests/session-6/homework/SCRUM-102-workflow.md`

Read the reference workflow first. It has 7 steps and goes all the way to a commit and a pull request. Yours is
shorter and has one goal: **generate spec files that cover every AC of SCRUM-102**.

It must have these steps:

| Step | Agent | What it must produce |
|---|---|---|
| 1. Read the story | – | The ACs, business rules and known issues, in your own scope |
| 2. Plan | `playwright-test-planner` | `specs/SCRUM-102-homework-test-plan.md`, with an AC → scenario table |
| 3. Generate | `playwright-test-generator` | The spec files in Part B |
| 4. Check without the app | – | `npm run typecheck` and `npm run test:unit` pass |
| 5. Run and heal | `playwright-test-healer` | Passing tests, or a reason for each one that doesn't pass |
| 6. Report coverage | – | An AC → test → file table, with any gap named |

For **every** step, write down:

- the **input** it reads and the **output** it must produce (exact file paths);
- the **prompt** you give the agent;
- **how you know the step is done**, as something you can check, not "the tests look good";
- **when to stop** and ask a person instead of carrying on.

And write the **guardrails** that apply to the whole workflow. Think about what an agent might do to turn a red test
green, how many orders it may place, and what it must never do to a shared account.

> **Don't paste the reference and change the names.** Some of it doesn't fit your goal, and some of it doesn't match the
> framework any more. Find at least **two** things you changed or left out, and explain why in your pull request.

> `specs/toolshop-checkout-test-plan.md` is an existing plan for this story. Don't give it to your agents. Use it only
> **after** your own plan is finished, to look for scenarios you missed.

---

## Part B — Run it and generate the specs

Run your workflow. Every AC needs **at least** these tests:

| AC | Must cover | Spec file, in `products/toolshop/specs/` |
|---|---|---|
| **AC1** Add to cart | adding a quantity above 1 updates the badge; an out-of-stock product can't be added | `regression/cart/add-to-cart.spec.ts` |
| **AC2** Cart review | line totals and cart total; changing a quantity; deleting an item | `regression/cart/cart.spec.ts` |
| **AC3** Sign in | valid sign-in; rejected sign-in | `regression/auth/sign-in.spec.ts` |
| **AC3a** Guest | empty fields; invalid email; a valid guest starts step 3 with an empty address | `regression/guest/guest-checkout.spec.ts` |
| **AC4** Billing address | the lookup fills the address; a missing mandatory field blocks the next step | `regression/billing/billing-address.spec.ts` |
| **AC5** Payment | the five methods and their fields; at least one invalid value for Credit Card, Bank Transfer and Gift Card; values kept when switching method | `regression/payment/payment.spec.ts` |
| **AC6** Confirmation | one **guest** order and one **logged-in** order; the logged-in customer finds the invoice under **Invoices** | `integration/orders/order-confirmation.spec.ts` |

- Tag every describe with `@SCRUM-102`, and follow the tag, title and annotation rules in the skill.
- Write one test for **Known Issue 1**. It checks what *should* happen and is marked with `test.fail()` and an `issue`,
  so it goes red on the day the bug is fixed.
- Keep the two SCRUM-101 demo specs as they are.

> **Something is missing on purpose.** The framework has no page object for the Invoices page. Your workflow has to tell
> the generator what to do when a page object doesn't exist. Where does the locator go?

> **Watch out in AC6.** The story says the new invoice is at the **top** of the list. The demo accounts are shared by the
> whole cohort, so what else could be at the top when your test looks? Decide how to find *your* invoice.

When a generated test is wrong, **fix the workflow first**, then run that step again. If you have to fix the code by
hand, say so in the run log.

---

## Part C — Review what the agents wrote

1. **Keep a run log** at the end of your workflow file: for each run, what went wrong and what you changed in the
   workflow because of it. A first run with no problems at all is unusual, so look again.
2. **Prove that the tests can fail.** Pick **three** tests from three different ACs. Break each one on purpose (for
   example, skip the key action), see it go red, then undo the change. Write down what you broke and the error you got.
3. **Find one weak spot.** Pick one generated test that passes but checks less than its AC asks for, and make it stronger.
   If you really can't find one, explain which test you checked most closely, and why it is enough.

---

## Check your work

```bash
npm run preflight                                                    # types, layout rules, tag lint, browser smoke
npx playwright test --project=toolshop-regression --grep @SCRUM-102 --repeat-each=3
npx playwright test --project=toolshop-integration --grep @SCRUM-102  # places 2 real orders: run it only when needed
```

Then, from the repo root, `npm run selfcheck -- --no-run`.

> A green CI run does **not** prove that these tests pass. CI uses the course config, which skips the Toolshop specs of
> this framework so that it never places orders. Paste the results of the commands above into your pull request.

## What to submit

- `tests/session-6/homework/SCRUM-102-workflow.md`: your workflow, with the run log
- `specs/SCRUM-102-homework-test-plan.md` and the spec files, plus any page object, flow or model you added
- A pull request description with:
  - the tool you used (Claude Code or Copilot) and the model
  - the AC → test → file table, and any gap
  - the test results
  - the two or more things you changed from the reference workflow, and why
  - the three tests you broke, and the weak spot you fixed

---

## Rules

- **Shared environment.** At most **2 orders per run**, both from `order-confirmation.spec.ts`. No load or security tests.
- **Never send a wrong password to a demo account**: it locks for the whole cohort. Test the rejected sign-in with an email
  that has no account (`createUnknownEmail()`).
- **Never weaken an assertion to make a test pass.** If the app doesn't do what the story says, keep the check, mark the
  test with `test.fail()` and report the bug.
- No hard waits, no `test.only`, and no changes to retries, workers or timeouts in any config.
- No locators and no `page.goto` in spec files: they belong in page objects.
- Never commit `.env`, tokens, `playwright-report/` or `test-results/`. Your workflow must not commit, push or open a
  pull request by itself: you do that after your review.

## What's scored

| Criterion | Weight |
|---|---|
| `preflight` is green, and the `@SCRUM-102` tests pass (regression with `--repeat-each=3`) | Gate |
| The workflow — clear inputs, outputs, done checks and stop rules; guardrails; someone else could run it | 40% |
| AC coverage — every AC in the Part B table is tested, and the assertions check the real outcome | 30% |
| Framework — reuses pages, flows and fixtures; new code is in the right layer; tags and annotations | 15% |
| Review — an honest run log, three tests proven to fail, one weak spot fixed | 15% |

## Hints

- **Run it one AC at a time.** Get AC1 right from plan to green test, improve the workflow, then do the others. A long run
  that goes wrong at step 2 wastes everything after it.
- Agents don't know what you didn't tell them. If a result surprises you, look for the sentence that is missing from your
  prompt.
- Tell the generator what already exists (`CheckoutFlow`, `catalogue`, `guest`, `customer`, the message constants), or it
  may write it again.
- **Copilot:** the agent files name a model. If your plan doesn't include it, choose another one in the chat's model picker.
  Don't commit changes to the agent files.
- **Start a new chat for each agent**, and give it the files it needs by path. It then depends on your workflow, not on what
  was said earlier in the chat.
- "Heal until green" is a dangerous instruction. Give the healer a limit, and say which files it may change.
- If you see `-c playwright.toolshop.config.ts` in older instructions, leave it out: this folder uses its own
  `playwright.config.ts`.
- Go through `docs/review-checklist.md` and `specs/DEFINITION_OF_DONE.md` before you open the pull request.
