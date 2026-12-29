import { afterEach, describe, expect, it, vi } from 'vitest';
import { create, getCells, handleClick } from './__fixtures__/proof.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Picker = Awaited<ReturnType<typeof create>>;

const getLabels = (el: Picker) =>
  getCells(el).map((cell) => cell.textContent.trim());
const getRows = (el: Picker) =>
  el.shadowRoot!.querySelectorAll('.cells [role=row]');
const at = (day: string) => Date.parse(`${day}T00:00:00Z`);

describe('DATE-A05-F02 year grid', () => {
  it('shows a decade with its neighbours, or without them', async () => {
    const all = await create({ startView: 'year' });
    expect(getLabels(all)).toHaveLength(12);
    expect(getCells(all)[0]!.hasAttribute('data-outside')).toBe(true);
    const own = await create({ startView: 'year', showAdjacentYears: false });
    expect(getLabels(own)[0]).toBe('2020');
    expect(getLabels(own)).toHaveLength(10);
  });

  it('stops at years 1 and 9999', async () => {
    const low = await create({ startView: 'year', viewDate: at('0001-06-01') });
    expect(getLabels(low)[0]).toBe('1');
    const high = await create({
      startView: 'year',
      viewDate: at('9999-06-01'),
    });
    expect(getLabels(high).at(-1)).toBe('9999');
  });
});

describe('DATE-A05-F03 decade labels', () => {
  it('switches the format without a new element', async () => {
    const el = await create({ startView: 'decade' });
    expect(getLabels(el)[1]).toBe('2000s');
    el.decadeLabelFormat = 'range';
    await el.updateComplete;
    expect(getLabels(el)[1]).toBe('2000-2009');
  });
});

describe('DATE-A05-F09 quarter view', () => {
  it('sits between months and years when asked', async () => {
    const el = await create({ showQuarterView: true, startView: 'year' });
    await handleClick(el, 5);
    await vi.waitFor(() => expect(el.currentView).toBe('quarter'));
    expect(getCells(el)).toHaveLength(4);
    await handleClick(el, 0);
    await vi.waitFor(() => expect(el.currentView).toBe('month'));
    el.shadowRoot!.querySelector<HTMLElement>('[part=title]')!.click();
    await el.updateComplete;
    expect(el.currentView).toBe('quarter');
  });

  it('is skipped otherwise', async () => {
    const el = await create({ startView: 'year' });
    await handleClick(el, 5);
    await vi.waitFor(() => expect(el.currentView).toBe('month'));
  });

  it.each([
    [undefined, 'Q1'],
    ['long', '1st quarter'],
    ['months', 'Jan – Mar'],
  ])('writes format %s', async (quarterLabelFormat, text) => {
    const el = await create({ mode: 'quarter', quarterLabelFormat });
    expect(getLabels(el)[0]).toBe(text);
  });

  it('adds the months under the label', async () => {
    const el = await create({ mode: 'quarter', showQuarterMonths: true });
    expect(getCells(el)[1]!.querySelector('small')!.textContent).toBe(
      'Apr – Jun',
    );
  });
});

describe('DATE-A05-F13 bounds in period views', () => {
  const bounds = {
    mode: 'month',
    min: at('2024-03-15'),
    max: at('2024-09-15'),
  };
  const isOff = (el: Picker, month: number) =>
    getCells(el)[month]!.getAttribute('aria-disabled') === 'true';

  it('keeps a partly allowed month', async () => {
    const el = await create(bounds);
    expect([isOff(el, 1), isOff(el, 2), isOff(el, 8), isOff(el, 9)]).toEqual([
      true,
      false,
      false,
      true,
    ]);
  });

  it('commits the bound with clamp', async () => {
    const el = await create({ ...bounds, partialPeriodPolicy: 'clamp' });
    await handleClick(el, 2);
    // The bound itself is committed, not the first of the month.
    expect((el.getValue() as Date).toISOString()).toContain('2024-03-15');
  });

  it('disables a month whose anchor is outside with disable', async () => {
    const el = await create({ ...bounds, partialPeriodPolicy: 'disable' });
    expect([isOff(el, 2), isOff(el, 3), isOff(el, 8)]).toEqual([
      true,
      false,
      false,
    ]);
  });
});

describe('DATE-A05-F14 year window', () => {
  it.each([
    [9, 3],
    [16, 4],
    [20, 5],
  ])('holds %i years in %i columns', async (yearsPerPage, columns) => {
    const el = await create({
      startView: 'year',
      yearsPerPage,
      yearWindowAlign: 'decade',
    });
    expect(getCells(el)).toHaveLength(yearsPerPage);
    expect(getRows(el)[0]!.children).toHaveLength(columns);
  });

  it.each([
    ['centered', 9, '2020'],
    ['centered', 12, '2019'],
    ['fixed', 12, '2024'],
  ])('%s of %i starts at %s', async (yearWindowAlign, yearsPerPage, first) => {
    const el = await create({
      startView: 'year',
      yearsPerPage,
      yearWindowAlign,
      yearWindowStart: 2000,
    });
    expect(getLabels(el)[0]).toBe(first);
  });

  it('takes 12 for a size outside 4-40, with a warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await create({
      startView: 'year',
      yearsPerPage: 50,
      yearWindowAlign: 'centered',
    });
    expect(getCells(el)).toHaveLength(12);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

const getNames = (el: Picker) =>
  getCells(el).map((cell) => cell.getAttribute('aria-label'));

describe('accessible names of the period cells', () => {
  it('spells the range of a decade after its label, whatever the format', async () => {
    const el = await create({ startView: 'decade' });
    expect(getNames(el)[3]).toBe('2020s, 2020 to 2029');
    el.decadeLabelFormat = 'range';
    await el.updateComplete;
    expect(getNames(el)[3]).toBe('2020-2029, 2020 to 2029');
    el.decadeLabelFormatter = (year) => `the ${year}s`;
    await el.updateComplete;
    expect(getNames(el)[3]).toBe('the 2020s, 2020 to 2029');
  });

  it('names the months and year of a quarter', async () => {
    const el = await create({ mode: 'quarter' });
    expect(getNames(el)[2]).toBe('Q3, July to September 2024');
    const fiscal = await create({ mode: 'quarter', fiscalYearStartMonth: 11 });
    expect(getNames(fiscal)[0]).toBe('Q1, November 2023 to January 2024');
  });

  it('says which decade or century a neighbour belongs to', async () => {
    const years = await create({ startView: 'year' });
    const described = getCells(years).map((c) => c.getAttribute('aria-description'));
    expect([described[0], described[1], described[11]]).toEqual(['previous decade', null, 'next decade']);
    const decades = await create({ startView: 'decade' });
    expect(getCells(decades)[0]!.getAttribute('aria-description')).toBe('previous century');
  });

  it('writes the months of a quarter once', async () => {
    const el = await create({ mode: 'quarter', quarterLabelFormat: 'months', showQuarterMonths: true });
    expect(getCells(el)[2]!.textContent.trim()).toBe('Jul – Sep');
  });

  it('words the quarter in Spanish from the catalogue', async () => {
    await import('./locales/es.js');
    const el = await create({ mode: 'quarter', quarterLabelFormat: 'long', lang: 'es', locale: 'es', localizedUi: true });
    expect(getCells(el)[0]!.textContent.trim()).toBe('1.º trimestre');
    expect(getNames(el)[0]).toBe('1.º trimestre, enero a marzo 2024');
  });
});
