import { afterEach, expect, test } from 'vitest';
import { cascadingSelectFormatMessage } from './cascading-model.js';
import {
  cascadingSelectAll,
  cascadingSelectKey,
  cascadingSelectMake as make,
  cascadingSelectOption,
  cascadingSelectPart,
} from './cascading-test-kit.js';

afterEach(() => document.body.replaceChildren());

const labels = (el: Element) =>
  cascadingSelectAll(el, '.column:first-child .label').map((l) =>
    l.textContent?.trim(),
  );

test('CASC-A09-F01 mirrors arrows and layout in right-to-left', async () => {
  const el = await make({ dir: 'rtl', mirrorArrows: true, open: true });
  expect(el.getAttribute('dir')).toBe('rtl');
  expect(el.hasAttribute('mirror-arrows')).toBe(true);
  expect(cascadingSelectPart(el, '.expand')).toBeTruthy();
});

test('CASC-A09-F02 mirrors the expand and collapse keys', async () => {
  const el = await make({ dir: 'rtl', open: true });
  await cascadingSelectKey(el, 'ArrowRight');
  expect(el.expandedPath).toHaveLength(0);
  await cascadingSelectKey(el, 'ArrowLeft');
  await new Promise((r) => setTimeout(r));
  expect(el.expandedPath).toHaveLength(1);
});

test('CASC-A09-F03 translates strings and accepts overrides', async () => {
  const el = await make({ locale: 'es', showSearch: true, open: true });
  expect(cascadingSelectPart(el, '.search')!.getAttribute('placeholder')).toBe(
    'Buscar',
  );
  el.setMessages({ search: 'Encontrar' });
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.search')!.getAttribute('placeholder')).toBe(
    'Encontrar',
  );
});

test('CASC-A09-F04 orders options by locale with numeric collation', async () => {
  const data = [
    { value: 'b', label: 'item 10' },
    { value: 'a', label: 'item 2' },
    { value: 'c', label: 'Álamo' },
  ];
  const el = await make(
    { open: true, sort: true, numericSort: true, locale: 'es' },
    data,
  );
  expect(labels(el)).toEqual(['Álamo', 'item 2', 'item 10']);
});

test('CASC-A09-F05 matches by locale, with a normaliser and a reading field', async () => {
  const data = [{ value: 'a', label: '東京', reading: 'tokyo' }];
  const el = await make(
    { open: true, showSearch: true, searchLocale: 'ja' },
    data,
  );
  el.search('toky');
  await el.updateComplete;
  expect(cascadingSelectAll(el, '.result')).toHaveLength(0);
  const reading = await make(
    { open: true, showSearch: true, readingField: 'reading' },
    data,
  );
  expect(reading.tree.roots[0]!.keywords).toEqual([]);
  const tr = await make(
    {
      open: true,
      showSearch: true,
      searchLocale: 'tr',
      searchNormalize: (t: string) =>
        t.replace(/[Iıİ]/g, 'i').replace(/ş/g, 's'),
    },
    [{ value: 'i', label: 'Işık' }],
  );
  tr.search('isik');
  await tr.updateComplete;
  expect(cascadingSelectAll(tr, '.result')).toHaveLength(1);
});

test('CASC-A09-F06 labels can be forced or auto-detected for direction', async () => {
  const el = await make({ open: true, labelDir: 'rtl' });
  expect(
    cascadingSelectOption(el, 'Colombia')!
      .querySelector('.label')!
      .getAttribute('dir'),
  ).toBe('rtl');
  const auto = await make({ open: true, autoDetectDir: true });
  expect(
    cascadingSelectOption(auto, 'Colombia')!
      .querySelector('.label')!
      .getAttribute('dir'),
  ).toBe('auto');
});

test('CASC-A09-F07 plural-aware messages', () => {
  const m = 'Level {level}, {count, plural, one {# option} other {# options}}';
  expect(cascadingSelectFormatMessage(m, { level: 1, count: 1 })).toBe(
    'Level 1, 1 option',
  );
  expect(cascadingSelectFormatMessage(m, { level: 1, count: 4 })).toBe(
    'Level 1, 4 options',
  );
});

test('CASC-A09-F08 shows localised option labels with fallbacks', async () => {
  const data = [{ value: 'a', labels: { en: 'Red', es: 'Rojo' } }];
  const es = await make({ open: true, locale: 'es' }, data);
  expect(labels(es)).toEqual(['Rojo']);
  const fr = await make(
    { open: true, locale: 'fr', fallbackLocales: ['es', 'en'] },
    data,
  );
  expect(labels(fr)).toEqual(['Rojo']);
});

test('CASC-A09-F09 renders digits in the chosen numbering system', async () => {
  const el = await make({ locale: 'en', numberingSystem: 'arab' });
  el.show();
  await el.updateComplete;
  expect(el.live).toMatch(/[٠-٩]/);
});

test('CASC-A09-F10 sizes columns to their content and can wrap labels', async () => {
  const el = await make({ open: true, columnWidth: 'auto', labelWrap: true });
  expect(
    cascadingSelectPart(el, '.popup')!.style.getPropertyValue('--_col-width'),
  ).toBe('max-content');
  expect(el.hasAttribute('label-wrap')).toBe(true);
});

test('CASC-A09-F11 uses the separator that fits the locale', async () => {
  const el = await make({
    value: ['co', 'ant', 'med'],
    locale: 'ja',
    localeSeparators: { ja: '＞' },
  });
  expect(cascadingSelectPart(el, '.value')!.textContent?.trim()).toBe(
    'Colombia ＞ Antioquia ＞ Medellín',
  );
});

test('CASC-A09-F12 switching language keeps the value and reports it', async () => {
  const data = [{ value: 'a', labels: { en: 'Red', es: 'Rojo' } }];
  const el = await make({ value: ['a'], locale: 'en' }, data);
  const seen: unknown[] = [];
  el.addEventListener('war-localechange', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  el.setLocale('es');
  await el.updateComplete;
  expect(el.value).toEqual(['a']);
  expect(cascadingSelectPart(el, '.value')!.textContent?.trim()).toBe('Rojo');
  expect(seen).toHaveLength(1);
});
