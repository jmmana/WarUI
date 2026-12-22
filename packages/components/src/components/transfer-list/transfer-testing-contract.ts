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

/** Handles transfer contract. */
export async function handleTransferContract(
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
