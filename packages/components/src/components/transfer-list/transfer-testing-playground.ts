
export interface TransferPropMeta {
  name: string;
  type: string;
}

/** Handles transfer prop schema. */
export function handleTransferPropSchema(el: {
  constructor: unknown;
}): TransferPropMeta[] {
  const props = (
    el.constructor as { elementProperties: Map<string, { type?: unknown }> }
  ).elementProperties;
  return [...props.entries()]
    .filter(([n]) => !n.startsWith('_') && !n.startsWith('#'))
    .map(([name, o]) => ({
      name,
      type:
        (o.type as { name?: string } | undefined)?.name?.toLowerCase() ?? 'any',
    }));
}

/** Handles transfer example source. */
export function handleTransferExampleSource(
  adapter: 'html' | 'react' | 'vue' | 'angular',
  props: Record<string, string | number | boolean>,
): string {
  const attrs = Object.entries(props)
    .map(([k, v]) => {
      const kebab = k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      if (adapter === 'react')
        return typeof v === 'string' ? `${k}="${v}"` : `${k}={${String(v)}}`;
      return typeof v === 'boolean'
        ? v
          ? kebab
          : ''
        : `${kebab}="${String(v)}"`;
    })
    .filter(Boolean)
    .join(' ');
  return adapter === 'react'
    ? `<WarTransferList ${attrs} />`
    : `<war-transfer-list ${attrs}></war-transfer-list>`;
}

export const TRANSFER_MIGRATION_MAP: Readonly<Record<string, string | null>> = {
  dataSource: 'items',
  targetKeys: 'value',
  rowKey: 'itemKey',
  render: 'renderItem',
  showSearch: 'searchable',
  disabled: 'disabled',
  onValueChange: 'onValueChange',
  oneWay: 'transferDirection',
  titles: 'sourceLabel',
  pagination: 'loadMode',
  listStyle: null,
};

/** Handles transfer migrate. */
export function handleTransferMigrate(source: Record<string, unknown>): {
  props: Record<string, unknown>;
  notes: Array<{ code: string; key: string; message: string }>;
} {
  const props: Record<string, unknown> = {};
  const notes: Array<{ code: string; key: string; message: string }> = [];
  let n = 0;
  for (const [k, v] of Object.entries(source)) {
    const to = TRANSFER_MIGRATION_MAP[k];
    if (to) props[to] = v;
    else
      notes.push({
        code: `WTL-M${String(++n).padStart(3, '0')}`,
        key: k,
        message: `"${k}" has no equivalent and was not migrated.`,
      });
  }
  return { props, notes };
}

/** Encodes transfer state. */
export async function handleEncodeTransferState(
  state: unknown,
  version = 1,
): Promise<string> {
  const text = JSON.stringify({ v: version, s: state });
  const bytes = new TextEncoder().encode(text);
  let out = bytes;
  const CS = (
    globalThis as unknown as {
      CompressionStream?: new (f: string) => TransformStream;
    }
  ).CompressionStream;
  if (CS) {
    const stream = new Blob([bytes])
      .stream()
      .pipeThrough(new CS('deflate-raw'));
    out = new Uint8Array(await new Response(stream).arrayBuffer());
  }
  let bin = '';
  for (const b of out) bin += String.fromCharCode(b);
  return `#s=${CS ? 'z' : 'p'}.${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

/** Decodes transfer state. */
export async function handleDecodeTransferState(
  fragment: string,
): Promise<{ v: number; s: unknown }> {
  const m = /^#s=([zp])\.(.*)$/.exec(fragment);
  if (!m) throw new Error('Not a playground fragment.');
  const b64 = (m[2] ?? '').replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  let bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  if (m[1] === 'z') {
    const DS = (
      globalThis as unknown as {
        DecompressionStream: new (f: string) => TransformStream;
      }
    ).DecompressionStream;
    bytes = new Uint8Array(
      await new Response(
        new Blob([bytes]).stream().pipeThrough(new DS('deflate-raw')),
      ).arrayBuffer(),
    );
  }
  return JSON.parse(new TextDecoder().decode(bytes)) as {
    v: number;
    s: unknown;
  };
}

export const TRANSFER_BUDGETS: Readonly<
  Record<string, Readonly<Record<number, number>>>
> = {
  render: { 100: 50, 1000: 150, 10000: 600 },
  search: { 100: 20, 1000: 60, 10000: 250 },
  moveAll: { 100: 30, 1000: 100, 10000: 400 },
};

/** Handles transfer benchmark. */
export async function handleTransferBenchmark(
  op: string,
  size: number,
  run: () => void | Promise<void>,
): Promise<{ op: string; size: number; ms: number }> {
  const name = `war-transfer:${op}:${size}`;
  performance.mark(`${name}:start`);
  const t0 = performance.now();
  await run();
  const ms = performance.now() - t0;
  performance.mark(`${name}:end`);
  return { op, size, ms };
}

/** Handles transfer regressions. */
export function handleTransferRegressions(
  measured: Record<string, number>,
  baseline: Record<string, number>,
  tolerance = 0.2,
): string[] {
  return Object.keys(measured).filter(
    (k) =>
      baseline[k] !== undefined &&
      (measured[k] ?? 0) > (baseline[k] ?? 0) * (1 + tolerance),
  );
}

/** Passing both value and defaultValue is a compile-time error. */
export type TransferControlProps<TKey> =
  | { value: TKey[]; defaultValue?: never }
  | { defaultValue: TKey[]; value?: never }
  | { value?: never; defaultValue?: never };

export interface TransferChangeEvent<TItem> {
  value: Array<string | number>;
  movedItems: TItem[];
  direction: 'toTarget' | 'toSource';
}

/** Handles transfer on change. */
export function handleTransferOnChange<TItem>(
  items: readonly TItem[],
  handler: (e: TransferChangeEvent<TItem>) => void,
): (e: TransferChangeEvent<TItem>) => void {
  void items;
  return handler;
}
