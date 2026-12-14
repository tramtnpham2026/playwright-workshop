// The saved sessions from auth.setup.ts, kept fresh.
// Toolshop tokens expire after 5 minutes (Q3). In CI the whole suite takes about 6 minutes, so a test that
// loads playwright/.auth/*.json near the end got an expired token and was logged out.
// savedState() returns the saved file as it is while it is young enough; when it is older than 4 minutes it
// logs in again through the API and rewrites the file in the same format (the token in localStorage).
import { existsSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { request, expect } from '@playwright/test';
import { ADMIN, API_URL, CUSTOMER } from '../support/env';

const MAX_AGE_MS = 4 * 60 * 1000; // one minute of margin before the 5-minute expiry

type Role = 'customer' | 'admin';
type SavedState = { cookies: unknown[]; origins: { origin: string; localStorage: { name: string; value: string }[] }[] };

export async function savedState(role: Role): Promise<string> {
  const file = `playwright/.auth/${role}.json`;
  if (!existsSync(file)) throw new Error(`${file} is missing: run with --project=chromium so the setup project runs first`);
  if (Date.now() - statSync(file).mtimeMs < MAX_AGE_MS) return file;

  // The token is about to expire: log in again and put the new token where the app keeps it.
  const api = await request.newContext({ baseURL: API_URL });
  const res = await api.post('/users/login', { data: role === 'admin' ? ADMIN : CUSTOMER });
  await expect(res).toBeOK();
  const { access_token } = await res.json();
  await api.dispose();

  const state: SavedState = JSON.parse(readFileSync(file, 'utf8'));
  for (const origin of state.origins) {
    origin.localStorage = origin.localStorage.map((item) =>
      item.name === 'auth-token' ? { ...item, value: access_token } : item,
    );
  }
  // Write to a temporary file and rename it, so another worker never reads a half-written file.
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(state, null, 2));
  renameSync(tmp, file);
  return file;
}
