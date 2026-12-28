// MARK-A16-F01 to F03: find, search options and replace.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import {
  getTextMatches,
  formatReplacement,
} from './markdown-editor-find-matches.js';
import { mdMake, mdPart, mdRecord, mdTextarea } from './md-test-kit.js';

afterEach(() => document.body.replaceChildren());

const value = '# Cat\n\nA cat, a Cat and a catalogue. Café cafe.\n';

const make = (props: Record<string, unknown> = {}) =>
  mdMake({ defaultValue: value, ...props });
const count = (el: Element) => mdPart(el, '.find-count')!.textContent.trim();
const status = (el: Element) =>
  mdPart(el, '.find [role="status"]')!.textContent.trim();
const settle = async (el: Awaited<ReturnType<typeof make>>) => {
  await el.updateComplete;
  await el.updateComplete;
};
function type(el: Element, role: 'query' | 'replacement', text: string) {
  const input = mdPart<HTMLInputElement>(el, `[data-role="${role}"]`)!;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}
function press(target: Element, key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

describe('matching', () => {
  const texts = (query: string, options = {}) =>
    getTextMatches(value, query, options).matches.map((m) => m.text);

  it('reads the four options', () => {
    expect(texts('cat')).toEqual(['Cat', 'cat', 'Cat', 'cat']);
    expect(texts('cat', { matchCase: true })).toEqual(['cat', 'cat']);
    expect(texts('cat', { wholeWord: true })).toEqual(['Cat', 'cat', 'Cat']);
    expect(texts('cafe', { ignoreDiacritics: true })).toEqual(['Café', 'cafe']);
    expect(texts('c.t', { useRegex: true, matchCase: true })).toEqual([
      'cat',
      'cat',
    ]);
    expect(texts('c.t')).toEqual([]);
  });

  it('keeps offsets right on decomposed accents and skips empty matches', () => {
    const decomposed = 'Cafe\u0301 ok';
    expect(
      getTextMatches(decomposed, 'cafe', { ignoreDiacritics: true }).matches[0],
    ).toMatchObject({ start: 0, end: 5 });
    expect(
      getTextMatches('a\n\ud83d\ude00', 'x*', { useRegex: true }).matches,
    ).toEqual([]);
  });

  it('reports an invalid pattern and expands groups', () => {
    expect(getTextMatches(value, '(', { useRegex: true }).error).toBeTruthy();
    const [match] = getTextMatches('a-b', '(a)-(b)', {
      useRegex: true,
    }).matches;
    expect(formatReplacement('$2$1 $& $$ $9', match!, { useRegex: true })).toBe(
      'ba a-b $ $9',
    );
    expect(formatReplacement('$1', match!, {})).toBe('$1');
  });
});

describe('the find bar', () => {
  it('opens with Mod+F, counts, moves and announces without changing the text', async () => {
    const el = await make();
    const events = mdRecord(el, 'war-find-change');
    const key = press(mdTextarea(el), 'f', { ctrlKey: true });
    expect(key.defaultPrevented).toBe(true);
    await el.openFind();
    await settle(el);
    expect(mdPart(el, '.find')!.getAttribute('role')).toBe('search');
    type(el, 'query', 'cat');
    await settle(el);
    expect(count(el)).toBe('1 of 4');
    expect(status(el)).toBe('Match 1 of 4');
    await el.findNext();
    await settle(el);
    expect(count(el)).toBe('2 of 4');
    expect(el.getSelection()).toMatchObject({ start: 9, end: 12 });
    await el.findPrevious();
    await el.findPrevious();
    await settle(el);
    expect(count(el)).toBe('4 of 4');
    expect(el.getValue()).toBe(value);
    expect(events.at(-1)!.detail).toMatchObject({ total: 4, current: 4 });
    expect(mdPart(el, '.find-marks')!.querySelectorAll('mark')).toHaveLength(4);
    expect(mdPart(el, '.find-marks mark[data-current]')!.textContent).toBe(
      'cat',
    );
  });

  it('takes the selected word, says when there is nothing and closes with Escape', async () => {
    const el = await make();
    mdTextarea(el).focus();
    el.setSelection(9, 12);
    await el.openFind();
    await settle(el);
    expect(mdPart<HTMLInputElement>(el, '[data-role="query"]')!.value).toBe(
      'cat',
    );
    type(el, 'query', 'zebra');
    await settle(el);
    expect(count(el)).toBe('No matches');
    press(mdPart(el, '[data-role="query"]')!, 'Escape');
    await settle(el);
    expect(mdPart(el, '.find')).toBeNull();
    expect(mdPart(el, '.find-marks')).toBeNull();
    expect(el.shadowRoot!.activeElement).toBe(mdTextarea(el));
  });

  it('has four pressed toggles and an inline message for a bad pattern', async () => {
    const el = await make();
    await el.openFind('cat');
    await settle(el);
    const toggle = (name: string) =>
      mdPart<HTMLButtonElement>(el, `[data-option="${name}"]`)!;
    toggle('matchCase').click();
    await settle(el);
    expect(toggle('matchCase').getAttribute('aria-pressed')).toBe('true');
    expect(count(el)).toBe('1 of 2');
    toggle('useRegex').click();
    type(el, 'query', '(');
    await settle(el);
    expect(mdPart(el, '.find-error')!.textContent).toContain(
      'Invalid regular expression',
    );
    expect(el.shadowRoot!.querySelectorAll('[data-option]')).toHaveLength(4);
  });

  it('speaks Spanish', async () => {
    await import('./locales/es.js');
    const el = await make({ lang: 'es' });
    await el.openFind('cat');
    await settle(el);
    expect(count(el)).toBe('1 de 4');
  });
});

describe('replace', () => {
  it('replaces the current match and moves to the next, past a replacement that holds the query', async () => {
    const el = await make();
    await el.openReplace();
    await el.openFind('cat');
    expect(await el.replaceCurrent('bobcat')).toBe(1);
    await settle(el);
    expect(el.getValue()).toContain('# bobcat');
    expect(count(el)).toBe('2 of 4');
    expect(el.getSelection()).toMatchObject({ start: 8, end: 8 });
  });

  it('replaces all as one undo step and announces the count', async () => {
    const el = await make();
    const events = mdRecord(el, 'war-replace');
    await el.openReplace();
    await el.openFind('cat');
    expect(await el.replaceAll('cats')).toBe(4);
    await settle(el);
    expect(el.getValue()).toBe(
      '# cats\n\nA cats, a cats and a catsalogue. Café cafe.\n',
    );
    expect(events[0]!.detail).toMatchObject({
      count: 4,
      query: 'cat',
      replacement: 'cats',
    });
    expect(status(el)).toBe('Replaced 4 occurrences');
    el.undo();
    expect(el.getValue()).toBe(value);
  });

  it('does nothing while read-only, and finds matches without opening', async () => {
    const el = await make({ readOnly: true });
    expect(await el.findMatches('cat', { wholeWord: true })).toHaveLength(3);
    expect(mdPart(el, '.find')).toBeNull();
    await el.openFind('cat');
    expect(await el.replaceAll('dog')).toBe(0);
    expect(el.getValue()).toBe(value);
  });
});

describe('keeping up', () => {
  it('counts again when the app sets the value', async () => {
    const el = await mdMake({ value: 'cat cat' });
    await el.openFind('cat');
    await settle(el);
    expect(count(el)).toBe('1 of 2');
    el.value = 'cat cat cat cat';
    await vi.waitFor(() => expect(count(el)).toBe('1 of 4'));
  });

  it('takes its ranges out of the highlights with the element, and puts them back', async () => {
    const store = new Map<string, Set<unknown>>();
    vi.stubGlobal('Highlight', class extends Set {});
    vi.stubGlobal('CSS', { highlights: store });
    const size = () =>
      [...store.values()].reduce((total, set) => total + set.size, 0);
    const el = await mdMake({ defaultValue: 'cat cat', mode: 'preview' });
    await el.openFind('cat');
    await vi.waitFor(() => expect(size()).toBe(2));
    el.remove();
    expect(size()).toBe(0);
    document.body.append(el);
    await vi.waitFor(() => expect(size()).toBe(2));
    vi.unstubAllGlobals();
  });
});
