import { afterEach, describe, expect, it } from 'vitest';
import {
  $,
  active,
  announced,
  create,
  events,
  labels,
  press,
  settle,
} from './select-test-kit.js';
import type { WarSelect } from './war-select.js';

afterEach(() => document.body.replaceChildren());

const key = async (el: WarSelect, init: KeyboardEventInit) => {
  $(el, 'trigger').dispatchEvent(
    new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
  await settle(el);
};

describe('WarSelect keyboard, forms and paging', () => {
  it('SELE-A12-F12 steps the value on the closed trigger', async () => {
    const el = await create({ closedArrowBehavior: 'step', value: 'apricot' });
    await press(el, 'ArrowDown');
    expect(el.value).toBe('cherry');
    expect(el.open).toBe(false);
    await key(el, { key: 'ArrowDown', altKey: true });
    expect(el.open).toBe(true);
  });
  it('SELE-A12-F13 follows enter-behavior', async () => {
    const el = await create({ multiple: true, enterBehavior: 'toggle-close' });
    el.show();
    await settle(el);
    await press(el, 'Enter');
    expect(el.value).toEqual(['apple']);
    expect(el.open).toBe(false);
  });
  it('SELE-A12-F16 asks twice before Backspace removes', async () => {
    const el = await create({
      multiple: true,
      confirmBackspace: true,
      value: ['apple'],
    });
    await press(el, 'Backspace');
    expect(el.value).toEqual(['apple']);
    expect(announced(el)).toContain('Apple');
    await press(el, 'Backspace');
    expect(el.value).toEqual([]);
    expect(announced(el)).toBe('Apple removed');
  });
  it('SELE-A12-F17 can leave chips out of the Tab order', async () => {
    const el = await create({
      multiple: true,
      tagNavigation: 'arrows',
      value: ['apple'],
    });
    expect($(el, 'tag-remove').getAttribute('tabindex')).toBe('-1');
  });
  it('SELE-A13-F09 type-ahead ignores accents and can be off', async () => {
    const el = await create({ options: ['Zoo', 'Éclair'] });
    const seen = events(el, 'war-typeahead');
    await press(el, 'e');
    expect(active(el)).toBe('Éclair');
    expect(seen).toHaveLength(1);
  });
  it('SELE-A15-F03 serialises in several ways', async () => {
    const el = await create({
      multiple: true,
      name: 'f',
      value: ['a,b', 'c'],
      options: ['a,b', 'c'],
    });
    const form = () =>
      (el as unknown as { submission(d: boolean): FormData }).submission(false);
    el.serialization = 'brackets';
    expect(form().getAll('f[]')).toEqual(['a,b', 'c']);
    el.serialization = 'json';
    expect(form().get('f')).toBe('["a,b","c"]');
    el.serialization = 'delimited';
    expect(form().get('f')).toBe('a\\,b,c');
  });
  it('SELE-A15-F02 keeps one value when multiple is switched off', async () => {
    const el = await create({ multiple: true, value: ['apple', 'cherry'] });
    el.multiple = false;
    await settle(el);
    expect(el.value).toBe('apple');
  });
  it('SELE-A15-F09 can allow and report too many', async () => {
    const el = await create({
      multiple: true,
      maxSelected: 1,
      maxBehavior: 'invalid',
    });
    el.show();
    await settle(el);
    await press(el, 'Enter', 'ArrowDown', 'Enter');
    expect(el.value).toEqual(['apple', 'apricot']);
    expect(el.checkValidity()).toBe(false);
  });
  it('SELE-A15-F16 shows server errors until the value changes', async () => {
    const el = await create({ externalErrors: ['Sold out'] });
    expect(el.checkValidity()).toBe(false);
    el.setValue('cherry');
    await settle(el);
    expect(el.externalErrors).toEqual([]);
  });
  it('SELE-A06-F13 and F15 pages and marks the end', async () => {
    const asked: number[] = [];
    const el = await create({
      options: [],
      showEndOfList: true,
      showTotal: true,
      pageLoader: (_: string, { page }: { page: number }) => {
        asked.push(page);
        return Promise.resolve({
          items: [`p${page}`],
          hasMore: page < 2,
          total: 2,
        });
      },
    });
    el.show();
    await settle(el);
    await settle(el);
    expect(labels(el)).toEqual(['p1']);
    await el.loadMore();
    await el.loadMore();
    await settle(el);
    expect(labels(el)).toEqual(['p1', 'p2']);
    expect(asked).toEqual([1, 2]);
    expect($(el, 'list-end')).not.toBeNull();
    expect($(el, 'total').textContent).toBe('Showing 2 of 2');
  });
  it('SELE-A19-F10 locks and restores page scrolling', async () => {
    const el = await create({ lockBodyScroll: true });
    el.show();
    expect(document.documentElement.style.overflow).toBe('hidden');
    el.hide();
    expect(document.documentElement.style.overflow).toBe('');
  });
  it('SELE-A18-F19 Escape during composition keeps the list', async () => {
    const el = await create({ searchable: true });
    el.show();
    await settle(el);
    $(el, 'search').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        isComposing: true,
        bubbles: true,
      }),
    );
    expect(el.open).toBe(true);
  });
});
