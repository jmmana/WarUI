/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/require-await */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

async function make(editing = {}, rows = 6): Promise<WarDataView> {
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  element.data = Array.from({ length: rows }, (_, id) => ({
    id,
    name: `Item ${id}`,
    price: id,
    note: 'x',
  }));
  element.editing = {
    editableFields: ['name', 'price'],
    editorType: { price: 'number' },
    ...editing,
  };
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const row = (element: WarDataView, index: number): HTMLElement =>
  element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')[index]!;
const input = (element: WarDataView): HTMLInputElement | null =>
  element.shadowRoot!.querySelector('[part="editor-input"]');
const type = async (element: WarDataView, value: string): Promise<void> => {
  const field = input(element)!;
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
};
const key = (target: HTMLElement, init: KeyboardEventInit): void => {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }),
  );
};
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A08 editing', () => {
  it('DATA-A08-F01 commits, cancels, vetoes and respects editable and unchanged values', async () => {
    const element = await make();
    const commits: any[] = [];
    element.addEventListener('war-edit-commit', (e) =>
      commits.push((e as CustomEvent).detail),
    );
    const cancels = vi.fn();
    element.addEventListener('war-edit-cancel', cancels);
    row(element, 1).click();
    await element.updateComplete;
    expect(input(element)).not.toBeNull();
    expect(input(element)!.getAttribute('aria-label')).toBe('name');
    await type(element, 'Renamed');
    key(input(element)!, { key: 'Enter' });
    await element.updateComplete;
    expect(commits[0]).toMatchObject({
      field: 'name',
      oldValue: 'Item 1',
      newValue: 'Renamed',
      changed: true,
    });
    expect((element.getItemByKey(1) as any).name).toBe('Renamed');
    expect(input(element)).toBeNull();
    expect(element.beginEdit(2, 'price')).toBe(true);
    await element.updateComplete;
    expect(input(element)!.type).toBe('number');
    await type(element, '99');
    key(input(element)!, { key: 'Escape' });
    expect(cancels).toHaveBeenCalledTimes(1);
    expect((element.getItemByKey(2) as any).price).toBe(2);
    expect(element.beginEdit(2, 'note')).toBe(false);
    element.beginEdit(3, 'name');
    expect(element.beginEdit(4, 'name')).toBe(true);
    expect(commits.at(-1)).toMatchObject({ key: 3, changed: false });
    element.commitEdit();
    element.addEventListener('war-edit-start', (e) => e.preventDefault());
    expect(element.beginEdit(5, 'name')).toBe(false);
    const locked = await make({ editable: false });
    expect(locked.beginEdit(1, 'name')).toBe(false);
  });
});
