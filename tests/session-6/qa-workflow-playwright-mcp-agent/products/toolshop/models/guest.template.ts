import type { Guest } from './guest.model';

/** A valid guest with a unique email (pass a per-test unique part, e.g. the `uniqueId` fixture). */
export function createGuest(uniquePart: string, overrides?: Partial<Guest>): Guest {
  return { email: `guest+${uniquePart}@example.com`, firstName: 'Gina', lastName: 'Guest', ...overrides };
}

/** An email with no account: the invalid-login test uses it so no shared demo account gets locked. */
export function createUnknownEmail(uniquePart: string): string {
  return `unknown+${uniquePart}@example.com`;
}
