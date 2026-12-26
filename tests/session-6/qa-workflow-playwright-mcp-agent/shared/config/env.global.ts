// Values that come straight from the environment. Only shared/config/ reads process.env.
import './load-env';

function read(key: string): string | undefined {
  const value = process.env[key]?.trim();
  return value ? value : undefined;
}

export const Env = {
  /** A key that must be set; a missing one stops the test and names the key. */
  required(key: string): string {
    const value = read(key);
    if (value === undefined) throw new Error(`Missing environment key ${key}: copy .env.example to .env and set it`);
    return value;
  },

  optional(key: string): string | undefined {
    return read(key);
  },

  /** Read at config load; may be unset for the app-free checks (preflight). */
  get BASE_URL_OR_UNSET(): string | undefined {
    return read('BASE_URL');
  },

  get CI(): boolean {
    return !!read('CI');
  },

  get LOG_LEVEL(): 'debug' | 'info' | 'error' {
    const level = read('LOG_LEVEL');
    return level === 'debug' || level === 'error' ? level : 'info';
  },
};
