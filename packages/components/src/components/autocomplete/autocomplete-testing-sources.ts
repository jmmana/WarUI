import { mulberry32 } from '../../base/reliability-kit.js';

export interface MockSourceContext {
  query: string;
  offset?: number;
  pageSize?: number;
  signal?: AbortSignal;
}

export interface MockPage<T> {
  items: T[];
  total: number;
  nextCursor: number | null;
}

/** A static array as a data source: `startsWith`, `contains` or a custom matcher. */
export function createAutoCompleteMockSource<T = string>(
  data: readonly T[],
  options: {
    match?: 'startsWith' | 'contains' | ((item: T, query: string) => boolean);
    text?: (item: T) => string;
  } = {},
): (ctx: MockSourceContext) => Promise<T[]> {
  const text = options.text ?? ((i: T) => String(i));
  const match = options.match ?? 'contains';
  return (ctx) => {
    const q = ctx.query.trim().toLowerCase();
    const out = data.filter((item) =>
      typeof match === 'function'
        ? match(item, ctx.query)
        : q === '' ||
          (match === 'startsWith'
            ? text(item).toLowerCase().startsWith(q)
            : text(item).toLowerCase().includes(q)),
    );
    return Promise.resolve(out);
  };
}

/** Seeded random numbers: the same seed gives the same sequence. */
export function createAutoCompleteRandom(seed: number): () => number {
  return mulberry32(seed);
}

const FIRST = [
  'Ada',
  'Bruno',
  'Carla',
  'Dmitri',
  'Elena',
  'Farid',
  'Greta',
  'Hugo',
  'Ines',
  'Jonas',
  'Keiko',
  'Luca',
];

const LAST = [
  'Alvarez',
  'Berg',
  'Chen',
  'Dubois',
  'Evans',
  'Fischer',
  'Garcia',
  'Haas',
  'Ito',
  'Jensen',
  'Khan',
  'Lopez',
];

const CITY = [
  'Lisbon',
  'Osaka',
  'Bergen',
  'Lagos',
  'Quito',
  'Hanoi',
  'Cork',
  'Split',
  'Turin',
  'Perth',
];

const PRODUCT = [
  'Lamp',
  'Chair',
  'Kettle',
  'Notebook',
  'Backpack',
  'Mug',
  'Clock',
  'Rug',
  'Shelf',
  'Fan',
];

/** Deterministic realistic options; `shape` picks people, places or products. */
export function getAutoCompleteGenerateOptions(config: {
  count: number;
  seed?: number;
  shape?: 'people' | 'places' | 'products';
}): { id: number; label: string }[] {
  const rnd = createAutoCompleteRandom(config.seed ?? 1);
  const pick = <T>(list: readonly T[]): T =>
    list[Math.floor(rnd() * list.length)]!;
  return Array.from({ length: config.count }, (_, i) => ({
    id: i + 1,
    label:
      config.shape === 'places'
        ? `${pick(CITY)} ${i + 1}`
        : config.shape === 'products'
          ? `${pick(PRODUCT)} ${pick(['Mini', 'Pro', 'Max'])} ${i + 1}`
          : `${pick(FIRST)} ${pick(LAST)}`,
  }));
}

export interface AsyncMockOptions {
  latencyMs?: number;
  jitterMs?: number;
  /** 0..1 chance a call rejects. */
  failureRate?: number;
  pageSize?: number;
  seed?: number;
  /** Resolve calls in reverse order of arrival (simulates network races). */
  outOfOrder?: boolean;
  match?: 'startsWith' | 'contains';
}

/** Async source with latency, jitter, failures, paging and abort support. */
export function createAutoCompleteAsyncMockSource(
  data: readonly string[],
  options: AsyncMockOptions = {},
): (ctx: MockSourceContext) => Promise<MockPage<string>> {
  const rnd = createAutoCompleteRandom(options.seed ?? 7);
  const pending: { release: () => void }[] = [];
  return (ctx) =>
    new Promise((resolve, reject) => {
      const q = ctx.query.trim().toLowerCase();
      const all = data.filter(
        (s) =>
          q === '' ||
          (options.match === 'startsWith'
            ? s.toLowerCase().startsWith(q)
            : s.toLowerCase().includes(q)),
      );
      const offset = ctx.offset ?? 0;
      const size = ctx.pageSize ?? options.pageSize ?? all.length;
      const page: MockPage<string> = {
        items: all.slice(offset, offset + size),
        total: all.length,
        nextCursor: offset + size >= all.length ? null : offset + size,
      };
      const fail = rnd() < (options.failureRate ?? 0);
      const done = (): void =>
        fail ? reject(new Error('mock failure')) : resolve(page);
      const wait =
        (options.latencyMs ?? 0) + Math.floor(rnd() * (options.jitterMs ?? 0));
      const timer = setTimeout(() => {
        if (options.outOfOrder) pending.push({ release: done });
        else done();
        if (options.outOfOrder && pending.length >= 2) {
          while (pending.length > 0) pending.pop()!.release();
        }
      }, wait);
      ctx.signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('aborted', 'AbortError'));
      });
    });
}
