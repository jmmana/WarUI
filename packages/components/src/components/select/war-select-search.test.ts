import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  $,
  active,
  announced,
  create,
  events,
  labels,
  message,
  press,
  settle,
  type,
} from './select-test-kit.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

const cities = ['New York', 'York', 'Bogotá', 'Boston', 'Amsterdam'];

async function searching(props: Record<string, unknown> = {}) {
  const el = await create({ options: cities, searchable: true, ...props });
  el.show();
  await settle(el);
  return el;
}
async function found(query: string, props: Record<string, unknown> = {}) {
  const el = await searching(props);
  await type(el, query);
  return labels(el);
}

describe('WarSelect search', () => {
  it('SELE-A05-F01 filters as you type', async () => {
    expect(await found('bos')).toEqual(['Boston']);
  });
  it('SELE-A05-F02 ignores case unless told otherwise', async () => {
    expect(await found('YORK')).toEqual(['New York', 'York']);
    expect(await found('YORK', { caseSensitive: true })).toEqual([]);
  });
  it('SELE-A05-F03 matches anywhere by default', async () => {
    expect(await found('ster')).toEqual(['Amsterdam']);
  });
  it('SELE-A05-F04 matches the start', async () => {
    expect(await found('york', { matchMode: 'starts-with' })).toEqual(['York']);
  });
  it('SELE-A05-F05 matches word starts', async () => {
    const props = { matchMode: 'word-start' };
    expect(await found('york', props)).toEqual(['New York', 'York']);
    expect(await found('ork', props)).toEqual([]);
  });
  it('SELE-A05-F06 matches fuzzily above a threshold', async () => {
    const props = { matchMode: 'fuzzy' };
    expect(await found('bsn', props)).toEqual(['Boston']);
    expect(await found('bsn', { ...props, fuzzyThreshold: 0.9 })).toEqual([]);
  });
  it('SELE-A05-F07 ignores accents unless told otherwise', async () => {
    expect(await found('bogota')).toEqual(['Bogotá']);
    expect(await found('bogota', { accentSensitive: true })).toEqual([]);
  });
  it('SELE-A05-F08 highlights the match', async () => {
    const el = await searching();
    await type(el, 'gota');
    expect(el.shadowRoot!.querySelector('mark')!.textContent).toBe('gotá');
  });
  it('SELE-A05-F09 gives ranges to a custom renderer', async () => {
    const el = await searching({
      renderOption: (_: unknown, s: { ranges: number[][] }) =>
        JSON.stringify(s.ranges),
    });
    await type(el, 'bos');
    expect(labels(el)).toEqual(['[[0,3]]']);
  });
  it('SELE-A05-F10 says when nothing matches', async () => {
    const el = await searching({ messages: { empty: 'Nothing' } });
    await type(el, 'zzz');
    expect(message(el)).toBe('Nothing');
  });
  it('SELE-A05-F11 waits for a minimum length', async () => {
    const el = await searching({ minQueryLength: 2 });
    expect(message(el)).toBe('Type at least 2 characters');
    await type(el, 'bo');
    expect(labels(el)).toHaveLength(2);
  });
  it('SELE-A05-F12 debounces', async () => {
    const el = await searching({ searchDebounce: 200 });
    vi.useFakeTimers();
    await type(el, 'bos');
    expect(labels(el)).toHaveLength(5);
    vi.advanceTimersByTime(200);
    await settle(el);
    expect(labels(el)).toEqual(['Boston']);
  });
  const people = [
    { label: 'Ada', city: 'York' },
    { label: 'York', city: 'Oslo' },
  ];
  it('SELE-A05-F13 searches several fields', async () => {
    expect(
      await found('oslo', { options: people, searchFields: ['city'] }),
    ).toEqual(['York']);
  });
  it('SELE-A05-F14 ranks earlier fields higher', async () => {
    expect(
      await found('york', {
        options: people,
        searchFields: ['label', 'city'],
      }),
    ).toEqual(['York', 'Ada']);
  });
  it('SELE-A05-F15 accepts a custom filter', async () => {
    expect(
      await found('4', {
        filter: (o: string, q: string) => o.length === Number(q),
      }),
    ).toEqual(['York']);
  });
  it('SELE-A05-F17 filters inside groups', async () => {
    const options = [
      { label: 'US', options: ['Boston'] },
      { label: 'CO', options: ['Bogotá'] },
    ];
    expect(await found('bos', { options })).toEqual(['Boston']);
  });
  it('SELE-A05-F18 clears the query on reopen unless kept', async () => {
    const el = await searching();
    await type(el, 'bos');
    el.hide();
    el.show();
    await settle(el);
    expect(labels(el)).toHaveLength(5);
    el.keepQuery = true;
    await type(el, 'bos');
    el.hide();
    el.show();
    await settle(el);
    expect(labels(el)).toEqual(['Boston']);
  });
  it('SELE-A05-F19 can be searched from code', async () => {
    const el = await create({ options: cities, searchable: true });
    const seen = events(el, 'war-search');
    el.search('bos');
    await settle(el);
    expect([el.open, labels(el)]).toEqual([true, ['Boston']]);
    expect(seen).toEqual([{ query: 'bos' }]);
  });
  it('SELE-A05-F20 activates the first result', async () => {
    const el = await searching();
    await press(el, 'End');
    await type(el, 'bo');
    expect(active(el)).toBe('Bogotá');
  });
  it('SELE-A05-F21 announces the result count', async () => {
    const el = await searching();
    await type(el, 'bo');
    expect(announced(el)).toBe('2 results available');
  });
  it('SELE-A05-F22 folds case by locale', async () => {
    const options = ['IŞIK'];
    expect(await found('ışık', { options, locale: 'tr' })).toEqual(options);
    expect(await found('ışık', { options, locale: 'en' })).toEqual([]);
  });
  it('SELE-A05-F23 matches every token', async () => {
    expect(await found('yo ne')).toEqual(['New York']);
  });
  it('SELE-A05-F24 waits for IME composition to end', async () => {
    const el = await searching();
    const input = $<HTMLInputElement>(el, 'search');
    input.dispatchEvent(new CompositionEvent('compositionstart'));
    await type(el, 'bos');
    expect(labels(el)).toHaveLength(5);
    input.dispatchEvent(new CompositionEvent('compositionend'));
    await settle(el);
    expect(labels(el)).toEqual(['Boston']);
  });
});
