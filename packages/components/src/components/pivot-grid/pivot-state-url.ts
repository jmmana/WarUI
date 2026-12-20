import { type WarPivotGridStateSlice, type WarPivotGridStatePayload, STATE_SLICES, WarPivotGridStateError } from './pivot-state-types.js';

// URL

export interface WarPivotGridUrlOptions {
  compression?: 'none' | 'minify' | 'deflate';
  maxLength?: number;
  slicePriority?: readonly WarPivotGridStateSlice[];
}


const b64 = (s: string): string => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const unb64 = (s: string): string => {
  const pad =
    s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(pad);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};


/** Removes empty arrays, objects, nulls and false flags (the defaults). */
export function minify(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(minify);
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) {
      const m = minify(x);
      const empty =
        m === null ||
        m === undefined ||
        m === false ||
        (Array.isArray(m) && m.length === 0) ||
        (typeof m === 'object' &&
          !Array.isArray(m) &&
          Object.keys(m).length === 0);
      if (!empty) o[k] = m;
    }
    return o;
  }
  return v;
}


export function encodeState(
  payload: WarPivotGridStatePayload,
  o: WarPivotGridUrlOptions = {},
): { value: string; dropped: WarPivotGridStateSlice[] } {
  const mode = o.compression === 'none' ? 'none' : 'minify';
  const make = (p: WarPivotGridStatePayload) =>
    mode === 'none'
      ? `n.${b64(JSON.stringify(p))}`
      : `m.${b64(JSON.stringify(minify(p)))}`;
  let cur = { ...payload };
  let value = make(cur);
  const dropped: WarPivotGridStateSlice[] = [];
  if (o.maxLength !== undefined) {
    const order = [...(o.slicePriority ?? STATE_SLICES)];
    // The lowest priority (last) is dropped first.
    for (const s of order.reverse()) {
      if (value.length <= o.maxLength) break;
      if (cur[s] === undefined) continue;
      const { [s]: _gone, ...rest } = cur;
      void _gone;
      cur = rest;
      dropped.push(s);
      value = make(cur);
    }
  }
  return { value, dropped };
}


export function decodeState(value: string): WarPivotGridStatePayload {
  const at = value.indexOf('.');
  const mode = value.slice(0, at);
  if (mode !== 'n' && mode !== 'm' && mode !== 'z')
    throw new WarPivotGridStateError(
      'url-prefix',
      'The value has no compression marker.',
    );
  if (mode === 'z')
    throw new WarPivotGridStateError(
      'url-async',
      'Deflate values need fromUrlParamAsync.',
    );
  return JSON.parse(unb64(value.slice(at + 1))) as WarPivotGridStatePayload;
}


async function pipe(
  bytes: Uint8Array,
  stream: CompressionStream | DecompressionStream,
): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}


export async function encodeStateAsync(
  payload: WarPivotGridStatePayload,
  o: WarPivotGridUrlOptions = {},
): Promise<{ value: string; dropped: WarPivotGridStateSlice[] }> {
  if (o.compression !== 'deflate' || typeof CompressionStream === 'undefined')
    return encodeState(payload, o);
  const raw = new TextEncoder().encode(JSON.stringify(minify(payload)));
  const packed = await pipe(raw, new CompressionStream('deflate-raw'));
  let bin = '';
  for (const b of packed) bin += String.fromCharCode(b);
  const value = `z.${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
  const plain = encodeState(payload, { ...o, compression: 'minify' });
  return value.length < plain.value.length ? { value, dropped: [] } : plain;
}


export async function decodeStateAsync(
  value: string,
): Promise<WarPivotGridStatePayload> {
  if (!value.startsWith('z.')) return decodeState(value);
  const s = value.slice(2);
  const bin = atob(
    s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4),
  );
  const out = await pipe(
    Uint8Array.from(bin, (c) => c.charCodeAt(0)),
    new DecompressionStream('deflate-raw'),
  );
  return JSON.parse(new TextDecoder().decode(out)) as WarPivotGridStatePayload;
}
