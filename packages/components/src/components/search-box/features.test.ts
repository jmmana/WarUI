import { afterEach, expect, it, vi } from 'vitest';
import { WarSearchBox } from './war-search-box.js';
import { normalizeQuery, parseOperators, splitTerms } from './query.js';
import { editDistance, matchSuggestions, parseSuggestions } from './suggest.js';
import { QueryHistory } from './history.js';

async function mount(props: Partial<WarSearchBox> = {}) {
  const box = new WarSearchBox();
  Object.assign(box, props);
  document.body.append(box);
  await box.updateComplete;
  const input = box.shadowRoot!.querySelector('input')!;
  const type = async (text: string) => {
    input.focus();
    input.value = text;
    input.dispatchEvent(new InputEvent('input'));
    await box.updateComplete;
  };
  const key = async (k: string, init: KeyboardEventInit = {}) => {
    input.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: k,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
    await box.updateComplete;
  };
  const options = () => [...box.shadowRoot!.querySelectorAll('[role=option]')];
  return { box, input, type, key, options };
}
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

it('pure helpers normalise, split and parse', () => {
  expect(normalizeQuery('  Á  b ', 'trim collapse lower accents')).toBe('a b');
  expect(normalizeQuery('<b>x</b>', 'sanitize')).toBe('bx/b');
  expect(splitTerms('a "b c" d')).toEqual(['a', 'b c', 'd']);
  expect(parseOperators('cat -dog tag:x "a b"')).toEqual({
    terms: ['cat'],
    phrases: ['a b'],
    exclude: ['dog'],
    fields: { tag: ['x'] },
  });
  expect(editDistance('kitten', 'sitten')).toBe(1);
  expect(parseSuggestions('a|G|d; b')).toEqual([
    { label: 'a', group: 'G', detail: 'd' },
    { label: 'b' },
  ]);
  const h = new QueryHistory();
  h.push('one');
  h.push('two');
  expect(h.step(-1, 'x')).toBe('two');
  expect(h.step(-1, 'x')).toBe('one');
  expect(h.step(1, 'x')).toBe('two');
  expect(h.step(1, 'x')).toBe('x');
  // Skips the newest entry when it is already the current value.
  expect(h.step(-1, 'two')).toBe('one');
});

it('SEAR-A01-F02 submits with Enter and the button', async () => {
  const { box, type, key } = await mount({ submitButton: true });
  const fn = vi.fn();
  box.addEventListener('war-search', fn);
  await type('hi');
  await key('Enter');
  box
    .shadowRoot!.querySelector<HTMLButtonElement>('[part=submit-button]')!
    .click();
  expect(fn).toHaveBeenCalledTimes(2);
});

it('SEAR-A01-F04 debounces search while typing', async () => {
  vi.useFakeTimers();
  const { box, type } = await mount({ debounce: 200 });
  const fn = vi.fn();
  box.addEventListener('war-search', fn);
  await type('a');
  await type('ab');
  vi.advanceTimersByTime(199);
  expect(fn).not.toHaveBeenCalled();
  vi.advanceTimersByTime(2);
  expect(fn).toHaveBeenCalledOnce();
  expect(
    (fn.mock.calls[0]![0] as CustomEvent<{ source: string }>).detail.source,
  ).toBe('debounce');
});

it('SEAR-A01-F05 does not search below the minimum length and hints', async () => {
  const { box, type, key } = await mount({ minLength: 3 });
  const fn = vi.fn();
  box.addEventListener('war-search', fn);
  await type('ab');
  await key('Enter');
  expect(fn).not.toHaveBeenCalled();
  expect(box.shadowRoot!.querySelector('.hint')?.textContent).toContain('3');
});

it('SEAR-A01-F06 waits for IME composition to end', async () => {
  vi.useFakeTimers();
  const { box, input } = await mount({ debounce: 50 });
  const fn = vi.fn();
  box.addEventListener('war-search', fn);
  input.dispatchEvent(new CompositionEvent('compositionstart'));
  input.value = 'に';
  input.dispatchEvent(new InputEvent('input'));
  vi.advanceTimersByTime(100);
  expect(fn).not.toHaveBeenCalled();
  input.dispatchEvent(new CompositionEvent('compositionend'));
  vi.advanceTimersByTime(100);
  expect(fn).toHaveBeenCalledOnce();
});

it('SEAR-A01-F07 normalises the query in the event', async () => {
  const { box, type, key } = await mount({
    normalizeSteps: 'trim collapse lower',
  });
  const fn = vi.fn();
  box.addEventListener('war-search', fn);
  await type('  Hello   World ');
  await key('Enter');
  expect(
    (fn.mock.calls[0]![0] as CustomEvent<{ normalized: string }>).detail
      .normalized,
  ).toBe('hello world');
  expect(box.terms).toEqual(['hello', 'world']);
});

it('SEAR-A01-F09 changes scope', async () => {
  const { box } = await mount({ scopes: 'All, Docs' });
  const fn = vi.fn();
  box.addEventListener('war-scope', fn);
  const select =
    box.shadowRoot!.querySelector<HTMLSelectElement>('[part=scope]')!;
  select.value = 'Docs';
  select.dispatchEvent(new Event('change'));
  expect(box.scope).toBe('Docs');
  expect(fn).toHaveBeenCalledOnce();
});

it('SEAR-A01-F12 exposes a programmatic API', async () => {
  const { box, input } = await mount();
  const fn = vi.fn();
  box.addEventListener('war-search', fn);
  box.setQuery('x');
  await box.updateComplete;
  expect(input.value).toBe('x');
  expect(box.submit()).toBe(true);
  box.clear();
  expect(box.value).toBe('');
});

it('SEAR-A02-F01/F02/F03/F11 suggests, highlights, navigates and selects', async () => {
  const { box, type, key, options, input } = await mount({
    suggestions: 'Apple; Apricot; Banana',
  });
  await type('ap');
  expect(options().map((o) => (o.textContent ?? '').trim())).toEqual([
    'Apple',
    'Apricot',
  ]);
  expect(box.shadowRoot!.querySelectorAll('mark').length).toBe(2);
  expect(input.getAttribute('aria-expanded')).toBe('true');
  await key('ArrowDown');
  await key('ArrowDown');
  expect(input.getAttribute('aria-activedescendant')).toBe('option-1');
  const picked = vi.fn();
  box.addEventListener('war-select', picked);
  await key('Enter');
  expect(box.value).toBe('Apricot');
  expect(picked).toHaveBeenCalledOnce();
  expect(options().length).toBe(0);
});

it('SEAR-A02-F04 completes inline with Tab', async () => {
  const { box, type, key } = await mount({
    suggestions: 'Banana',
    inline: true,
  });
  await type('ban');
  expect(box.shadowRoot!.querySelector('.ghost')).not.toBeNull();
  await key('Tab');
  expect(box.value).toBe('banana');
});

it('SEAR-A02-F05 remembers recent searches', async () => {
  localStorage.clear();
  const { box, type, key } = await mount({ recent: 't1' });
  await type('first');
  await key('Enter');
  await type('');
  box
    .shadowRoot!.querySelector('input')!
    .dispatchEvent(new FocusEvent('focus'));
  await box.updateComplete;
  expect(box.shadowRoot!.querySelector('[role=option]')?.textContent).toContain(
    'first',
  );
});

it('SEAR-A02-F06/F07 shows popular and grouped suggestions', async () => {
  const { box, type, options } = await mount({
    popular: 'cats, dogs',
    suggestions: 'Ann|People; Anchor|Things',
  });
  box
    .shadowRoot!.querySelector('input')!
    .dispatchEvent(new FocusEvent('focus'));
  await box.updateComplete;
  expect(options().length).toBe(2);
  await type('an');
  expect(
    [...box.shadowRoot!.querySelectorAll('.group')].map((g) => g.textContent),
  ).toEqual(['People', 'Things']);
});

it('SEAR-A02-F09/F10 tolerates typos and synonyms', () => {
  expect(
    matchSuggestions(parseSuggestions('Banana'), 'bananna', { fuzzy: true })
      .length,
  ).toBe(1);
  expect(matchSuggestions(parseSuggestions('Banana'), 'bananna').length).toBe(
    0,
  );
  const m = matchSuggestions(parseSuggestions('Television'), 'tv', {
    synonyms: new Map([['tv', ['television']]]),
  });
  expect(m.length).toBe(1);
});

it('SEAR-A02-F12 shows empty, loading and error states', async () => {
  const { box, type } = await mount({ suggestions: 'a', emptyText: 'Nothing' });
  await type('zzz');
  expect(box.shadowRoot!.querySelector('.state')?.textContent?.trim()).toBe(
    'Nothing',
  );
  box.error = 'Boom';
  await box.updateComplete;
  expect(box.shadowRoot!.querySelector('[role=alert]')?.textContent).toBe(
    'Boom',
  );
  expect(box.dataset['state']).toBe('error');
});

it('SEAR-A03 shows count, filters, sort and no-result recovery', async () => {
  const { box, type } = await mount({
    resultCount: 1200,
    filters: 'type:Docs, year:2024',
    sorts: 'Relevance, Newest',
    suggestions: 'Banana',
  });
  await type('ban');
  expect(box.shadowRoot!.querySelector('.summary')?.textContent).toContain(
    'results',
  );
  const fn = vi.fn();
  box.addEventListener('war-filter-remove', fn);
  box.shadowRoot!.querySelector<HTMLButtonElement>('.chip button')!.click();
  await box.updateComplete;
  expect(box.filters).toBe('year:2024');
  box.resultCount = 0;
  await type('bananna');
  expect(box.shadowRoot!.querySelector('.did-you-mean')?.textContent).toContain(
    'Banana',
  );
});

it('SEAR-A04 variants and expanding box reflect', async () => {
  const { box } = await mount({
    variant: 'filled',
    size: 'lg',
    expandable: true,
  });
  expect(box.getAttribute('variant')).toBe('filled');
  expect(box.shadowRoot!.querySelector('input')).toBeNull();
  box.shadowRoot!.querySelector<HTMLButtonElement>('[part=trigger]')!.click();
  await box.updateComplete;
  await box.updateComplete;
  expect(box.shadowRoot!.querySelector('input')).not.toBeNull();
});

it('SEAR-A04-F05 palette mode opens as a dialog', async () => {
  const { box } = await mount({ mode: 'palette', suggestions: 'Open file' });
  expect(box.shadowRoot!.querySelector('[role=dialog]')).toBeNull();
  box.open = true;
  await box.updateComplete;
  expect(box.shadowRoot!.querySelector('[role=dialog]')).not.toBeNull();
});

it('SEAR-A04-F11 shortcut focuses the box', async () => {
  const { box } = await mount({ shortcut: '/' });
  const spy = vi.spyOn(box, 'focus');
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: '/', cancelable: true }),
  );
  expect(spy).toHaveBeenCalled();
});

it('SEAR-A05-F02/F03 provider answers, drops stale ones and caches', async () => {
  const provider = vi.fn((q: string) => Promise.resolve([`${q}-1`]));
  const { box, type, options } = await mount({ provider });
  await type('ab');
  await vi.waitFor(() => expect(options().length).toBe(1));
  await type('abc');
  await type('ab');
  expect(provider).toHaveBeenCalledTimes(2);
  const failing = await mount({
    provider: () => Promise.reject(new Error('down')),
  });
  await failing.type('x');
  await vi.waitFor(() => expect(failing.box.dataset['state']).toBe('error'));
  expect(box.isConnected).toBe(true);
});

it('SEAR-A05-F07 participates in forms', async () => {
  const { box } = await mount({ name: 'q', value: 'cats' });
  if (!box.internals?.setFormValue) return;
  const form = document.createElement('form');
  document.body.append(form);
  form.append(box);
  await box.updateComplete;
  expect(new FormData(form).get('q')).toBe('cats');
});

it('SEAR-A05-F11 steps through query history with Alt+Arrow', async () => {
  const { box, type, key } = await mount();
  await type('one');
  await key('Enter');
  await type('two');
  await key('Enter');
  await key('ArrowUp', { altKey: true });
  // The newest entry is already in the box, so the first step shows 'one'.
  expect(box.value).toBe('one');
  await key('ArrowDown', { altKey: true });
  expect(box.value).toBe('two');
});

it('SEAR-A06-F01/F02 finds in a region and filters items', async () => {
  document.body.innerHTML =
    '<div id="doc">alpha beta alpha</div><ul><li class="r">alpha</li><li class="r">gamma</li></ul>';
  const { box, type } = await mount({ findIn: '#doc', filterIn: '.r' });
  await type('alpha');
  expect(box.shadowRoot!.querySelector('.find')?.textContent).toContain(
    '1 of 2',
  );
  expect(
    [...document.querySelectorAll<HTMLElement>('.r')].map((e) => e.hidden),
  ).toEqual([false, true]);
  expect(box.shadowRoot!.querySelector('.summary')?.textContent).toContain(
    '1 result',
  );
});

it('SEAR-A07 exposes combobox semantics and a live region', async () => {
  const { box, input, type } = await mount({ suggestions: 'Apple' });
  expect(input.getAttribute('role')).toBe('combobox');
  await type('a');
  expect(box.shadowRoot!.querySelector('[role=listbox]')).not.toBeNull();
  expect(box.shadowRoot!.querySelector('[aria-live]')).not.toBeNull();
});

it('SEAR-A08 reflects state attributes and renders custom templates', async () => {
  const { box, type, options } = await mount({
    suggestions: 'Apple',
    suggestionTemplate: (s) => `★ ${s.label}`,
  });
  await type('a');
  expect(box.hasAttribute('data-has-value')).toBe(true);
  expect(options()[0]!.textContent).toContain('★ Apple');
});

it('SEAR-A01-F10 turns pasted lines into one query', async () => {
  const { box, input } = await mount();
  const event = new Event('paste', { cancelable: true }) as ClipboardEvent;
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: () => 'a\nb\tc' },
  });
  input.dispatchEvent(event);
  expect(box.value).toBe('a b c');
});
