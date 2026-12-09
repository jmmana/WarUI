export interface NetworkLogEntry {
  readonly url: string;
  readonly bytes: number;
  readonly at: number;
  readonly allowed: boolean;
}

export interface NetworkPolicyOptions {
  /** The only origins an adapter may reach. Empty means every outbound request is refused. */
  readonly allowedOrigins?: readonly string[];
  /** Host suffixes that are never reachable, even if listed. WarGrid and WarUI own domains by default. */
  readonly blockedHostSuffixes?: readonly string[];
  readonly fetcher?: typeof fetch;
  readonly onOutboundRequest?: (entry: NetworkLogEntry) => void;
  readonly now?: () => number;
}

export class NetworkPolicyError extends Error {
  override name = 'NetworkPolicyError';
}

export const defaultBlockedHostSuffixes: readonly string[] = [
  'warlockcode.com',
  'warui.dev',
  'wargrid.dev',
];

/** A fetch for adapters: enforces the allow-list, never reaches WarGrid-owned domains, and keeps a local log (URL, size, time) that is never sent anywhere. */
export function createNetworkGuard(options: NetworkPolicyOptions = {}) {
  const log: NetworkLogEntry[] = [];
  const allowed = new Set(options.allowedOrigins ?? []);
  const blocked = options.blockedHostSuffixes ?? defaultBlockedHostSuffixes;
  const now = options.now ?? Date.now;
  const logLimit = 500;
  const record = (url: string, bytes: number, ok: boolean) => {
    const entry = { url, bytes, at: now(), allowed: ok };
    log.push(entry);
    if (log.length > logLimit) log.shift();
    options.onOutboundRequest?.(entry);
  };
  return {
    async fetch(input: string, init: RequestInit = {}): Promise<Response> {
      const bytes =
        typeof init.body === 'string'
          ? new TextEncoder().encode(init.body).length
          : 0;
      let url: URL;
      try {
        url = new URL(input);
      } catch {
        record(input, bytes, false);
        throw new NetworkPolicyError('invalid URL');
      }
      const host = url.hostname.toLowerCase().replace(/\.$/, '');
      if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        record(input, bytes, false);
        throw new NetworkPolicyError(`protocol ${url.protocol} is not allowed`);
      }
      if (blocked.some((s) => host === s || host.endsWith(`.${s}`))) {
        record(input, bytes, false);
        throw new NetworkPolicyError(`requests to ${host} are never allowed`);
      }
      if (!allowed.has(url.origin)) {
        record(input, bytes, false);
        throw new NetworkPolicyError(
          `origin ${url.origin} is not in the allow-list`,
        );
      }
      record(input, bytes, true);
      const f =
        options.fetcher ??
        ((i: RequestInfo | URL, o?: RequestInit) => fetch(i, o));
      // A redirect would leave the allow-list, so it is an error, whatever the caller asked for.
      return f(input, { ...init, redirect: 'error' });
    },
    getNetworkLog: (): readonly NetworkLogEntry[] => [...log],
    clearNetworkLog() {
      log.length = 0;
    },
    getPolicy: () => ({
      allowedOrigins: [...allowed],
      blockedHostSuffixes: [...blocked],
    }),
  };
}
