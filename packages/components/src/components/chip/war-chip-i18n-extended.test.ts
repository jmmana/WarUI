import { afterEach, expect, test } from 'vitest';
import {
  abbreviateChipLabel,
  formatChipDate,
  formatChipQuantity,
  sortByLocale,
  toPseudoLocale,
} from './chip-i18n.js';
import { WarChip } from './war-chip.js';
import { WarChipGroup } from './war-chip-group.js';

async function add(
  attributes: Record<string, string | true> = {},
): Promise<WarChip> {
  const chip = new WarChip();
  for (const [name, value] of Object.entries(attributes)) {
    chip.setAttribute(name, value === true ? '' : value);
  }
  document.body.append(chip);
  await chip.updateComplete;
  return chip;
}

const part = (chip: WarChip, name: string): HTMLElement | null =>
  chip.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null;

afterEach(() => {
  document.body.replaceChildren();
});

test('CHIP-A07-F04 formats dates with locale, calendar and timeZone and falls back on invalid input', async () => {
  const chip = await add({
    label: 'Release',
    locale: 'en-US',
    date: '2026-12-04T12:00:00Z',
    'time-zone': 'UTC',
  });
  expect(chip.formattedDate).toContain('2026');
  expect(part(chip, 'secondary')?.textContent?.trim()).toBe(chip.formattedDate);

  const jp = formatChipDate('2026-12-04T12:00:00Z', {
    locale: 'ja-JP',
    calendar: 'japanese',
    timeZone: 'UTC',
  });
  expect(jp).toBeTruthy();

  const fallback = formatChipDate('2026-12-04T12:00:00Z', {
    locale: 'en-US',
    timeZone: 'Invalid/Zone',
  });
  expect(fallback).toContain('2026');
  expect(formatChipDate('not-a-date', { locale: 'en-US' })).toBeUndefined();
});

test('CHIP-A07-F09 formats currency and metric/imperial units and falls back safely', async () => {
  const usd = await add({
    label: 'Budget',
    locale: 'en-US',
    count: '42',
    currency: 'USD',
  });
  expect(part(usd, 'count')?.textContent).toContain('$');

  const metric = await add({
    label: 'Distance',
    locale: 'en-US',
    count: '10',
    unit: 'kilometer',
    'unit-system': 'metric',
  });
  expect(part(metric, 'count')?.textContent).toMatch(/km/i);

  const imperial = await add({
    label: 'Distance',
    locale: 'en-US',
    count: '10',
    unit: 'kilometer',
    'unit-system': 'imperial',
  });
  expect(part(imperial, 'count')?.textContent).toMatch(/mi/i);

  const badCurrency = formatChipQuantity(10, {
    locale: 'en-US',
    currency: 'NOPE',
  });
  expect(badCurrency).toBe('10');
});

test('CHIP-A07-F10 sorts chips by locale collation and abbreviates labels grapheme-safely', async () => {
  const sorted = sortByLocale(
    ['éclair', 'zebra', 'apple', 'Álvaro'],
    (item) => item,
    'es-ES',
  );
  expect(sorted[0]).toBe('Álvaro');
  expect(sorted.at(-1)).toBe('zebra');

  const group = new WarChipGroup();
  group.items = ['Zebra', 'Éclair', 'Apple'];
  document.body.append(group);
  await group.updateComplete;
  group.sortByLocale('fr-FR');
  await group.updateComplete;
  expect(group.items).toEqual(['Apple', 'Éclair', 'Zebra']);

  const abbr = abbreviateChipLabel('Internationalization', 8, 'en-US');
  expect(abbr).toBe('Interna…');
  expect(abbreviateChipLabel('Short', 10, 'en-US')).toBe('Short');

  const chip = await add({ label: 'Internationalization', abbreviate: '8' });
  expect(part(chip, 'label')?.textContent).toContain('Interna…');
  expect(part(chip, 'label')?.getAttribute('title')).toBe(
    'Internationalization',
  );
});

test('CHIP-A07-F11 pseudo-locale expands labels and built-in messages for overflow testing', async () => {
  const pseudo = toPseudoLocale('Design');
  expect(pseudo.startsWith('[')).toBe(true);
  expect(pseudo.endsWith(']')).toBe(true);
  expect(pseudo.length).toBeGreaterThan('Design'.length);

  const chip = await add({
    label: 'Design',
    variant: 'input',
    'pseudo-locale': true,
  });
  expect(part(chip, 'label')?.textContent).toContain('[');
  expect(part(chip, 'remove')?.getAttribute('aria-label')).toContain('[');
});

test('CHIP-A07-F12 supports horizontal and vertical writing modes and validates invalid values', async () => {
  const chip = await add({ label: '縦書き', 'writing-mode': 'vertical-rl' });
  expect(chip.writingMode).toBe('vertical-rl');
  expect(chip.getAttribute('writing-mode')).toBe('vertical-rl');

  chip.setAttribute('writing-mode', 'sideways-bogus');
  await chip.updateComplete;
  expect(chip.writingMode).toBe('horizontal-tb');
});
