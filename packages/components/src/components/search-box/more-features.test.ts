/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/unbound-method */
import { afterEach, expect, it, vi } from 'vitest';
import { conditionsToQuery, queryToConditions } from './builder.js';
import {
  abbreviate,
  formatSuggestionAmount,
  parseDateWords,
  presetRange,
  pseudoLocalize,
  type MetaFormat,
} from './extras.js';
import {
  loadSearchBox,
  searchBoxReferenceStates,
  warSearchBoxTestUtils as t,
} from './tooling.js';
import { WarSearchBox, type WarSearchBoxRecognizer } from './war-search-box.js';

async function mount(props: Partial<WarSearchBox> = {}) {
  const box = new WarSearchBox();
  Object.assign(box, props);
  document.body.append(box);
  await box.updateComplete;
  const $ = <T extends Element = HTMLElement>(selector: string) =>
    box.shadowRoot!.querySelector<T>(selector)!;
  const events = (name: string) => {
    const seen = vi.fn<(detail: any) => void>();
    box.addEventListener(name, (event) =>
      seen((event as CustomEvent<unknown>).detail),
    );
    return seen;
  };
  return { box, $, events };
}
const NOW = Date.UTC(2026, 11, 9, 12); // a Wednesday
const clock = {
  now: () => NOW,
  setTimeout: (run: () => void, ms: number) => setTimeout(run, ms),
  clearTimeout: (id: unknown) => clearTimeout(id as number),
};

afterEach(() => {
  document.body.replaceChildren();
  history.replaceState(null, '', location.pathname);
});

it('parses dates, formats amounts, shortens and pseudo-localises', () => {
  expect(presetRange('last-week', NOW)).toEqual({
    from: '2026-11-30',
    to: '2026-12-06',
  });
  expect(presetRange('last-month', NOW).to).toBe('2026-11-30');
  expect(parseDateWords('sales ayer', 'es', NOW)?.from).toBe('2026-12-08');
  const format: MetaFormat = {
    locale: 'en',
    dateFormat: 'medium',
    calendar: '',
    timeZone: '',
    currency: '',
    unit: 'kilometer',
    unitSystem: 'imperial',
    now: NOW,
  };
  expect(formatSuggestionAmount(10, format)).toBe('6.2 mi');
  expect(abbreviate('Extraordinary', 6, 'en')).toBe('Extra…');
  expect(pseudoLocalize('Page')).toBe('[Pàĝé ~~~]');
  const rows = queryToConditions('author:ana -draft "two words"');
  expect(conditionsToQuery(rows)).toBe('author:ana -draft "two words"');
});

it('SEAR-A01-F06, F12 reports composition and marks programmatic changes', async () => {
  const { box, $, events } = await mount();
  const composition = events('war-composition');
  const input = events('war-input');
  const search = events('war-search');
  $('input').dispatchEvent(new Event('compositionstart'));
  await t.press(box, 'Enter');
  expect(search).not.toHaveBeenCalled();
  $('input').dispatchEvent(new Event('compositionend'));
  expect(composition.mock.calls).toEqual([
    [{ active: true }],
    [{ active: false }],
  ]);
  box.setQuery('saved');
  box.setQuery(7 as unknown as string);
  box.submit();
  expect(input).toHaveBeenLastCalledWith({
    value: 'saved',
    programmatic: true,
  });
  expect(search.mock.lastCall![0].source).toBe('programmatic');
});

it('SEAR-A01-F11 dictates into the box and reports errors', async () => {
  const recognition: WarSearchBoxRecognizer = {
    lang: '',
    start: vi.fn(),
    stop: vi.fn(),
    onresult: null,
    onerror: null,
    onend: null,
  };
  const { box, $, events } = await mount({
    voice: true,
    recognizer: () => recognition,
  });
  const search = events('war-search');
  $('[part=voice-button]').click();
  await box.updateComplete;
  expect($('[part=voice-button]').getAttribute('aria-pressed')).toBe('true');
  recognition.onresult!({ results: [[{ transcript: 'red shoes' }]] });
  expect(search.mock.lastCall![0]).toMatchObject({
    value: 'red shoes',
    source: 'voice',
  });
  const voice = events('war-voice');
  recognition.onerror!({ error: 'not-allowed' });
  expect(voice).toHaveBeenCalledWith({ state: 'error', error: 'not-allowed' });
  box.destroy();
  expect(recognition.stop).toHaveBeenCalled();
});

it('SEAR-A03-F06 resets the page on a new query and restores it on Back', async () => {
  const { box, events } = await mount({ page: 1, syncUrl: 'q' });
  const search = events('war-search');
  await t.type(box, 'shoes');
  await t.press(box, 'Enter');
  box.setPage(3);
  expect(location.search).toBe('?q=shoes&q-page=3');
  await t.type(box, 'hats');
  await t.press(box, 'Enter');
  expect(box.page).toBe(1);
  history.replaceState(null, '', '?q=shoes&q-page=3');
  window.dispatchEvent(new PopStateEvent('popstate'));
  expect(search.mock.lastCall![0]).toMatchObject({
    value: 'shoes',
    page: 3,
    source: 'history',
  });
});

it('SEAR-A03-F07, F09 refines in steps and builds a query', async () => {
  const { box, $ } = await mount({ refine: true, builder: 'author' });
  await t.type(box, 'report');
  await t.press(box, 'Enter');
  await t.type(box, '2026');
  await t.press(box, 'Enter');
  expect(box.refinements).toEqual(['report', '2026']);
  box.clearRefinements(1);
  expect(box.refinements).toEqual(['report']);
  $('[part=builder-button]').click();
  await vi.waitFor(() => expect($('.builder-value')).toBeTruthy());
  const field = $<HTMLSelectElement>('.builder select');
  field.value = 'author';
  field.dispatchEvent(new Event('change'));
  await box.updateComplete;
  const value = $<HTMLInputElement>('.builder-value');
  value.value = 'ana';
  value.dispatchEvent(new InputEvent('input'));
  expect(box.value).toBe('author:ana');
  expect(box.conditions.fields).toEqual({ author: ['ana'] });
});

it('SEAR-A03-F11, A05-F06 follows a search and forgets history', async () => {
  const { box, $, events } = await mount({
    followable: true,
    newCount: 4,
    recent: 'privacy',
    value: 'jobs',
  });
  const follow = events('war-follow');
  $('[part=follow-button]').click();
  await box.updateComplete;
  expect(follow).toHaveBeenCalledWith({ followed: true, query: 'jobs' });
  expect($('[part=badge]').textContent).toContain('4 new');
  box.submit();
  expect(localStorage.getItem('war-search:privacy')).toContain('jobs');
  box.clearHistory();
  expect(localStorage.getItem('war-search:privacy')).toBe('[]');
});

it('SEAR-A06-F05, F06 offers manual entry and date ranges', async () => {
  const { box, $, events } = await mount({
    places: () => Promise.resolve([{ label: 'Main St 1', lat: 1, lon: 2 }]),
    dateParsing: true,
    clock,
  });
  const manual = events('war-manual');
  const select = events('war-select');
  await t.type(box, 'Main');
  await vi.waitFor(() => expect(box.getState().options).toHaveLength(2));
  await t.select(box, 'Main St 1');
  expect(select.mock.lastCall![0].suggestion.lat).toBe(1);
  await t.type(box, 'Nowhere');
  await vi.waitFor(() => expect(box.getState().options).toHaveLength(2));
  await t.select(box, 'as typed');
  expect(manual).toHaveBeenCalledWith({ value: 'Nowhere' });
  await t.type(box, 'sales yesterday');
  expect(box.dateRange).toEqual({ from: '2026-12-08', to: '2026-12-08' });
  $('.preset').click();
  expect(box.dateRange?.from).toBe('2026-12-09');
});

it('SEAR-A06-F10, F11 detects a scanner burst and attaches a picture', async () => {
  let time = 0;
  const { box, $, events } = await mount({
    scan: true,
    imageSearch: true,
    clock: { ...clock, now: () => time },
  });
  const search = events('war-search');
  for (const key of '4006381') {
    time += 10;
    await t.press(box, key);
  }
  await t.press(box, 'Enter');
  expect(search.mock.lastCall![0].source).toBe('scan');
  expect(
    box.attachImage(new File(['x'], 'a.txt', { type: 'text/plain' })),
  ).toBe(false);
  box.attachImage(new File(['x'], 'shoe.png', { type: 'image/png' }));
  await box.updateComplete;
  expect($('[part=image-preview]').getAttribute('alt')).toBe('shoe.png');
  box.clearImage();
  await box.updateComplete;
  expect($('[part=image-preview]')).toBeNull();
});

it('SEAR-A07-F02, F08 reports mapped keys and shows tooltips on focus', async () => {
  const { box, $, events } = await mount({
    tooltips: true,
    builder: 'a',
  });
  const keys = events('war-keydown');
  await t.press(box, 'Escape');
  expect(keys.mock.lastCall![0].key).toBe('Escape');
  $('[part=builder-button]').dispatchEvent(new FocusEvent('focus'));
  await box.updateComplete;
  expect($('[role=tooltip]').textContent).toBe('Query builder');
  $('[part=builder-button]').dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape' }),
  );
  await box.updateComplete;
  expect($('[role=tooltip]')).toBeNull();
});

it('SEAR-A09 formats, sorts, switches locale and pseudo-localises', async () => {
  const { box, $, events } = await mount({
    suggestions: [
      { label: 'Zeta', date: '2026-03-01', amount: 5 },
      { label: 'Åke zeta', amount: 1 },
    ],
    currency: 'EUR',
    timeZone: 'UTC',
    sortSuggestions: true,
  });
  box.lang = 'en';
  await box.updateComplete;
  await t.type(box, 'zeta');
  expect(box.getState().options).toEqual(['Åke zeta', 'Zeta']);
  expect($('[role=option]:last-child .value').textContent).toContain(
    'Mar 1, 2026 · €5.00',
  );
  const locale = events('war-localechange');
  box.lang = 'de';
  await vi.waitFor(() =>
    expect(locale).toHaveBeenCalledWith({ locale: 'de', direction: 'ltr' }),
  );
  box.pseudoLocale = true;
  await box.updateComplete;
  expect($('[part=clear-button]').getAttribute('aria-label')).toMatch(/~~~\]$/);
});

it('SEAR-A08, A11 exposes states, test ids, snapshot and pause', async () => {
  const { box, $ } = await mount({
    testId: 'find',
    suggestions: 'Alpha; Beta',
    debug: true,
  });
  expect($('input').dataset.testid).toBe('find-input');
  await t.type(box, 'a');
  expect(box.hasAttribute('data-open')).toBe(true);
  expect($('[part=debug]').textContent).toContain('"value": "a"');
  box.pause();
  await t.setData(box, 'Gamma');
  expect(box.getState().options).toEqual(['Alpha', 'Beta']);
  box.resume();
  await box.updateComplete;
  expect(box.getState().options).toEqual(['Gamma']);
  expect(box.eventLog.some((entry) => entry.type === 'war-input')).toBe(true);
  expect(box.exportTokens()).toContain('--war-search-box-radius');
  expect(box.diagnostics()).toEqual([]);
  box.currency = 'euro';
  expect(box.diagnostics()).toHaveLength(1);
  expect(searchBoxReferenceStates.length).toBeGreaterThan(3);
  expect(await loadSearchBox()).toBe(WarSearchBox);
});
