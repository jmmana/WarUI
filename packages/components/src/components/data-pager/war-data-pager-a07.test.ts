import { afterEach, expect, test } from 'vitest';
import { WarDataPager } from './war-data-pager.js';
import {
  dataPagerPluralCategory,
  formatDataPagerDate,
  formatDataPagerNumber,
  setDataPagerMessages,
  sortDataPagerLabels,
} from './data-pager-i18n.js';

async function make(
  attrs: Record<string, string> = {},
  props: Record<string, unknown> = {},
): Promise<WarDataPager> {
  const el = new WarDataPager();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const find = (el: WarDataPager, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
afterEach(() => {
  document.body.replaceChildren();
});

test('DATAP-A07-F01 mirrors in right-to-left', async () => {
  const el = await make({ total: '95', dir: 'rtl' });
  expect(find(el, 'nav')!.getAttribute('dir')).toBe('rtl');
});

test('DATAP-A07-F02 replaces texts', async () => {
  const el = await make({ total: '95' });
  el.setMessages({ pagerRowsPerPage: 'Per sheet' });
  await el.updateComplete;
  expect(find(el, '[part="size"]')!.textContent).toContain('Per sheet');
  setDataPagerMessages('en', { pagerInvalid: 'Bad data' });
  el.total = -1;
  await el.updateComplete;
  expect(find(el, '[part="invalid"]')!.textContent).toBe('Bad data');
});

test('DATAP-A07-F03 formats numbers per locale', () => {
  expect(formatDataPagerNumber(1234.5, 'de-DE')).toBe('1.234,5');
});

test('DATAP-A07-F04 formats dates with calendar and zone', () => {
  const text = formatDataPagerDate(new Date(0), 'en-US', {
    calendar: 'buddhist',
    timeZone: 'UTC',
  });
  expect(text).toContain('2513');
});

test('DATAP-A07-F05 isolates mixed-direction text', async () => {
  const el = await make({ total: '95', bidi: 'isolate' });
  expect(find(el, 'nav')!.dataset.bidi).toBe('isolate');
});

test('DATAP-A07-F06 uses other digits', async () => {
  const el = await make({
    total: '95',
    'total-label': 'rows',
    'numbering-system': 'arab',
  });
  expect(find(el, '[part="total"]')!.textContent).toContain('٩٥');
  expect(el.state.total).toBe(95);
});

test('DATAP-A07-F07 picks plural forms', () => {
  expect(dataPagerPluralCategory(1, 'en')).toBe('one');
  expect(dataPagerPluralCategory(3, 'pl')).toBe('few');
});

test('DATAP-A07-F08 switches locale at run time keeping state', async () => {
  const el = await make({ total: '95', page: '3' });
  const seen: Event[] = [];
  el.addEventListener('war-localechange', (e) => seen.push(e));
  el.locale = 'es';
  await el.updateComplete;
  expect(el.lang).toBe('es');
  expect(el.page).toBe(3);
  expect(seen).toHaveLength(1);
});

test('DATAP-A07-F09 shows currency and units', async () => {
  const el = await make({ total: '95', 'total-label': ' ', currency: 'EUR' });
  expect(find(el, '[part="total"]')!.textContent).toContain('€');
  expect(formatDataPagerNumber(2, 'en', { unit: 'kilometer' })).toContain('km');
});

test('DATAP-A07-F10 sorts and abbreviates', () => {
  expect(sortDataPagerLabels(['10', '9'], 'en')).toEqual(['9', '10']);
  expect(formatDataPagerNumber(1500, 'en', { abbreviate: true })).toBe('1.5K');
});

test('DATAP-A07-F11 expands text in the pseudo-locale', async () => {
  const el = await make({ total: '95', 'pseudo-locale': '' });
  expect(find(el, '[part="size"]')!.textContent).toContain('[');
});

test('DATAP-A07-F12 supports vertical writing', async () => {
  const el = await make({ 'writing-mode': 'vertical-rl' });
  expect(el.writingMode).toBe('vertical-rl');
});
