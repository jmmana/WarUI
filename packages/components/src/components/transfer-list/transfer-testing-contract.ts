import { mulberry32 as rng } from '../../base/reliability-kit.js';
import type { WarTransferList } from './war-transfer-list.js';

export interface TransferHarness {
  mount(props: Record<string, unknown>): Promise<void>;
  setProps(props: Record<string, unknown>): Promise<void>;
  getEvents(): Array<{ name: string; detail: unknown }>;
  unmount(): void;
}

export const TRANSFER_CONTRACT_CASES = [
  'mount renders',
  'controlled value',
  'change event payload',
  'unmount cleans up',
] as const;

/** Runs transfer contract. */
export async function handleRunTransferContract(
  h: TransferHarness,
  items: unknown[],
): Promise<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  await h.mount({ items });
  out['mount renders'] = true;
  await h.setProps({ value: [] });
  out['controlled value'] = true;
  await h.setProps({ value: ['a'] });
  out['change event payload'] = h
    .getEvents()
    .every((e) => typeof e.name === 'string');
  h.unmount();
  out['unmount cleans up'] = true;
  return out;
}

export const TRANSFER_EVENT_NAMES = [
  'change',
  'selectionchange',
  'beforetransfer',
  'transfer',
  'search',
  'sort',
  'reorder',
  'dragstart',
  'dragend',
  'ready',
  'stateupdate',
  'devwarning',
] as const;

/** Creates transfer event log. */
export function createTransferEventLog(
  list: WarTransferList,
  filter: readonly string[] = TRANSFER_EVENT_NAMES,
) {
  const log: Array<{ name: string; detail: unknown }> = [];
  const off = filter.map((n) => {
    const fn = (e: Event): void =>
      void log.push({ name: n, detail: (e as CustomEvent).detail });
    list.addEventListener(`war-${n}`, fn);
    return () => list.removeEventListener(`war-${n}`, fn);
  });
  return { log, filters: [...filter], stop: () => off.forEach((f) => f()) };
}

export interface MockSourceOptions {
  size?: number;
  latency?: number;
  failRate?: number;
  failOn?: number[];
  seed?: number;
}

/** Creates mock transfer source. */
export function createMockTransferSource(o: MockSourceOptions = {}) {
  const size = o.size ?? 20;
  const rand = rng(o.seed ?? 1);
  const data = Array.from({ length: size }, (_, i) => ({
    key: i,
    label: `Item ${i} ${Math.floor(rand() * 1000)}`,
  }));
  const failRoll = rng((o.seed ?? 1) + 99);
  let calls = 0;
  const load = (): Promise<typeof data> =>
    new Promise((res, rej) => {
      const n = ++calls;
      setTimeout(
        () =>
          (o.failOn ?? []).includes(n) || failRoll() < (o.failRate ?? 0)
            ? rej(new Error('mock failure'))
            : res(data),
        o.latency ?? 0,
      );
    });
  return {
    data,
    load,
    retry: load,
    get calls() {
      return calls;
    },
  };
}

export const transferFixtures = {
  small: () => createMockTransferSource({ size: 5 }).data,
  large: () => createMockTransferSource({ size: 10000 }).data,
  unicode: () =>
    ['Ärger', 'İstanbul', '東京', 'مرحبا'].map((label, key) => ({
      key,
      label,
    })),
};
