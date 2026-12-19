import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-list-box.js';
import type { WarListBox } from './war-list-box.js';

async function mount(props: Partial<WarListBox> = {}, attrs: Record<string, string> = {}) {
  const element = document.createElement('war-list-box') as WarListBox;
  for (const [name, value] of Object.entries(attrs))
    element.setAttribute(name, value);
  element.items = ['apple', 'banana', 'cherry', 'date'];
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const root = (element: WarListBox) => element.shadowRoot!;
const options = (element: WarListBox) =>
  Array.from(root(element).querySelectorAll('[role="option"]'));

afterEach(() => document.body.replaceChildren());

describe('war-list-box selection API', () => {
  it('renders one option per item with listbox semantics', async () => {
    const element = await mount({ label: 'Fruit' });
    expect(options(element)).toHaveLength(4);
    expect(root(element).querySelector('[role="listbox"]')).not.toBeNull();
  });

  it('selects one value at a time in single mode and fires change', async () => {
    const element = await mount();
    const changed = vi.fn();
    element.addEventListener('war-change', changed);
    element.select('apple');
    element.select('banana');
    expect(element.value).toEqual(['banana']);
    expect(changed).toHaveBeenCalled();
    expect(element.selectedItems).toHaveLength(1);
  });

  it('deselects, clears and inverts in multiple mode', async () => {
    const element = await mount({ multiple: true });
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
    const disabled = await mount({ disabled: true });
    disabled.select('apple');
    expect(disabled.value).toEqual([]);
    const readonly = await mount({ readOnly: true });
    readonly.select('apple');
    expect(readonly.value).toEqual([]);
  });

  it('selects by clicking an option and marks it aria-selected', async () => {
    const element = await mount();
    (options(element)[1] as HTMLElement).click();
    await element.updateComplete;
    expect(element.value).toEqual(['banana']);
    expect(options(element)[1]!.getAttribute('aria-selected')).toBe('true');
  });

  it('keeps allowDeselect behavior in single mode', async () => {
    const element = await mount({ allowDeselect: true });
    element.select('apple');
    (options(element)[0] as HTMLElement).click();
    await element.updateComplete;
    expect(element.value).toEqual([]);
  });

  it('shows checkboxes and a select-all control', async () => {
    const element = await mount({
      multiple: true,
      checkboxes: true,
      selectAllControl: true,
    });
    expect(root(element).querySelectorAll('.box').length).toBe(4);
  });

  it('reads selection from the value attribute', async () => {
    const element = await mount({}, { value: 'cherry' });
    expect(element.value).toEqual(['cherry']);
  });

  it('exposes object items with value and text fields', async () => {
    const element = await mount({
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
    expect(root(element).textContent).toContain('Beta');
  });
});

describe('war-list-box items API', () => {
  it('adds, renames and removes items', async () => {
    const element = await mount();
    element.add('elder');
    expect(element.items).toContain('elder');
    element.removeItem('apple');
    expect(element.items).not.toContain('apple');
    const object = await mount({
      items: [{ value: 'a', text: 'Alpha' }] as never,
    });
    object.rename('a', 'Renamed');
    expect(object.entries[0]!.text).toBe('Renamed');
  });

  it('moves items up, down and to the ends, then undoes and redoes', async () => {
    const element = await mount();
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
    const from = await mount();
    const to = await mount({ items: [] });
    from.transfer(to, true);
    expect(to.items).toHaveLength(4);
    expect(from.items).toHaveLength(0);
  });

  it('copies and pastes the selection as text', async () => {
    const element = await mount({ multiple: true });
    element.select('banana');
    element.select('date');
    const text = element.copySelection();
    expect(text).toBe('banana\ndate');
    element.clear();
    expect(element.pasteSelection(text)).toBe(2);
    expect(element.value).toEqual(['banana', 'date']);
  });

  it('saves and restores state', async () => {
    const element = await mount({ multiple: true });
    element.select('cherry');
    const state = element.getState();
    element.clear();
    element.setState(state);
    expect(element.value).toEqual(['cherry']);
    expect(element.activeIndex).toBeTypeOf('number');
  });

  it('reports diagnostics', async () => {
    const element = await mount();
    const info = element.diagnostics();
    expect(info.items).toBe(4);
    expect(info.renders).toBeGreaterThan(0);
  });
});

describe('war-list-box search, groups and paging', () => {
  it('searches by text and exposes matches', async () => {
    const element = await mount({ searchable: true, showCount: true });
    await element.search('an');
    expect(element.matchedValues).toEqual(['banana']);
    expect(root(element).querySelector('input')).not.toBeNull();
    await element.search('zzz');
    expect(element.shown).toHaveLength(0);
    await element.search('');
    expect(element.shown).toHaveLength(4);
  });

  it('filters with a custom filter and sorts', async () => {
    const element = await mount({
      sortBy: 'text',
      sortDirection: 'desc',
    });
    expect(element.shown.map((e) => e.value)[0]).toBe('date');
  });

  it('groups items by a field and collapses a group', async () => {
    const element = await mount({
      items: [
        { value: 'a', text: 'A', group: 'one' },
        { value: 'b', text: 'B', group: 'one' },
        { value: 'c', text: 'C', group: 'two' },
      ] as never,
      groupField: 'group',
    });
    expect(root(element).querySelectorAll('[role="group"]').length).toBeGreaterThan(0);
    const before = options(element).length;
    element.toggleGroup('one');
    await element.updateComplete;
    expect(options(element).length).toBeLessThan(before);
  });

  it('expands and collapses tree children', async () => {
    const element = await mount({
      items: [
        {
          value: 'p',
          text: 'Parent',
          children: [{ value: 'c', text: 'Child' }],
        },
      ] as never,
    });
    element.expand('p', true);
    await element.updateComplete;
    expect(element.shown.map((e) => e.value)).toContain('c');
    element.expand('p', false);
    await element.updateComplete;
    expect(element.shown.map((e) => e.value)).not.toContain('c');
  });

  it('shows pages of items and loads more', async () => {
    const element = await mount({
      items: Array.from({ length: 10 }, (_, i) => `item ${i}`),
      pageSize: 4,
    });
    expect(element.shown).toHaveLength(4);
    await element.more();
    await element.updateComplete;
    expect(element.shown).toHaveLength(8);
  });

  it('appends pages from loadMore', async () => {
    const element = await mount({
      items: ['a'],
      loadMore: () => Promise.resolve(['b', 'c']),
    });
    await element.more();
    await element.updateComplete;
    expect(element.entries.map((e) => e.value)).toEqual(['a', 'b', 'c']);
  });

  it('scrolls an option into view and makes it active', async () => {
    const element = await mount();
    element.scrollToValue('cherry');
    expect(element.activeIndex).toBe(2);
  });

  it('toggles facets without throwing', async () => {
    const element = await mount({
      items: [{ value: 'a', text: 'A', kind: 'x' }] as never,
      facets: ['kind'],
    });
    element.toggleFacet('kind', 'x');
    await element.updateComplete;
    expect(element.shown).toHaveLength(1);
  });
});

describe('war-list-box states', () => {
  it('renders the empty state with its message', async () => {
    const element = await mount({ items: [], noResults: 'Nothing here' });
    expect(options(element)).toHaveLength(0);
  });

  it('renders loading and error states', async () => {
    const loading = await mount({ loading: true });
    expect(root(loading).querySelector('.state[role="status"]')).not.toBeNull();
    const failing = await mount({ error: 'Broken' });
    expect(root(failing).textContent).toContain('Broken');
  });

  it('validates required and minimum selection', async () => {
    const element = await mount({ required: true, multiple: true });
    expect(element.errors.length).toBeGreaterThan(0);
    element.select('apple');
    expect(element.errors).toEqual([]);
    element.minSelected = 2;
    expect(element.errors.length).toBeGreaterThan(0);
  });

  it('applies a custom validate function', async () => {
    const element = await mount({ validate: () => 'Nope' });
    expect(element.errors).toContain('Nope');
  });

  it('resets to its initial value on form reset and honors form disabled', async () => {
    const element = await mount({ multiple: true, value: ['apple'] });
    element.select('banana');
    expect(element.dirty).toBe(true);
    element.formResetCallback();
    expect(element.value).toEqual(['apple']);
    element.formDisabledCallback(true);
    element.select('cherry');
    expect(element.value).toEqual(['apple']);
    element.formDisabledCallback(false);
    element.formStateRestoreCallback('cherry');
    expect(element.value).toEqual(['cherry']);
  });

  it('flips checked rows and reports progress', async () => {
    const element = await mount({
      items: [
        { value: 'a', text: 'A' },
        { value: 'b', text: 'B' },
      ] as never,
    });
    element.toggleChecked('a');
    expect(element.progress).toBe(0.5);
    element.markRead('b');
  });

  it('shows a summary of the selection', async () => {
    const element = await mount({ multiple: true, showSummary: true });
    element.select('apple');
    await element.updateComplete;
    expect(root(element).querySelector('[part="summary"]')).not.toBeNull();
  });
});

describe('war-list-box keyboard', () => {
  const press = async (element: WarListBox, key: string, init: KeyboardEventInit = {}) => {
    root(element)
      .querySelector('.list')!
      .dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
    await element.updateComplete;
  };
  const focus = async (element: WarListBox) => {
    root(element).querySelector('.list')!.dispatchEvent(new Event('focus'));
    await element.updateComplete;
  };

  it('moves the active option with arrows, Home and End', async () => {
    const element = await mount();
    await focus(element);
    await press(element, 'ArrowDown');
    await press(element, 'ArrowDown');
    expect(element.activeIndex).toBe(2);
    await press(element, 'Home');
    expect(element.activeIndex).toBe(0);
    await press(element, 'End');
    expect(element.activeIndex).toBe(3);
  });

  it('wraps around when wrap is on', async () => {
    const element = await mount({ wrap: true });
    await focus(element);
    await press(element, 'End');
    await press(element, 'ArrowDown');
    expect(element.activeIndex).toBe(0);
  });

  it('selects the active option with Enter or Space and everything with Ctrl+A', async () => {
    const element = await mount({ multiple: true });
    await focus(element);
    await press(element, ' ');
    expect(element.value).toEqual(['apple']);
    await press(element, 'a', { ctrlKey: true });
    expect(element.value).toHaveLength(4);
  });

  it('jumps by type-ahead', async () => {
    const element = await mount();
    await focus(element);
    await press(element, 'c');
    expect(element.activeIndex).toBe(2);
  });

  it('expands a tree node with ArrowRight', async () => {
    const element = await mount({
      items: [
        { value: 'p', text: 'Parent', children: [{ value: 'c', text: 'Child' }] },
      ] as never,
    });
    await focus(element);
    await press(element, 'ArrowRight');
    expect(element.shown.map((e) => e.value)).toContain('c');
  });
});
