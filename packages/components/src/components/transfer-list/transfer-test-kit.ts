import { WarTransferList } from './war-transfer-list.js';

export const transferListWords = ['read', 'write', 'delete', 'share', 'audit'];
export const transferListObjects = [
  { key: 'a', label: 'Alpha' },
  { key: 'b', label: 'Beta' },
  { key: 'c', label: 'Gamma', disabled: true, disabledReason: 'Archived' },
  { key: 'd', label: 'Delta' },
  { key: 'e', label: 'Epsilon', locked: true },
];

export async function transferListMake(
  props: Record<string, unknown> = {},
  items: readonly unknown[] = transferListObjects,
): Promise<WarTransferList> {
  const el = document.createElement('war-transfer-list');
  el.items = items;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

export const transferListAll = (
  el: Element,
  selector: string,
): HTMLElement[] => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []),
];

export const transferListPart = (
  el: Element,
  selector: string,
): HTMLElement | null =>
  el.shadowRoot?.querySelector<HTMLElement>(selector) ?? null;

/** Labels of the rows of one pane. */
export const transferListLabels = (el: Element, side: string): string[] =>
  transferListAll(el, `[data-side="${side}"] .item .text`).map(
    (n) => n.textContent?.trim() ?? '',
  );

export const transferListRow = (
  el: Element,
  side: string,
  label: string,
): HTMLElement | undefined =>
  transferListAll(el, `[data-side="${side}"] .item`).find(
    (r) => r.querySelector('.text')?.textContent?.trim() === label,
  );

export async function transferListClick(
  el: WarTransferList,
  node: HTMLElement | null | undefined,
  init: MouseEventInit = {},
): Promise<void> {
  node?.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true, ...init }),
  );
  await el.updateComplete;
}

export async function transferListKey(
  el: WarTransferList,
  node: HTMLElement | null | undefined,
  key: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  node?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      ...init,
    }),
  );
  await el.updateComplete;
}

export const transferListButton = (
  el: Element,
  id: string,
): HTMLButtonElement | null =>
  transferListPart(el, `[data-button="${id}"]`) as HTMLButtonElement | null;

/** Checks rows by label through their checkboxes. */
export async function transferListCheck(
  el: WarTransferList,
  side: string,
  ...labels: string[]
): Promise<void> {
  for (const label of labels)
    await transferListClick(
      el,
      transferListRow(el, side, label)?.querySelector<HTMLElement>('input'),
    );
}

export async function transferListMove(
  el: WarTransferList,
  button = 'moveToTarget',
): Promise<void> {
  await transferListClick(el, transferListButton(el, button));
  await Promise.resolve();
  await el.updateComplete;
}

/** Records the details of one event type. */
export interface TransferLooseDetail {
  value: unknown[];
  from: string;
  to: string;
  side: string;
  keys: unknown[];
  movedKeys: unknown[];
  skippedKeys: unknown[];
  [name: string]: unknown;
}
export function transferListRecord(
  el: Element,
  name: string,
): TransferLooseDetail[] {
  const log: TransferLooseDetail[] = [];
  el.addEventListener(name, (e) =>
    log.push((e as CustomEvent<TransferLooseDetail>).detail),
  );
  return log;
}

/** Dispatches one pointer event with coordinates and a pointer type. */
export function transferListPointer(
  type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
  target: EventTarget | null | undefined,
  init: { x?: number; y?: number; pointerType?: string; button?: number } = {},
): void {
  const ev = new MouseEvent(type, {
    bubbles: true,
    composed: true,
    cancelable: true,
    clientX: init.x ?? 0,
    clientY: init.y ?? 0,
    button: init.button ?? 0,
  });
  Object.defineProperty(ev, 'pointerType', {
    value: init.pointerType ?? 'mouse',
  });
  target?.dispatchEvent(ev);
}

/** A full mouse drag from one node to another; y picks before (-1) or after (1). */
export async function transferListDrag(
  el: WarTransferList,
  from: HTMLElement | null | undefined,
  to: HTMLElement | null | undefined,
  y = 1,
  pointerType = 'mouse',
): Promise<void> {
  transferListPointer('pointerdown', from, { x: 0, y: 0, pointerType });
  transferListPointer('pointermove', from, { x: 20, y: 20, pointerType });
  transferListPointer('pointermove', to, { x: 40, y, pointerType });
  transferListPointer('pointerup', to, { x: 40, y, pointerType });
  await Promise.resolve();
  await Promise.resolve();
  await el.updateComplete;
}
