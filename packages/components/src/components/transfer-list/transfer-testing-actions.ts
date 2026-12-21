import type { WarTransferList, TransferChangeDetail } from './war-transfer-list.js';
import type { TransferKey } from './transfer-model.js';
import { type TransferSide, getTransferItem, key, settle, nextChange, getTransferPane, getTransferButton } from './transfer-testing-queries.js';

export interface TransferActionOptions {
  mode?: 'pointer' | 'keyboard';
}

export async function selectTransferItems(
  list: WarTransferList,
  side: TransferSide,
  labels: string[],
  o: TransferActionOptions = {},
): Promise<void> {
  for (const label of labels) {
    const item = getTransferItem(list, side, label);
    if (o.mode === 'keyboard') {
      item.focus();
      key(item, ' ');
    } else
      item.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          composed: true,
          ctrlKey: true,
        }),
      );
    await settle(list);
  }
}

export async function moveTransferSelected(
  list: WarTransferList,
  direction: 'toTarget' | 'toSource',
  o: TransferActionOptions = {},
): Promise<TransferChangeDetail> {
  const done = nextChange(list);
  if (o.mode === 'keyboard') {
    const from = direction === 'toTarget' ? 'source' : 'target';
    const focus =
      getTransferPane(list, from).querySelector<HTMLElement>(
        '.item[tabindex="0"]',
      ) ?? getTransferPane(list, from).querySelector<HTMLElement>('.item');
    focus?.focus();
    key(focus as Element, 'Enter');
  } else
    getTransferButton(
      list,
      direction === 'toTarget' ? 'moveToTarget' : 'moveToSource',
    ).click();
  return done;
}

export async function moveAllTransfer(
  list: WarTransferList,
  direction: 'toTarget' | 'toSource',
): Promise<TransferChangeDetail> {
  const done = nextChange(list);
  getTransferButton(
    list,
    direction === 'toTarget' ? 'moveAllToTarget' : 'moveAllToSource',
  ).click();
  return done;
}

export async function searchTransfer(
  list: WarTransferList,
  side: TransferSide,
  text: string,
): Promise<void> {
  const input = list.shadowRoot?.querySelector<HTMLInputElement>(
    `[data-side="${side}"] .search-input`,
  );
  if (!input) throw new Error(`The ${side} pane has no search input.`);
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await settle(list);
}

export async function toggleTransferSelectAll(
  list: WarTransferList,
  side: TransferSide,
): Promise<void> {
  const box = list.shadowRoot?.querySelector<HTMLInputElement>(
    `[data-side="${side}"] input.all`,
  );
  if (!box) throw new Error(`The ${side} pane has no select-all checkbox.`);
  box.click();
  await settle(list);
}

export async function transferItemTo(
  list: WarTransferList,
  label: string,
  direction: 'toTarget' | 'toSource',
  o: TransferActionOptions = {},
): Promise<TransferChangeDetail> {
  const from = direction === 'toTarget' ? 'source' : 'target';
  await selectTransferItems(list, from, [label], o);
  return moveTransferSelected(list, direction, o);
}


export interface TransferStateSnapshot {
  source: TransferKey[];
  target: TransferKey[];
  selected: { source: TransferKey[]; target: TransferKey[] };
}

export function getTransferState(list: WarTransferList): TransferStateSnapshot {
  const sel = list.getSelection() as {
    source?: TransferKey[];
    target?: TransferKey[];
  };
  const rows = (side: TransferSide): TransferKey[] =>
    [
      ...(getTransferPane(list, side).querySelectorAll<HTMLElement>('.item') ??
        []),
    ].map((n) => n.dataset['key'] ?? n.textContent?.trim() ?? '');
  return JSON.parse(
    JSON.stringify({
      source: rows('source'),
      target: rows('target'),
      selected: { source: sel.source ?? [], target: sel.target ?? [] },
    }),
  ) as TransferStateSnapshot;
}

export const serializeTransferState = (s: TransferStateSnapshot): string =>
  JSON.stringify({ selected: s.selected, source: s.source, target: s.target });

const same = (a: unknown[], b: unknown[]): boolean =>
  a.length === b.length && b.every((k) => a.includes(k));

export const toHaveInSource = (s: TransferStateSnapshot, keys: unknown[]) => ({
  pass: same(s.source, keys),
  message: `source is [${s.source.join(', ')}], expected [${keys.join(', ')}]`,
});

export const toHaveInTarget = (s: TransferStateSnapshot, keys: unknown[]) => ({
  pass: same(s.target, keys),
  message: `target is [${s.target.join(', ')}], expected [${keys.join(', ')}]`,
});

export const toHaveSelected = (
  s: TransferStateSnapshot,
  side: TransferSide,
  keys: unknown[],
) => ({
  pass: same(s.selected[side], keys),
  message: `selected in ${side} is [${s.selected[side].join(', ')}], expected [${keys.join(', ')}]`,
});
