import type { WarTransferList, TransferChangeDetail } from './war-transfer-list.js';
import type { TransferKey } from './transfer-model.js';
import { type TransferSide, getTransferItem, getKeyName, getSettle, getNextChange, getTransferPane, getTransferButton } from './transfer-testing-queries.js';

export interface TransferActionOptions {
  mode?: 'pointer' | 'keyboard';
}

/** Gets select transfer items. */
export async function getSelectTransferItems(
  list: WarTransferList,
  side: TransferSide,
  labels: string[],
  o: TransferActionOptions = {},
): Promise<void> {
  for (const label of labels) {
    const item = getTransferItem(list, side, label);
    if (o.mode === 'keyboard') {
      item.focus();
      getKeyName(item, ' ');
    } else
      item.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          composed: true,
          ctrlKey: true,
        }),
      );
    await getSettle(list);
  }
}

/** Gets move transfer selected. */
export async function getMoveTransferSelected(
  list: WarTransferList,
  direction: 'toTarget' | 'toSource',
  o: TransferActionOptions = {},
): Promise<TransferChangeDetail> {
  const done = getNextChange(list);
  if (o.mode === 'keyboard') {
    const from = direction === 'toTarget' ? 'source' : 'target';
    const focus =
      getTransferPane(list, from).querySelector<HTMLElement>(
        '.item[tabindex="0"]',
      ) ?? getTransferPane(list, from).querySelector<HTMLElement>('.item');
    focus?.focus();
    getKeyName(focus as Element, 'Enter');
  } else
    getTransferButton(
      list,
      direction === 'toTarget' ? 'moveToTarget' : 'moveToSource',
    ).click();
  return done;
}

/** Gets move all transfer. */
export async function getMoveAllTransfer(
  list: WarTransferList,
  direction: 'toTarget' | 'toSource',
): Promise<TransferChangeDetail> {
  const done = getNextChange(list);
  getTransferButton(
    list,
    direction === 'toTarget' ? 'moveAllToTarget' : 'moveAllToSource',
  ).click();
  return done;
}

/** Gets search transfer. */
export async function getSearchTransfer(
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
  await getSettle(list);
}

/** Toggles transfer select all. */
export async function toggleTransferSelectAll(
  list: WarTransferList,
  side: TransferSide,
): Promise<void> {
  const box = list.shadowRoot?.querySelector<HTMLInputElement>(
    `[data-side="${side}"] input.all`,
  );
  if (!box) throw new Error(`The ${side} pane has no select-all checkbox.`);
  box.click();
  await getSettle(list);
}

/** Gets transfer item to. */
export async function getTransferItemTo(
  list: WarTransferList,
  label: string,
  direction: 'toTarget' | 'toSource',
  o: TransferActionOptions = {},
): Promise<TransferChangeDetail> {
  const from = direction === 'toTarget' ? 'source' : 'target';
  await getSelectTransferItems(list, from, [label], o);
  return getMoveTransferSelected(list, direction, o);
}


export interface TransferStateSnapshot {
  source: TransferKey[];
  target: TransferKey[];
  selected: { source: TransferKey[]; target: TransferKey[] };
}

/** Gets transfer state. */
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

/** Gets serialize transfer state. */
export const getSerializeTransferState = (s: TransferStateSnapshot): string =>
  JSON.stringify({ selected: s.selected, source: s.source, target: s.target });

const getSame = (a: unknown[], b: unknown[]): boolean =>
  a.length === b.length && b.every((k) => a.includes(k));

/** Gets to have in source. */
export const getToHaveInSource = (s: TransferStateSnapshot, keys: unknown[]) => ({
  pass: getSame(s.source, keys),
  message: `source is [${s.source.join(', ')}], expected [${keys.join(', ')}]`,
});

/** Gets to have in target. */
export const getToHaveInTarget = (s: TransferStateSnapshot, keys: unknown[]) => ({
  pass: getSame(s.target, keys),
  message: `target is [${s.target.join(', ')}], expected [${keys.join(', ')}]`,
});

/** Gets to have selected. */
export const getToHaveSelected = (
  s: TransferStateSnapshot,
  side: TransferSide,
  keys: unknown[],
) => ({
  pass: getSame(s.selected[side], keys),
  message: `selected in ${side} is [${s.selected[side].join(', ')}], expected [${keys.join(', ')}]`,
});
