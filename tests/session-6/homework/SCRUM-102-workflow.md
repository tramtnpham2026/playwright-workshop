# SCRUM-102 workflow — from user story to spec files

<!--
Session 6 homework. The task and the rules are in README.md, next to this file.
Replace every TODO, then delete these comments.

To run it, open tests/session-6/qa-workflow-playwright-mcp-agent in Claude Code or in VS Code (Copilot), then
paste one step at a time. README.md shows how to start each tool.
-->

**Author:** TODO
**Tool and model:** TODO (Claude Code or GitHub Copilot)
**Goal:** TODO (one sentence: what exists at the end that didn't exist before?)
**User story:** `.github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md`

All paths are relative to `tests/session-6/qa-workflow-playwright-mcp-agent`.

## Before you run

TODO: what must be true before step 1 (setup, servers, `.env`, branch)? What should happen if it isn't?

## Guardrails

These apply to every step and every agent.

- TODO: the shared environment (orders, accounts)
- TODO: what must never be done to make a test pass
- TODO: which files may be changed, and which may not
- TODO: git

---

## Step 1 — Read the story

- **Input:** TODO
- **Output:** TODO
- **Done when:** TODO
- **Stop and ask when:** TODO

**Prompt:**

```
TODO
```

## Step 2 — Plan (`playwright-test-planner`)

- **Input:** TODO
- **Output:** `specs/SCRUM-102-homework-test-plan.md`
- **Done when:** TODO
- **Stop and ask when:** TODO

**Prompt:**

```
TODO
```

## Step 3 — Generate (`playwright-test-generator`)

- **Input:** TODO
- **Output:** TODO (which spec file covers which AC?)
- **Done when:** TODO
- **Stop and ask when:** TODO

**Prompt:**

```
TODO
```

## Step 4 — Check without the app

- **Input:** TODO
- **Output:** TODO
- **Done when:** TODO
- **Stop and ask when:** TODO

**Prompt:**

```
TODO
```

## Step 5 — Run and heal (`playwright-test-healer`)

- **Input:** TODO
- **Output:** TODO
- **Done when:** TODO
- **Stop and ask when:** TODO

**Prompt:**

```
TODO
```

## Step 6 — Report coverage

- **Input:** TODO
- **Output:** the table below, filled in
- **Done when:** TODO
- **Stop and ask when:** TODO

**Prompt:**

```
TODO
```

| AC | Tests (TC ids) | Spec file | Result | Gap |
|---|---|---|---|---|
| AC1 | | | | |
| AC2 | | | | |
| AC3 | | | | |
| AC3a | | | | |
| AC4 | | | | |
| AC5 | | | | |
| AC6 | | | | |

---

## Run log

| Run | Steps | What went wrong | What I changed in the workflow | Fixed by hand? |
|---|---|---|---|---|
| 1 | | | | |

## Review

**Tests I broke on purpose**

| Test | What I broke | The error I got |
|---|---|---|
| | | |
| | | |
| | | |

**The weak spot I fixed:** TODO
