/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/unbound-method, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
// Helpers of the part-by-state tables (DATA-A14-F09).
import { expect, vi } from 'vitest';
import type { WarDataView } from '../war-data-view.js';

/** A state of the list: its name, its parts and how to get there. */
export type PartState = [state: string, parts: string, reach: (parts: string) => Promise<unknown>];

export const wait = { timeout: 5000 };


export const list = (count: number, more: (id: number) => object = () => ({})) =>
  Array.from({ length: count }, (_, id) => ({ id, name: `Item ${id}`, ...more(id) }));

/** A list with these properties, drawn. */
export async function mount(props: Record<string, unknown>): Promise<any> {
  // happy-dom cannot read the focus of a second list once the first one took it.
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const view = document.createElement('war-data-view') as WarDataView;
  Object.assign(view, { keyField: 'id', fieldMap: { title: 'name' } }, props);
  document.body.append(view);
  for (let i = 0; i < 3; i++) {
    await view.updateComplete;
    await new Promise((done) => setTimeout(done, 20));
  }
  return view;
}

export const find = (view: any, selector: string): any => view.shadowRoot.querySelector(selector);
export const part = (view: any, name: string): any => find(view, `[part~="${name}"]`);
/** Waits for the parts, then says they are there. */
export async function has(view: any, names: string): Promise<void> {
  await vi.waitFor(
    () => expect(names.split(' ').filter((name) => !part(view, name))).toEqual([]),
    wait,
  );
}
/** Waits for an element, then answers it. */
export async function ready(view: any, selector: string): Promise<any> {
  await vi.waitFor(() => expect(find(view, selector)).not.toBeNull(), wait);
  return find(view, selector);
}
export const click = async (view: any, selector: string): Promise<void> =>
  (await ready(view, selector)).click();
export const pointer = (target: EventTarget, type: string, x: number, y: number): void => {
  const event = new MouseEvent(type, {
    bubbles: true,
    composed: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    button: 0,
    buttons: type === 'pointerup' ? 0 : 1,
  });
  Object.assign(event, { pointerId: 1, pointerType: 'mouse', isPrimary: true });
  target.dispatchEvent(event);
};
export const dropFiles = (view: Element, files: File[]): void => {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.assign(event, { dataTransfer: { types: ['Files'], files, items: [] }, clientX: 0, clientY: 0 });
  view.dispatchEvent(event);
};
export const never = () => new Promise<never>(() => undefined);

/** Rows that can be dragged, with the positions happy-dom does not compute. */
export async function draggable(props: Record<string, unknown>): Promise<any> {
  const view = await mount({ data: list(6), reorderable: true, ...props });
  await ready(view, '[data-war-row]');
  const rows = [...view.shadowRoot.querySelectorAll('[data-war-row]')] as any[];
  view.shadowRoot.elementsFromPoint = () => [rows[4]];
  for (const row of rows)
    row.getBoundingClientRect = () => ({ top: 0, left: 0, width: 100, height: 100 });
  return view;
}
