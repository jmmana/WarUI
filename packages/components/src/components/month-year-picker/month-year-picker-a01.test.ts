import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-month-year-picker.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import {
  pickerCells,
  pickerClearButton,
  pickerDrillButton,
  pickerGrid,
  pickerHeader,
  pickerInput,
  pickerModeButtons,
  pickerNavButton,
  pickerPopup,
  pressGridKey,
  typeAndCommit,
} from './month-year-picker-testkit.js';
import {
  parseValue,
  serializeValue,
  type WarMonthYearPickerValue,
} from './month-year-picker-model.js';

async function make(
  props: Record<string, unknown> = {},
): Promise<WarMonthYearPicker> {
  const el = document.createElement('war-month-year-picker');
  el.viewYear = 2025;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('WarMonthYearPicker A01 — Core Selection Modes', () => {
  it('MONT-A01-F01 Single month selection (month-only mode)', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await make({ mode: 'month', open: true });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(12);
    expect(pickerHeader(el)).toBeNull();
    expect(pickerGrid(el)?.getAttribute('role')).toBe('grid');
    expect(pickerGrid(el)?.getAttribute('data-cols')).toBe('4');

    const events: WarMonthYearPickerValue[] = [];
    el.addEventListener('war-value-change', (e) => {
      events.push((e as CustomEvent<{ value: WarMonthYearPickerValue }>).detail.value);
    });

    // Click March (index 2)
    cells[2]?.click();
    await el.updateComplete;

    expect(events).toHaveLength(1);
    expect(events[0]?.mode).toBe('month');
    expect(events[0]?.month).toBe(3);
    expect('year' in (events[0] ?? {})).toBe(false);
    expect(pickerInput(el)?.value).toBe('March');
    expect(el.open).toBe(false);

    // Reopen and verify aria-selected and monthGridColumns change preserves value
    el.show();
    await el.updateComplete;
    expect(pickerCells(el)[2]?.getAttribute('aria-selected')).toBe('true');

    el.monthGridColumns = 6;
    await el.updateComplete;
    expect(pickerGrid(el)?.getAttribute('data-cols')).toBe('6');
    expect(el.getValue()?.month).toBe(3);

    // Out-of-range month triggers war-invalid-value
    const invalidEvents: string[] = [];
    el.addEventListener('war-invalid-value', (e) => {
      invalidEvents.push((e as CustomEvent<{ reason: string }>).detail.reason);
    });
    expect(el.selectPeriod({ mode: 'month', month: 13 })).toBe(false);
    expect(invalidEvents.length).toBe(1);

    // Year property in month mode logs dev warning and is ignored
    expect(el.selectPeriod({ mode: 'month', month: 5, year: 2025 })).toBe(true);
    expect(warnSpy).toHaveBeenCalled();
    expect('year' in (el.getValue() ?? {})).toBe(false);
  });

  it('MONT-A01-F02 Single year selection with decade paging', async () => {
    const el = await make({
      mode: 'year',
      yearsPerPage: 12,
      defaultValue: { mode: 'year', year: 2025 },
      open: true,
    });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(12);
    expect(cells.some((c) => c.textContent?.trim() === '2025')).toBe(true);
    expect(
      cells.find((c) => c.textContent?.trim() === '2025')?.getAttribute('aria-selected'),
    ).toBe('true');

    const pageEvents: { startYear: number; endYear: number; yearsPerPage: number }[] = [];
    el.addEventListener('war-page-change', (e) => {
      pageEvents.push(
        (e as CustomEvent<{ startYear: number; endYear: number; yearsPerPage: number }>).detail,
      );
    });

    const firstYearBefore = Number(cells[0]?.textContent?.trim());
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(pageEvents).toHaveLength(1);
    expect(pageEvents[0]?.startYear).toBe(firstYearBefore + 12);
    expect(Number(pickerCells(el)[0]?.textContent?.trim())).toBe(firstYearBefore + 12);

    pickerNavButton(el, 'prev')?.click();
    await el.updateComplete;
    expect(pageEvents).toHaveLength(2);
    expect(pageEvents[1]?.startYear).toBe(firstYearBefore);

    const valEvents: WarMonthYearPickerValue[] = [];
    el.addEventListener('war-value-change', (e) => {
      valEvents.push((e as CustomEvent<{ value: WarMonthYearPickerValue }>).detail.value);
    });
    pickerCells(el)[0]?.click();
    await el.updateComplete;
    expect(valEvents).toHaveLength(1);
    expect(valEvents[0]?.mode).toBe('year');
    expect(valEvents[0]?.year).toBe(firstYearBefore);
  });

  it('MONT-A01-F03 Month-year pair selection (default mode)', async () => {
    const el = await make({ open: true });
    expect(el.getMode()).toBe('month-year');

    const viewYearEvents: number[] = [];
    const valEvents: WarMonthYearPickerValue[] = [];
    el.addEventListener('war-view-year-change', (e) => {
      viewYearEvents.push((e as CustomEvent<{ viewYear: number }>).detail.viewYear);
    });
    el.addEventListener('war-value-change', (e) => {
      valEvents.push((e as CustomEvent<{ value: WarMonthYearPickerValue }>).detail.value);
    });

    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(viewYearEvents).toEqual([2026]);
    expect(valEvents).toHaveLength(0);

    // Click April (index 3)
    pickerCells(el)[3]?.click();
    await el.updateComplete;
    expect(valEvents).toHaveLength(1);
    expect(valEvents[0]?.mode).toBe('month-year');
    expect(valEvents[0]?.year).toBe(2026);
    expect(valEvents[0]?.month).toBe(4);

    // Step to a different year and verify no month cell is marked selected
    el.show();
    await el.updateComplete;
    pickerNavButton(el, 'prev')?.click();
    await el.updateComplete;
    expect(
      pickerCells(el).some((c) => c.getAttribute('aria-selected') === 'true'),
    ).toBe(false);
  });

  it('MONT-A01-F04 Quarter selection', async () => {
    const el = await make({ mode: 'quarter', viewYear: 2025, open: true });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(4);
    expect(cells[0]?.querySelector('.myp-cell-hint')?.textContent).toBe('Jan – Mar');

    const valEvents: WarMonthYearPickerValue[] = [];
    el.addEventListener('war-value-change', (e) => {
      valEvents.push((e as CustomEvent<{ value: WarMonthYearPickerValue }>).detail.value);
    });

    // Q1
    cells[0]?.click();
    await el.updateComplete;
    expect(valEvents[0]?.quarter).toBe(1);
    expect(valEvents[0]?.year).toBe(2025);
    expect(valEvents[0]?.start).toBe('2025-01-01');
    expect(valEvents[0]?.end).toBe('2025-03-31');

    // Q4
    el.show();
    await el.updateComplete;
    pickerCells(el)[3]?.click();
    await el.updateComplete;
    expect(valEvents[1]?.quarter).toBe(4);
    expect(valEvents[1]?.start).toBe('2025-10-01');
    expect(valEvents[1]?.end).toBe('2025-12-31');

    // Toggle showPeriodHints off
    el.showPeriodHints = false;
    el.show();
    await el.updateComplete;
    expect(pickerCells(el)[0]?.querySelector('.myp-cell-hint')).toBeNull();
  });

  it('MONT-A01-F05 Half-year selection', async () => {
    const el = await make({ mode: 'half-year', viewYear: 2025, open: true });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(2);

    const valEvents: WarMonthYearPickerValue[] = [];
    el.addEventListener('war-value-change', (e) => {
      valEvents.push((e as CustomEvent<{ value: WarMonthYearPickerValue }>).detail.value);
    });

    cells[0]?.click();
    await el.updateComplete;
    expect(valEvents[0]?.half).toBe(1);
    expect(valEvents[0]?.year).toBe(2025);
    expect(valEvents[0]?.start).toBe('2025-01-01');
    expect(valEvents[0]?.end).toBe('2025-06-30');

    el.show();
    await el.updateComplete;
    pickerCells(el)[1]?.click();
    await el.updateComplete;
    expect(valEvents[1]?.half).toBe(2);
    expect(valEvents[1]?.start).toBe('2025-07-01');
    expect(valEvents[1]?.end).toBe('2025-12-31');
  });

  it('MONT-A01-F06 Fiscal period selection with configurable fiscal year', async () => {
    const el = await make({
      mode: 'fiscal',
      viewYear: 2026,
      fiscalYearStartMonth: 7,
      fiscalGranularity: 'month',
      open: true,
    });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(12);
    expect(cells[0]?.querySelector('.myp-cell-hint')?.textContent).toBe('Jul');

    const valEvents: WarMonthYearPickerValue[] = [];
    el.addEventListener('war-value-change', (e) => {
      valEvents.push((e as CustomEvent<{ value: WarMonthYearPickerValue }>).detail.value);
    });
    cells[0]?.click();
    await el.updateComplete;
    expect(valEvents[0]?.fiscalYear).toBe(2026);
    expect(valEvents[0]?.fiscalPeriod).toBe(1);
    expect(valEvents[0]?.start).toBe('2025-07-01');
    expect(valEvents[0]?.end).toBe('2025-07-31');

    // Granularity 'quarter' renders 4 cells
    el.fiscalGranularity = 'quarter';
    el.show();
    await el.updateComplete;
    expect(pickerCells(el)).toHaveLength(4);

    // Granularity 'half' renders 2 cells
    el.fiscalGranularity = 'half';
    await el.updateComplete;
    expect(pickerCells(el)).toHaveLength(2);

    // fiscalYearStartMonth=1 equals calendar months
    el.fiscalYearStartMonth = 1;
    el.fiscalGranularity = 'month';
    el.viewYear = 2025;
    await el.updateComplete;
    expect(pickerCells(el)[0]?.querySelector('.myp-cell-hint')?.textContent).toBe('Jan');
  });

  it('MONT-A01-F07 Fiscal year naming convention', async () => {
    const el = await make({
      mode: 'fiscal',
      viewYear: 2026,
      fiscalYearStartMonth: 7,
      fiscalYearNaming: 'end',
      open: true,
    });
    // Select P1 of FY2026 (starts Jul 2025)
    pickerCells(el)[0]?.click();
    await el.updateComplete;
    expect(el.getValue()?.fiscalYear).toBe(2026);
    expect(el.getValue()?.start).toBe('2025-07-01');
    expect(el.getValue()?.end).toBe('2025-07-31');

    // Switch naming to 'start' -> labelled 2025, start/end dates unchanged
    el.fiscalYearNaming = 'start';
    await el.updateComplete;
    expect(el.getValue()?.fiscalYear).toBe(2025);
    expect(el.getValue()?.start).toBe('2025-07-01');
    expect(el.getValue()?.end).toBe('2025-07-31');

    // Custom label formatter
    el.fiscalYearLabelFormatter = (_fy, startYr, endYr) =>
      `FY${startYr}/${String(endYr).slice(-2)}`;
    await el.updateComplete;
    expect(pickerInput(el)?.value).toBe('FY2025/26 P1');

    // fiscalYearStartMonth=1 produces identical labels for both naming conventions
    const calA = await make({
      mode: 'fiscal',
      viewYear: 2025,
      fiscalYearStartMonth: 1,
      fiscalYearNaming: 'end',
      defaultValue: { mode: 'fiscal', fiscalYear: 2025, fiscalPeriod: 1 },
    });
    const calB = await make({
      mode: 'fiscal',
      viewYear: 2025,
      fiscalYearStartMonth: 1,
      fiscalYearNaming: 'start',
      defaultValue: { mode: 'fiscal', fiscalYear: 2025, fiscalPeriod: 1 },
    });
    expect(pickerInput(calA)?.value).toBe(pickerInput(calB)?.value);
  });

  it('MONT-A01-F08 Default mode per instance', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const a = await make({ defaultMode: 'quarter' });
    const b = await make({ defaultMode: 'year' });
    expect(a.getMode()).toBe('quarter');
    expect(b.getMode()).toBe('year');

    // defaultMode is not re-applied after mount
    a.defaultMode = 'month';
    await a.updateComplete;
    expect(a.getMode()).toBe('quarter');

    // mode takes precedence over defaultMode with dev warning
    const c = await make({ mode: 'half-year', defaultMode: 'month' });
    expect(c.getMode()).toBe('half-year');
    expect(warnSpy).toHaveBeenCalled();
  });

  it('MONT-A01-F09 Runtime mode switching via property and method', async () => {
    const el = await make({ open: true });
    const modeEvents: { previousMode: string; mode: string; source: string }[] = [];
    el.addEventListener('war-mode-change', (e) => {
      modeEvents.push(
        (e as CustomEvent<{ previousMode: string; mode: string; source: string }>).detail,
      );
    });

    expect(el.setMode('quarter')).toBe(true);
    expect(el.getMode()).toBe('quarter');
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(pickerCells(el)).toHaveLength(4);
    expect(modeEvents[0]).toEqual({
      previousMode: 'month-year',
      mode: 'quarter',
      source: 'api',
    });

    // Bound mode prop change emits source: 'prop'
    el.mode = 'half-year';
    await el.updateComplete;
    expect(el.getMode()).toBe('half-year');
    expect(pickerCells(el)).toHaveLength(2);
    expect(modeEvents[1]).toEqual({
      previousMode: 'quarter',
      mode: 'half-year',
      source: 'prop',
    });
  });

  it('MONT-A01-F10 Built-in mode switcher control', async () => {
    const el = await make({
      showModeSwitcher: true,
      modeSwitcherPosition: 'top',
      allowedModes: ['month-year', 'quarter', 'year'],
      modeLabels: { 'month-year': 'Monthly', quarter: 'Quarterly' },
      open: true,
    });
    const btns = pickerModeButtons(el);
    expect(btns).toHaveLength(3);
    expect(btns.map((b) => b.textContent?.trim())).toEqual([
      'Monthly',
      'Quarterly',
      'Year',
    ]);
    expect(btns[0]?.getAttribute('aria-pressed')).toBe('true');

    // Click Quarterly
    btns[1]?.click();
    await el.updateComplete;
    expect(el.getMode()).toBe('quarter');
    expect(pickerModeButtons(el)[1]?.getAttribute('aria-pressed')).toBe('true');

    // Bottom position renders switcher after grid
    el.modeSwitcherPosition = 'bottom';
    await el.updateComplete;
    const popup = pickerPopup(el);
    expect(popup?.lastElementChild?.classList.contains('myp-switcher')).toBe(true);

    // Hidden switcher removes UI controls
    el.showModeSwitcher = false;
    await el.updateComplete;
    expect(pickerModeButtons(el)).toHaveLength(0);
  });

  it('MONT-A01-F11 Restricting allowed modes', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await make({
      allowedModes: ['month-year', 'quarter'],
    });
    const rejected: string[] = [];
    el.addEventListener('war-mode-rejected', (e) => {
      rejected.push((e as CustomEvent<{ requestedMode: string }>).detail.requestedMode);
    });
    expect(el.setMode('fiscal')).toBe(false);
    expect(rejected).toEqual(['fiscal']);
    expect(el.getMode()).toBe('month-year');

    // Removing active mode from allowedModes switches to first allowed mode with source 'config'
    const changes: { mode: string; source: string }[] = [];
    el.addEventListener('war-mode-change', (e) => {
      changes.push((e as CustomEvent<{ mode: string; source: string }>).detail);
    });
    el.allowedModes = ['quarter', 'year'];
    await el.updateComplete;
    expect(el.getMode()).toBe('quarter');
    expect(changes[0]?.source).toBe('config');

    // Empty allowedModes falls back to all modes and logs warning
    el.allowedModes = [];
    await el.updateComplete;
    expect(el.setMode('fiscal')).toBe(true);
    expect(warnSpy).toHaveBeenCalled();
  });

  it('MONT-A01-F12 Value conversion strategy on mode switch', async () => {
    const el = await make({
      defaultMode: 'month-year',
      defaultValue: { mode: 'month-year', year: 2025, month: 5 },
      modeSwitchValueStrategy: 'convert',
    });
    // Finer -> coarser: May 2025 -> Q2 2025 -> H1 2025 -> 2025
    el.setMode('quarter');
    expect(el.getValue()?.key).toBe('2025-Q2');
    el.setMode('half-year');
    expect(el.getValue()?.key).toBe('2025-H1');
    el.setMode('year');
    expect(el.getValue()?.key).toBe('2025');

    // Coarser -> finer: 2025 -> Jan 2025 -> Q1 2025
    el.setMode('month-year');
    expect(el.getValue()?.key).toBe('2025-01');
    el.setMode('quarter');
    expect(el.getValue()?.key).toBe('2025-Q1');

    // Into month drops year; from month uses viewYear
    el.setMode('month');
    expect(el.getValue()?.key).toBe('M01');
    expect('year' in (el.getValue() ?? {})).toBe(false);
    el.viewYear = 2027;
    el.setMode('month-year');
    expect(el.getValue()?.key).toBe('2027-01');

    // 'clear' emits valueChange(null) after modeChange
    const order: string[] = [];
    el.modeSwitchValueStrategy = 'clear';
    el.addEventListener('war-mode-change', () => order.push('mode'));
    el.addEventListener('war-value-change', (e) => {
      const val = (e as CustomEvent<{ value: WarMonthYearPickerValue | null }>).detail.value;
      order.push(`value:${val === null ? 'null' : val.key}`);
    });
    el.setMode('quarter');
    expect(order).toEqual(['mode', 'value:null']);
    expect(el.getValue()).toBeNull();

    // 'keep-pending' emits no valueChange until user selects
    el.selectPeriod({ mode: 'quarter', year: 2025, quarter: 2 });
    const countBefore = order.length;
    el.modeSwitchValueStrategy = 'keep-pending';
    el.setMode('month-year');
    expect(order.slice(countBefore)).toEqual(['mode']);
  });

  it('MONT-A01-F13 Canonical period value model', async () => {
    const keys = [
      'M03',
      '2025',
      '2025-03',
      '2025-Q2',
      '2025-H1',
      'FY2026-P01',
      'FY2026-Q2',
      'FY2026-H2',
    ];
    for (const k of keys) {
      const parsed = parseValue(k, { fiscalYearStartMonth: 7 });
      expect(parsed).not.toBeNull();
      expect(parsed?.key).toBe(k);
      expect(serializeValue(parsed)).toBe(k);
      expect(parsed?.mode).toBeTruthy();
      if (parsed?.mode !== 'month') {
        expect(parsed?.start).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(parsed?.end).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }

    // Unknown key returns null and never throws
    expect(() => parseValue('not-a-period')).not.toThrow();
    expect(parseValue('not-a-period')).toBeNull();

    // Two equal periods produce identical keys
    const a = await make({ mode: 'quarter', defaultValue: '2025-Q3' });
    const b = await make({
      mode: 'quarter',
      defaultValue: { mode: 'quarter', year: 2025, quarter: 3 },
    });
    expect(a.getValue()?.key).toBe(b.getValue()?.key);
  });

  it('MONT-A01-F14 Controlled and uncontrolled value', async () => {
    // Uncontrolled: defaultValue applied once at mount
    const u = await make({ defaultValue: '2025-02' });
    expect(u.getValue()?.key).toBe('2025-02');
    u.defaultValue = '2025-09';
    await u.updateComplete;
    expect(u.getValue()?.key).toBe('2025-02');

    // Controlled: display always reflects bound value
    const c = await make({ value: '2025-04', open: true });
    expect(pickerInput(c)?.value).toBe('April 2025');
    // User clicks May, event fires, but bound value remains April until parent updates
    const emitted: (WarMonthYearPickerValue | null)[] = [];
    c.addEventListener('war-value-change', (e) => {
      emitted.push(
        (e as CustomEvent<{ value: WarMonthYearPickerValue | null }>).detail.value,
      );
    });
    pickerCells(c)[4]?.click();
    await c.updateComplete;
    expect(emitted[0]?.key).toBe('2025-05');
    expect(c.getValue()?.key).toBe('2025-04');
    expect(pickerInput(c)?.value).toBe('April 2025');

    // Setting external value to null clears selection
    c.value = null;
    await c.updateComplete;
    expect(c.getValue()).toBeNull();
    expect(pickerInput(c)?.value).toBe('');
  });

  it('MONT-A01-F15 Clearable selection and nullable value', async () => {
    const el = await make({
      defaultMode: 'quarter',
      defaultValue: '2025-Q2',
      clearable: false,
    });
    expect(pickerClearButton(el)).toBeNull();

    el.clearable = true;
    await el.updateComplete;
    const btn = pickerClearButton(el);
    expect(btn).not.toBeNull();

    const emitted: (WarMonthYearPickerValue | null)[] = [];
    el.addEventListener('war-value-change', (e) => {
      emitted.push(
        (e as CustomEvent<{ value: WarMonthYearPickerValue | null }>).detail.value,
      );
    });

    btn?.click();
    await el.updateComplete;
    expect(el.getValue()).toBeNull();
    expect(emitted).toEqual([null]);
    expect(el.getMode()).toBe('quarter');
    // Hidden once value is null
    expect(pickerClearButton(el)).toBeNull();
  });

  it('MONT-A01-F16 Cancelable beforeModeChange event', async () => {
    const el = await make({
      defaultValue: '2025-05',
      showModeSwitcher: true,
      open: true,
    });
    const beforeSources: string[] = [];
    const afterEvents: string[] = [];

    let veto = true;
    el.addEventListener('war-before-mode-change', (e) => {
      const ce = e as CustomEvent<{ mode: string; source: string }>;
      beforeSources.push(ce.detail.source);
      if (veto) e.preventDefault();
    });
    el.addEventListener('war-mode-change', (e) => {
      afterEvents.push((e as CustomEvent<{ mode: string }>).detail.mode);
    });

    // API source vetoed
    expect(el.setMode('quarter')).toBe(false);
    expect(el.getMode()).toBe('month-year');
    expect(el.getValue()?.key).toBe('2025-05');
    expect(afterEvents).toHaveLength(0);

    // User source vetoed
    pickerModeButtons(el)
      .find((b) => b.dataset.mode === 'year')
      ?.click();
    await el.updateComplete;
    expect(el.getMode()).toBe('month-year');
    expect(afterEvents).toHaveLength(0);

    // Prop source vetoed
    el.mode = 'quarter';
    await el.updateComplete;
    expect(el.getMode()).toBe('month-year');
    expect(afterEvents).toHaveLength(0);
    expect(beforeSources).toEqual(['api', 'user', 'prop']);

    // Allow change
    veto = false;
    expect(el.setMode('quarter')).toBe(true);
    expect(el.getMode()).toBe('quarter');
    expect(afterEvents).toEqual(['quarter']);
  });

  it('MONT-A01-F17 Period boundaries in valueChange payload', async () => {
    const el = await make({ rangeEndInclusive: true });
    const ranges: ({ start: string; end: string; inclusive: boolean } | null)[] = [];
    el.addEventListener('war-value-change', (e) => {
      ranges.push(
        (
          e as CustomEvent<{
            range: { start: string; end: string; inclusive: boolean } | null;
          }>
        ).detail.range,
      );
    });

    // Leap year Feb 2024 inclusive
    el.selectPeriod({ mode: 'month-year', year: 2024, month: 2 });
    expect(ranges[0]).toEqual({
      start: '2024-02-01',
      end: '2024-02-29',
      inclusive: true,
    });
    expect(el.getPeriodRange()).toEqual(ranges[0]);

    // Exclusive end equals start of next period
    el.rangeEndInclusive = false;
    await el.updateComplete;
    el.selectPeriod({ mode: 'month-year', year: 2024, month: 2 });
    expect(ranges[1]).toEqual({
      start: '2024-02-01',
      end: '2024-03-01',
      inclusive: false,
    });
    expect(el.getPeriodRange()).toEqual(ranges[1]);

    // Month-only mode has null range
    el.setMode('month');
    el.selectPeriod({ mode: 'month', month: 2 });
    expect(el.getPeriodRange()).toBeNull();
  });

  it('MONT-A01-F18 Mode-aware keyboard navigation', async () => {
    // Tested via roving tabindex & keydown events in jsdom (real browser focus ring untested here)
    const el = await make({
      mode: 'quarter',
      quarterLayout: '2x2',
      viewYear: 2025,
      open: true,
    });
    expect(pickerGrid(el)?.getAttribute('data-cols')).toBe('2');

    // Start at index 0 (Q1), ArrowDown in 2x2 moves +2 -> index 2 (Q3)
    await pressGridKey(el, 'ArrowDown');
    expect(pickerCells(el)[2]?.getAttribute('tabindex')).toBe('0');

    // End moves to end of row -> index 3 (Q4)
    await pressGridKey(el, 'End');
    expect(pickerCells(el)[3]?.getAttribute('tabindex')).toBe('0');

    // ArrowRight crosses edge into next year (2026) and lands on Q1 (index 0)
    await pressGridKey(el, 'ArrowRight');
    expect(el.viewYear).toBe(2026);
    expect(pickerCells(el)[0]?.getAttribute('tabindex')).toBe('0');

    // Ctrl+End jumps to last cell of grid (Q4), Ctrl+Home jumps to first (Q1)
    await pressGridKey(el, 'End', { ctrlKey: true });
    expect(pickerCells(el)[3]?.getAttribute('tabindex')).toBe('0');
    await pressGridKey(el, 'Home', { ctrlKey: true });
    expect(pickerCells(el)[0]?.getAttribute('tabindex')).toBe('0');

    // Enter selects focused cell (Q1 2026)
    await pressGridKey(el, 'Enter');
    expect(el.getValue()?.key).toBe('2026-Q1');
    expect(el.open).toBe(false);

    // Escape closes without changing value
    el.show();
    await el.updateComplete;
    await pressGridKey(el, 'ArrowRight');
    await pressGridKey(el, 'Escape');
    expect(el.open).toBe(false);
    expect(el.getValue()?.key).toBe('2026-Q1');

    // 1x4 quarterLayout uses 4 columns
    el.quarterLayout = '1x4';
    el.show();
    await el.updateComplete;
    expect(pickerGrid(el)?.getAttribute('data-cols')).toBe('4');
  });

  it('MONT-A01-F19 Drill-down view vs selection mode', async () => {
    const el = await make({ mode: 'month-year', viewYear: 2025, open: true });
    const viewEvents: string[] = [];
    const valEvents: unknown[] = [];
    el.addEventListener('war-view-change', (e) => {
      viewEvents.push((e as CustomEvent<{ view: string }>).detail.view);
    });
    el.addEventListener('war-value-change', (e) => {
      valEvents.push((e as CustomEvent).detail);
    });

    // Drill up from month -> year -> decade
    pickerDrillButton(el)?.click();
    await el.updateComplete;
    expect(viewEvents).toEqual(['year']);
    expect(valEvents).toHaveLength(0);
    expect(pickerGrid(el)?.getAttribute('data-view')).toBe('year');

    pickerDrillButton(el)?.click();
    await el.updateComplete;
    expect(viewEvents).toEqual(['year', 'decade']);

    // Selecting a decade drills back down to year view
    pickerCells(el)[2]?.click();
    await el.updateComplete;
    expect(pickerGrid(el)?.getAttribute('data-view')).toBe('year');

    // Selecting a year drills back down to month view without emitting valueChange
    pickerCells(el)[0]?.click();
    await el.updateComplete;
    expect(pickerGrid(el)?.getAttribute('data-view')).toBe('month');
    expect(valEvents).toHaveLength(0);

    // allowDrillUp=false renders non-interactive header
    el.allowDrillUp = false;
    await el.updateComplete;
    expect(pickerDrillButton(el)).toBeNull();
  });

  it('MONT-A01-F20 Mode-aware typed input parsing', async () => {
    const el = await make({
      mode: 'month-year',
      editable: true,
      twoDigitYearPivot: 49,
    });
    const invalids: string[] = [];
    el.addEventListener('war-invalid-input', (e) => {
      invalids.push((e as CustomEvent<{ raw: string }>).detail.raw);
    });

    // Case- and whitespace-insensitive
    await typeAndCommit(el, '  mar   2025  ');
    expect(el.getValue()?.key).toBe('2025-03');

    // Two-digit year pivot: 25 -> 2025, 85 -> 1985
    await typeAndCommit(el, '04/25');
    expect(el.getValue()?.key).toBe('2025-04');
    await typeAndCommit(el, '04/85');
    expect(el.getValue()?.key).toBe('1985-04');

    // Input from different mode rejected when autoSwitchModeOnInput is false
    await typeAndCommit(el, 'Q3 2025');
    expect(invalids).toEqual(['Q3 2025']);
    expect(el.getValue()?.key).toBe('1985-04');

    // Custom parseInput replaces built-in parser
    el.parseInput = (raw) =>
      raw === 'xmas'
        ? parseValue('2025-12')
        : null;
    await typeAndCommit(el, 'xmas');
    expect(el.getValue()?.key).toBe('2025-12');
  });

  it('MONT-A01-F21 Auto-switch mode from typed input', async () => {
    const el = await make({
      defaultMode: 'month-year',
      editable: true,
      autoSwitchModeOnInput: true,
      allowedModes: ['month-year', 'quarter'],
    });

    const order: string[] = [];
    el.addEventListener('war-before-mode-change', () => order.push('before'));
    el.addEventListener('war-mode-change', () => order.push('mode'));
    el.addEventListener('war-value-change', () => order.push('value'));

    await typeAndCommit(el, 'Q3 2025');
    expect(el.getMode()).toBe('quarter');
    expect(el.getValue()?.key).toBe('2025-Q3');
    expect(order).toEqual(['before', 'mode', 'value']);

    // Disallowed detected mode is rejected
    const invalids: string[] = [];
    el.addEventListener('war-invalid-input', (e) => {
      invalids.push((e as CustomEvent<{ raw: string }>).detail.raw);
    });
    await typeAndCommit(el, 'H1 2025');
    expect(el.getMode()).toBe('quarter');
    expect(invalids).toEqual(['H1 2025']);

    // Veto in beforeModeChange keeps mode & value and marks input invalid
    el.addEventListener('war-before-mode-change', (e) => e.preventDefault());
    await typeAndCommit(el, 'Mar 2025');
    expect(el.getMode()).toBe('quarter');
    expect(el.getValue()?.key).toBe('2025-Q3');
    expect(pickerInput(el)?.getAttribute('aria-invalid')).toBe('true');
  });

  it('MONT-A01-F22 Programmatic selection API', async () => {
    const fixedClock = () => new Date(2025, 5, 15).getTime(); // June 2025
    const el = await make({
      defaultMode: 'month-year',
      clock: fixedClock,
    });

    // stepPeriod on null selects current period (June 2025)
    expect(el.stepPeriod(1)).toBe(true);
    expect(el.getValue()?.key).toBe('2025-06');

    // stepPeriod moves by n units
    expect(el.stepPeriod(7)).toBe(true);
    expect(el.getValue()?.key).toBe('2026-01');
    expect(el.stepPeriod(-2)).toBe(true);
    expect(el.getValue()?.key).toBe('2025-11');

    // selectPeriod with incompatible mode returns false and changes nothing
    expect(el.selectPeriod({ mode: 'quarter', year: 2025, quarter: 1 })).toBe(false);
    expect(el.getValue()?.key).toBe('2025-11');

    // In month-only mode, stepping wraps Dec -> Jan with no year
    el.setMode('month');
    el.selectPeriod({ mode: 'month', month: 12 });
    expect(el.stepPeriod(1)).toBe(true);
    expect(el.getValue()?.key).toBe('M01');
    expect('year' in (el.getValue() ?? {})).toBe(false);
  });

  it('MONT-A01-F23 Opt-in local persistence of last-used mode', async () => {
    // Nothing written unless persistMode=true and persistKey is set
    const off = await make({ persistKey: 'myp-off' });
    off.setMode('quarter');
    expect(localStorage.getItem('myp-off')).toBeNull();

    // Custom storageAdapter replaces localStorage
    const store = new Map<string, string>();
    const adapter = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    const first = await make({
      persistMode: true,
      persistKey: 'myp-mode',
      storageAdapter: adapter,
    });
    first.setMode('quarter');
    expect(store.get('myp-mode')).toBe('quarter');
    expect(localStorage.getItem('myp-mode')).toBeNull();

    // Restores persisted mode on new instance
    const second = await make({
      persistMode: true,
      persistKey: 'myp-mode',
      defaultMode: 'month-year',
      storageAdapter: adapter,
    });
    expect(second.getMode()).toBe('quarter');

    // Disallowed persisted mode is ignored -> uses defaultMode
    const restricted = await make({
      persistMode: true,
      persistKey: 'myp-mode',
      defaultMode: 'year',
      allowedModes: ['month-year', 'year'],
      storageAdapter: adapter,
    });
    expect(restricted.getMode()).toBe('year');

    // Controlled mode always overrides persisted mode
    const controlled = await make({
      persistMode: true,
      persistKey: 'myp-mode',
      mode: 'half-year',
      storageAdapter: adapter,
    });
    expect(controlled.getMode()).toBe('half-year');
  });

  it('MONT-A01-F24 Mode-specific selectable constraints', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const el = await make({
      mode: 'quarter',
      viewYear: 2023,
      minPeriod: '2023-02',
      maxPeriod: '2025-08',
      partialPeriodPolicy: 'allow',
      editable: true,
      open: true,
    });

    // Q1 2023 partially overlaps min 2023-02 -> allowed under 'allow'
    expect(pickerCells(el)[0]?.getAttribute('aria-disabled')).toBe('false');

    // Under 'disable', Q1 2023 is disabled
    el.partialPeriodPolicy = 'disable';
    await el.updateComplete;
    expect(pickerCells(el)[0]?.getAttribute('aria-disabled')).toBe('true');

    // Disabled cell cannot be selected by click, keyboard, typing, or API
    pickerCells(el)[0]?.click();
    await el.updateComplete;
    expect(el.getValue()).toBeNull();
    expect(el.selectPeriod({ mode: 'quarter', year: 2023, quarter: 1 })).toBe(false);
    await typeAndCommit(el, 'Q1 2023');
    expect(el.getValue()).toBeNull();

    // isPeriodDisabled callback receives canonical value object
    const seenModes = new Set<string>();
    el.isPeriodDisabled = (v) => {
      seenModes.add(v.mode);
      return v.quarter === 3;
    };
    await el.updateComplete;
    expect(seenModes.has('quarter')).toBe(true);
    expect(pickerCells(el)[2]?.getAttribute('aria-disabled')).toBe('true');

    // min > max disables everything and logs an error
    const bad = await make({
      mode: 'month-year',
      viewYear: 2025,
      minPeriod: '2025-10',
      maxPeriod: '2025-02',
      open: true,
    });
    expect(
      pickerCells(bad).every((c) => c.getAttribute('aria-disabled') === 'true'),
    ).toBe(true);
    expect(errSpy).toHaveBeenCalled();
  });
});
