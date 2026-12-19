import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-list-box.js';
import {
  createListBox,
  getRoot,
  getOptions,
} from './__fixtures__/list-box-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-list-box selection API', () => {
  it('renders one option per item with listbox semantics', async () => {
    const element = await createListBox({ label: 'Fruit' });
    expect(getOptions(element)).toHaveLength(4);
    expect(getRoot(element).querySelector('[role="listbox"]')).not.toBeNull();
  });

  it('selects one value at a time in single mode and fires change', async () => {
    const element = await createListBox();
    const changed = vi.fn();
    element.addEventListener('war-change', changed);
    element.select('apple');
    element.select('banana');
    expect(element.value).toEqual(['banana']);
    expect(changed).toHaveBeenCalled();
    expect(element.selectedItems).toHaveLength(1);
  });

  it('deselects, clears and inverts in multiple mode', async () => {
    const element = await createListBox({ multiple: true });
    element.select('apple');
    element.select('banana');
    element.deselect('apple');
    expect(element.value).toEqual(['banana']);
    element.invert();
    expect(element.value.sort()).toEqual(['apple', 'cherry', 'date']);
    element.clear();
    expect(element.value).toEqual([]);
    element.selectAll();
    expect(element.value).toHaveLength(4);
  });

  it('ignores selection while disabled or read only', async () => {
    const disabled = await createListBox({ disabled: true });
    disabled.select('apple');
    expect(disabled.value).toEqual([]);
    const readonly = await createListBox({ readOnly: true });
    readonly.select('apple');
    expect(readonly.value).toEqual([]);
  });

  it('selects by clicking an option and marks it aria-selected', async () => {
    const element = await createListBox();
    (getOptions(element)[1] as HTMLElement).click();
    await element.updateComplete;
    expect(element.value).toEqual(['banana']);
    expect(getOptions(element)[1]!.getAttribute('aria-selected')).toBe('true');
  });

  it('keeps allowDeselect behavior in single mode', async () => {
    const element = await createListBox({ allowDeselect: true });
    element.select('apple');
    (getOptions(element)[0] as HTMLElement).click();
    await element.updateComplete;
    expect(element.value).toEqual([]);
  });

  it('shows checkboxes and a select-all control', async () => {
    const element = await createListBox({
      multiple: true,
      checkboxes: true,
      selectAllControl: true,
    });
    expect(getRoot(element).querySelectorAll('.box').length).toBe(4);
  });

  it('reads selection from the value attribute', async () => {
    const element = await createListBox({}, { value: 'cherry' });
    expect(element.value).toEqual(['cherry']);
  });

  it('exposes object items with value and text fields', async () => {
    const element = await createListBox({
      items: [
        { id: 'a', label: 'Alpha' },
        { id: 'b', label: 'Beta' },
      ] as never,
      valueField: 'id',
      textField: 'label',
    });
    await element.updateComplete;
    element.select('b');
    expect(element.value).toEqual(['b']);
    expect(getRoot(element).textContent).toContain('Beta');
  });
});

describe('war-list-box items API', () => {
  it('adds, renames and removes items', async () => {
    const element = await createListBox();
    element.add('elder');
    expect(element.items).toContain('elder');
    element.removeItem('apple');
    expect(element.items).not.toContain('apple');
    const object = await createListBox({
      items: [{ value: 'a', text: 'Alpha' }] as never,
    });
    object.rename('a', 'Renamed');
    expect(object.entries[0]!.text).toBe('Renamed');
  });

  it('moves items up, down and to the ends, then undoes and redoes', async () => {
    const element = await createListBox();
    element.moveDown('apple');
    expect(element.items[1]).toBe('apple');
    element.moveUp('apple');
    expect(element.items[0]).toBe('apple');
    element.moveToBottom('apple');
    expect(element.items[3]).toBe('apple');
    expect(element.undo()).toBe(true);
    expect(element.items[0]).toBe('apple');
    expect(element.redo()).toBe(true);
    expect(element.items[3]).toBe('apple');
  });

  it('transfers all items to another list by element', async () => {
    const from = await createListBox();
    const to = await createListBox({ items: [] });
    from.transfer(to, true);
    expect(to.items).toHaveLength(4);
    expect(from.items).toHaveLength(0);
  });

  it('copies and pastes the selection as text', async () => {
    const element = await createListBox({ multiple: true });
    element.select('banana');
    element.select('date');
    const text = element.copySelection();
    expect(text).toBe('banana\ndate');
    element.clear();
    expect(element.pasteSelection(text)).toBe(2);
    expect(element.value).toEqual(['banana', 'date']);
  });

  it('saves and restores state', async () => {
    const element = await createListBox({ multiple: true });
    element.select('cherry');
    const state = element.getState();
    element.clear();
    element.setState(state);
    expect(element.value).toEqual(['cherry']);
    expect(element.activeIndex).toBeTypeOf('number');
  });

  it('reports diagnostics', async () => {
    const element = await createListBox();
    const info = element.diagnostics();
    expect(info.items).toBe(4);
    expect(info.renders).toBeGreaterThan(0);
  });
});
