import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  $,
  active,
  choose,
  create,
  events,
  fruit,
  labels,
  press,
  settle,
  value,
} from './select-test-kit.js';
import type { WarSelectChangeDetail } from './war-select.js';

afterEach(() => document.body.replaceChildren());
const change = (el: Parameters<typeof events>[0]) =>
  events<WarSelectChangeDetail>(el, 'war-change');

describe('WarSelect core selection', () => {
  it('SELE-A01-F01 keeps its own selection', async () => {
    const el = await create();
    await choose(el, 'Cherry');
    expect([el.value, value(el)]).toEqual(['cherry', 'Cherry']);
  });
  it('SELE-A01-F02 starts from the default value', async () => {
    const el = await create({ defaultValue: 'cherry' });
    expect(value(el)).toBe('Cherry');
    await choose(el, 'Apple');
    expect(el.dirty).toBe(true);
  });
  it('SELE-A01-F06 does not coerce primitives', async () => {
    const el = await create({ options: [1, '1'], value: '1' });
    expect(el.selectedOption).toBe('1');
  });
  it('SELE-A01-F08 reads value and label with functions', async () => {
    const el = await create({
      options: [{ id: 7, first: 'Ada', last: 'Byron' }],
      optionValue: (o: { id: number }) => o.id,
      optionLabel: (o: { first: string; last: string }) =>
        `${o.first} ${o.last}`,
    });
    await choose(el, 'Ada Byron');
    expect(el.value).toBe(7);
  });
  it('SELE-A01-F09 uses the whole object as value', async () => {
    const options = [{ label: 'Home' }, { label: 'Work' }];
    const el = await create({ options });
    await choose(el, 'Work');
    expect(el.value).toBe(options[1]);
  });
  it('SELE-A01-F10 compares with a custom equality', async () => {
    const el = await create({
      options: [{ id: 1, label: 'Home' }],
      value: { id: 1 },
      isValueEqual: (a: { id: number }, b: { id: number }) => a.id === b.id,
    });
    expect(value(el)).toBe('Home');
  });
  it('SELE-A01-F11 marks an unresolved value', async () => {
    const el = await create({ value: 'kiwi' });
    expect(value(el)).toBe('kiwi');
    expect($(el, 'trigger').hasAttribute('data-unresolved')).toBe(true);
  });
  it('SELE-A01-F12 treats null and empty string as empty', async () => {
    const el = await create({ value: '', placeholder: 'None' });
    expect($(el, 'placeholder').textContent).toBe('None');
    el.value = null;
    await settle(el);
    expect($(el, 'placeholder')).toBeTruthy();
  });
  it('SELE-A01-F13 clears with the button', async () => {
    const el = await create({ value: 'apple', clearable: true });
    $(el, 'clear').click();
    await settle(el);
    expect(el.value).toBeNull();
    expect($(el, 'clear')).toBeNull();
  });
  it('SELE-A01-F14 clears with Delete and Backspace', async () => {
    const el = await create({ value: 'apple', clearable: true });
    await press(el, 'Delete');
    expect(el.value).toBeNull();
    el.value = 'cherry';
    await press(el, 'Backspace');
    expect(el.value).toBeNull();
  });
  it('SELE-A01-F15 clears to the configured value', async () => {
    const el = await create({ value: 'apple', clearValue: '' });
    el.clear();
    expect(el.value).toBe('');
  });
  it('SELE-A01-F16 reports previous and next', async () => {
    const el = await create({ value: 'apple' });
    const seen = change(el);
    await choose(el, 'Cherry');
    expect(seen[0]).toMatchObject({
      value: 'cherry',
      previousValue: 'apple',
      option: fruit[3],
      previousOption: fruit[0],
    });
  });
  it('SELE-A01-F17 reports reason and source', async () => {
    const el = await create({ clearable: true });
    const seen = change(el);
    await press(el, 'Enter', 'Enter');
    await press(el, 'Delete');
    el.setValue('cherry');
    el.reset();
    expect(seen.map((d) => `${d.reason}:${d.source}`)).toEqual([
      'select:keyboard',
      'clear:keyboard',
      'api:programmatic',
      'reset:programmatic',
    ]);
  });
  it('SELE-A01-F18 lets war-before-change veto', async () => {
    const el = await create({ value: 'apple' });
    el.addEventListener('war-before-change', (e) => e.preventDefault());
    await choose(el, 'Cherry');
    expect(el.value).toBe('apple');
  });
  it('SELE-A01-F19 deselects on reselect when allowed', async () => {
    const el = await create({ value: 'apple' });
    await choose(el, 'Apple');
    expect(el.value).toBe('apple');
    el.allowDeselect = true;
    await choose(el, 'Apple');
    expect(el.value).toBeNull();
  });
  it('SELE-A01-F20 shows a disabled selected value but skips it', async () => {
    const el = await create({ value: 'banana' });
    expect(value(el)).toBe('Banana');
    await press(el, 'Enter');
    expect(active(el)).toBe('Apple');
  });
  it('SELE-A01-F21 has an imperative value API', async () => {
    const el = await create();
    const seen = change(el);
    el.setValue('cherry');
    el.setValue('cherry');
    el.clear();
    expect(seen.map((d) => d.value)).toEqual(['cherry', null]);
  });
  it('SELE-A01-F22 resets with the form', async () => {
    const form = document.createElement('form');
    document.body.append(form);
    const el = await create({ defaultValue: 'apple' }, form);
    el.setValue('cherry');
    el.formResetCallback();
    expect([el.value, el.dirty]).toEqual(['apple', false]);
  });
  it('SELE-A01-F23 serialises values for forms', async () => {
    const el = await create();
    const format = el as unknown as { formText(v: unknown): string };
    expect(format.formText({ id: 1 })).toBe('{"id":1}');
    el.serialize = (v) => `id-${String(v)}`;
    expect(format.formText(4)).toBe('id-4');
  });
  it('SELE-A01-F24 resolves options that arrive late', async () => {
    const el = await create({ options: [], value: 'cherry' });
    el.options = fruit;
    await settle(el);
    expect(value(el)).toBe('Cherry');
  });
  it('SELE-A01-F25 warns about duplicate keys', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    await create({ options: ['a', 'a'] });
    setDevMode(false);
    expect(warn.mock.calls.join()).toContain('duplicate');
    warn.mockRestore();
  });
  it('SELE-A01-F26 renders a custom selected value', async () => {
    const el = await create({
      value: 'cherry',
      renderValue: (o: { label: string }) => `Fruit: ${o.label}`,
    });
    expect(value(el)).toBe('Fruit: Cherry');
    expect(labels(el)).toContain('Cherry');
  });
});

describe('WarSelect groups', () => {
  const food = [
    { label: 'Fruit', options: ['Apple'] },
    { label: 'Veg', disabled: true, options: ['Leek'] },
  ];
  const headers = (el: Parameters<typeof events>[0]) =>
    [...el.shadowRoot!.querySelectorAll('[part=group-label]')].map(
      (n) => n.textContent,
    );

  it('SELE-A07-F02 groups by an accessor function', async () => {
    const el = await create({
      options: ['Ada', 'Alan', 'Bob'],
      groupBy: () => '',
    });
    el.options = [{ label: 'Ada' }, { label: 'Bob' }];
    el.groupBy = (o) => (o as { label: string }).label[0];
    await settle(el);
    expect(headers(el)).toEqual(['A', 'B']);
  });
  it('SELE-A07-F05 disables a whole group', async () => {
    const el = await create({ options: food });
    await press(el, 'Enter', 'End');
    expect(active(el)).toBe('Apple');
  });
  it('SELE-A07-F06 hides groups without matches', async () => {
    const el = await create({ options: food, searchable: true });
    el.search('app');
    await settle(el);
    expect(headers(el)).toEqual(['Fruit']);
  });
  it('SELE-A07-F07 can pin group headers', async () => {
    const el = await create({ options: food, stickyGroups: true });
    expect(el.hasAttribute('sticky-groups')).toBe(true);
  });
  it('SELE-A07-F13 shows the group with the value', async () => {
    const el = await create({
      options: food,
      value: 'Apple',
      showGroupInValue: true,
    });
    expect(value(el)).toBe('Fruit / Apple');
  });
});
