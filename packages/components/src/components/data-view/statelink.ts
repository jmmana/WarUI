/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewStateSlice } from './state.js';

type Host = any;

export interface WarDataViewShareLinkOptions {
  compress?: boolean;
  param?: string;
  include?: WarDataViewStateSlice[];
  /** Base URL; defaults to the current location. */
  base?: string;
}

const MAX_ENCODED = 8000;
const applied = new WeakSet<object>();

const toBase64Url = (bytes: Uint8Array): string => {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
};
const fromBase64Url = (text: string): Uint8Array => {
  const padded = text.replaceAll('-', '+').replaceAll('_', '/');
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

async function pipe(bytes: Uint8Array, stream: any): Promise<Uint8Array> {
  const writer = stream.writable.getWriter();
  void writer.write(bytes);
  void writer.close();
  return new Uint8Array(await new Response(stream.readable).arrayBuffer());
}

/** Share link: the shared slices as base64url JSON, optionally deflated (prefix z. or j.). */
export async function getShareLink(
  host: Host,
  options: WarDataViewShareLinkOptions = {},
): Promise<string> {
  const state = dataViewFeatures.getState!(host, {
    include: options.include ?? [
      'layout',
      'sort',
      'filters',
      'grouping',
      'page',
    ],
  });
  let bytes: Uint8Array = new TextEncoder().encode(JSON.stringify(state));
  let prefix = 'j.';
  if (options.compress && typeof CompressionStream !== 'undefined') {
    bytes = await pipe(bytes, new CompressionStream('deflate-raw'));
    prefix = 'z.';
  }
  const url = new URL(options.base ?? location.href);
  url.searchParams.set(options.param ?? 'view', prefix + toBase64Url(bytes));
  return url.toString();
}

/** Decodes and validates a share link; nothing is applied when it is rejected. */
export async function applyShareLink(
  host: Host,
  link?: string,
  options: WarDataViewShareLinkOptions = {},
): Promise<boolean> {
  const param = options.param ?? host.stateOptions?.shareLink?.param ?? 'view';
  const raw = new URL(link ?? location.href).searchParams.get(param);
  if (!raw) return false;
  const reject = (reason: string): false => {
    host.emit('state-rejected', { reasons: [reason] });
    return false;
  };
  if (raw.length > MAX_ENCODED) return reject('share link too large');
  try {
    let bytes = fromBase64Url(raw.slice(2));
    if (raw.startsWith('z.')) {
      if (typeof DecompressionStream === 'undefined')
        return reject('compression not supported');
      bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
      if (bytes.length > MAX_ENCODED * 20)
        return reject('share link too large');
    } else if (!raw.startsWith('j.'))
      return reject('unknown share link format');
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as unknown;
    return dataViewFeatures.applyUntrusted!(host, parsed, options.include);
  } catch {
    return reject('malformed share link');
  }
}

export function syncShareLink(host: Host): void {
  if (!host.stateOptions?.shareLink || applied.has(host)) return;
  applied.add(host);
  void applyShareLink(host, undefined, host.stateOptions.shareLink);
}

registerDataViewFeatures({ getShareLink, applyShareLink, syncShareLink });
