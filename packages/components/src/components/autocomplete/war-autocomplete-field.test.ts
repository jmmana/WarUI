import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

async function create(
  setup: (el: WarAutocomplete) => void = () => undefined,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = ['One', 'Two'];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarAutocomplete, sel: string) =>
  el.shadowRoot!.querySelector(sel);
afterEach(() => document.body.replaceChildren());

describe('A16 field chrome', () => {
  it('F02-F05 variant and size reflect as attributes', async () => {
    const el = await create((e) => {
      e.fieldVariant = 'filled';
      e.fieldSize = 'lg';
    });
    expect(el.getAttribute('field-variant')).toBe('filled');
    expect(el.getAttribute('field-size')).toBe('lg');
  });
  it('F06/F07 static and floating label point at the input', async () => {
    const el = await create((e) => {
      e.label = 'Country';
      e.labelPosition = 'top';
      e.required = true;
    });
    const label = q(el, '[part=label]') as HTMLLabelElement;
    expect(label.textContent).toContain('Country');
    expect(label.htmlFor).toBe(q(el, '[part=input]')!.id);
    expect(q(el, '[part=required-indicator]')).not.toBeNull();
    el.labelPosition = 'floating';
    await el.updateComplete;
    expect(el.getAttribute('label-position')).toBe('floating');
  });
  it('F08/F09 prefix and suffix text', async () => {
    const el = await create((e) => {
      e.prefixText = '$';
      e.suffixText = 'USD';
    });
    expect(q(el, '[part=prefix]')?.textContent).toBe('$');
    expect(q(el, '[part=suffix]')?.textContent).toBe('USD');
  });
  it('F12 toggle button opens and closes the list', async () => {
    const el = await create((e) => {
      e.showToggle = true;
    });
    const t = q(el, '[part=toggle]') as HTMLElement;
    t.click();
    await el.updateComplete;
    expect(q(el, '[part=input]')?.getAttribute('aria-expanded')).toBe('true');
    t.click();
    await el.updateComplete;
    expect(q(el, '[part=input]')?.getAttribute('aria-expanded')).toBe('false');
  });
  it('F11/F18 clear visibility and status/helper text', async () => {
    const el = await create((e) => {
      e.clearable = true;
      e.clearVisibility = 'never';
      e.value = 'One';
      e.fieldStatus = 'warning';
      e.helperText = 'Careful';
    });
    expect(q(el, '[part=clear]')).toBeNull();
    expect(q(el, '[part=helper-text]')?.textContent).toBe('Careful');
    expect(el.getAttribute('field-status')).toBe('warning');
  });
  it('F13 spinner shows while loading and F15 order is configurable', async () => {
    const el = await create((e) => {
      e.options = [];
      e.debounce = 0;
      e.dataSource = () => new Promise(() => undefined);
      e.adornmentOrder = ['toggle', 'spinner'];
      e.showToggle = true;
    });
    const i = q(el, '[part=input]') as HTMLInputElement;
    i.value = 'a';
    i.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 10));
    await el.updateComplete;
    const parts = [
      ...el.shadowRoot!.querySelectorAll('[part=toggle],[part=spinner]'),
    ].map((n) => n.getAttribute('part'));
    expect(parts).toEqual(['toggle', 'spinner']);
  });
});
