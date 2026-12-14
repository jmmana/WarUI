import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  autoCompleteKeyCombo,
  autoCompleteResolveKeyAction,
  autoCompleteDefaultKeys,
} from './autocomplete-keys.js';
import { WarAutocomplete } from './war-autocomplete.js';

const items = Array.from({ length: 20 }, (_, i) => `Item ${i + 1}`);
async function create(
  setup: (el: WarAutocomplete) => void = () => undefined,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = items;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const input = (el: WarAutocomplete) =>
  el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
async function press(
  el: WarAutocomplete,
  key: string,
  init: KeyboardEventInit = {},
) {
  const e = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  input(el).dispatchEvent(e);
  await el.updateComplete;
  return e;
}
const active = (el: WarAutocomplete) =>
  (
    el.shadowRoot!.querySelector('[part~=option-active]')?.textContent ?? ''
  ).trim();
afterEach(() => document.body.replaceChildren());

describe('key helpers', () => {
  it('builds combos and resolves actions', () => {
    expect(autoCompleteKeyCombo({ key: 'ArrowDown', altKey: true })).toBe(
      'Alt+ArrowDown',
    );
    expect(
      autoCompleteResolveKeyAction('Alt+ArrowDown', autoCompleteDefaultKeys),
    ).toBe('open');
    expect(
      autoCompleteResolveKeyAction('x', autoCompleteDefaultKeys),
    ).toBeUndefined();
  });
});

describe('A10 keyboard', () => {
  it('F08 Alt+ArrowDown opens, Alt+ArrowUp closes', async () => {
    const el = await create();
    await press(el, 'ArrowDown', { altKey: true });
    expect(input(el).getAttribute('aria-expanded')).toBe('true');
    await press(el, 'ArrowUp', { altKey: true });
    expect(input(el).getAttribute('aria-expanded')).toBe('false');
  });
  it('F05 PageDown/PageUp jump by pageJump', async () => {
    const el = await create((e) => {
      e.pageJump = 5;
    });
    await press(el, 'PageDown');
    await press(el, 'PageDown');
    expect(active(el)).toBe('Item 10');
    await press(el, 'PageUp');
    expect(active(el)).toBe('Item 5');
  });
  it('F04 Home/End jump in the list or stay on the caret', async () => {
    const el = await create();
    await press(el, 'ArrowDown');
    await press(el, 'End');
    expect(active(el)).toBe('Item 20');
    const caret = await create((e) => {
      e.homeEndTarget = 'caret';
    });
    await press(caret, 'ArrowDown');
    const ev = await press(caret, 'End');
    expect(ev.defaultPrevented).toBe(false);
  });
  it('F06 loopNavigation false clamps at the ends', async () => {
    const el = await create((e) => {
      e.loopNavigation = false;
    });
    await press(el, 'ArrowDown');
    await press(el, 'ArrowUp');
    expect(active(el)).toBe('Item 1');
  });
  it('F09 tabBehavior commit selects, discard does not', async () => {
    const a = await create((e) => {
      e.tabBehavior = 'commit';
    });
    await press(a, 'ArrowDown');
    await press(a, 'Tab');
    expect(a.selectedValue).toBe('Item 1');
    const b = await create((e) => {
      e.tabBehavior = 'discard';
    });
    await press(b, 'ArrowDown');
    await press(b, 'Tab');
    expect(b.selectedValue).toBeNull();
  });
  it('F20/F25 custom bindings and key map', async () => {
    const el = await create((e) => {
      e.keyBindings = { next: ['Ctrl+n'] };
    });
    expect(el.getKeyMap().next).toEqual(['Ctrl+n']);
    await press(el, 'n', { ctrlKey: true });
    expect(active(el)).toBe('Item 1');
  });
  it('F21 beforeKeyAction can veto', async () => {
    const el = await create((e) => {
      e.beforeKeyAction = ({ action }) => action !== 'pageNext';
    });
    await press(el, 'PageDown');
    expect(active(el)).toBe('');
  });
  it('F22 commit returns focus with the caret at the end', async () => {
    const el = await create();
    el.show();
    await el.updateComplete;
    el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]')[1]!.click();
    await el.updateComplete;
    expect(input(el).selectionStart).toBe(input(el).value.length);
  });
});
