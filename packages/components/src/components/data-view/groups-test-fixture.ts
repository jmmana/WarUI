/** What the grouping, tree and server-group load tests share. */
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';

export type Row = Record<string, unknown>;

type Root = ShadowRoot;

/** Test helper. */
export const handleDelay = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
/** Test helper. */
export async function handleUntil(check: () => unknown, what: string): Promise<void> {
  for (let i = 0; i < 300; i++) {
    if (check()) return;
    await handleDelay(10);
  }
  throw new Error(`never: ${what}`);
}
/** Test helper. */
export function createList(props: Record<string, unknown>, height = 0): WarDataView {
  const view = document.createElement('war-data-view') as WarDataView;
  Object.assign(view, { keyField: 'id', ...props });
  if (height) view.style.cssText = `display:block;height:${height}px;overflow:auto`;
  document.body.append(view);
  return view;
}
/** Test helper. */
export const getRoot = (view: WarDataView): Root => view.shadowRoot as Root;
/** Test helper. */
export const getAll = (view: WarDataView, selector: string): HTMLElement[] => [...getRoot(view).querySelectorAll<HTMLElement>(selector)];
/** Test helper. */
export const getOne = (view: WarDataView, selector: string): HTMLElement => getAll(view, selector)[0]!;
/** Test helper. */
export const getRowKeys = (view: WarDataView): string[] => getAll(view, '[data-war-row]').map((row) => row.dataset['key']!);
/** Test helper. */
export const getHeadingKeys = (view: WarDataView): string[] => getAll(view, '[part="group-header"]').map((el) => el.dataset['key']!);
/** Test helper. */
export function getEvents(view: WarDataView, name: string): Row[] {
  const seen: Row[] = [];
  view.addEventListener(`war-${name}`, (event) => seen.push((event as CustomEvent<Row>).detail));
  return seen;
}
/** Test helper. */
export const handleKeyPress = (target: HTMLElement, key: string, more: KeyboardEventInit = {}): void => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...more }));
};
/** Three people in three teams and two cities. */
export const people: Row[] = [
  { id: 1, name: 'Ana', team: 'a', city: 'x' },
  { id: 2, name: 'Bo', team: 'b', city: 'y' },
  { id: 3, name: 'Cy', team: 'c', city: 'x' },
];
