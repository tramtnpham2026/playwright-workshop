import { randomUUID } from 'node:crypto';
import type { NewUser } from '../../../pages/register-page';

/**
 * A new customer with a unique email every call: qa-<random id>@example.com.
 * randomUUID() is random, not time-based, so two tests started at the same moment never share an email.
 *
 * Password rules found by trying passwords by hand on /auth/register:
 * - it needs upper case, lower case, a digit and a symbol ("Abcdefgh1" → "can not include invalid characters")
 * - it must not be a known leaked password ("Password1!", "Abcdef!12" → "has appeared in a data leak")
 * The random part makes every password unique, so it can never be on a leak list.
 */
export function newUser(): NewUser {
  const id = randomUUID().replaceAll('-', '').slice(0, 12);
  return {
    firstName: 'Qa',
    lastName: `Tester ${id.slice(0, 4)}`,
    dob: '1990-01-15',
    country: 'Viet Nam',
    postalCode: '700000',
    houseNumber: '12',
    street: 'Nguyen Hue',
    city: 'Ho Chi Minh City',
    state: 'Ho Chi Minh',
    phone: '0901234567',
    email: `qa-${id}@example.com`,
    password: `Qa!${id}Z9`,
  };
}
