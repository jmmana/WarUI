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

describe('A19 touch and mobile', () => {
  it('F03-F06 native keyboard attributes reach the input', async () => {
    const el = await create((e) => {
      e.keyboardMode = 'email';
      e.enterAction = 'send';
      e.nativeAutocomplete = 'email';
      e.autoCapitalize = 'none';
      e.autoCorrect = 'off';
    });
    const i = input(el);
    expect(i.getAttribute('inputmode')).toBe('email');
    expect(i.getAttribute('enterkeyhint')).toBe('send');
    expect(i.getAttribute('autocomplete')).toBe('email');
    expect(i.getAttribute('autocapitalize')).toBe('none');
    expect(i.getAttribute('autocorrect')).toBe('off');
    expect(i.getAttribute('spellcheck')).toBe('false');
  });
  it('F05 default keeps native autocomplete off', async () => {
    expect(input(await create()).getAttribute('autocomplete')).toBe('off');
  });
  it('F12 a drag beyond the tolerance is not a tap', async () => {
    const el = await create();
    el.show();
    await el.updateComplete;
    const row = el.shadowRoot!.querySelector<HTMLElement>('[role=option]')!;
    row.dispatchEvent(
      new PointerEvent('pointerdown', {
        clientX: 0,
        clientY: 0,
        bubbles: true,
      }),
    );
    row.dispatchEvent(
      new MouseEvent('click', {
        clientX: 0,
        clientY: 80,
        detail: 1,
        bubbles: true,
      }),
    );
    expect(el.selectedValue).toBeNull();
    row.dispatchEvent(
      new PointerEvent('pointerdown', {
        clientX: 0,
        clientY: 0,
        bubbles: true,
      }),
    );
    row.dispatchEvent(
      new MouseEvent('click', {
        clientX: 2,
        clientY: 2,
        detail: 1,
        bubbles: true,
      }),
    );
    expect(el.selectedValue).toBe('One');
  });
  it('F02 minTouchTarget sets the size variable', async () => {
    const el = await create((e) => {
      e.minTouchTarget = 44;
    });
    expect(el.style.getPropertyValue('--war-autocomplete-touch')).toBe('44px');
  });
});
