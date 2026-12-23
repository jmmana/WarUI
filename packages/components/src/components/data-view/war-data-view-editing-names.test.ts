/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';

async function make(editing: Record<string, unknown>, extra: Record<string, unknown> = {}): Promise<any> {
  // happy-dom cannot read the focus of a second list once the first one took it.
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element: any = document.createElement('war-data-view');
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    data: Array.from({ length: 4 }, (_, id) => ({ id, name: `Item ${id}`, price: id })),
    editing: { editableFields: ['name', 'price'], ...editing },
    ...extra,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.shadowRoot.querySelectorAll('[data-war-row]')).toHaveLength(4), {
    timeout: 5000,
  });
  return element;
}

const q = (element: any, selector: string): any => element.shadowRoot.querySelector(selector);
const type = (element: any, value: string): void => {
  const input = q(element, '[part="editor-input"]');
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('editing under the names of the issue', () => {
  it('opens popup as a dialog with its title and backdrop, and closes it', async () => {
    const element = await make({
      editMode: 'popup',
      popupTitle: 'Edit {name}',
      popupEditorOptions: { width: 'sm', closeOnBackdrop: true },
    });
    const opened = vi.fn();
    element.addEventListener('war-editor-open', opened);
    expect(element.openEditor(1)).toBe(true);
    await element.updateComplete;
    expect(q(element, '[role="dialog"] h2').textContent).toBe('Edit Item 1');
    expect(opened).toHaveBeenCalledTimes(1);
    q(element, '[part="editor-backdrop"]').click();
    await element.updateComplete;
    expect(q(element, '[role="dialog"]')).toBeNull();
    element.openEditor(2);
    element.closeEditor();
    await element.updateComplete;
    expect(q(element, '[role="dialog"]')).toBeNull();
  });

  it('docks the form where asked, in two columns', async () => {
    const element = await make({ formEditorPosition: 'right', formLayout: 'two-column' });
    element.openEditor(0);
    await element.updateComplete;
    const form = q(element, '[part="edit-form"]');
    expect(form.getAttribute('role')).toBe('region');
    expect(form.getAttribute('style')).toContain('grid-template-columns');
    expect(form.getAttribute('style')).toContain('position:absolute');
  });

  it('uses the validation texts, says when errors change and waits for the async check', async () => {
    const answers: ((text: string | undefined) => void)[] = [];
    const element = await make({
      validators: { name: { minLength: 3 } },
      validationMessages: { minLength: 'Too short, needs {minLength}' },
      asyncValidator: () => new Promise<string | undefined>((resolve) => answers.push(resolve)),
    });
    const changed: unknown[] = [];
    element.addEventListener('war-validation-change', (event: CustomEvent) => changed.push(event.detail.errors));
    element.beginEdit(1, 'name');
    await element.updateComplete;
    type(element, 'a');
    expect(element.commitEdit().errors[0].message).toBe('Too short, needs 3');
    type(element, 'Taken');
    expect(element.commitEdit().ok).toBe(false);
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    answers[0]!('Name taken');
    await vi.waitFor(() => expect(changed.at(-1)).toEqual([{ field: 'name', message: 'Name taken' }]));
    expect(element.getItemByKey(1).name).toBe('Item 1');
    type(element, 'Free');
    element.commitEdit();
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    answers[1]!(undefined);
    await vi.waitFor(() => expect(element.getItemByKey(1).name).toBe('Free'));
  });

  it('resets one item, and can leave changes unmarked or untracked', async () => {
    const element = await make({});
    element.beginEdit(1, 'name');
    await element.updateComplete;
    type(element, 'Changed');
    element.commitEdit();
    await element.updateComplete;
    expect(element.isDirty(1)).toBe(true);
    expect(element.resetItem(1)).toBe(true);
    expect(element.getItemByKey(1).name).toBe('Item 1');
    expect(element.isDirty()).toBe(false);
    const silent = await make({ trackChanges: false });
    silent.beginEdit(1, 'name');
    await silent.updateComplete;
    type(silent, 'Changed');
    silent.commitEdit();
    expect(silent.getChanges()).toEqual([]);
  });

  it('keeps a filtered new item while it is edited, then says it is hidden', async () => {
    const element = await make({}, { searchable: true });
    element.searchText = 'Item';
    await element.updateComplete;
    const hidden = vi.fn();
    element.addEventListener('war-item-hidden', hidden);
    const key = element.addItem();
    await element.updateComplete;
    expect(element.visibleKeys()).toContain(key);
    type(element, 'zzz');
    element.commitEdit();
    await vi.waitFor(() => expect(hidden).toHaveBeenCalledTimes(1));
    expect(element.visibleKeys()).not.toContain(key);
  });

  it('takes dataAdapter and optimisticUpdates as the other names', async () => {
    const element = await make({});
    element.optimisticUpdates = true;
    expect(element.optimistic).toBe(true);
    const adapter = { load: () => Promise.resolve({ items: [] }) };
    element.dataAdapter = adapter;
    expect(element.dataProvider).toBe(adapter);
  });
});
