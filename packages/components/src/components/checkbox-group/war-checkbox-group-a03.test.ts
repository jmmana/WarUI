import { afterEach, describe, expect, it } from 'vitest';
import { WarCheckboxGroup } from './war-checkbox-group.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarCheckboxGroup> = {}) {
  const group = new WarCheckboxGroup();
  group.options = [
    { value: 'email', label: 'Email updates' },
    { value: 'security', label: 'Security alerts' },
    { value: 'research', label: 'Research digest' },
    { value: 'product', label: 'Product news' },
  ];
  Object.assign(group, props);
  document.body.append(group);
  await group.updateComplete;
  return group;
}

describe('WarCheckboxGroup CHECK-A03 layout and appearance', () => {
  it('CHECK-A03-F01 supports vertical, horizontal and wrapped layouts', async () => {
    const group = await mount({ orientation: 'horizontal' });
    expect(group.shadowRoot?.querySelector('[part="options"]')?.getAttribute('data-orientation')).toBe('horizontal');
    group.orientation = 'wrap';
    await group.updateComplete;
    expect(group.shadowRoot?.querySelector('[part="options"]')?.getAttribute('data-orientation')).toBe('wrap');
  });

  it('CHECK-A03-F02 applies a bounded responsive column count', async () => {
    const group = await mount({ columns: 3 });
    expect(group.shadowRoot?.querySelector('[part="options"]')?.getAttribute('style')).toContain('repeat(3,minmax(0,1fr))');
    group.columns = 80;
    await group.updateComplete;
    expect(group.shadowRoot?.querySelector('[part="options"]')?.getAttribute('style')).toContain('repeat(12,minmax(0,1fr))');
  });

  it('CHECK-A03-F03 renders selectable card options while preserving native checkbox semantics', async () => {
    const group = await mount({ variant: 'card' });
    expect(group.shadowRoot?.querySelector('[part="option"]')?.getAttribute('data-variant')).toBe('card');
    expect(group.shadowRoot?.querySelector<HTMLInputElement>('[part="option"] input')?.type).toBe('checkbox');
  });

  it('CHECK-A03-F04 renders button-style options as checkbox controls', async () => {
    const group = await mount({ variant: 'button' });
    expect(group.shadowRoot?.querySelector('[part="option"]')?.getAttribute('data-variant')).toBe('button');
    expect(group.shadowRoot?.querySelectorAll('[part="option"] input[type="checkbox"]')).toHaveLength(4);
  });

  it('CHECK-A03-F05 renders switch-style options with a checkbox input', async () => {
    const group = await mount({ variant: 'switch' });
    expect(group.shadowRoot?.querySelector('[part="option"]')?.getAttribute('data-variant')).toBe('switch');
    expect(group.shadowRoot?.querySelector<HTMLInputElement>('[part="option"] input')?.type).toBe('checkbox');
  });

  it('CHECK-A03-F06 places option labels before or after the input', async () => {
    const group = await mount({ labelPosition: 'before' });
    expect(group.shadowRoot?.querySelector('[part="option"]')?.getAttribute('data-label-position')).toBe('before');
    group.labelPosition = 'after';
    await group.updateComplete;
    expect(group.shadowRoot?.querySelector('[part="option"]')?.getAttribute('data-label-position')).toBe('after');
  });

  it('CHECK-A03-F07 provides small, medium and large density sizes', async () => {
    const group = await mount({ size: 'large' });
    expect(group.getAttribute('size')).toBe('large');
    expect(group.shadowRoot?.querySelector('[part="options"]')?.getAttribute('data-size')).toBe('large');
  });

  it('CHECK-A03-F08 renders a visible legend and caption for the group', async () => {
    const group = await mount({ legend: 'Notifications', caption: 'Choose the updates you want.' });
    expect(group.shadowRoot?.querySelector('[part="legend"]')?.textContent).toBe('Notifications');
    const caption = group.shadowRoot?.querySelector('[part="caption"]');
    expect(caption?.textContent).toBe('Choose the updates you want.');
    expect(group.shadowRoot?.querySelector('fieldset')?.getAttribute('aria-describedby')).toContain(caption?.id ?? '');
  });

  it('CHECK-A03-F09 links error, warning and success validation messages', async () => {
    const group = await mount({ error: 'Choose an option.', warning: 'Some updates are optional.', success: 'Preferences saved.' });
    const fieldset = group.shadowRoot?.querySelector('fieldset');
    expect(fieldset?.getAttribute('aria-invalid')).toBe('true');
    expect(fieldset?.getAttribute('aria-describedby')).toContain(group.shadowRoot?.querySelector('[part="validation-error"]')?.id ?? '');
    expect(group.shadowRoot?.querySelector('[part="validation-warning"]')?.getAttribute('role')).toBe('status');
    expect(group.shadowRoot?.querySelector('[part="validation-success"]')?.textContent).toBe('Preferences saved.');
  });

  it('CHECK-A03-F10 collapses long lists and announces the remaining count', async () => {
    const group = await mount({ maxVisible: 2 });
    expect(group.shadowRoot?.querySelectorAll('[part="option"]')).toHaveLength(2);
    expect(group.shadowRoot?.querySelector('[part="more"]')?.textContent).toContain('2 more');
    expect(group.shadowRoot?.querySelector('[part="more"]')?.getAttribute('aria-expanded')).toBe('false');
    (group.shadowRoot?.querySelector('[part="more"]') as HTMLButtonElement).click();
    await group.updateComplete;
    expect(group.shadowRoot?.querySelectorAll('[part="option"]')).toHaveLength(4);
    expect(group.shadowRoot?.querySelector('[part="more"]')?.textContent).toContain('fewer');
    expect(group.shadowRoot?.querySelector('[part="more"]')?.getAttribute('aria-expanded')).toBe('true');
  });

  it('CHECK-A03-F11 limits the list height and keeps it keyboard scrollable', async () => {
    const group = await mount({ maxHeight: 180 });
    const options = group.shadowRoot?.querySelector('[part="options"]');
    expect(options?.getAttribute('style')).toContain('max-block-size: 180px');
    expect(options?.getAttribute('style')).toContain('overflow: auto');
  });

  it('CHECK-A03-F12 customizes the native checkbox indicator shape', async () => {
    const group = await mount({ indicator: 'circle' });
    expect(group.getAttribute('indicator')).toBe('circle');
    expect(group.shadowRoot?.querySelector('[part="options"]')?.getAttribute('data-indicator')).toBe('circle');
    expect(group.shadowRoot?.querySelector('[part="option"] input[type="checkbox"]')).not.toBeNull();
  });
});
