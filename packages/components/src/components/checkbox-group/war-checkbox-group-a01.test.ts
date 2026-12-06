import { afterEach, describe, expect, it } from 'vitest';
import { WarCheckbox } from '../checkbox/war-checkbox.js';
import { WarCheckboxGroup } from './war-checkbox-group.js';

afterEach(() => document.body.replaceChildren());

async function mount(options: readonly unknown[] = []) {
  const group = new WarCheckboxGroup();
  group.options = options;
  document.body.append(group);
  await group.updateComplete;
  return group;
}

function checkboxInputs(group: WarCheckboxGroup): HTMLInputElement[] {
  return [...(group.shadowRoot?.querySelectorAll('input[type="checkbox"]') ?? [])] as HTMLInputElement[];
}

describe('WarCheckboxGroup CHECK-A01 options and data', () => {
  it('CHECK-A01-F01 renders declarative options in the supplied order', async () => {
    const group = await mount([
      { value: 'second', label: 'Second' },
      { value: 'first', label: 'First' },
    ]);
    expect([...group.shadowRoot!.querySelectorAll('[part="label"]')].map((node) => node.textContent)).toEqual(['Second', 'First']);
    const declarative = new WarCheckboxGroup();
    const child = new WarCheckbox();
    child.value = 'declarative';
    child.label = 'Declarative choice';
    declarative.append(child);
    document.body.append(declarative);
    await declarative.updateComplete;
    child.checked = true;
    child.dispatchEvent(new CustomEvent('war-change', { bubbles: true, composed: true, detail: { checked: true } }));
    expect(declarative.selectedValues).toEqual(['declarative']);
  });

  it('CHECK-A01-F02 maps fields from data rows', async () => {
    const group = await mount([{ id: 12, title: 'Daily', hint: 'Morning message' }]);
    group.fields = { value: 'id', label: 'title', description: 'hint' };
    await group.updateComplete;
    expect(group.shadowRoot?.querySelector('[part="label"]')?.textContent).toBe('Daily');
    expect(group.shadowRoot?.querySelector('[part="description"]')?.textContent).toBe('Morning message');
  });

  it('CHECK-A01-F03 keeps arbitrary values and reports them in option order', async () => {
    const objectValue = { id: 'object' };
    const group = await mount([
      { value: objectValue, label: 'Object' },
      { value: 7, label: 'Number' },
    ]);
    group.shadowRoot!.querySelectorAll('input')[1]?.click();
    group.shadowRoot!.querySelectorAll('input')[0]?.click();
    expect(group.selectedValues).toEqual([objectValue, 7]);
    const initialized = new WarCheckboxGroup();
    initialized.options = [{ value: objectValue, label: 'Object' }, { value: 7, label: 'Number' }];
    initialized.defaultValue = [7];
    document.body.append(initialized);
    await initialized.updateComplete;
    expect(initialized.selectedValues).toEqual([7]);
    expect(checkboxInputs(initialized)[1]?.checked).toBe(true);
  });

  it('CHECK-A01-F04 connects option descriptions to checkbox inputs', async () => {
    const group = await mount([{ value: 'help', label: 'Help', description: 'Helpful detail' }]);
    const input = checkboxInputs(group)[0]!;
    expect(group.shadowRoot?.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent).toBe('Helpful detail');
  });

  it('CHECK-A01-F05 renders a decorative icon and permits only safe image URLs', async () => {
    const group = await mount([
      { value: 'safe', label: 'Safe', icon: 'Mail', image: '/assets/mail.svg' },
      { value: 'unsafe', label: 'Unsafe', image: 'javascript:alert(1)' },
    ]);
    expect(group.shadowRoot?.querySelector('[part="visual"][aria-hidden="true"]')?.textContent).toBe('Mail');
    expect(group.shadowRoot?.querySelector('img')?.getAttribute('src')).toBe('/assets/mail.svg');
    expect(group.shadowRoot?.querySelectorAll('img')).toHaveLength(1);
  });

  it('CHECK-A01-F06 renders group headings without changing option values', async () => {
    const group = await mount([
      { value: 'one', label: 'One', group: 'First group' },
      { value: 'two', label: 'Two', group: 'First group' },
      { value: 'three', label: 'Three', group: 'Second group' },
    ]);
    expect([...group.shadowRoot!.querySelectorAll('[part="heading"]')].map((node) => node.textContent)).toEqual(['First group', 'Second group']);
    expect(checkboxInputs(group)).toHaveLength(3);
  });

  it('CHECK-A01-F07 renders and independently selects nested options', async () => {
    const group = await mount([{ value: 'parent', label: 'Parent', children: [{ value: 'child', label: 'Child' }] }]);
    checkboxInputs(group)[1]?.click();
    expect(group.selectedValues).toEqual(['child']);
  });

  it('CHECK-A01-F08 loads options asynchronously and clears its loading state', async () => {
    const group = await mount();
    group.setOptionsLoader(() => Promise.resolve([{ value: 'loaded', label: 'Loaded' }]));
    const pending = group.loadOptions();
    expect(group.loading).toBe(true);
    await pending;
    await group.updateComplete;
    expect(group.loading).toBe(false);
    expect(checkboxInputs(group)).toHaveLength(1);
  });

  it('CHECK-A01-F09 filters by label or description and preserves the selected value', async () => {
    const group = await mount([
      { value: 'one', label: 'One', description: 'security notice' },
      { value: 'two', label: 'Security', description: 'Other' },
    ]);
    group.filterable = true;
    group.value = ['one'];
    group.query = 'security';
    await group.updateComplete;
    expect(checkboxInputs(group)).toHaveLength(2);
    expect(group.selectedValues).toEqual(['one']);
  });

  it('CHECK-A01-F10 renders a custom string safely as text', async () => {
    const group = await mount([{ value: 'x', label: 'Option' }]);
    group.renderOption = () => '<img src=x>';
    await group.updateComplete;
    expect(group.shadowRoot?.querySelector('[part="custom"]')?.textContent).toBe('<img src=x>');
    expect(group.shadowRoot?.querySelector('img')).toBeNull();
  });

  it('CHECK-A01-F11 hides hidden options and disables disabled options', async () => {
    const group = await mount([
      { value: 'visible', label: 'Visible', disabled: true },
      { value: 'hidden', label: 'Hidden', hidden: true },
    ]);
    expect(checkboxInputs(group)).toHaveLength(1);
    expect(checkboxInputs(group)[0]?.disabled).toBe(true);
  });

  it('CHECK-A01-F12 renders metadata and tags as text', async () => {
    const group = await mount([{ value: 'pro', label: 'Pro', metadata: { seats: 5 }, tags: ['Popular'] }]);
    expect(group.shadowRoot?.querySelector('[part="metadata"]')?.textContent).toContain('seats: 5');
    expect(group.shadowRoot?.querySelector('[part="tag"]')?.textContent).toBe('Popular');
  });
});
