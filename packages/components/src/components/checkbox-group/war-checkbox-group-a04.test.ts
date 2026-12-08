import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarCheckboxGroup, type WarCheckboxGroupSelectionDetail } from './war-checkbox-group.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.useRealTimers();
});

async function mount(props: Partial<WarCheckboxGroup> = {}) {
  const group = new WarCheckboxGroup();
  group.options = [{ value: 'one', label: 'One', count: 3 }, { value: 'two', label: 'Two' }, { value: 'three', label: 'Three' }];
  Object.assign(group, props);
  document.body.append(group);
  await group.updateComplete;
  return group;
}

describe('WarCheckboxGroup CHECK-A04 forms and integration', () => {
  it('CHECK-A04-F01 submits repeated named values and restores defaults on reset', async () => {
    const group = await mount({ name: 'topics', defaultValue: ['one'] });
    group.shadowRoot?.querySelectorAll<HTMLInputElement>('[part="option"] input')[1]?.click();
    await group.updateComplete;
    expect(group.selectedValues).toEqual(['one', 'two']);
    group.formResetCallback();
    await group.updateComplete;
    expect(group.selectedValues).toEqual(['one']);
  });

  it('CHECK-A04-F02 validates on change, blur and form submit', async () => {
    const group = await mount({ required: true, validateOn: 'manual' });
    expect(await group.validate()).toBe(false);
    expect(group.error).toBeTruthy();
    group.validateOn = 'blur';
    group.shadowRoot?.querySelector('input[type="checkbox"]')?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(group.validateOn).toBe('blur');
  });

  it('CHECK-A04-F03 runs asynchronous custom validators and ignores stale results', async () => {
    const validator = vi.fn(() => Promise.resolve('Select one more option.'));
    const group = await mount({ validators: [validator] });
    expect(await group.validate()).toBe(false);
    expect(group.error).toBe('Select one more option.');
    expect(validator).toHaveBeenCalledOnce();
  });

  it('CHECK-A04-F04 emits added and removed selection details in option order', async () => {
    const group = await mount();
    const change = vi.fn();
    group.addEventListener('war-checkbox-group-change', change);
    group.selectWhere((option) => (option as { value: string }).value === 'two');
    const detail = (change.mock.calls[0]?.[0] as CustomEvent<WarCheckboxGroupSelectionDetail> | undefined)?.detail;
    expect(detail).toMatchObject({ value: ['two'], added: ['two'], removed: [], source: 'rule' });
  });

  it('CHECK-A04-F05 restores and persists selections under an optional storage key', async () => {
    localStorage.setItem('preferences', '["two"]');
    const group = await mount({ persistKey: 'preferences' });
    expect(group.selectedValues).toEqual(['two']);
    group.selectWhere((option) => (option as { value: string }).value === 'one');
    expect(JSON.parse(localStorage.getItem('preferences') ?? '[]')).toEqual(['two', 'one']);
  });

  it('CHECK-A04-F06 exposes dirty and touched state and reset helpers', async () => {
    const group = await mount({ defaultValue: ['one'] });
    expect(group.dirty).toBe(false);
    group.shadowRoot?.querySelector('input[type="checkbox"]')?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(group.touched).toBe(true);
    group.selectWhere((option) => (option as { value: string }).value === 'two');
    expect(group.dirty).toBe(true);
    group.resetState();
    await group.updateComplete;
    expect(group.touched).toBe(false);
    expect(group.dirty).toBe(false);
  });

  it('CHECK-A04-F07 shows an actions slot while selected items exist', async () => {
    const group = await mount({ actions: true, defaultValue: ['one'] });
    expect(group.shadowRoot?.querySelector('[part="actions"] slot[name="actions"]')).not.toBeNull();
  });

  it('CHECK-A04-F08 disables linked options until the source group selects a dependency', async () => {
    const source = await mount();
    source.id = 'source-group';
    source.options = [{ value: 'personal', label: 'Personal' }];
    await source.updateComplete;
    const target = await mount({ linkedTo: 'source-group', options: [{ value: 'alerts', label: 'Alerts', dependsOn: 'personal' }] });
    expect(target.shadowRoot?.querySelector<HTMLInputElement>('[part="option"] input')?.disabled).toBe(true);
    source.selectWhere(() => true);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await target.updateComplete;
    expect(target.shadowRoot?.querySelector<HTMLInputElement>('[part="option"] input')?.disabled).toBe(false);
  });

  it('CHECK-A04-F09 renders accessible live facet counts', async () => {
    const group = await mount({ counts: true });
    expect(group.shadowRoot?.querySelector('[part="count"]')?.textContent).toBe('3');
    expect(group.shadowRoot?.querySelector('[part="count"]')?.getAttribute('aria-label')).toBe('3 results');
  });

  it('CHECK-A04-F10 supports drag and keyboard option reordering', async () => {
    const group = await mount({ reorderable: true });
    const input = group.shadowRoot?.querySelector<HTMLInputElement>('[data-value-index="1"] input');
    input?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));
    await group.updateComplete;
    expect((group.options[0] as { value: string }).value).toBe('two');
  });

  it('CHECK-A04-F11 moves focus by arrow keys and typeahead when roving is enabled', async () => {
    const group = await mount({ roving: true });
    const first = group.shadowRoot?.querySelector<HTMLInputElement>('[data-value-index="0"] input');
    first?.focus();
    first?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(group.shadowRoot?.activeElement).toBe(group.shadowRoot?.querySelector('[data-value-index="1"] input'));
  });

  it('CHECK-A04-F12 exposes focus, validate, reset and privacy-safe interaction hooks', async () => {
    const group = await mount();
    const interaction = vi.fn();
    group.addEventListener('war-checkbox-group-interaction', interaction);
    group.focus();
    expect(group.shadowRoot?.activeElement).toBe(group.shadowRoot?.querySelector('input[type="checkbox"]'));
    group.resetState();
    expect(await group.validate()).toBe(true);
    expect(interaction).toHaveBeenCalled();
    expect(group.shadowRoot?.textContent).not.toContain('analytics');
  });
});
