import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

type Item = { id: string | number; name: string; due?: Date };

async function make(editing: Record<string, unknown>, extra: Record<string, unknown> = {}): Promise<WarDataView> {
  // happy-dom cannot read the focus of a second list once the first one took it.
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    data: Array.from({ length: 4 }, (_, id) => ({ id, name: `Item ${id}`, due: new Date(2026, 0, 1) })),
    editing: { editableFields: ['name'], ...editing },
    ...extra,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.shadowRoot!.querySelectorAll('[data-war-row]').length).toBeGreaterThan(0), { timeout: 5000 });
  return element;
}

const q = <T extends HTMLElement = HTMLElement>(element: WarDataView, selector: string) =>
  element.shadowRoot!.querySelector<T>(selector);
const type = (element: WarDataView, selector: string, value: string): void => {
  const input = q<HTMLInputElement>(element, selector)!;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};
const item = (element: WarDataView, id: number) => element.getItemByKey(id) as Item;

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('editing against the whole list of the specification', () => {
  it('holds the commit for a promise from validators and aborts the superseded check', async () => {
    const answers: ((text: string | undefined) => void)[] = [];
    const signals: AbortSignal[] = [];
    const validate = (_: unknown, __: unknown, signal?: AbortSignal) => {
      signals.push(signal!);
      return new Promise<string | undefined>((resolve) => answers.push(resolve));
    };
    const element = await make({ validators: { name: { validate } } });
    element.beginEdit(1, 'name');
    await element.updateComplete;
    type(element, '[part="editor-input"]', 'Taken');
    expect(element.commitEdit().ok).toBe(false);
    expect(item(element, 1).name).toBe('Item 1');
    answers.at(-1)!('Name is taken');
    await vi.waitFor(() => expect(q(element, '[part="editor-error"]')?.textContent?.trim()).toBe('Name is taken'));
    expect(signals[0]!.aborted).toBe(true);
    type(element, '[part="editor-input"]', 'Free');
    element.commitEdit();
    answers.at(-1)!(undefined);
    await vi.waitFor(() => expect(item(element, 1).name).toBe('Free'));
  });

  it('commits at once when a JavaScript validator returns null, in a cell and in the form', async () => {
    const editing = { validators: { name: { validate: (() => null) as never } } };
    const cell = await make(editing);
    cell.beginEdit(1, 'name');
    await cell.updateComplete;
    type(cell, '[part="editor-input"]', 'Cell');
    expect(cell.commitEdit().ok).toBe(true);
    expect(item(cell, 1).name).toBe('Cell');
    document.body.replaceChildren();

    const form = await make({ ...editing, editMode: 'popup' });
    form.openEditor(1);
    await form.updateComplete;
    type(form, '[part="edit-form"] input', 'Form');
    q(form, '[data-save]')!.click();
    expect(item(form, 1).name).toBe('Form');
  });

  it('commits a synchronous field at once right after a field that answered later', async () => {
    const element = await make({
      editableFields: ['name', 'code'],
      validators: {
        name: { validate: () => Promise.resolve(undefined) },
        code: { validate: () => undefined },
      },
    });
    element.beginEdit(1, 'name');
    await element.updateComplete;
    type(element, '[part="editor-input"]', 'Later');
    expect(element.commitEdit().ok).toBe(false);
    await vi.waitFor(() => expect(item(element, 1).name).toBe('Later'));
    element.beginEdit(2, 'code');
    await element.updateComplete;
    type(element, '[part="editor-input"]', 'Now');
    expect(element.commitEdit().ok).toBe(true);
    expect((item(element, 2) as Item & { code?: string }).code).toBe('Now');
  });

  it('holds a batch save for promise rules and for asyncValidator', async () => {
    let isTaken = false;
    const late = () => Promise.resolve(isTaken ? 'Taken meanwhile' : undefined);
    for (const rules of [{ validators: { name: { validate: late } } }, { asyncValidator: late }]) {
      isTaken = false;
      const batchSave = vi.fn();
      const element = await make({ ...rules, batchEdit: true, batchSave });
      element.beginEdit(1, 'name');
      await element.updateComplete;
      type(element, '[part="editor-input"]', 'Renamed');
      element.commitEdit();
      await vi.waitFor(() => expect(item(element, 1).name).toBe('Renamed'));
      isTaken = true;
      expect(await element.saveChanges()).toBe(false);
      expect(batchSave).not.toHaveBeenCalled();
      isTaken = false;
      expect(await element.saveChanges()).toBe(true);
      expect(batchSave).toHaveBeenCalledTimes(1);
      document.body.replaceChildren();
    }
  });

  it('calls each rule once per item in a save, with Save all off while it checks', async () => {
    const answers: (() => void)[] = [];
    let isLate = false;
    const validate = vi.fn(() => (isLate ? new Promise<undefined>((resolve) => answers.push(() => resolve(undefined))) : undefined));
    const batchSave = vi.fn();
    const element = await make({ validators: { name: { validate } }, batchEdit: true, batchSave });
    for (const id of [1, 2]) {
      element.beginEdit(id, 'name');
      await element.updateComplete;
      type(element, '[part="editor-input"]', `Renamed ${id}`);
      element.commitEdit();
    }
    validate.mockClear();
    isLate = true;
    const saved = element.saveChanges();
    await element.updateComplete;
    expect(validate).toHaveBeenCalledTimes(2);
    expect(q<HTMLButtonElement>(element, '[part="batch-save"]')!.disabled).toBe(true);
    expect(element.getAttribute('aria-busy')).toBe('true');
    answers.forEach((answer) => answer());
    expect(await saved).toBe(true);
    expect(validate).toHaveBeenCalledTimes(2);
    expect(batchSave).toHaveBeenCalledTimes(1);
  });

  it('sends nothing when an item is deleted while the save checks', async () => {
    const answers: (() => void)[] = [];
    let isLate = false;
    const validate = () => (isLate ? new Promise<undefined>((resolve) => answers.push(() => resolve(undefined))) : undefined);
    const batchSave = vi.fn();
    const element = await make({ validators: { name: { validate } }, batchEdit: true, batchSave });
    element.beginEdit(1, 'name');
    await element.updateComplete;
    type(element, '[part="editor-input"]', 'Renamed');
    element.commitEdit();
    isLate = true;
    const saved = element.saveChanges();
    element.deleteItems([3]);
    answers.forEach((answer) => answer());
    expect(await saved).toBe(false);
    expect(batchSave).not.toHaveBeenCalled();
    await element.updateComplete;
    expect(q<HTMLButtonElement>(element, '[part="batch-save"]')!.disabled).toBe(false);
    expect(element.hasAttribute('aria-busy')).toBe(false);
  });

  it('fires war-before-batch-save in the same turn with synchronous rules', async () => {
    const element = await make({ validators: { name: { validate: () => undefined } }, batchEdit: true });
    element.beginEdit(1, 'name');
    await element.updateComplete;
    type(element, '[part="editor-input"]', 'Renamed');
    element.commitEdit();
    const before = vi.fn();
    element.addEventListener('war-before-batch-save', before);
    void element.saveChanges();
    expect(before).toHaveBeenCalledTimes(1);
  });

  it('answers the flat selection and tells when the selection code is here', async () => {
    const element = await make({}, { selectionMode: 'multi' });
    await element.loadSelection();
    expect(element.selectKeys([1, 2])).toBe(2);
    expect(element.getSelection({ flat: true })).toEqual([1, 2]);
    expect(element.getSelection()?.ids).toEqual([1, 2]);
  });

  it('tells a cursor loader the direction in the words of the specification too', async () => {
    const loadCursor = vi.fn(() => Promise.resolve({ items: [{ id: 9, name: 'More' }], nextCursor: null }));
    const element = document.createElement('war-data-view') as WarDataView;
    Object.assign(element, { keyField: 'id', fieldMap: { title: 'name' }, paging: { mode: 'infinite', loadCursor } });
    document.body.append(element);
    await vi.waitFor(() => expect(loadCursor).toHaveBeenCalled(), { timeout: 5000 });
    expect((loadCursor.mock.calls[0] as unknown[])[0]).toMatchObject({ direction: 'forward', towards: 'after' });
  });

  it('counts an equal date as no change only with compareByValue', async () => {
    for (const compareByValue of [false, true]) {
      const element = await make({
        compareByValue,
        editMode: 'dialog',
        editorTemplate: ({ draft, save }: { draft: Item; save: () => void }) => {
          draft.due = new Date(2026, 0, 1);
          queueMicrotask(save);
          return 'x';
        },
        formFields: ['due'],
      });
      const committed = vi.fn<(event: CustomEvent<{ changed: boolean }>) => void>();
      element.addEventListener('war-edit-commit', committed as never);
      element.openEditor(0);
      await vi.waitFor(() => expect(committed).toHaveBeenCalled());
      expect(committed.mock.calls[0]![0].detail.changed).toBe(!compareByValue);
      element.remove();
    }
  });

  it('asks before a changed popup is cancelled, only with confirmDiscard', async () => {
    const element = await make({ editMode: 'popup', confirmDiscard: true });
    element.openEditor(1);
    await element.updateComplete;
    type(element, '[part="edit-form"] input', 'Changed');
    q(element, '[data-cancel]')!.click();
    await element.updateComplete;
    expect(q(element, '[part="editor-discard"]')).not.toBeNull();
    q(element, '[data-keep]')!.click();
    await element.updateComplete;
    expect(q(element, '[part="editor-discard"]')).toBeNull();
    q(element, '[data-cancel]')!.click();
    await element.updateComplete;
    q(element, '[data-discard]')!.click();
    await element.updateComplete;
    expect(q(element, '[part="edit-form"]')).toBeNull();
    expect(item(element, 1).name).toBe('Item 1');
  });

  it('says that a form panel cannot edit several items and leads back to the list', async () => {
    const element = await make({ editMode: 'form' }, { selectedKeys: [1, 2] });
    element.openEditor(1);
    await element.updateComplete;
    expect(q(element, '[part="editor-multi"]')).not.toBeNull();
    expect(q(element, '[part="edit-form"] input')).toBeNull();
    expect(q(element, '[data-to-list]')).not.toBeNull();
  });

  it('turns to the page of a new item', async () => {
    const element = await make({ newItemPosition: 'bottom' }, { paging: { pageSize: 2 } });
    const key = element.addItem({ name: 'New' });
    expect(key).not.toBeNull();
    await vi.waitFor(() => expect(q(element, `[data-war-row][data-key="${String(key)}"] input`)).not.toBeNull());
    expect(element.getPageInfo()!.page).toBe(3);
  });

  it('opens the field of an entry of the batch error summary', async () => {
    const element = await make({ batchEdit: true, validators: { name: { minLength: 9 } } });
    element.beginEdit(1, 'name');
    await element.updateComplete;
    type(element, '[part="editor-input"]', 'Long enough name');
    element.commitEdit();
    element.editing = { ...element.editing!, validators: { name: { minLength: 30 } } };
    expect(await element.saveChanges()).toBe(false);
    await element.updateComplete;
    element.cancelEdit();
    q(element, '[part="batch-errors"] button')!.click();
    await element.updateComplete;
    expect(q(element, '[part="editor-input"]')).not.toBeNull();
  });

  it('picks the target of the transfer key with three views, only when asked', async () => {
    const make3 = async (chooseTransferTarget: boolean) => {
      const views: WarDataView[] = [];
      for (const name of ['a', 'b', 'c'])
        views.push(
          await make({}, { id: name, reorderable: true, reorderOptions: { dragGroup: `g${String(chooseTransferTarget)}`, viewName: name, chooseTransferTarget } }),
        );
      return views;
    };
    for (const choose of [false, true]) {
      const [a, b, c] = await make3(choose);
      const moved: string[] = [];
      for (const view of [b!, c!]) view.addEventListener('war-item-receive', () => moved.push(view.id));
      const row = q(a!, '[data-war-row][data-key="0"]')!;
      const press = (shiftKey: boolean) =>
        row.dispatchEvent(new KeyboardEvent('keydown', { key: shiftKey ? 'M' : 'm', shiftKey, bubbles: true, composed: true }));
      if (choose) {
        press(true);
        expect(moved).toEqual([]);
        // The other views already hold the same ids.
        c!.reorderOptions = { ...c!.reorderOptions, allowDuplicates: true };
        press(false);
        expect(moved).toEqual(['c']);
      } else {
        b!.reorderOptions = { ...b!.reorderOptions, allowDuplicates: true };
        press(true);
        expect(moved).toEqual(['b']);
      }
      document.body.replaceChildren();
    }
  });
});
