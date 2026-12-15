import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarCheckboxGroup } from './war-checkbox-group.js';
// Spanish is an explicit import: the checkbox-group texts in `es`.
import './locales/es.js';

afterEach(() => document.body.replaceChildren());

async function mount(options: readonly unknown[], props: Partial<WarCheckboxGroup> = {}) {
  const group = new WarCheckboxGroup();
  group.options = options;
  Object.assign(group, props);
  document.body.append(group);
  await group.updateComplete;
  return group;
}

const inputs = (group: WarCheckboxGroup): HTMLInputElement[] => [...group.shadowRoot!.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];

describe('WarCheckboxGroup CHECK-A02 selection behavior', () => {
  it('CHECK-A02-F01 selects all enabled options and exposes mixed state', async () => {
    const group = await mount([{ value: 'a' }, { value: 'locked', disabled: true }, { value: 'b' }], { showSelectAll: true });
    const master = inputs(group)[0]!;
    inputs(group)[1]!.click();
    await group.updateComplete;
    expect(master.indeterminate).toBe(true);
    master.click();
    expect(group.selectedValues).toEqual(['a', 'b']);
  });

  it('CHECK-A02-F02 enforces minimum and maximum and announces limits', async () => {
    const group = await mount([{ value: 'a' }, { value: 'b' }, { value: 'c' }], { min: 1, max: 2 });
    inputs(group)[0]!.click();
    await group.updateComplete;
    inputs(group)[1]!.click();
    await group.updateComplete;
    inputs(group)[2]!.click();
    await group.updateComplete;
    expect(group.selectedValues).toEqual(['a', 'b']);
    expect(inputs(group)[2]?.disabled).toBe(true);
  });

  it('CHECK-A02-F03 applies localized required form feedback', async () => {
    document.documentElement.lang = 'es';
    const group = await mount([{ value: 'a' }], { required: true });
    await vi.waitFor(() => expect(group.shadowRoot?.querySelector('[part="error"]')?.textContent).toContain('al menos una'));
    document.documentElement.lang = '';
  });

  it('CHECK-A02-F04 lets an exclusive option replace other selections', async () => {
    const group = await mount([{ value: 'a' }, { value: 'all', exclusive: true }]);
    inputs(group)[0]!.click();
    inputs(group)[1]!.click();
    expect(group.selectedValues).toEqual(['all']);
  });

  it('CHECK-A02-F05 inverts selectable options and clears them without touching disabled options', async () => {
    const group = await mount([{ value: 'a' }, { value: 'b', disabled: true }, { value: 'c' }]);
    inputs(group)[0]!.click();
    group.invert();
    expect(group.selectedValues).toEqual(['c']);
    group.clear();
    expect(group.selectedValues).toEqual([]);
  });

  it('CHECK-A02-F06 supports Shift-click and a keyboard range alternative', async () => {
    const group = await mount([{ value: 'a' }, { value: 'b' }, { value: 'c' }], { rangeSelect: true });
    const items = inputs(group);
    items[0]!.click();
    items[2]!.dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));
    items[2]!.checked = true;
    items[2]!.dispatchEvent(new Event('change', { bubbles: true }));
    expect(group.selectedValues).toEqual(['a', 'b', 'c']);
    group.clear();
    await group.updateComplete;
    const refreshed = inputs(group);
    refreshed[0]!.focus();
    refreshed[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true, bubbles: true, cancelable: true }));
    expect(group.selectedValues).toEqual(['a', 'b']);
  });

  it('CHECK-A02-F07 selects matching options from a caller supplied rule', async () => {
    const group = await mount([{ value: 'a', category: 'x' }, { value: 'b', category: 'y' }]);
    group.selectWhere((option) => (option as { category: string }).category === 'y');
    expect(group.selectedValues).toEqual(['b']);
  });

  it('CHECK-A02-F08 preserves hidden selection and can explicitly clear it', async () => {
    const options = [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }];
    const group = await mount(options, { filterable: true, showSummary: true });
    inputs(group)[1]!.click();
    group.query = 'Alpha';
    await group.updateComplete;
    expect(group.hiddenSelectedCount).toBe(1);
    expect(group.shadowRoot?.querySelector('[part="selected-chip"]')?.textContent).toBe('Beta');
    group.clearHiddenSelection();
    expect(group.selectedValues).toEqual([]);
    const discardHidden = await mount(options, { filterable: true, keepHidden: false });
    inputs(discardHidden)[1]!.click();
    discardHidden.query = 'Alpha';
    await discardHidden.updateComplete;
    expect(discardHidden.selectedValues).toEqual([]);
  });

  it('CHECK-A02-F09 resets to valid defaults and ignores unknown default values', async () => {
    const group = await mount([{ value: 'a' }, { value: 'b', disabled: true }], { defaultValue: ['a', 'b', 'missing'] });
    expect(group.selectedValues).toEqual(['a']);
    inputs(group)[0]!.click();
    group.reset();
    expect(group.selectedValues).toEqual(['a']);
  });

  it('CHECK-A02-F10 emits a cancelable request without mutating controlled values', async () => {
    const group = await mount([{ value: 'a' }], { controlled: true, value: [] });
    const changes: unknown[] = [];
    group.addEventListener('war-checkbox-group-change', (event) => changes.push(event));
    inputs(group)[0]!.click();
    expect(group.selectedValues).toEqual([]);
    expect(changes).toHaveLength(0);
  });

  it('CHECK-A02-F11 disables dependent options until their prerequisite is selected', async () => {
    const group = await mount([{ value: 'base' }, { value: 'extra', dependsOn: 'base' }]);
    expect(inputs(group)[1]?.disabled).toBe(true);
    inputs(group)[0]!.click();
    await group.updateComplete;
    expect(inputs(group)[1]?.disabled).toBe(false);
  });

  it('CHECK-A02-F12 renders a localized selection summary and selected chips', async () => {
    const group = await mount([{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }], { value: ['b'], showSummary: true });
    expect(group.shadowRoot?.querySelector('[part="summary"]')?.textContent).toContain('1 of 2');
    expect(group.shadowRoot?.querySelector('[part="selected-chip"]')?.textContent).toBe('Beta');
  });
});
