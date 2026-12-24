/** Fetches the options for a query. Honour `signal` to cancel stale requests. */
export type WarSelectLoader = (
  query: string,
  context: { signal: AbortSignal; sort?: string; offset?: number },
) => Promise<readonly unknown[]> | AsyncIterable<readonly unknown[]>;

/** Results and in-flight requests that several selects can share. */
export class WarSelectRequestCache {
  readonly results = new Map<
    string,
    { options: readonly unknown[]; time: number }
  >();
  readonly inflight = new Map<string, Promise<readonly unknown[]>>();

  clear(): void {
    this.results.clear();
    this.inflight.clear();
  }
}

export type WarSelectRequestStage =
  | 'start'
  | 'success'
  | 'error'
  | 'cancel'
  | 'cache-hit'
  | 'retry'
  | 'revalidate';

export interface WarSelectRequestDetail {
  stage: WarSelectRequestStage;
  query: string;
  /** Milliseconds since the request started. */
  duration: number;
  attempt: number;
  sort?: string;
  count?: number;
  error?: unknown;
}

export interface LoadSettings {
  loader: WarSelectLoader;
  retries: number;
  retryDelay: number;
  timeout: number;
  cache: boolean;
  /** Sort id handed to a server that orders the results. */
  sort?: string;
  /** Cache shared with other selects; also shares in-flight requests. */
  shared?: WarSelectRequestCache;
  /** Milliseconds a cached result stays fresh; older ones are refreshed in the background. */
  staleAfter?: number;
  /** The first request asks for offset 0. */
  paged?: boolean;
}

export interface LoadHooks {
  start(query: string): void;
  done(query: string, options: readonly unknown[]): void;
  fail(query: string, error: unknown): void;
  /** A stream yielded another chunk; `options` is everything so far. */
  partial?(query: string, options: readonly unknown[]): void;
  event?(detail: WarSelectRequestDetail): void;
}
