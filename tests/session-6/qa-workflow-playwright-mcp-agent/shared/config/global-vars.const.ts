// Every URL and constant a test or page needs, as lazy getters: a key is read on first use,
// so the app-free checks run with no .env file.
import { Env } from './env.global';

export const GlobalVars = {
  /** Web app origin. Required for every product test. */
  get BASE_URL(): string {
    return Env.required('BASE_URL');
  },

  /** The app proxies its API under /api. */
  get API_URL(): string {
    return `${GlobalVars.BASE_URL}/api`;
  },
};
