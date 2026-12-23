# Playwright CLI — explore a page from the terminal

`playwright-cli` drives a real browser with short terminal commands: open a page, click, fill in a form, read what is on the
screen. You can type the commands yourself, or let an agent (Claude Code or GitHub Copilot) run them for you.

In this folder we use it to **explore a page and write test cases, before any test code exists**. The example result is
[`contact-cases.md`](contact-cases.md): 26 test cases for the Toolshop Contact form.

> `playwright-cli` is not the same tool as `npx playwright test`. That one runs your test files; this one controls a browser
> step by step.

## CLI or MCP?

Both let an agent use a browser.

| | Playwright CLI (this folder) | Playwright MCP ([`qa-workflow-playwright-mcp-agent`](../qa-workflow-playwright-mcp-agent)) |
|---|---|---|
| How the agent uses it | runs terminal commands | calls tools from an MCP server |
| Setup | install one package | configure and approve a server |
| Page content | saved to files, which the agent reads when needed | usually returned straight into the chat |
| Good for | exploring, quick checks, keeping token use low | the planner, generator and healer agents |

---

## Set up

You need **Node.js 20 or newer** (the course uses 22) and Google Chrome.

1. Install the CLI and check it:

   ```bash
   npm install -g @playwright/cli@latest
   playwright-cli --version
   ```

   This guide was checked with version 0.1.27. If you can't install global packages, put `npx @playwright/cli` in front of
   every command instead of `playwright-cli`.

2. Go to this folder and install the skill that teaches your agent the commands:

   ```bash
   cd tests/session-6/playwright-cli
   playwright-cli install --skills           # Claude Code: .claude/skills/playwright-cli
   playwright-cli install --skills=agents    # other agents, such as Copilot: .agents/skills/playwright-cli
   ```

   It should also say which browser it found, for example "Found chrome, will use it as the default browser."

3. No Chrome? Install a browser, then name it when you open a page:

   ```bash
   playwright-cli install-browser firefox
   playwright-cli open --browser=firefox
   ```

---

## Try it by hand

These commands check the email validation on the Contact page. Nothing is sent, because the other fields stay empty.

```bash
# 1. Open the page. Add --headed to watch the browser; without it, the browser is invisible.
playwright-cli open http://45.77.169.70:4200/contact --headed

# 2. See what is on the page
playwright-cli snapshot

# 3. Fill in a field and click a button
playwright-cli fill "getByRole('textbox', { name: 'Email address' })" "not-an-email"
playwright-cli click "getByRole('button', { name: 'Send' })"

# 4. Read the result
playwright-cli find "Email format"

# 5. Save a screenshot, then close the browser
playwright-cli screenshot --filename=contact-errors.png
playwright-cli close
```

Step 4 should find an alert that says "Email format is invalid".

**Snapshots and refs.** A snapshot lists the elements on the page, each with a short name (a *ref*):

```yaml
- button "Send" [ref=e88] [cursor=pointer]
```

You can use the ref as the target: `playwright-cli click e88`. Refs change when the page changes, so take them from the
latest snapshot. A target can also be a Playwright locator, as in step 3, or a CSS selector: `'[data-test="contact-submit"]'`.

> Toolshop marks elements with `data-test`. The CLI's `getByTestId()` looks for `data-testid` by default, so use
> `'[data-test="…"]'` here.

### Commands you will use most

| Command | What it does |
|---|---|
| `open <url>` / `goto <url>` / `close` | Open the browser, go to a page, close the browser |
| `snapshot` | Show or save the elements on the page |
| `find "<text>"` | Search the page for a text |
| `click <target>`, `fill <target> "<text>"`, `select <target> "<option>"`, `press Tab` | Use the page like a user |
| `click <attachment button>`, then `upload <file>` | Attach a file |
| `requests`, then `response-body <number>` | See the API calls and what the server answered |
| `console error` | Show the errors in the browser console |
| `screenshot --filename=<name>.png` | Save a screenshot |
| `generate-locator <target> --raw` | Suggest a Playwright locator for an element |
| `list` / `close-all` | Show or close the open browsers |

`playwright-cli --help` lists every command, and `playwright-cli --help <command>` explains one.

---

## Use it with an agent

1. Start your agent in this folder:
   - **Claude Code:** `claude`
   - **GitHub Copilot:** open this folder in VS Code (`code .`) and use the built-in **Agent** in the Chat view
2. Paste a prompt. This one creates a file like `contact-cases.md`:

   ```
   Using playwright-cli, explore the "Contact" page on http://45.77.169.70:4200.

   Write test cases for the contact form as a Markdown table with columns:
   ID, Title, Preconditions, Steps, Expected result, Type (positive/negative).
   Number them TC-01, TC-02, ... and save the table to my-contact-cases.md.

   Cover:
   - validation of every field
   - a successful submission
   - attachments

   Rules:
   - Do not write test code yet.
   - Do not invent features you can't see on the page.
   - For each expected result, use the exact message you saw in the browser.
   - Mark anything you are unsure about or could not trigger with [CHECK].
   - Use only fake data (e.g. test@example.com).
   - Submit the form as few times as possible: the server is shared.

   When done, list the [CHECK] items and what you need from me to resolve them.
   ```

3. Approve the `playwright-cli` commands when the agent asks. To watch it work, run `playwright-cli show` in another terminal,
   or ask it to open the browser with `--headed`.

If the agent doesn't know the commands, add this line to the prompt: *Check `playwright-cli --help` for available commands.*

### Review the result

The agent writes a draft. Before you use it:

- Repeat two or three cases by hand. Are the messages **exactly** the same?
- Read every **[CHECK]**. Each one is a question for the product owner, a possible bug, or something the agent couldn't try.
- An expected result says what the app **does today**. That isn't always what it **should** do: in `contact-cases.md`, look at
  TC-16, TC-18 and TC-24.
- What is missing? Compare the table with the page yourself.

---

## Rules for the shared Toolshop

- Every successful submission is saved on the server. Leave a required field empty when you only want to see validation errors.
- Use fake data only, and never real names or email addresses.
- Never enter a wrong password for a demo account: it locks for the whole cohort.
- No load or security tests.

## What to commit

Commit your test cases (`.md`). Don't commit:

- `.playwright-cli/`: snapshots and logs. The CLI adds a `.gitignore` there, so Git already skips it.
- Screenshots and snapshots you saved with `--filename`, unless they are evidence for a bug.
- Files from `playwright-cli state-save`: they can contain login cookies.

## If something goes wrong

| Problem | Fix |
|---|---|
| `command not found: playwright-cli` | Install it (Set up, step 1), then open a new terminal, or use `npx @playwright/cli` |
| "does not match any elements" right after `open` | The page was still loading: run `snapshot`, then try again |
| A ref no longer works | The page changed: take a new `snapshot` and use the new ref |
| The browser is not open any more | A hidden browser closes after an hour without commands: run `open` again |
| A browser is stuck | `playwright-cli close-all`. If that doesn't help, `playwright-cli kill-all` stops every CLI browser |

More: [Playwright CLI on GitHub](https://github.com/microsoft/playwright-cli)
