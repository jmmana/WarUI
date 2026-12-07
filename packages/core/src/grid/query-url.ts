import type { WarQueryAst } from './query-ast.js';
import { canonicalize, canonicalJson } from './query-canonical.js';
import { validateQuery, type ValidationIssue } from './query-validation.js';

export type UrlEncoding = 'readable' | 'base64url';

export interface UrlParamOptions {
  /** Defaults to 'readable' (percent-encoded JSON). */
  readonly urlEncoding?: UrlEncoding;
  /** Defaults to 2000 characters. */
  readonly maxUrlLength?: number;
}

export const urlParamName = 'q';

export type UrlParamResult =
  | { readonly ok: true; readonly value: string }
  | { readonly ok: false; readonly reason: 'TOO_LONG'; readonly length: number; readonly max: number };

const b64 = {
  enc: (s: string) => {
    let bin = '';
    for (const byte of new TextEncoder().encode(s)) bin += String.fromCharCode(byte);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  dec: (s: string) => {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  },
};

/** Serializes the canonical AST. Over-long results return TOO_LONG so the caller can fall back to a saved view. */
export function toUrlParam(ast: WarQueryAst, options: UrlParamOptions = {}): UrlParamResult {
  const json = canonicalJson(canonicalize(ast));
  const value = options.urlEncoding === 'base64url' ? `b.${b64.enc(json)}` : `j.${encodeURIComponent(json)}`;
  const max = options.maxUrlLength ?? 2000;
  return value.length > max ? { ok: false, reason: 'TOO_LONG', length: value.length, max } : { ok: true, value };
}

export type FromUrlParamResult =
  | { readonly ok: true; readonly ast: WarQueryAst }
  | { readonly ok: false; readonly issues: readonly ValidationIssue[] };

/** Decodes, validates, then canonicalizes. Tampered or truncated input yields issues, never a partial AST. */
export function fromUrlParam(param: string): FromUrlParamResult {
  const fail = (message: string): FromUrlParamResult => ({
    ok: false,
    issues: [{ code: 'JSON_PARSE', path: '', message }],
  });
  let json: string;
  try {
    if (param.startsWith('j.')) json = decodeURIComponent(param.slice(2));
    else if (param.startsWith('b.')) json = b64.dec(param.slice(2));
    else return fail('unknown encoding prefix');
  } catch {
    return fail('parameter is not decodable');
  }
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return fail('parameter is truncated or not valid JSON');
  }
  const result = validateQuery(value);
  if (!result.ok) return { ok: false, issues: result.issues };
  return { ok: true, ast: canonicalize(value as WarQueryAst) };
}

/** Writes the query into `url` preserving every other parameter. */
export function applyToUrl(url: URL, ast: WarQueryAst, options: UrlParamOptions = {}): UrlParamResult {
  const r = toUrlParam(ast, options);
  if (r.ok) url.searchParams.set(urlParamName, r.value);
  return r;
}
