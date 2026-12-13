/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unused-vars, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/require-await */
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
  }));
  element.editing = { editableFields: ['name'], ...editing };
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const q = (element: WarDataView, sel: string): HTMLElement | null =>
  element.shadowRoot!.querySelector(sel);
const rows = (element: WarDataView): number =>
  element.shadowRoot!.querySelectorAll('[role="row"]').length;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A08 delete', () => {
  it('DATA-A08-F08 confirms, vetoes, filters, soft deletes and handles Delete key', async () => {
    const element = await make({ confirmDelete: true });
    const done = vi.fn();
    element.addEventListener('war-items-delete', (e) =>
      done((e as CustomEvent).detail),
    );
    expect(element.deleteItems([1, 2, 3])).toBe(true);
    await element.updateComplete;
    const dialog = q(element, '[role="alertdialog"]')!;
    expect(dialog.getAttribute('aria-describedby')).toBeTruthy();
    expect(q(element, '[part="confirm-message"]')!.textContent).toBe(
      'Delete 3 items?',
    );
    q(element, '[part="confirm-cancel"]')!.click();
    await element.updateComplete;
    expect(q(element, '[role="alertdialog"]')).toBeNull();
    expect(rows(element)).toBe(6);
    element.deleteItems([1]);
    await element.updateComplete;
    expect(q(element, '[part="confirm-message"]')!.textContent).toBe(
      'Delete "Item 1"?',
    );
    q(element, '[part="confirm-accept"]')!.click();
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    expect(done).toHaveBeenCalledTimes(1);
    expect((element as any).announcement).toBe('1 item deleted');
  });
  it('DATA-A08-F08 veto, filter, canDelete, immediate and soft modes', async () => {
    const element = await make({
      canDelete: (item: any) => item.id !== 0,
    });
    element.addEventListener('war-before-items-delete', (e) => {
      const detail = (e as CustomEvent).detail;
      if (detail.keys.includes(5)) e.preventDefault();
      detail.keys = detail.keys.filter((k: number) => k !== 4);
    });
    expect(element.deleteItems([5])).toBe(false);
    expect(element.deleteItems([0])).toBe(false);
    element.deleteItems([3, 4]);
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    const soft = await make({ softDelete: true });
    soft.deleteItems([2]);
    await soft.updateComplete;
    expect(soft.shadowRoot!.querySelector('[data-deleted]')).not.toBeNull();
    expect(rows(soft)).toBe(6);
  });
  it('DATA-A08-F08 Delete key ignores editors and deletes the focused row', async () => {
    const element = await make({});
    const row =
      element.shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')[2]!;
    row.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Delete',
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    const off = await make({ deleteKey: false });
    off
      .shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')[0]!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }),
      );
    await off.updateComplete;
    expect(rows(off)).toBe(6);
  });
});

describe('WarDataView DATA-A08 batch', () => {
  const edit = async (
    element: WarDataView,
    index: number,
    value: string,
  ): Promise<void> => {
    element
      .shadowRoot!.querySelectorAll<HTMLElement>('[role="row"]')
      [index]!.click();
    await element.updateComplete;
    const field = q(element, '[part="editor-input"]') as HTMLInputElement;
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await element.updateComplete;
  };
  it('DATA-A08-F09 collapses create-then-delete and saves one change set', async () => {
    const batchSave = vi.fn(async () => {});
    const element = await make({ batchEdit: true, batchSave });
    const save = q(element, '[part="batch-save"]') as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    await edit(element, 1, 'Renamed');
    element.deleteItems([4]);
    const id = element.addItem()!;
    await element.updateComplete;
    const field = q(element, '[part="editor-input"]') as HTMLInputElement;
    field.value = 'Fresh';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await element.updateComplete;
    const set: any = element.getChangeSet();
    expect(set.created).toHaveLength(1);
    expect(set.updated).toHaveLength(1);
    expect(set.deleted).toEqual([4]);
    element.deleteItems([id]);
    expect((element.getChangeSet() as any).created).toHaveLength(0);
    expect(await element.saveChanges()).toBe(true);
    expect(batchSave).toHaveBeenCalledTimes(1);
    expect(batchSave.mock.calls[0]![0]).toMatchObject({ deleted: [4] });
    await element.updateComplete;
    expect(rows(element)).toBe(5);
    expect(element.isDirty()).toBe(false);
  });
  it('DATA-A08-F09 failure keeps changes and cancel restores the snapshot', async () => {
    const element = await make({
      batchEdit: true,
      batchSave: async () => {
        throw new Error('down');
      },
    });
    const errors = vi.fn();
    element.addEventListener('war-batch-save-error', errors);
    await edit(element, 2, 'Changed');
    element.deleteItems([0]);
    expect(await element.saveChanges()).toBe(false);
    expect(errors).toHaveBeenCalled();
    expect(element.isDirty()).toBe(true);
    await element.updateComplete;
    expect(q(element, '[part="batch-errors"]')).not.toBeNull();
    element.cancelChanges();
    await element.updateComplete;
    expect(element.isDirty()).toBe(false);
    expect((element.getItemByKey(2) as any).name).toBe('Item 2');
    expect(element.shadowRoot!.querySelector('[data-deleted]')).toBeNull();
  });
});
