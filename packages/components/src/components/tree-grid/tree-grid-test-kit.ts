import type { WarTreeGrid } from './war-tree-grid.js';
import './war-tree-grid.js';

export interface Dept {
  id: string;
  name: string;
  children?: Dept[];
  [key: string]: unknown;
}

/** A three-level tree: a, b (two children, one with a child), c. */
export const treeNested = (): Dept[] => [
  {
    id: 'a',
    name: 'Alpha',
    children: [
      { id: 'a1', name: 'Alpha one', children: [{ id: 'a1x', name: 'Deep' }] },
      { id: 'a2', name: 'Alpha two' },
    ],
  },
  { id: 'b', name: 'Beta', children: [{ id: 'b1', name: 'Beta one' }] },
  { id: 'c', name: 'Gamma' },
];

export const treeFlat = () => [
  { id: 'a', parentId: null, name: 'Alpha' },
  { id: 'a1', parentId: 'a', name: 'Alpha one' },
  { id: 'a1x', parentId: 'a1', name: 'Deep' },
  { id: 'a2', parentId: 'a', name: 'Alpha two' },
  { id: 'b', parentId: null, name: 'Beta' },
];

export async function treeMake(
  props: Record<string, unknown> = {},
  data: unknown = treeNested(),
): Promise<WarTreeGrid> {
  const el = document.createElement('war-tree-grid');
  Object.assign(el, { data }, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

export const treeRows = (el: Element): HTMLElement[] => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>('.row[data-key]') ?? []),
];

/** Ids of the drawn rows, in order. */
export const treeKeys = (el: Element): string[] =>
  treeRows(el).map((r) => r.dataset['key'] ?? '');

export const treeRow = (el: Element, id: string): HTMLElement | undefined =>
  treeRows(el).find((r) => r.dataset['key'] === id);

export async function treeClickToggle(
  el: WarTreeGrid,
  id: string,
): Promise<void> {
  treeRow(el, id)
    ?.querySelector<HTMLElement>('[data-toggle]')
    ?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
  await el.updateComplete;
}

export async function treeKey(
  el: WarTreeGrid,
  id: string,
  key: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  treeRow(el, id)?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await el.updateComplete;
}

/** Records the events of one name. */
export function treeRecord(el: Element, name: string): CustomEvent[] {
  const list: CustomEvent[] = [];
  el.addEventListener(name, (e) => list.push(e as CustomEvent));
  return list;
}

export const treeDelay = (ms = 0) => new Promise((r) => setTimeout(r, ms));
