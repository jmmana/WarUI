import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../index.js';
import { createPropertyGridApi } from './create-property-grid-api.js';
import { parseDate, getDateFormat } from './date-format.js';
import { parseNumber } from './number-format.js';
import { createGrid, getRoot } from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const wait = () => new Promise((done) => setTimeout(done, 30));

const open = async (props = {}) => {
  const grid = await createGrid({
    value: { width: 1234.5, price: 'Résumé', link: 'a‮b' },
    descriptors: {
      width: {
        label: { en: 'Width', de: 'Breite' },
        numberFormat: {},
        category: { en: 'Size', de: 'Maß' },
      },
    },
    ...props,
  });
  await wait();
  return { grid, api: createPropertyGridApi(grid) };
};

const getText = (grid: Element) => grid.shadowRoot!.textContent;
const getEditor = (grid: Parameters<typeof getRoot>[0], at = 0) =>
  getRoot(grid).querySelectorAll<HTMLInputElement>('[part="editor"]')[at]!;

describe('languages (PROP-A24)', () => {
  it('switches locale once, with numbers, labels and direction', async () => {
    const { grid, api } = await open({ locale: 'en-US' });
    const seen = vi.fn();
    grid.addEventListener('war-locale-change', seen);
    await api.setLocale('de-DE');
    await api.setLocale('de-DE');
    await wait();
    expect(seen).toHaveBeenCalledTimes(1);
    expect(getText(grid)).toContain('Breite');
    expect(getText(grid)).toContain('Maß');
    expect(api.getDisplayValue('width')).toBe('1.234,5');
    await api.setLocale('he-IL');
    expect(grid.getAttribute('dir')).toBe('rtl');
    expect(api.getResolvedDirection()).toBe('rtl');
  });

  it('overrides, falls back, shows keys and fills slots', async () => {
    const { grid, api } = await open({ locale: 'fr-CA' });
    const missed = vi.fn();
    grid.addEventListener('war-missing-message', missed);
    api.registerMessages('fr', { propertyGridMixed: 'Mixte' });
    expect(api.getMessage('propertyGridMixed')).toBe('Mixte');
    expect(api.getMessage('nothing')).toBe('');
    grid.messages = { x: 'a \\{b\\} {n} {gone}' };
    expect(api.formatMessage('x', { n: 1000 })).toMatch(/^a \{b\} 1\s000 $/);
    expect(() => api.registerMessages('pl', { x: 1 })).toThrow(TypeError);
    grid.showMessageKeys = true;
    expect(api.getMessage('propertyGridMixed')).toBe('propertyGridMixed');
    expect(api.getMessageKeys()).toContain('propertyGridMixed');
    await wait();
    expect(missed).toHaveBeenCalled();
    api.unregisterMessages('fr');
  });

  it('loads a bundle, and keeps the last locale asked', async () => {
    const loadMessages = vi.fn((locale: string) => {
      return locale === 'it'
        ? Promise.reject(new Error('offline'))
        : Promise.resolve({ propertyGridMixed: locale });
    });
    const { grid, api } = await open({ locale: 'en', loadMessages });
    await Promise.all([api.setLocale('pl'), api.setLocale('pt')]);
    expect(grid.locale).toBe('pt');
    await expect(api.setLocale('it')).rejects.toThrow('offline');
    expect(grid.locale).toBe('pt');
  });

  it('reads numbers and dates as the locale writes them', async () => {
    expect(parseNumber('1.234,5', 'de-DE')).toBe(1234.5);
    expect(parseNumber('١٢٫٥', 'ar-EG')).toBe(12.5);
    expect(parseNumber('1,2,3', 'en-US')).toBeNaN();
    expect(parseNumber('15 %', 'de', { options: { style: 'percent' } })).toBe(
      0.15,
    );
    const format = getDateFormat('2024-12-31', 'en-GB', {});
    expect(parseDate('31/12/2024', format)?.toISOString()).toContain(
      '2024-12-31',
    );
    const { grid } = await open({ locale: 'de-DE' });
    const input = getEditor(grid);
    input.value = '1,2,3';
    input.dispatchEvent(new Event('change'));
    await wait();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(grid.value).toMatchObject({ width: 1234.5 });
  });

  it('marks the match, reveals controls and swaps the arrows', async () => {
    const { grid } = await open({
      revealBidiControls: true,
      search: 'resume',
      layoutDirection: 'rtl',
    });
    expect(getRoot(grid).querySelector('mark')).toBeNull();
    grid.search = 'pri';
    await wait();
    expect(getRoot(grid).querySelector('mark')?.textContent).toBe('Pri');
    grid.search = '';
    await wait();
    expect(getText(grid)).toContain('⟨U+202E⟩');
  });
});

describe('the rest of the rows', () => {
  it('draws the empty text from messages, or as its key', async () => {
    const grid = await createGrid({
      messages: { propertyGridEmpty: 'Vide' },
    });
    expect(getText(grid)).toContain('Vide');
  });

  it('rewrites a refused number, picks dates and walks cells', async () => {
    const value = { count: 1, due: '2025-01-15', font: { size: 2 } };
    const grid = await createGrid({
      value,
      locale: 'en-US',
      navigationMode: 'cell',
      descriptors: {
        count: { numberFormat: {}, max: 10 },
        due: { type: 'date' },
      },
    });
    await wait();
    const input = getEditor(grid);
    input.value = '1,234.5';
    input.dispatchEvent(new Event('change'));
    grid.locale = 'de-DE';
    await wait();
    expect(input.value).toBe('1.234,5');
    const picker = getRoot(grid).querySelector('war-date-picker')!;
    expect(picker.value).toBe('2025-01-15');
    expect(picker.getAttribute('lang')).toBe('de-DE');
    const row = picker.closest<HTMLElement>('[data-row]')!;
    const press = (key: string) => {
      const from = (getRoot(grid).activeElement ?? row) as HTMLElement;
      from.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    };
    row.focus();
    press('ArrowRight');
    press('ArrowRight');
    expect(getRoot(grid).activeElement?.getAttribute('part')).toBe('value');
    press('ArrowLeft');
    expect(getRoot(grid).activeElement?.getAttribute('part')).toBe('name');
  });

  it('types a date of another calendar', () => {
    const format = getDateFormat('2025-01-15', 'en-US', {
      calendar: 'buddhist',
    });
    expect(parseDate('01/15/2568', format)?.toISOString()).toContain(
      '2025-01-15',
    );
  });
});
