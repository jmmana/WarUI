import type { TransferKey } from './transfer-model.js';
import type {
  TransferChangeDetail,
  WarTransferList,
} from './war-transfer-list.js';
import { getTransferItem, getTransferPane, getTransferButton } from './transfer-testing-queries.js';
import type { TransferSide } from './transfer-testing-queries.js';

/** Resolves with the detail of the next change event. */
export const handleNextChange = (list: WarTransferList): Promise<TransferChangeDetail> =>
  new Promise((res) =>
    list.addEventListener(
      'war-change',
      (e) => res((e as CustomEvent<TransferChangeDetail>).detail),
      { once: true },
    ),
  );

/** Waits until the list has finished updating. */
export const handleSettle = async (list: WarTransferList): Promise<void> => {
  await Promise.resolve();
  await list.updateComplete;
};

/** Dispatches a keydown on an element. */
export const handleKey = (el: Element, k: string, init: KeyboardEventInit = {}): void => {
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      ...init,
    }),
  );
};

export interface TransferActionOptions {
  mode?: 'pointer' | 'keyboard';
}

/** Selects transfer items. */
export async function handleSelectTransferItems(
  list: WarTransferList,
  side: TransferSide,
  labels: string[],
  o: TransferActionOptions = {},
): Promise<void> {
  for (const label of labels) {
    const item = getTransferItem(list, side, label);
    if (o.mode === 'keyboard') {
      item.focus();
      handleKey(item, ' ');
    } else
      item.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          composed: true,
          ctrlKey: true,
        }),
      );
    await handleSettle(list);
  }
}

/** Moves transfer selected. */
export async function handleMoveTransferSelected(
  list: WarTransferList,
  direction: 'toTarget' | 'toSource',
  o: TransferActionOptions = {},
): Promise<TransferChangeDetail> {
  const done = handleNextChange(list);
  if (o.mode === 'keyboard') {
    const from = direction === 'toTarget' ? 'source' : 'target';
    const focus =
      getTransferPane(list, from).querySelector<HTMLElement>(
        '.item[tabindex="0"]',
      ) ?? getTransferPane(list, from).querySelector<HTMLElement>('.item');
    focus?.focus();
    handleKey(focus as Element, 'Enter');
  } else
    getTransferButton(
      list,
      direction === 'toTarget' ? 'moveToTarget' : 'moveToSource',
    ).click();
  return done;
}

/** Moves all transfer. */
export async function handleMoveAllTransfer(
  list: WarTransferList,
  direction: 'toTarget' | 'toSource',
): Promise<TransferChangeDetail> {
  const done = handleNextChange(list);
  getTransferButton(
    list,
    direction === 'toTarget' ? 'moveAllToTarget' : 'moveAllToSource',
  ).click();
  return done;
}

/** Searches transfer. */
export async function handleSearchTransfer(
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
  await handleSettle(list);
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
  await handleSettle(list);
}

/** Handles transfer item to. */
export async function handleTransferItemTo(
  list: WarTransferList,
  label: string,
  direction: 'toTarget' | 'toSource',
  o: TransferActionOptions = {},
): Promise<TransferChangeDetail> {
  const from = direction === 'toTarget' ? 'source' : 'target';
  await handleSelectTransferItems(list, from, [label], o);
  return handleMoveTransferSelected(list, direction, o);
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

/** Serializes transfer state. */
export const handleSerializeTransferState = (s: TransferStateSnapshot): string =>
  JSON.stringify({ selected: s.selected, source: s.source, target: s.target });

const handleSame = (a: unknown[], b: unknown[]): boolean =>
  a.length === b.length && b.every((k) => a.includes(k));

/** Handles to have in source. */
export const handleToHaveInSource = (s: TransferStateSnapshot, keys: unknown[]) => ({
  pass: handleSame(s.source, keys),
  message: `source is [${s.source.join(', ')}], expected [${keys.join(', ')}]`,
});

/** Handles to have in target. */
export const handleToHaveInTarget = (s: TransferStateSnapshot, keys: unknown[]) => ({
  pass: handleSame(s.target, keys),
  message: `target is [${s.target.join(', ')}], expected [${keys.join(', ')}]`,
});

/** Handles to have selected. */
export const handleToHaveSelected = (
  s: TransferStateSnapshot,
  side: TransferSide,
  keys: unknown[],
) => ({
  pass: handleSame(s.selected[side], keys),
  message: `selected in ${side} is [${s.selected[side].join(', ')}], expected [${keys.join(', ')}]`,
});
