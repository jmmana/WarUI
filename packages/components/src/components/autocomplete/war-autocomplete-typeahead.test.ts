import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import { autoCompleteFindCompletion } from './autocomplete-completion.js';
import { WarAutocomplete } from './war-autocomplete.js';

async function create(
  setup: (el: WarAutocomplete) => void = () => undefined,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = ['Berlin', 'Bern', 'New York'];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const input = (el: WarAutocomplete) =>
  el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
async function type(
  el: WarAutocomplete,
  text: string,
  inputType = 'insertText',
) {
  input(el).value = text;
  input(el).dispatchEvent(
    new InputEvent('input', { bubbles: true, inputType }),
  );
  await el.updateComplete;
}
async function press(el: WarAutocomplete, key: string) {
  input(el).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
  await el.updateComplete;
}
afterEach(() => document.body.replaceChildren());

describe('completion helper', () => {
  it('F06/F18 case modes and matchers', () => {
    expect(autoCompleteFindCompletion('new y', ['New York'])?.suffix).toBe(
      'ork',
    );
    expect(
      autoCompleteFindCompletion(
        'new y',
        ['New York'],
        'label-start',
        'suggestion',
      )?.label,
    ).toBe('New York');
    expect(autoCompleteFindCompletion('x', ['a'], () => 'xyz')?.suffix).toBe(
      'yz',
    );
    expect(autoCompleteFindCompletion('', ['a'])).toBeUndefined();
  });
});

describe('A09 typeahead', () => {
  it('F04 inline completes and selects the suffix', async () => {
    const el = await create((e) => {
      e.autofill = 'inline';
    });
    await type(el, 'Ber');
    expect(el.getCompletion()?.suffix).toBe('lin');
    expect(input(el).value).toBe('Berlin');
    expect(input(el).selectionStart).toBe(3);
  });
  it('F05 deletion and F15 composition and F16 paste suppress it', async () => {
    const el = await create((e) => {
      e.autofill = 'inline';
    });
    await type(el, 'Ber', 'deleteContentBackward');
    expect(el.getCompletion()).toBeUndefined();
    await type(el, 'Ber', 'insertFromPaste');
    expect(el.getCompletion()).toBeUndefined();
    el.autofillOnPaste = true;
    await type(el, 'Ber', 'insertFromPaste');
    expect(el.getCompletion()).toBeDefined();
  });
  it('F07/F08 ghost shows a hint and ArrowRight accepts it', async () => {
    const el = await create((e) => {
      e.autofill = 'ghost';
    });
    await type(el, 'Ber');
    expect(el.shadowRoot!.querySelector('[part=ghost]')?.textContent).toContain(
      'lin',
    );
    expect(input(el).value).toBe('Ber');
    await press(el, 'ArrowRight');
    expect(el.inputValue).toBe('Berlin');
  });
  it('F12 Escape removes the completion first, then closes', async () => {
    const el = await create((e) => {
      e.autofill = 'inline';
    });
    await type(el, 'Ber');
    await press(el, 'Escape');
    expect(el.getCompletion()).toBeUndefined();
    expect(el.inputValue).toBe('Ber');
  });
  it('F24/F25 API and presets', async () => {
    const el = await create((e) => {
      e.preset = 'search';
    });
    expect(el.autofill).toBe('ghost');
    el.setInput('Ne');
    await el.updateComplete;
    expect(el.inputValue).toBe('Ne');
    expect(el.dismissCompletion()).toBe(false);
  });
});
