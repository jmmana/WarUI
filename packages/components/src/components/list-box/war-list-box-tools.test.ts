import { afterEach, describe, expect, it } from 'vitest';
import './war-list-box.js';
import type { WarListBox } from './war-list-box.js';

async function mount(props: Partial<WarListBox> = {}) {
  const element = document.createElement('war-list-box') as WarListBox;
  element.items = ['apple', 'banana', 'cherry'];
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const root = (element: WarListBox) => element.shadowRoot!;
const buttons = (element: WarListBox) =>
  Array.from(root(element).querySelectorAll<HTMLButtonElement>('button'));

afterEach(() => document.body.replaceChildren());

describe('war-list-box tools and editing', () => {
  it('shows select-all, clear and invert buttons in multiple mode', async () => {
    const element = await mount({ multiple: true, selectAllControl: true });
    expect(buttons(element).length).toBeGreaterThanOrEqual(3);
    buttons(element)[0]!.click();
    await element.updateComplete;
    expect(element.value).toHaveLength(3);
    buttons(element)[1]!.click();
    expect(element.value).toHaveLength(0);
    buttons(element)[2]!.click();
    expect(element.value).toHaveLength(3);
  });

  it('filters while typing in the search box', async () => {
    const element = await mount({ searchable: true });
    const input = root(element).querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'ch';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await element.updateComplete;
    expect(element.shown.map((e) => e.value)).toEqual(['cherry']);
  });

  it('creates an item from a query that has no match', async () => {
    const element = await mount({ searchable: true, creatable: true });
    await element.search('kiwi');
    await element.updateComplete;
    const create = buttons(element).find((b) => b.textContent!.includes('kiwi'))!;
    create.click();
    await element.updateComplete;
    expect(element.entries.map((e) => e.value)).toContain('kiwi');
    expect(element.value).toEqual(['kiwi']);
  });

  it('edits an option text in place on double click', async () => {
    const element = await mount({
      items: [{ value: 'a', text: 'Alpha' }] as never,
      editable: true,
      editOnDoubleClick: true,
    });
    root(element)
      .querySelector('[role="option"]')!
      .dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await element.updateComplete;
    const editor = root(element).querySelector<HTMLInputElement>('.editor');
    expect(editor).not.toBeNull();
    editor!.value = 'Omega';
    editor!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    editor!.dispatchEvent(new Event('blur'));
    await element.updateComplete;
    expect(element.entries[0]!.text).toBe('Omega');
  });

  it('shows a checklist progress bar', async () => {
    const element = await mount({
      preset: 'checklist',
      items: [{ value: 'a', text: 'A' }, { value: 'b', text: 'B' }] as never,
    });
    element.toggleChecked('a');
    await element.updateComplete;
    expect(root(element).querySelector('progress')).not.toBeNull();
  });

  it('marks every activity row read', async () => {
    const element = await mount({
      preset: 'activity',
      items: [{ value: 'a', text: 'A' }] as never,
    });
    buttons(element)[0]!.click();
    await element.updateComplete;
    expect(element.items[0]).toMatchObject({ read: true });
  });

  it('opens a context menu of actions on right click', async () => {
    const element = await mount({
      actions: [{ id: 'del', label: 'Delete' }] as never,
    });
    root(element)
      .querySelector('[role="option"]')!
      .dispatchEvent(new Event('contextmenu', { bubbles: true, cancelable: true }));
    await element.updateComplete;
    expect(root(element).querySelector('[role="menu"]')).not.toBeNull();
    expect(element.value).toHaveLength(1);
  });

  it('marks options draggable when reorderable', async () => {
    const element = await mount({ reorderable: true });
    expect(root(element).querySelector('[role="option"]')!.getAttribute('draggable')).toBe('true');
    const locked = await mount({ reorderable: true, disabled: true });
    expect(root(locked).querySelector('[role="option"]')!.hasAttribute('draggable')).toBe(false);
  });

  it('activates the hovered option when hoverActivates is set', async () => {
    const element = await mount({ hoverActivates: true });
    root(element)
      .querySelectorAll('[role="option"]')[2]!
      .dispatchEvent(new Event('pointerenter', { bubbles: true }));
    await element.updateComplete;
    expect(element.activeIndex).toBe(2);
  });
});
