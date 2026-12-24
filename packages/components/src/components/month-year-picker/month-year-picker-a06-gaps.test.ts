import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-month-year-picker.js';
import './full.js';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import { pickerCells, pickerGrid, pickerInput, pressGridKey } from './month-year-picker-testkit.js';

async function make(props: Partial<WarMonthYearPicker> = {}): Promise<WarMonthYearPicker> {
  const el = document.createElement('war-month-year-picker');
  el.viewYear = 2025;
  el.inline = true;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const wait = (ms = 0): Promise<void> => new Promise((done) => setTimeout(done, ms));

const live = (el: WarMonthYearPicker): string =>
  el.shadowRoot?.querySelector('[aria-live="polite"]')?.textContent?.trim() ?? '';

const describedText = (el: WarMonthYearPicker, index: number): string => {
  const id = pickerCells(el)[index]?.getAttribute('aria-describedby');
  return id ? (el.shadowRoot?.getElementById(id)?.textContent?.trim() ?? '') : '';
};

async function typeText(el: WarMonthYearPicker, text: string): Promise<void> {
  const input = pickerInput(el)!;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await el.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
  setDevMode(false);
  delete (HTMLElement.prototype as { attachInternals?: unknown }).attachInternals;
});

describe('WarMonthYearPicker A06 gaps', () => {
  it('F07 uses disabledReason for a callback that gives none, and catches errors', async () => {
    const el = await make({
      isMonthDisabled: ({ month }) => {
        if (month === 3) throw new Error('broken');
        return month === 1;
      },
      disabledReason: ({ month }) => `Closed ${month}`,
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(describedText(el, 0)).toBe('Closed 1');
    expect(el.getPeriodState('2025-03').disabled).toBe(false);
    el.disabledReason = 'Closed';
    expect(el.getPeriodState('2025-01').winningReason).toBe('Closed');
  });

  it('F07 warns when the callback is not repeatable', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    let calls = 0;
    const el = await make({ isMonthDisabled: () => calls++ % 2 === 0 });
    el.getPeriodState('2025-01');
    el.getPeriodState('2025-01');
    expect(warn.mock.calls.some((c) => String(c.join(' ')).includes('constraintKey'))).toBe(true);
  });

  it('F13 calls onReadOnlyActivate and says read-only with the reason', async () => {
    const onReadOnlyActivate = vi.fn();
    const el = await make({
      isMonthReadOnly: ({ month }) => (month === 1 ? { readOnly: true, reason: 'Closed books' } : false),
      onReadOnlyActivate,
    });
    const cell = pickerCells(el)[0]!;
    expect(cell.getAttribute('aria-disabled')).toBe('false');
    expect(describedText(el, 0)).toBe('Read-only. Closed books');
    cell.click();
    expect(onReadOnlyActivate).toHaveBeenCalledWith(
      expect.objectContaining({ key: '2025-01', reason: 'Closed books' }),
    );
    expect(el.getValue()).toBeNull();
  });

  it('F14 lists every reason in precedence order and lets renderReason replace it', async () => {
    const el = await make({ min: '2025-03', blackoutPeriods: ['2025-01'] });
    expect(describedText(el, 0)).toBe('Before earliest allowed period. Blackout period');
    el.renderReason = (state) => `${state.reasons.length} rules`;
    await el.updateComplete;
    expect(describedText(el, 0)).toBe('2 rules');
    expect(pickerCells(el)[5]!.hasAttribute('aria-describedby')).toBe(false);
  });

  it('F16 reports each error once, with errorText, inputmode and locale month names', async () => {
    const onValidationError = vi.fn();
    const el = await make({
      inline: false,
      editable: true,
      locale: 'es',
      inputMode: 'numeric',
      min: '2020-01',
      errorText: ({ code }) => `Error ${code}`,
      onValidationError,
    });
    expect(pickerInput(el)!.getAttribute('inputmode')).toBe('numeric');
    await typeText(el, '2019-05');
    expect(onValidationError).toHaveBeenCalledWith(expect.objectContaining({ code: 'beforeMin' }));
    const region = el.shadowRoot!.querySelector('[role="status"].myp-error-region')!;
    expect(region.textContent?.trim()).toBe('Error beforeMin');
    expect(el.shadowRoot!.querySelector('[role="alert"]')).toBeNull();
    await typeText(el, 'marzo 2025');
    expect(el.getValue()?.key).toBe('2025-03');
    expect(pickerInput(el)!.getAttribute('aria-invalid')).toBe('false');
  });

  it('F21 is busy while loading, ignores a stale year, and offers Retry after a failure', async () => {
    const resolvers = new Map<number, (months: number[]) => void>();
    const onAvailabilityError = vi.fn();
    let fail = false;
    const el = await make({
      onAvailabilityError,
      loadAvailability: (year) =>
        fail
          ? Promise.reject(new Error('Offline'))
          : new Promise<number[]>((resolve) => resolvers.set(year, resolve)),
    });
    await el.updateComplete;
    expect(el.loading).toBe(true);
    expect(pickerGrid(el)!.getAttribute('aria-busy')).toBe('true');
    pickerCells(el)[0]!.click();
    expect(el.getValue()).toBeNull();
    el.viewYear = 2026;
    await el.updateComplete;
    resolvers.get(2026)!([2]);
    resolvers.get(2025)!([1]);
    await wait(5);
    await el.updateComplete;
    expect(pickerCells(el)[0]!.getAttribute('aria-disabled')).toBe('false');
    expect(pickerCells(el)[1]!.getAttribute('aria-disabled')).toBe('true');
    fail = true;
    el.viewYear = 2027;
    await el.updateComplete;
    await wait(5);
    await el.updateComplete;
    expect(onAvailabilityError).toHaveBeenCalledWith(expect.objectContaining({ year: 2027, message: 'Offline' }));
    expect(el.shadowRoot!.querySelector('.myp-retry-btn')).not.toBeNull();
    expect(live(el)).toBe('Offline');
  });

  it('F22 gives the form the value and validity, and resets to defaultValue', async () => {
    const setFormValue = vi.fn();
    const setValidity = vi.fn();
    const form = document.createElement('form');
    Object.defineProperty(HTMLElement.prototype, 'attachInternals', {
      configurable: true,
      value: () => ({ form, setFormValue, setValidity }),
    });
    const el = await make({ name: 'period', required: true, min: '2025-02', defaultValue: '2025-04' });
    expect(el.getAttribute('name')).toBe('period');
    expect(el.form).toBe(form);
    expect(setFormValue).toHaveBeenLastCalledWith('2025-04');
    el.min = '2025-06';
    await el.updateComplete;
    expect(setValidity.mock.lastCall?.[0]).toEqual({ rangeUnderflow: true });
    expect(el.validity).toMatchObject({ valid: false, rangeUnderflow: true });
    el.min = '2025-02';
    el.selectPeriod('2025-07');
    await el.updateComplete;
    expect(setFormValue).toHaveBeenLastCalledWith('2025-07');
    el.formResetCallback();
    await el.updateComplete;
    expect(el.getValue()?.key).toBe('2025-04');
    el.clear();
    await el.updateComplete;
    expect(setValidity.mock.lastCall?.[0]).toEqual({ valueMissing: true });
  });

  it('F23 counts read-only as unavailable, with plural forms, once per burst', async () => {
    const el = await make({
      announceAvailability: true,
      readOnlyPeriods: ['2025-01'],
      localeText: { availabilitySummaryForms: { other: '{available} left in {year}', one: 'One left' } },
    });
    await wait(350);
    await el.updateComplete;
    expect(live(el)).toBe('11 left in 2025');
    expect(pickerGrid(el)!.getAttribute('aria-describedby')).toBe('myp-avail-summary');
    el.viewYear = 2024;
    await el.updateComplete;
    el.viewYear = 2023;
    el.isMonthDisabled = () => true;
    await el.updateComplete;
    await wait(350);
    await el.updateComplete;
    expect(live(el)).toBe('No months available in 2023');
  });

  it('F25 keeps disabled ahead of read-only and ignores unknown precedence keys', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await make({
      readOnlyPeriods: ['2025-03'],
      blackoutPeriods: ['2025-03'],
      reasonPrecedence: ['readOnly', 'nope' as never, 'blackout'],
    });
    const state = el.getPeriodState('2025-03');
    expect(state).toMatchObject({ disabled: true, readOnly: false, winningCode: 'blackout' });
    el.getPeriodState('2025-03');
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('nope'))).toHaveLength(1);
  });

  it('F26 reports only the change and announces the lost selection once', async () => {
    const onConstraintsChange = vi.fn();
    const onValidationError = vi.fn();
    const el = await make({ value: '2025-07', min: '2025-02', onConstraintsChange, onValidationError });
    const cell = pickerCells(el)[6]!;
    cell.focus();
    el.blackoutPeriods = ['2025-07'];
    await el.updateComplete;
    expect(onConstraintsChange).toHaveBeenCalledWith({ added: ['2025-07'], removed: [] });
    expect(onValidationError).toHaveBeenCalledWith(expect.objectContaining({ code: 'blackout' }));
    await wait(5);
    await el.updateComplete;
    expect(live(el)).toBe('Availability changed; selected period July 2025 is now unavailable');
    expect(pickerCells(el)[6]).toBe(cell);
    expect(el.shadowRoot!.activeElement).toBe(cell);
    el.reconcilePolicy = 'clear';
    el.blackoutPeriods = ['2025-07', '2025-08'];
    await el.updateComplete;
    expect(el.getValue()?.key).toBe('2025-07');
    await pressGridKey(el, 'ArrowRight');
  });
});

describe('WarMonthYearPicker A06 gaps, reason and view', () => {
  it('F14 closes the tooltip with Escape pressed outside the grid', async () => {
    const el = await make({ blackoutPeriods: ['2025-01'] });
    pickerCells(el)[0]!.dispatchEvent(new MouseEvent('mouseenter'));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role="tooltip"]')).not.toBeNull();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role="tooltip"]')).toBeNull();
  });

  it('F26 moves the view into range when the limits leave the shown year', async () => {
    const el = await make();
    el.min = '2030-03';
    await el.updateComplete;
    expect(el.viewYear).toBe(2030);
  });
});
