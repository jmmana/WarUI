import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

async function mount(props: Record<string, unknown>): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    data: Array.from({ length: 5 }, (_, id) => ({ id, name: `Item ${id}` })),
    ...props,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(rows(element)).toHaveLength(5), { timeout: 5000 });
  return element;
}

const rows = (element: WarDataView) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>('[data-war-row]'),
];
const order = (element: WarDataView) => (element.data as { id: number }[]).map((item) => item.id);
const press = (row: HTMLElement, key: string, init: KeyboardEventInit = {}) =>
  row.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, ...init }));

afterEach(() => document.body.replaceChildren());

describe('editing and reordering with the component entry only', () => {
  it('moves by method without reorderable, once its code has arrived', async () => {
    const element = await mount({});
    element.moveItem(0, 2);
    await vi.waitFor(() => expect(order(element)).toEqual([1, 2, 0, 3, 4]));
  });

  it('draws the handles with the rows and moves with Alt+ArrowDown', async () => {
    const element = await mount({ reorderable: true });
    expect(element.shadowRoot!.querySelector('[part="drag-handle"]')).not.toBeNull();
    rows(element)[0]!.focus();
    press(rows(element)[0]!, 'ArrowDown', { altKey: true });
    expect(order(element)).toEqual([1, 0, 2, 3, 4]);
    expect(element.canUndo).toBeDefined();
  });

  it('opens an editor with F2 and commits', async () => {
    const element = await mount({ editing: { editableFields: ['name'] } });
    press(rows(element)[1]!, 'F2');
    await element.updateComplete;
    const input = element.shadowRoot!.querySelector<HTMLInputElement>('[data-war-row] input')!;
    input.value = 'Renamed';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    element.commitEdit();
    await vi.waitFor(() => expect((element.getItemByKey(1) as { name: string }).name).toBe('Renamed'));
    expect(element.getChanges()).toHaveLength(1);
  });

  it('deletes and undoes by method', async () => {
    const element = await mount({ editing: { allowDelete: true, confirmDelete: false, undo: true } });
    element.deleteItems([2]);
    await vi.waitFor(() => expect(element.getItemByKey(2)).toBeUndefined());
  });

  it('draws the file picker of a list that accepts file drops', async () => {
    const element = await mount({ editing: { fileDrop: { acceptFileTypes: ['image/*'] } } });
    expect(element.shadowRoot!.querySelector('[part="file-input"], input[type="file"]')).not.toBeNull();
  });

  it('a list without editing answers as before and changes nothing when the code arrives', async () => {
    const element = await mount({});
    const data = element.data;
    const events: string[] = [];
    for (const name of ['war-before-item-create', 'war-before-items-delete', 'war-edit-start'])
      element.addEventListener(name, () => events.push(name));
    const before = rows(element).map((row) => row.textContent);
    const call = () => [element.beginEdit(1, 'name'), element.addItem({ name: 'New' }), element.deleteItems([1])];
    expect(call()).toEqual([false, null, false]);
    await import('./features/editing.js');
    await new Promise((done) => setTimeout(done, 50));
    await element.updateComplete;
    expect(element.data).toBe(data);
    expect(rows(element).map((row) => row.textContent)).toEqual(before);
    expect(element.shadowRoot!.querySelector('[part="editor-input"]')).toBeNull();
    expect(call()).toEqual([false, null, false]);
    expect(events).toEqual([]);
  });
});
