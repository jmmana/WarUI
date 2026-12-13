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
const input = (el: WarAutocomplete) =>
  el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
afterEach(() => document.body.replaceChildren());

describe('A11 accessibility', () => {
  it('F03 links hint and error with describedby/errormessage/invalid', async () => {
    const el = await create((e) => {
      e.hint = 'Pick one';
      e.errorMessage = 'Required';
      e.invalidState = true;
    });
    const field = input(el);
    const ids = (field.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids.length).toBe(2);
    for (const id of ids)
      expect(el.shadowRoot!.getElementById(id)).not.toBeNull();
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(field.getAttribute('aria-errormessage')).toBe(ids[1]);
  });
  it('F11/F12 status text localises with plural rules and custom messages', async () => {
    const el = await create((e) => {
      e.locale = 'en';
    });
    el.show();
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[part=status]')?.textContent.trim(),
    ).toBe('2 results available');
    el.options = ['One'];
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[part=status]')?.textContent.trim(),
    ).toBe('1 result available');
    el.spokenMessages = { results: (n) => `${n} resultados` };
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[part=status]')?.textContent.trim(),
    ).toBe('1 resultados');
  });
  it('F22 multiple sets aria-multiselectable and named remove buttons', async () => {
    const el = await create((e) => {
      e.multiple = true;
      e.removeLabel = 'Quitar';
    });
    el.addValue('One');
    el.show();
    await el.updateComplete;
    expect(
      el
        .shadowRoot!.querySelector('[role=listbox]')
        ?.getAttribute('aria-multiselectable'),
    ).toBe('true');
    expect(
      el
        .shadowRoot!.querySelector('[part=tag-remove]')
        ?.getAttribute('aria-label'),
    ).toBe('Quitar One');
  });
  it('F18 touch-target-mode reflects the attribute', async () => {
    const el = await create((e) => {
      e.touchTargetMode = true;
    });
    expect(el.hasAttribute('touch-target-mode')).toBe(true);
  });
  it('F20 respect-reduced-motion reflects the attribute', async () => {
    const el = await create();
    expect(el.hasAttribute('respect-reduced-motion')).toBe(true);
  });
});
