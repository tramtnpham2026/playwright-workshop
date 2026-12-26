// Replaces console.log in framework code. Level from LOG_LEVEL (debug | info | error).
import { Env } from '../../config/env.global';

const order = { debug: 0, info: 1, error: 2 } as const;
const enabled = (level: keyof typeof order) => order[level] >= order[Env.LOG_LEVEL];
const stamp = () => new Date().toISOString();

export const Logger = {
  debug(message: string): void {
    if (enabled('debug')) console.debug(`${stamp()} DEBUG ${message}`);
  },
  info(message: string): void {
    if (enabled('info')) console.info(`${stamp()} INFO ${message}`);
  },
  error(message: string): void {
    console.error(`${stamp()} ERROR ${message}`);
  },
  /** Logs, then throws. */
  throw(message: string): never {
    Logger.error(message);
    throw new Error(message);
  },
};
