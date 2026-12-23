import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AutoCompleteAsyncValidation,
  autoCompleteFormatMessage,
  getAutoCompleteValidate,
} from './autocomplete-validation.js';
import { WarAutocomplete } from './war-autocomplete.js';

describe('validation pipeline', () => {
  it('F18 formats placeholders and F09 checks item ranges', () => {
    expect(autoCompleteFormatMessage('at least {min}', { min: 2 })).toBe(
      'at least 2',
    );
    const errs = getAutoCompleteValidate(
      { minItems: 2, maxItems: 3 },
      { text: '', values: ['a'] },
    );
    expect(errs.map((e) => e.key)).toEqual(['minItems']);
    expect(
      getAutoCompleteValidate({ maxItems: 1 }, { text: '', values: ['a', 'b'] })[0]
        ?.message,
    ).toContain('1');
  });
  it('F07/F08/F11 pattern, must-match and custom validators in order', () => {
    const e = getAutoCompleteValidate(
      {
        pattern: /^\d+$/,
        mustMatch: true,
        optionMatch: false,
        validators: [() => 'first', () => ({ key: 'two', message: 'second' })],
      },
      { text: 'abc', values: [] },
    );
    expect(e.map((x) => x.key)).toEqual([
      'pattern',
      'unmatched',
      'custom',
      'two',
    ]);
  });
  it('F12 async validators debounce, abort and drop stale runs', async () => {
    vi.useFakeTimers();
    const v = new AutoCompleteAsyncValidation(
      [() => Promise.resolve('taken')],
      100,
    );
    const first = v.run({ text: 'a', values: [] });
    const second = v.run({ text: 'ab', values: [] });
    await vi.advanceTimersByTimeAsync(150);
    expect(await first).toBeUndefined();
    expect((await second)?.[0]?.message).toBe('taken');
    vi.useRealTimers();
  });
});

describe('element validation', () => {
  afterEach(() => document.body.replaceChildren());
  async function make(setup: (e: WarAutocomplete) => void) {
    const el = new WarAutocomplete();
    el.options = ['One', 'Two'];
    setup(el);
    document.body.append(el);
    await el.updateComplete;
    return el;
  }
  const status = (el: WarAutocomplete) =>
    el.shadowRoot!.querySelector('[part=error-message]')?.textContent;
  it('F06 shows errors only after blur by default and F02 links the message', async () => {
    const el = await make((e) => {
      e.required = true;
    });
    expect(status(el)).toBeUndefined();
    el.shadowRoot!.querySelector<HTMLInputElement>(
      '[part=input]',
    )!.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(status(el)).toContain('required');
    expect(
      el
        .shadowRoot!.querySelector('[part=input]')
        ?.getAttribute('aria-invalid'),
    ).toBe('true');
  });
  it('F19 external errors persist until the value changes', async () => {
    const el = await make(() => undefined);
    el.errorTiming = 'input';
    el.setExternalErrors([{ key: 'server', message: 'Already used' }]);
    el.reportValidity();
    await el.updateComplete;
    expect(status(el)).toBe('Already used');
    const i = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
    i.value = 'O';
    i.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(el.externalErrors).toBeUndefined();
  });
  it('F20 validators see sibling values and revalidate() reports errors', async () => {
    const el = await make((e) => {
      e.validationContext = { other: 'x' };
      e.validators = [(_v, c) => (c.form?.other === 'x' ? 'depends' : null)];
    });
    expect(el.revalidate()[0]?.message).toBe('depends');
  });
  it('F09/F18 item range with localised message', async () => {
    const el = await make((e) => {
      e.multiple = true;
      e.minItems = 2;
      e.validationMessages = { minItems: 'Elige al menos {min}' };
    });
    expect(el.errors[0]?.message).toBe('Elige al menos 2');
  });
});
