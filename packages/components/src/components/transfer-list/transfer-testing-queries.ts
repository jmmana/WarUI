import type { WarTransferList, TransferChangeDetail } from './war-transfer-list.js';

export type TransferButtonId =
  'moveToTarget' | 'moveToSource' | 'moveAllToTarget' | 'moveAllToSource';

export type TransferSide = 'source' | 'target';

export interface TransferQueryOptions {
  byTestId?: boolean;
}

const getLabelsOf = (pane: Element): string[] =>
  [...pane.querySelectorAll('.item')].map((n) => n.textContent?.trim() ?? '');


/** Gets transfer list. */
export function getTransferList(
  container: ParentNode,
  name?: string,
): WarTransferList {
  const all = [
    ...container.querySelectorAll<WarTransferList>('war-transfer-list'),
  ];
  const hit = name
    ? all.find(
        (e) =>
          e.getAttribute('aria-label') === name ||
          e.getAttribute('name') === name,
      )
    : all[0];
  if (!hit)
    throw new Error(
      `No war-transfer-list${name ? ` named "${name}"` : ''} found (${all.length} on the page).`,
    );
  return hit;
}

/** Gets transfer pane. */
export function getTransferPane(
  list: WarTransferList,
  side: TransferSide,
  o: TransferQueryOptions = {},
): HTMLElement {
  const root = list.shadowRoot;
  const hit = o.byTestId
    ? root?.querySelector<HTMLElement>(
        `[data-testid="${list.getTestId(side === 'source' ? 'list-source' : 'list-target')}"]`,
      )
    : root?.querySelector<HTMLElement>(
        `[data-side="${side}"] [role="listbox"], [data-side="${side}"] [role="grid"]`,
      );
  if (!hit) throw new Error(`The ${side} pane was not found.`);
  return hit;
}

/** Gets source pane. */
export const getSourcePane = (
  l: WarTransferList,
  o?: TransferQueryOptions,
): HTMLElement => getTransferPane(l, 'source', o);

/** Gets target pane. */
export const getTargetPane = (
  l: WarTransferList,
  o?: TransferQueryOptions,
): HTMLElement => getTransferPane(l, 'target', o);

/** Gets query transfer item. */
export function getQueryTransferItem(
  list: WarTransferList,
  side: TransferSide,
  label: string,
  o: TransferQueryOptions = {},
): HTMLElement | null {
  const pane = getTransferPane(list, side, o);
  return (
    [...pane.querySelectorAll<HTMLElement>('.item')].find(
      (n) => n.textContent?.trim() === label,
    ) ?? null
  );
}

/** Gets transfer item. */
export function getTransferItem(
  list: WarTransferList,
  side: TransferSide,
  label: string,
  o: TransferQueryOptions = {},
): HTMLElement {
  const hit = getQueryTransferItem(list, side, label, o);
  if (hit) return hit;
  const have = getLabelsOf(getTransferPane(list, side, o));
  const shown = have.slice(0, 10).join(', ');
  throw new Error(
    `No item "${label}" in the ${side} pane. Available (${have.length}): ${shown}${have.length > 10 ? ', ...' : ''}`,
  );
}

/** Gets transfer button. */
export function getTransferButton(
  list: WarTransferList,
  id: TransferButtonId,
  o: TransferQueryOptions = {},
): HTMLButtonElement {
  const root = list.shadowRoot;
  const hit = o.byTestId
    ? root?.querySelector<HTMLButtonElement>(
        `[data-testid="${list.getTestId(`button-${id}` as never)}"]`,
      )
    : root?.querySelector<HTMLButtonElement>(`button[data-button="${id}"]`);
  if (!hit) throw new Error(`The ${id} button was not found.`);
  return hit;
}


/** Gets next change. */
export const getNextChange = (list: WarTransferList): Promise<TransferChangeDetail> =>
  new Promise((res) =>
    list.addEventListener(
      'war-change',
      (e) => res((e as CustomEvent<TransferChangeDetail>).detail),
      { once: true },
    ),
  );

/** Gets settle. */
export const getSettle = async (list: WarTransferList): Promise<void> => {
  await Promise.resolve();
  await list.updateComplete;
};

/** Gets key name. */
export const getKeyName = (el: Element, k: string, init: KeyboardEventInit = {}): void => {
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      ...init,
    }),
  );
};
