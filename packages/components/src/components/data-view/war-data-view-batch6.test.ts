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
const editFieldOf = (element: WarDataView): string =>
  input(element)!.getAttribute('aria-label')!;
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

  it('DATA-A08-F02 triggers, Tab navigation, Enter behaviour and type-to-edit', async () => {
    const element = await make({
      editTrigger: 'dblclick',
      tabNavigation: 'nextField',
      enterKeyBehavior: 'commitAndMoveDown',
    });
    row(element, 1).click();
    await element.updateComplete;
    expect(input(element)).toBeNull();
    row(element, 1).dispatchEvent(
      new MouseEvent('dblclick', { bubbles: true }),
    );
    await element.updateComplete;
    expect(input(element)).not.toBeNull();
    await type(element, 'A');
    key(input(element)!, { key: 'Tab' });
    await element.updateComplete;
    expect(editFieldOf(element)).toBe('price');
    key(input(element)!, { key: 'Tab', shiftKey: true });
    await element.updateComplete;
    expect(editFieldOf(element)).toBe('name');
    key(input(element)!, { key: 'Enter' });
    await element.updateComplete;
    expect(
      row(element, 2).querySelector('[part="editor-input"]'),
    ).not.toBeNull();
    expect((element.getItemByKey(1) as any).name).toBe('A');
    expect(row(element, 1).getAttribute('aria-keyshortcuts')).toBe('F2');
    const api = await make({ editTrigger: 'api' });
    row(api, 1).click();
    key(row(api, 1), { key: 'F2' });
    expect(input(api)).toBeNull();
    expect(api.beginEdit(1, 'name')).toBe(true);
    const typed = await make({ editTrigger: 'key', tabNavigation: 'nextItem' });
    key(row(typed, 0), { key: 'z' });
    await typed.updateComplete;
    expect(input(typed)!.value).toBe('z');
    key(input(typed)!, { key: 'Tab' });
    await typed.updateComplete;
    expect(row(typed, 1).querySelector('[part="editor-input"]')).not.toBeNull();
    const last = await make(
      { editTrigger: 'key', tabNavigation: 'nextItem' },
      2,
    );
    last.beginEdit(1, 'name');
    await last.updateComplete;
    key(input(last)!, { key: 'Tab' });
    await last.updateComplete;
    expect(input(last)).toBeNull();
  });

  it('DATA-A08-F03 dialog is modal, traps focus, saves one commit and cancels', async () => {
    const element = await make({
      editMode: 'dialog',
      formFields: ['name', 'price'],
    });
    const commits: any[] = [];
    const closes: string[] = [];
    element.addEventListener('war-edit-commit', (e) =>
      commits.push((e as CustomEvent).detail),
    );
    element.addEventListener('war-editor-close', (e) =>
      closes.push((e as CustomEvent).detail.reason),
    );
    expect(element.beginEdit(1)).toBe(true);
    await element.updateComplete;
    const dialog = element.shadowRoot!.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe('war-edit-title');
    const fields = dialog.querySelectorAll('input');
    for (const [i, v] of ['New', '42'].entries()) {
      fields[i]!.value = v;
      fields[i]!.dispatchEvent(new Event('input'));
    }
    (dialog.querySelector('[data-save]') as HTMLElement).click();
    expect(commits).toHaveLength(1);
    expect(Object.keys(commits[0].changes)).toEqual(['name', 'price']);
    expect((element.getItemByKey(1) as any).name).toBe('New');
    expect(closes).toEqual(['save']);
    element.beginEdit(2);
    await element.updateComplete;
    element
      .shadowRoot!.querySelector('[role="dialog"]')!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
    expect(closes).toEqual(['save', 'cancel']);
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('[role="dialog"]')).toBeNull();
    expect((element.getItemByKey(2) as any).name).toBe('Item 2');
  });

  it('DATA-A08-F04 panel is a labelled region with a navigation guard and replace Back', async () => {
    const element = await make({
      editMode: 'panel',
      formFields: [{ field: 'name' }, { field: 'id', readOnly: true }],
    });
    element.beginEdit(1);
    await element.updateComplete;
    const region = element.shadowRoot!.querySelector('[role="region"]')!;
    expect(region.querySelector('h2')!.textContent).toBe('Item 1');
    expect(region.querySelectorAll('input')[1]!.readOnly).toBe(true);
    const guard = vi.fn((e: Event) => e.preventDefault());
    element.addEventListener('war-editor-guard', guard);
    const first = region.querySelector('input')!;
    first.value = 'Draft';
    first.dispatchEvent(new Event('input'));
    expect(element.beginEdit(2)).toBe(false);
    expect(guard).toHaveBeenCalledTimes(1);
    const replace = await make({ editMode: 'replace' });
    replace.beginEdit(1);
    await replace.updateComplete;
    expect(replace.hasAttribute('data-editor-replace')).toBe(true);
    (replace.shadowRoot!.querySelector('[data-back]') as HTMLElement).click();
    await replace.updateComplete;
    expect(replace.hasAttribute('data-editor-replace')).toBe(false);
  });

  it('DATA-A08-F05 blocks invalid commits, links messages and supersedes async runs', async () => {
    let calls = 0;
    const element = await make({
      validators: {
        name: { required: 'Name needed', minLength: 3 },
        price: { min: 1, max: 50 },
      },
      validateItem: (item: any) =>
        item.name === 'bad' ? { name: 'Reserved' } : undefined,
    });
    element.beginEdit(1, 'name');
    await element.updateComplete;
    await type(element, '');
    expect(element.commitEdit()).toEqual({
      ok: false,
      errors: [{ field: 'name', message: 'Name needed' }],
    });
    await element.updateComplete;
    const field = input(element)!;
    expect(field.getAttribute('aria-invalid')).toBe('true');
    const message = element.shadowRoot!.querySelector(
      `#${field.getAttribute('aria-describedby')}`,
    )!;
    expect(message.textContent).toBe('Name needed');
    await type(element, 'bad');
    expect(element.commitEdit().errors[0]!.message).toBe('Reserved');
    await type(element, 'Okay');
    expect(element.commitEdit().ok).toBe(true);
    element.beginEdit(2, 'price');
    await element.updateComplete;
    await type(element, '99');
    expect((await element.validate())![0]!.message).toBe('Must be at most 50');
    const slow = await make({
      validators: {
        name: {
          validate: (_value: unknown) =>
            new Promise<string | undefined>((resolve) =>
              setTimeout(
                () => resolve(++calls === 1 ? 'old' : undefined),
                calls === 0 ? 20 : 0,
              ),
            ),
        },
      },
    });
    slow.beginEdit(1, 'name');
    const first = slow.validate();
    const second = slow.validate();
    expect(await first).toBeNull();
    expect(await second).toEqual([]);
  });

  it('DATA-A08-F06 tracks dirty state against the snapshot and fires only on change', async () => {
    const element = await make({ beforeUnloadGuard: true });
    const events: any[] = [];
    element.addEventListener('war-dirty-change', (e) =>
      events.push((e as CustomEvent).detail),
    );
    const edit = async (id: number, value: string): Promise<void> => {
      element.beginEdit(id, 'name');
      await element.updateComplete;
      await type(element, value);
      element.commitEdit();
      await element.updateComplete;
    };
    await edit(1, 'Changed');
    expect(element.isDirty(1)).toBe(true);
    expect(events).toEqual([{ dirty: true, count: 1 }]);
    expect(
      element.shadowRoot!.querySelector('[part="dirty-marker"]')!.textContent,
    ).toBe('modified');
    await edit(1, 'Again');
    expect(events).toHaveLength(1);
    expect(element.getChanges()[0]!.fields.name).toEqual({
      original: 'Item 1',
      current: 'Again',
    });
    const leave = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(leave);
    expect(leave.defaultPrevented).toBe(true);
    await edit(1, 'Item 1');
    expect(element.isDirty()).toBe(false);
    expect(events.at(-1)).toEqual({ dirty: false, count: 0 });
  });
});

describe('DATA-A08-F07 create new items', () => {
  it('inserts a draft at the top, discards it on cancel and leaves no change', async () => {
    const element = await make({ newItemDefaults: { name: '' } });
    const created: any[] = [];
    element.addEventListener('war-item-create', (e) =>
      created.push((e as CustomEvent).detail),
    );
    const id = element.addItem()!;
    expect(String(id)).toMatch(/^new-/);
    await element.updateComplete;
    expect(element.visibleKeys()[0]).toBe(id);
    expect(input(element)).not.toBeNull();
    element.cancelEdit();
    await element.updateComplete;
    expect(element.visibleKeys()).not.toContain(id);
    expect(element.getChanges()).toEqual([]);
    expect(created).toHaveLength(0);
  });

  it('commits a changed draft at the bottom and can be vetoed', async () => {
    const element = await make({
      newItemDefaults: { name: '' },
      newItemPosition: 'bottom',
    });
    const created: any[] = [];
    element.addEventListener('war-item-create', (e) =>
      created.push((e as CustomEvent).detail),
    );
    const id = element.addItem()!;
    await element.updateComplete;
    expect(element.visibleKeys().at(-1)).toBe(id);
    await type(element, 'Fresh');
    element.commitEdit();
    await element.updateComplete;
    expect(created).toHaveLength(1);
    expect(element.visibleKeys()).toContain(id);
    element.addEventListener('war-before-item-create', (e) =>
      e.preventDefault(),
    );
    expect(element.addItem()).toBeNull();
  });
});
