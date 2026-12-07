import { canonicalJson } from './query-canonical.js';
import type { GridStateSnapshot, StateKit, StateSlice } from './grid-state-kit.js';

export type UrlStateEncoding = 'readable' | 'compressed';

const b64 = {
  enc: (s: string) => { let bin = ''; for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec: (s: string) => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))),
};

/** 'readable' is percent-encoded JSON; 'compressed' is base64url of the same JSON, which is shorter for punctuation-heavy state. */
export function encodeStateForUrl(state: GridStateSnapshot, encoding: UrlStateEncoding = 'readable'): string {
  const json = canonicalJson(state);
  return encoding === 'compressed' ? `c.${b64.enc(json)}` : `r.${encodeURIComponent(json)}`;
}

export function decodeStateFromUrl(text: string): { readonly ok: true; readonly state: unknown } | { readonly ok: false; readonly reason: string } {
  try {
    if (text.startsWith('c.')) return { ok: true, state: JSON.parse(b64.dec(text.slice(2))) };
    if (text.startsWith('r.')) return { ok: true, state: JSON.parse(decodeURIComponent(text.slice(2))) };
    return { ok: false, reason: 'unknown encoding prefix' };
  } catch {
    return { ok: false, reason: 'parameter is truncated or malformed' };
  }
}

export interface UrlEnvironment {
  /** Current absolute URL. */
  getUrl(): string;
  /** Writes the URL; replace or push. */
  write(url: string, mode: 'push' | 'replace'): void;
}
export const browserUrlEnvironment: UrlEnvironment = {
  getUrl: () => location.href,
  write: (url, mode) => { if (mode === 'push') history.pushState(null, '', url); else history.replaceState(null, '', url); },
};

export interface StateUrlSyncOptions {
  readonly kit: StateKit;
  readonly env?: UrlEnvironment;
  readonly param?: string;
  /** Default: sort, filter and pagination. */
  readonly include?: readonly StateSlice[];
  readonly mode?: 'query' | 'hash';
  readonly history?: 'push' | 'replace';
  readonly encoding?: UrlStateEncoding;
  /** Default 2000 characters; longer state is omitted with a warning. */
  readonly maxLength?: number;
  readonly onUrlStateApplied?: (info: { readonly applied: boolean; readonly issues: number }) => void;
  readonly onWarning?: (message: string) => void;
}

export function createUrlSync(options: StateUrlSyncOptions) {
  const env = options.env ?? browserUrlEnvironment;
  const param = options.param ?? 'gs';
  const include = options.include ?? (['sort', 'filter', 'pagination'] as StateSlice[]);
  const max = options.maxLength ?? 2000;
  const read = (url: URL): string | null => (options.mode === 'hash' ? new URLSearchParams(url.hash.replace(/^#/, '')).get(param) : url.searchParams.get(param));
  return {
    /** Applies the URL state, if any. Invalid input leaves the grid unchanged and is reported. */
    applyFromUrl(): boolean {
      const raw = read(new URL(env.getUrl()));
      if (raw === null) return false;
      const decoded = decodeStateFromUrl(raw);
      if (!decoded.ok) { options.onWarning?.(decoded.reason); options.onUrlStateApplied?.({ applied: false, issues: 1 }); return false; }
      const report = options.kit.setState(decoded.state, { include, source: 'restore' });
      options.onUrlStateApplied?.({ applied: report.applied, issues: report.issues.length });
      return report.applied;
    },
    /** Call once per settled change. Preserves every other URL parameter. */
    write(): boolean {
      const value = encodeStateForUrl(options.kit.getState({ include }), options.encoding);
      if (value.length > max) { options.onWarning?.(`state is ${value.length} characters, over the ${max} limit; omitted from the URL`); return false; }
      const url = new URL(env.getUrl());
      if (options.mode === 'hash') {
        const p = new URLSearchParams(url.hash.replace(/^#/, ''));
        p.set(param, value);
        url.hash = p.toString();
      } else url.searchParams.set(param, value);
      env.write(url.toString(), options.history ?? 'replace');
      return true;
    },
  };
}
