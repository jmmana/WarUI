import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

const fruits = ['Apple', 'Banana', 'Cherry', 'Date', 'Elder'];
async function create(
  setup: (el: WarAutocomplete) => void = () => undefined,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = fruits;
  el.multiple = true;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const input = (el: WarAutocomplete) =>
  el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
const tags = (el: WarAutocomplete) =>
  [...el.shadowRoot!.querySelectorAll('[part~=tag]')].map((t) =>
    t.textContent.replace('×', '').trim(),
  );
const opts = (el: WarAutocomplete) => [
  ...el.shadowRoot!.querySelectorAll('[role=option]'),
];
async function key(
  el: WarAutocomplete,
  k: string,
  init: KeyboardEventInit = {},
) {
  input(el).dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
  await el.updateComplete;
}
async function type(el: WarAutocomplete, text: string) {
  input(el).value = text;
  input(el).dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
}
afterEach(() => document.body.replaceChildren());

describe('A07 multiple selection', () => {
  it('F01/F14/F06 picks several, stays open, toggles on reselect', async () => {
    const el = await create();
    el.show();
    await el.updateComplete;
    (opts(el)[0] as HTMLElement).click();
    (opts(el)[1] as HTMLElement).click();
    await el.updateComplete;
    expect(tags(el)).toEqual(['Apple', 'Banana']);
    expect(el.selection).toEqual(['Apple', 'Banana']);
    expect(opts(el)[0]?.getAttribute('aria-selected')).toBe('true');
    (opts(el)[0] as HTMLElement).click();
    await el.updateComplete;
    expect(tags(el)).toEqual(['Banana']);
  });
  it('F02 remove button and F20 locked tags', async () => {
    const el = await create((e) => {
      e.selection = [];
      e.lockedTags = ['Apple'];
    });
    el.addValue('Apple');
    el.addValue('Banana');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[part=tag-remove]').length).toBe(1);
    el.shadowRoot!.querySelector<HTMLElement>('[part=tag-remove]')!.click();
    await el.updateComplete;
    expect(el.selection).toEqual(['Apple']);
    el.clearSelection();
    expect(el.selection).toEqual(['Apple']);
  });
  it('F03 backspace removes the last chip, two-step needs two presses', async () => {
    const el = await create();
    el.addValue('Apple');
    el.addValue('Banana');
    await key(el, 'Backspace');
    expect(el.selection).toEqual(['Apple']);
    const two = await create((e) => {
      e.backspaceMode = 'two-step';
    });
    two.addValue('A');
    await key(two, 'Backspace');
    expect(two.selection).toEqual(['A']);
    await key(two, 'Backspace');
    expect(two.selection).toEqual([]);
  });
  it('F04/F18 arrows move between chips and Alt+Arrow reorders', async () => {
    const el = await create((e) => {
      e.reorderable = true;
    });
    el.addValue('A');
    el.addValue('B');
    await key(el, 'ArrowLeft');
    await key(el, 'ArrowLeft', { altKey: true });
    expect(el.selection).toEqual(['B', 'A']);
  });
  it('F05 hideSelected and F07 maxSelected', async () => {
    const el = await create((e) => {
      e.hideSelected = true;
      e.maxSelected = 2;
    });
    el.addValue('Apple');
    el.show();
    await el.updateComplete;
    expect(opts(el).length).toBe(4);
    el.addValue('Banana');
    expect(el.addValue('Cherry')).toBe(false);
    expect(el.selection.length).toBe(2);
  });
  it('F08 minSelected and required validity', async () => {
    const el = await create((e) => {
      e.minSelected = 2;
    });
    expect(el.invalid).toBe(true);
    el.addValue('A');
    el.addValue('B');
    expect(el.validate()).toBe(true);
  });
  it('F09 maxVisibleTags summarises with +N', async () => {
    const el = await create((e) => {
      e.maxVisibleTags = 1;
    });
    for (const f of fruits.slice(0, 3)) el.addValue(f);
    await el.updateComplete;
    expect(tags(el)).toEqual(['Apple', '+2']);
  });
  it('F12/F13 clear all and select all', async () => {
    const el = await create((e) => {
      e.clearable = true;
      e.showSelectAll = true;
    });
    el.show();
    await el.updateComplete;
    el.shadowRoot!.querySelector<HTMLElement>('[part=select-all]')!.click();
    await el.updateComplete;
    expect(el.selection.length).toBe(5);
    el.clear();
    expect(el.selection).toEqual([]);
  });
  it('F15 delimiters create tags, F16 programmatic API', async () => {
    const el = await create((e) => {
      e.allowCustom = true;
    });
    await type(el, 'kiwi,fig,');
    expect(el.selection).toEqual(['kiwi', 'fig']);
    el.toggleValue('kiwi');
    el.setValues(['Apple', 'Date']);
    expect(el.selection).toEqual(['Apple', 'Date']);
    expect(el.getSelectedItems()).toEqual(['Apple', 'Date']);
  });
  it('F23 veto hooks and F27 form entries', async () => {
    const el = await create((e) => {
      e.name = 'f';
      e.beforeTagRemove = () => false;
    });
    el.addValue('Apple');
    el.removeValue('Apple');
    expect(el.selection).toEqual(['Apple']);
  });
});
