// Named durations. Every timeout in the framework uses one of these; never a bare number and
// never waitForTimeout. Each can be overridden with WAIT_<NAME> (milliseconds).
import './load-env';

function ms(name: string, fallback: number): number {
  const raw = process.env[`WAIT_${name}`];
  const value = raw === undefined ? NaN : Number(raw);
  if (raw !== undefined && !Number.isFinite(value)) {
    console.warn(`WAIT_${name}=${raw} is not a number; using ${fallback} ms`); // Logger depends on Env
  }
  return Number.isFinite(value) ? value : fallback;
}

export const Wait = {
  /** Does it exist right now? */
  QUICK_CHECK: ms('QUICK_CHECK', 2_000),
  /** Quick UI updates. */
  SHORT: ms('SHORT', 5_000),
  /** Standard interactions; one API request. */
  MEDIUM: ms('MEDIUM', 15_000),
  /** Heavy operations, page loads, retried API setup. */
  LONG: ms('LONG', 30_000),
  /** API calls that may be slow on the shared host. */
  EXTRA_LONG: ms('EXTRA_LONG', 60_000),
  /** Assertions only. */
  EXPECT: ms('EXPECT', 30_000),

  /** Poll period of expect.poll() checks. */
  POLL_INTERVAL: ms('POLL_INTERVAL', 250),
  /** Quiet time after the last background request before a form counts as settled. */
  SETTLE: ms('SETTLE', 1_000),
  /** Back-off between retries of a request the shared host dropped (ENV-01). */
  RETRY_BACKOFF: [ms('RETRY_1', 1_000), ms('RETRY_2', 2_000), ms('RETRY_3', 4_000)],
} as const;
