import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-month-year-picker.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import {
  pickerCells,
  pickerGrid,
  pickerInput,
  pickerNavButton,
  pressGridKey,
} from './month-year-picker-testkit.js';

async function makeConstrained(
  props: Partial<WarMonthYearPicker> = {},
): Promise<WarMonthYearPicker> {
  const el = document.createElement('war-month-year-picker');
  el.viewYear = 2025;
  el.open = true;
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

// Keep helpers referenced as A06 tests grow
void [pickerGrid, pickerInput, pickerNavButton, pressGridKey];

describe('WarMonthYearPicker A06 — Constraints and Disabled Values', () => {
  it('MONT-A06-F01 Minimum bound (min)', async () => {
    const el = await makeConstrained({
      inline: true,
      viewYear: 2024,
      min: '2024-03',
      defaultValue: '2024-06',
    });
    let changes = 0;
    el.addEventListener('war-value-change', () => {
      changes++;
    });

    const cells = pickerCells(el);
    // Jan & Feb disabled with aria-disabled="true"; Mar inclusive & selectable
    expect(cells[0]?.getAttribute('aria-disabled')).toBe('true');
    expect(cells[1]?.getAttribute('aria-disabled')).toBe('true');
    expect(cells[2]?.getAttribute('aria-disabled')).toBe('false');

    // Clicking disabled cell does nothing
    cells[0]?.click();
    await el.updateComplete;
    expect(el.getValue()?.key).toBe('2024-06');
    expect(changes).toBe(0);

    // Clicking min month (Mar) succeeds
    cells[2]?.click();
    await el.updateComplete;
    expect(el.getValue()?.key).toBe('2024-03');
    expect(changes).toBe(1);

    // Updating min at runtime re-renders disabled states
    el.min = '2024-05';
    await el.updateComplete;
    expect(pickerCells(el)[2]?.getAttribute('aria-disabled')).toBe('true');
  });

  it('MONT-A06-F02 Maximum bound (max)', async () => {
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      max: '2025-03',
      defaultValue: '2025-01',
    });
    const cells = pickerCells(el);
    // Mar inclusive; Apr onward disabled
    expect(cells[2]?.getAttribute('aria-disabled')).toBe('false');
    expect(cells[3]?.getAttribute('aria-disabled')).toBe('true');

    // min == max leaves exactly 1 selectable month
    el.min = '2025-03';
    await el.updateComplete;
    const enabled = pickerCells(el).filter(
      (c) => c.getAttribute('aria-disabled') === 'false',
    );
    expect(enabled.length).toBe(1);
    expect(enabled[0]?.dataset.key).toBe('2025-03');

    // min > max disables all cells and logs error
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    el.min = '2025-08';
    await el.updateComplete;
    const enabledInverted = pickerCells(el).filter(
      (c) => c.getAttribute('aria-disabled') === 'false',
    );
    expect(enabledInverted.length).toBe(0);
    expect(errSpy).toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('MONT-A06-F03 Bound-aware navigation and hiding of out-of-range years', async () => {
    const el = await makeConstrained({
      inline: true,
      startView: 'year',
      viewYear: 2022,
      yearsPerPage: 10,
      min: '2020-01',
      max: '2026-12',
      hideOutOfRange: true,
    });
    // Only 2020..2026 exist in DOM (7 cells)
    const keys = pickerCells(el).map((c) => c.dataset.key);
    expect(keys).toEqual(['2020', '2021', '2022', '2023', '2024', '2025', '2026']);
    // Both prev & next buttons are aria-disabled at edges
    expect(pickerNavButton(el, 'prev')?.getAttribute('aria-disabled')).toBe('true');
    expect(pickerNavButton(el, 'next')?.getAttribute('aria-disabled')).toBe('true');

    // PageUp/PageDown do not move beyond bounds
    await pressGridKey(el, 'PageUp');
    expect(el.getVisibleRange().startYear).toBe(2020);
  });

  it('MONT-A06-F04 Disable past periods (disablePast)', async () => {
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      disablePast: true,
      referenceDate: '2025-05',
    });
    const cells = pickerCells(el);
    // Jan-Apr disabled, May (index 4) enabled
    expect(cells[3]?.getAttribute('aria-disabled')).toBe('true');
    expect(cells[4]?.getAttribute('aria-disabled')).toBe('false');
    expect(el.getPeriodState('2025-04').winningCode).toBe('past');

    // Combined with later min -> effective bound is the later of the two
    el.min = '2025-07';
    await el.updateComplete;
    expect(pickerCells(el)[5]?.getAttribute('aria-disabled')).toBe('true');
    expect(pickerCells(el)[6]?.getAttribute('aria-disabled')).toBe('false');

    // Toggling off re-enables past cells (within min)
    el.min = null;
    el.disablePast = false;
    await el.updateComplete;
    expect(pickerCells(el)[0]?.getAttribute('aria-disabled')).toBe('false');
  });

  it('MONT-A06-F05 Disable future periods (disableFuture)', async () => {
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      disableFuture: true,
      referenceDate: '2025-05',
    });
    // May enabled; June onward disabled
    expect(pickerCells(el)[4]?.getAttribute('aria-disabled')).toBe('false');
    expect(pickerCells(el)[5]?.getAttribute('aria-disabled')).toBe('true');
    expect(el.getPeriodState('2025-06').winningCode).toBe('future');

    // Both disablePast and disableFuture -> only May 2025 selectable
    el.disablePast = true;
    await el.updateComplete;
    const enabled = pickerCells(el).filter(
      (c) => c.getAttribute('aria-disabled') === 'false',
    );
    expect(enabled.length).toBe(1);
    expect(enabled[0]?.dataset.key).toBe('2025-05');
  });

  it('MONT-A06-F06 Reference date and time zone for relative constraints', async () => {
    // 2025-05-31T20:00:00Z is May in America/Los_Angeles, but already June in Asia/Tokyo
    const instant = new Date('2025-05-31T20:00:00Z');
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      disablePast: true,
      referenceDate: instant,
      timeZone: 'Asia/Tokyo',
    });
    // In Tokyo it is June 2025 -> May is past and disabled
    expect(pickerCells(el)[4]?.getAttribute('aria-disabled')).toBe('true');
    expect(pickerCells(el)[5]?.getAttribute('aria-disabled')).toBe('false');

    // Switching to America/Los_Angeles re-enables May synchronously
    el.timeZone = 'America/Los_Angeles';
    await el.updateComplete;
    expect(pickerCells(el)[4]?.getAttribute('aria-disabled')).toBe('false');

    // Invalid timeZone warns and falls back gracefully
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    el.timeZone = 'Invalid/Zone_XYZ';
    await el.updateComplete;
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('MONT-A06-F07 isMonthDisabled callback', async () => {
    const calledMonths: number[] = [];
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      min: '2025-02',
      isMonthDisabled: ({ month }, ctx) => {
        calledMonths.push(month);
        if (month % 2 === 1) {
          return { disabled: true, reason: `Odd month locked (${ctx.min})` };
        }
        return false;
      },
    });
    // Jan (month 1) is short-circuited by min='2025-02', so callback is NOT invoked for month 1
    expect(calledMonths).not.toContain(1);
    // Mar (index 2) disabled with custom reason
    expect(pickerCells(el)[2]?.getAttribute('aria-disabled')).toBe('true');
    expect(el.getPeriodState('2025-03').winningReason).toBe('Odd month locked (2025-02)');
    // Apr (index 3) enabled
    expect(pickerCells(el)[3]?.getAttribute('aria-disabled')).toBe('false');

    // Throwing callback is caught, logged, and cell treated as enabled
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    el.isMonthDisabled = () => {
      throw new Error('cb boom');
    };
    await el.updateComplete;
    expect(pickerCells(el)[2]?.getAttribute('aria-disabled')).toBe('false');
    expect(errSpy).toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('MONT-A06-F08 isYearDisabled callback', async () => {
    let monthCbCalls = 0;
    const el = await makeConstrained({
      inline: true,
      viewYear: 2019,
      isYearDisabled: (year) =>
        year === 2018 || year === 2019
          ? { disabled: true, reason: 'Archived fiscal year' }
          : false,
      isMonthDisabled: () => {
        monthCbCalls++;
        return false;
      },
    });
    // All 12 months of 2019 are disabled and inherit year reason
    const cells = pickerCells(el);
    expect(cells.every((c) => c.getAttribute('aria-disabled') === 'true')).toBe(true);
    expect(el.getPeriodState('2019-06').winningReason).toBe('Archived fiscal year');
    // isMonthDisabled was short-circuited for months of disabled year
    expect(monthCbCalls).toBe(0);

    // Year grid marks 2018 & 2019 disabled
    await el.setView('year');
    await el.updateComplete;
    const cell2019 = pickerCells(el).find((c) => c.dataset.key === '2019');
    expect(cell2019?.getAttribute('aria-disabled')).toBe('true');
  });

  it('MONT-A06-F09 Derived year disabling when all months are unavailable', async () => {
    const el = await makeConstrained({
      inline: true,
      startView: 'year',
      viewYear: 2023,
      deriveYearDisabled: true,
      isMonthDisabled: ({ year }) => year === 2023,
    });
    const cell2023 = pickerCells(el).find((c) => c.dataset.key === '2023');
    expect(cell2023?.getAttribute('aria-disabled')).toBe('true');

    // Toggling deriveYearDisabled off re-enables 2023 in the year grid
    el.deriveYearDisabled = false;
    await el.updateComplete;
    expect(
      pickerCells(el).find((c) => c.dataset.key === '2023')?.getAttribute('aria-disabled'),
    ).toBe('false');
  });

  it('MONT-A06-F10 Blackout list of specific periods', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      blackoutPeriods: ['2025-08', { year: 2025, month: 12 }, 'invalid-entry'],
    });
    expect(warnSpy).toHaveBeenCalled();
    const aug = pickerCells(el)[7];
    const dec = pickerCells(el)[11];
    expect(aug?.getAttribute('aria-disabled')).toBe('true');
    expect(aug?.dataset.state).toBe('blackout');
    expect(dec?.dataset.state).toBe('blackout');
    // Non-color cue (⊘) rendered inside blackout cell
    expect(aug?.querySelector('.myp-cell-state-cue')?.textContent).toBe('⊘');
    warnSpy.mockRestore();
  });

  it('MONT-A06-F11 Blackout ranges', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      blackoutPeriods: [
        { from: '2025-06', to: '2025-09', label: 'Migration freeze' },
        { from: '2025-11', to: '2026-02', label: 'Winter freeze' },
        { from: '2025-10', to: '2025-05', label: 'Invalid inverted' },
      ],
    });
    // Invalid from > to warned and ignored
    expect(warnSpy).toHaveBeenCalled();
    // June..September disabled with 'Migration freeze'
    expect(el.getPeriodState('2025-06').winningReason).toBe('Migration freeze');
    expect(el.getPeriodState('2025-09').winningReason).toBe('Migration freeze');
    expect(el.getPeriodState('2025-10').disabled).toBe(false);
    // Cross-year range works on both 2025-12 and 2026-01
    expect(el.getPeriodState('2025-12').winningReason).toBe('Winter freeze');
    expect(el.getPeriodState('2026-01').winningReason).toBe('Winter freeze');
    warnSpy.mockRestore();
  });

  it('MONT-A06-F12 Recurring blackout rules', async () => {
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      blackoutPeriods: ['2025-03'],
      blackoutRules: [{ months: [12], label: 'Year-end close' }],
    });
    // December disabled in 2025 AND 2026; combines with explicit blackoutPeriods via OR
    expect(el.getPeriodState('2025-12').winningReason).toBe('Year-end close');
    expect(el.getPeriodState('2026-12').winningReason).toBe('Year-end close');
    expect(el.getPeriodState('2025-03').disabled).toBe(true);
    expect(pickerCells(el)[11]?.dataset.state).toBe('blackout');
  });

  it('MONT-A06-F13 Read-only periods', async () => {
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      readOnlyPeriods: ['2025-01'],
      isMonthReadOnly: ({ month }) =>
        month === 2 ? { readOnly: true, reason: 'Already filed' } : false,
    });
    const roEvents: Array<{ key: string; reason: string }> = [];
    el.addEventListener('war-readonly-activate', (e) => {
      roEvents.push((e as unknown as CustomEvent<{ key: string; reason: string }>).detail);
    });

    const jan = pickerCells(el)[0];
    const feb = pickerCells(el)[1];
    // Read-only cells are NOT aria-disabled, have aria-readonly="true" and data-state="read-only"
    expect(jan?.getAttribute('aria-disabled')).toBe('false');
    expect(jan?.getAttribute('aria-readonly')).toBe('true');
    expect(jan?.dataset.state).toBe('read-only');
    expect(jan?.querySelector('.myp-cell-state-cue')?.textContent).toBe('🔒');

    // Activating never changes value and emits war-readonly-activate
    feb?.click();
    await el.updateComplete;
    expect(el.getValue()).toBeNull();
    expect(roEvents[0]).toMatchObject({ key: '2025-02', reason: 'Already filed' });
  });

  it('MONT-A06-F14 Disabled reason feedback (tooltip and aria-describedby)', async () => {
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      showDisabledReason: true,
      blackoutPeriods: [{ from: '2025-03', to: '2025-03', label: 'Migration freeze' }],
    });
    const mar = pickerCells(el)[2];
    const descId = mar?.getAttribute('aria-describedby');
    expect(descId).toBe('myp-reason-2025-03');

    // Focusing/hovering shows reason tooltip with matching id
    mar?.dispatchEvent(new Event('focus'));
    await el.updateComplete;
    const tip = el.shadowRoot?.querySelector<HTMLElement>('[role="tooltip"]');
    expect(tip?.id).toBe(descId);
    expect(tip?.textContent?.trim()).toBe('Migration freeze');

    // Pressing Escape dismisses the tooltip without closing inline picker
    await pressGridKey(el, 'Escape');
    expect(el.shadowRoot?.querySelector('[role="tooltip"]')).toBeNull();
  });

  it('MONT-A06-F15 Keyboard focus policy for disabled cells', async () => {
    // 'focusable' (default): arrows land on disabled Feb, Enter is no-op
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      blackoutPeriods: ['2025-02'],
      disabledFocusMode: 'focusable',
    });
    await pressGridKey(el, 'ArrowRight');
    expect(pickerCells(el)[1]?.getAttribute('tabindex')).toBe('0');
    await pressGridKey(el, 'Enter');
    expect(el.getValue()).toBeNull();

    // 'skip': ArrowRight from Jan skips disabled Feb and lands on Mar (index 2)
    el.disabledFocusMode = 'skip';
    el.focusCell(0);
    await el.updateComplete;
    await pressGridKey(el, 'ArrowRight');
    expect(pickerCells(el)[2]?.getAttribute('tabindex')).toBe('0');
  });

  it('MONT-A06-F16 Typed input validation against constraints', async () => {
    const el = await makeConstrained({
      open: false,
      editable: true,
      min: '2020-01',
      blackoutPeriods: ['2025-08'],
    });
    const errors: Array<{ code: string | null }> = [];
    el.addEventListener('war-validation-error', (e) => {
      errors.push((e as unknown as CustomEvent<{ code: string | null }>).detail);
    });

    const input = pickerInput(el);
    expect(input).not.toBeNull();
    // Type beforeMin period
    if (input) {
      input.value = '2019-05';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    }
    await el.updateComplete;
    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(input?.getAttribute('aria-describedby')).toBe('myp-error-msg');
    expect(errors[0]?.code).toBe('beforeMin');

    // Type blackout period
    if (input) {
      input.value = '2025-08';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    }
    await el.updateComplete;
    expect(errors[1]?.code).toBe('blackout');

    // Correcting input clears error and aria-invalid
    if (input) {
      input.value = '2025-05';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    }
    await el.updateComplete;
    expect(input?.getAttribute('aria-invalid')).toBe('false');
    expect(el.getValue()?.key).toBe('2025-05');
  });

  it('MONT-A06-F17 Out-of-range input behaviour: reject, clamp or keep invalid', async () => {
    // 'clamp': typing 2030-01 snaps to max 2024-12
    const clampEl = await makeConstrained({
      open: false,
      editable: true,
      min: '2022-01',
      max: '2024-12',
      outOfRangeBehavior: 'clamp',
    });
    const ci = pickerInput(clampEl);
    if (ci) {
      ci.value = '2030-01';
      ci.dispatchEvent(new Event('input', { bubbles: true }));
      ci.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    }
    await clampEl.updateComplete;
    expect(clampEl.getValue()?.key).toBe('2024-12');

    // 'reject': reverts input text to last valid value
    const rejectEl = await makeConstrained({
      open: false,
      editable: true,
      min: '2022-01',
      max: '2024-12',
      defaultValue: '2023-06',
      outOfRangeBehavior: 'reject',
    });
    const ri = pickerInput(rejectEl);
    const prevText = ri?.value;
    if (ri) {
      ri.value = '2030-01';
      ri.dispatchEvent(new Event('input', { bubbles: true }));
      ri.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    }
    await rejectEl.updateComplete;
    expect(rejectEl.getValue()?.key).toBe('2023-06');
    expect(ri?.value).toBe(prevText);

    // Clamp NEVER applies to blackouts
    clampEl.blackoutPeriods = ['2023-05'];
    await clampEl.updateComplete;
    if (ci) {
      ci.value = '2023-05';
      ci.dispatchEvent(new Event('input', { bubbles: true }));
      ci.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    }
    await clampEl.updateComplete;
    expect(clampEl.getValue()?.key).toBe('2024-12');
    expect(ci?.getAttribute('aria-invalid')).toBe('true');
  });

  it('MONT-A06-F18 Initial or programmatic value that violates constraints', async () => {
    const el = await makeConstrained({
      inline: true,
      viewYear: 2021,
      min: '2022-01',
      value: '2021-03',
    });
    // Value is NOT mutated automatically
    expect(el.getValue()?.key).toBe('2021-03');
    // validate() returns { valid: false, code: 'beforeMin' }
    const res = el.validate();
    expect(res.valid).toBe(false);
    expect(res.code).toBe('beforeMin');
    // Selected cell is marked as both selected and invalid-selected
    const marCell = pickerCells(el)[2];
    expect(marCell?.getAttribute('aria-selected')).toBe('true');
    expect(marCell?.dataset.state).toBe('invalid-selected');
  });

  it('MONT-A06-F19 Dependent constraints from another field (start/end linking)', async () => {
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      defaultValue: '2025-06',
      linkedMin: { value: '2025-02', label: 'From' },
      dependencyPolicy: 'shift',
    });
    // Jan disabled with reason naming 'From'
    expect(pickerCells(el)[0]?.getAttribute('aria-disabled')).toBe('true');
    expect(el.getPeriodState('2025-01').winningReason).toContain('From');

    const depEvents: Array<{ policy: string }> = [];
    el.addEventListener('war-dependency-invalidate', (e) => {
      depEvents.push((e as unknown as CustomEvent<{ policy: string }>).detail);
    });

    // Moving From to 2025-08 shifts To to 2025-08
    el.linkedMin = { value: '2025-08', label: 'From' };
    await el.updateComplete;
    expect(depEvents[0]?.policy).toBe('shift');
    expect(el.getValue()?.key).toBe('2025-08');

    // dependencyPolicy='clear' empties To when invalidated
    el.dependencyPolicy = 'clear';
    el.linkedMin = { value: '2025-10', label: 'From' };
    await el.updateComplete;
    expect(el.getValue()).toBeNull();
  });

  it('MONT-A06-F20 Constraints depending on non-date fields', async () => {
    const el = await makeConstrained({
      inline: true,
      viewYear: 2025,
      constraintContext: { plan: 'standard' },
      constraintKey: 'standard',
      isMonthDisabled: ({ month }, ctx) => {
        const plan = (ctx.constraintContext as { plan?: string } | undefined)?.plan;
        if (plan === 'seasonal' && (month < 4 || month > 9)) {
          return { disabled: true, reason: 'Seasonal plan: Apr–Sep only' };
        }
        return false;
      },
    });
    expect(pickerCells(el)[0]?.getAttribute('aria-disabled')).toBe('false');

    // Switch plan to 'seasonal' -> Jan disabled, Apr enabled, live region announces update
    el.constraintContext = { plan: 'seasonal' };
    el.constraintKey = 'seasonal';
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 10));
    await el.updateComplete;
    expect(pickerCells(el)[0]?.getAttribute('aria-disabled')).toBe('true');
    expect(pickerCells(el)[3]?.getAttribute('aria-disabled')).toBe('false');
    expect(el.getPeriodState('2025-01').winningReason).toContain('Seasonal plan');
    expect(el.shadowRoot?.querySelector('[aria-live="polite"]')?.textContent?.trim()).toBe(
      'Available months updated',
    );
  });
});
