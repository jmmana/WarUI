import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-month-year-picker.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import type { WarMonthYearPickerRangeValue } from './month-year-picker-range.js';

async function makeRange(
  props: Record<string, unknown> = {},
): Promise<WarMonthYearPicker> {
  const el = document.createElement('war-month-year-picker');
  el.selectionMode = 'range';
  el.viewYear = 2024;
  el.open = true;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

function rangeCell(
  el: WarMonthYearPicker,
  key: string,
): HTMLButtonElement | null {
  return (
    el.shadowRoot?.querySelector<HTMLButtonElement>(
      `.myp-cell[data-range-key='${key}']`,
    ) ?? null
  );
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('WarMonthYearPicker A02 — Range Selection', () => {
  it('MONT-A02-F01 Basic month range selection', async () => {
    const el = await makeRange({ granularity: 'month' });
    const commits: WarMonthYearPickerRangeValue[] = [];
    el.addEventListener('war-range-commit', (e) => {
      commits.push((e as CustomEvent<WarMonthYearPickerRangeValue>).detail);
    });

    // First click sets start and leaves end null
    rangeCell(el, '2024-03')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 3 },
      end: null,
    });
    expect(commits).toHaveLength(0);

    // Second click sets end and emits rangeCommit once
    rangeCell(el, '2024-08')?.click();
    await el.updateComplete;
    expect(commits).toHaveLength(1);
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 3 },
      end: { year: 2024, month: 8 },
    });
    expect(rangeCell(el, '2024-03')?.getAttribute('data-range-state')).toBe('start');
    expect(rangeCell(el, '2024-05')?.getAttribute('data-range-state')).toBe('in-range');
    expect(rangeCell(el, '2024-08')?.getAttribute('data-range-state')).toBe('end');

    // Third click starts a new range
    rangeCell(el, '2024-10')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 10 },
      end: null,
    });

    // Switching back to single clears range state
    el.selectionMode = 'single';
    await el.updateComplete;
    expect(el.getRangeValue()).toBeNull();
  });

  it('MONT-A02-F02 Year range selection', async () => {
    const el = await makeRange({ granularity: 'year', yearsPerPage: 12 });
    rangeCell(el, '2020')?.click();
    await el.updateComplete;
    rangeCell(el, '2025')?.click();
    await el.updateComplete;

    // Start uses month 1, end uses month 12
    expect(el.getRangeValue()).toEqual({
      start: { year: 2020, month: 1 },
      end: { year: 2025, month: 12 },
    });
    expect(rangeCell(el, '2023')?.getAttribute('data-range-state')).toBe('in-range');

    // Changing granularity normalizes complete range
    el.granularity = 'month';
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2020, month: 1 },
      end: { year: 2025, month: 12 },
    });
  });

  it('MONT-A02-F03 Hover preview of the span', async () => {
    const el = await makeRange({
      rangeHoverPreview: true,
      previewClass: 'custom-preview',
    });
    const hovers: (WarMonthYearPickerRangeValue | null)[] = [];
    el.addEventListener('war-hover-range-change', (e) => {
      hovers.push(
        (e as CustomEvent<{ range: WarMonthYearPickerRangeValue | null }>).detail
          .range,
      );
    });

    // No preview before start is picked
    rangeCell(el, '2024-05')?.dispatchEvent(new MouseEvent('mouseenter'));
    await el.updateComplete;
    expect(rangeCell(el, '2024-05')?.classList.contains('custom-preview')).toBe(
      false,
    );

    // Pick start -> hover June previews Mar..Jun
    rangeCell(el, '2024-03')?.click();
    await el.updateComplete;
    rangeCell(el, '2024-06')?.dispatchEvent(new MouseEvent('mouseenter'));
    await el.updateComplete;
    expect(rangeCell(el, '2024-04')?.classList.contains('custom-preview')).toBe(
      true,
    );
    expect(hovers.at(-1)).toEqual({
      start: { year: 2024, month: 3 },
      end: { year: 2024, month: 6 },
    });

    // Leaving grid emits null
    el.shadowRoot
      ?.querySelector('.myp-grid')
      ?.dispatchEvent(new MouseEvent('mouseleave'));
    await el.updateComplete;
    expect(hovers.at(-1)).toBeNull();

    // rangeHoverPreview=false applies no preview classes
    el.rangeHoverPreview = false;
    await el.updateComplete;
    rangeCell(el, '2024-07')?.dispatchEvent(new MouseEvent('mouseenter'));
    await el.updateComplete;
    expect(rangeCell(el, '2024-07')?.classList.contains('custom-preview')).toBe(
      false,
    );
  });

  it('MONT-A02-F04 Auto-swap when end is picked before start', async () => {
    const el = await makeRange({ reverseSelection: 'swap' });
    const swaps: WarMonthYearPickerRangeValue[] = [];
    el.addEventListener('war-range-swapped', (e) => {
      swaps.push((e as CustomEvent<WarMonthYearPickerRangeValue>).detail);
    });

    // Pick August then March -> swapped to Mar..Aug
    rangeCell(el, '2024-08')?.click();
    await el.updateComplete;
    // Reverse hover shows preview band
    rangeCell(el, '2024-03')?.dispatchEvent(new MouseEvent('mouseenter'));
    await el.updateComplete;
    expect(rangeCell(el, '2024-05')?.getAttribute('data-range-preview')).toBe(
      'true',
    );

    rangeCell(el, '2024-03')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 3 },
      end: { year: 2024, month: 8 },
    });
    expect(swaps).toHaveLength(1);

    // Forward pick does not fire rangeSwapped
    rangeCell(el, '2024-01')?.click();
    await el.updateComplete;
    rangeCell(el, '2024-02')?.click();
    await el.updateComplete;
    expect(swaps).toHaveLength(1);
  });

  it('MONT-A02-F05 Configurable reverse-pick behavior', async () => {
    // 'reject' mode
    const el = await makeRange({ reverseSelection: 'reject' });
    const rejected: { reason: string; attempted: unknown }[] = [];
    el.addEventListener('war-range-rejected', (e) => {
      rejected.push((e as CustomEvent<{ reason: string; attempted: unknown }>).detail);
    });
    rangeCell(el, '2024-07')?.click();
    await el.updateComplete;
    expect(rangeCell(el, '2024-03')?.getAttribute('data-reverse-hint')).toBe(
      'true',
    );
    rangeCell(el, '2024-03')?.click();
    await el.updateComplete;
    expect(rejected[0]?.reason).toBe('reversed');
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 7 },
      end: null,
    });

    // 'reset' mode restarts range at earlier click
    el.reverseSelection = 'reset';
    await el.updateComplete;
    const starts: unknown[] = [];
    el.addEventListener('war-range-start-change', (e) => {
      starts.push((e as CustomEvent).detail);
    });
    rangeCell(el, '2024-02')?.click();
    await el.updateComplete;
    expect(starts).toHaveLength(1);
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 2 },
      end: null,
    });
  });

  it('MONT-A02-F06 Single-unit ranges (start equals end)', async () => {
    const el = await makeRange({ allowSingleUnitRange: true });
    rangeCell(el, '2024-04')?.click();
    await el.updateComplete;
    rangeCell(el, '2024-04')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 4 },
      end: { year: 2024, month: 4 },
    });
    expect(rangeCell(el, '2024-04')?.getAttribute('data-range-state')).toBe(
      'single',
    );

    // Disabled: same-month pick rejected, no rangeCommit
    el.allowSingleUnitRange = false;
    el.clearRange();
    await el.updateComplete;
    let commits = 0;
    const rejected: string[] = [];
    el.addEventListener('war-range-commit', () => commits++);
    el.addEventListener('war-range-rejected', (e) => {
      rejected.push((e as CustomEvent<{ reason: string }>).detail.reason);
    });
    rangeCell(el, '2024-05')?.click();
    await el.updateComplete;
    rangeCell(el, '2024-05')?.click();
    await el.updateComplete;
    expect(commits).toBe(0);
    expect(rejected).toEqual(['single-unit-disallowed']);
  });

  it('MONT-A02-F07 Minimum span length', async () => {
    const el = await makeRange({ minSpan: 3 });
    // Apr-Jun = 3 inclusive -> valid; Apr-May = 2 -> invalid
    expect(
      el.isRangeValid({
        start: { year: 2024, month: 4 },
        end: { year: 2024, month: 5 },
      }),
    ).toBe(false);
    expect(
      el.isRangeValid({
        start: { year: 2024, month: 4 },
        end: { year: 2024, month: 6 },
      }),
    ).toBe(true);

    const rejected: string[] = [];
    el.addEventListener('war-range-rejected', (e) => {
      rejected.push((e as CustomEvent<{ reason: string }>).detail.reason);
    });
    rangeCell(el, '2024-04')?.click();
    await el.updateComplete;
    rangeCell(el, '2024-05')?.click();
    await el.updateComplete;
    expect(rejected).toEqual(['min-span']);

    // Selecting June commits Apr-Jun
    rangeCell(el, '2024-06')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 4 },
      end: { year: 2024, month: 6 },
    });
  });

  it('MONT-A02-F08 Maximum span length', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await makeRange({ maxSpan: 3 });
    expect(
      el.isRangeValid({
        start: { year: 2024, month: 1 },
        end: { year: 2024, month: 3 },
      }),
    ).toBe(true);
    expect(
      el.isRangeValid({
        start: { year: 2024, month: 1 },
        end: { year: 2024, month: 4 },
      }),
    ).toBe(false);

    // Controlled value exceeding maxSpan is flagged invalid and not silently truncated
    el.rangeValue = {
      start: { year: 2024, month: 1 },
      end: { year: 2024, month: 6 },
    };
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('.myp-popup')?.getAttribute('data-range-invalid'),
    ).toBe('true');
    expect(el.getRangeValue()?.end?.month).toBe(6);

    // minSpan > maxSpan logs warning and falls back to unbounded
    const inv = await makeRange({ minSpan: 6, maxSpan: 2 });
    expect(warnSpy).toHaveBeenCalled();
    expect(
      inv.isRangeValid({
        start: { year: 2024, month: 1 },
        end: { year: 2024, month: 10 },
      }),
    ).toBe(true);
  });

  it('MONT-A02-F09 Open-ended range (no end)', async () => {
    const el = await makeRange({ allowOpenEnd: false, maxSpan: 3 });
    rangeCell(el, '2024-06')?.click();
    await el.updateComplete;
    expect(el.commitOpenRange('end')).toBe(false);

    el.allowOpenEnd = true;
    await el.updateComplete;
    const commits: WarMonthYearPickerRangeValue[] = [];
    el.addEventListener('war-range-commit', (e) => {
      commits.push((e as CustomEvent<WarMonthYearPickerRangeValue>).detail);
    });
    // maxSpan is ignored for open-ended ranges
    expect(el.commitOpenRange('end')).toBe(true);
    await el.updateComplete;
    expect(commits[0]?.end).toBeNull();
    expect(rangeCell(el, '2024-12')?.getAttribute('data-range-state')).toBe(
      'in-range',
    );
    // Shading continues across navigation into future years
    el.viewYear = 2025;
    await el.updateComplete;
    expect(rangeCell(el, '2025-03')?.getAttribute('data-range-state')).toBe(
      'in-range',
    );
  });

  it('MONT-A02-F10 Open-start range (up to a month)', async () => {
    const el = await makeRange({
      allowOpenStart: false,
      minPeriod: '2024-03',
    });
    expect(
      el.setRange({ start: null, end: { year: 2024, month: 6 } }),
    ).toBe(false);

    el.allowOpenStart = true;
    await el.updateComplete;
    expect(
      el.setRange({ start: null, end: { year: 2024, month: 6 } }),
    ).toBe(true);
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: null,
      end: { year: 2024, month: 6 },
    });
    // Min clamps shading visually without altering value
    expect(rangeCell(el, '2024-04')?.getAttribute('data-range-state')).toBe(
      'in-range',
    );
    expect(rangeCell(el, '2024-02')?.getAttribute('data-range-state')).toBeNull();

    // Both allowOpenStart and allowOpenEnd permits fully unbounded {start:null, end:null}
    el.allowOpenEnd = true;
    await el.updateComplete;
    expect(el.commitOpenRange('both')).toBe(true);
    expect(el.getRangeValue()).toEqual({ start: null, end: null });
  });

  it('MONT-A02-F11 Dual-panel layout', async () => {
    const el = await makeRange({ panels: 2, viewYear: 2024 });
    const panels = el.shadowRoot?.querySelectorAll('.myp-panel');
    expect(panels).toHaveLength(2);
    expect(panels?.[0]?.querySelector('.myp-header-title')?.textContent).toBe('2024');
    expect(panels?.[1]?.querySelector('.myp-header-title')?.textContent).toBe('2025');

    // Preview crosses panels without gaps
    rangeCell(el, '2024-11')?.click();
    await el.updateComplete;
    rangeCell(el, '2025-02')?.dispatchEvent(new MouseEvent('mouseenter'));
    await el.updateComplete;
    expect(rangeCell(el, '2024-12')?.getAttribute('data-range-preview')).toBe('true');
    expect(rangeCell(el, '2025-01')?.getAttribute('data-range-preview')).toBe('true');

    // Collapsing to 1 panel preserves selection state
    el.panels = 1;
    await el.updateComplete;
    expect(el.shadowRoot?.querySelectorAll('.myp-panel')).toHaveLength(1);
    expect(el.getRangeValue()?.start).toEqual({ year: 2024, month: 11 });
  });

  it('MONT-A02-F12 Linked vs independent panel navigation', async () => {
    const el = await makeRange({
      panels: 2,
      viewYear: 2024,
      panelNavigation: 'independent',
    });
    const navEvents: { panelIndex: number; period: number }[] = [];
    el.addEventListener('war-panel-view-change', (e) => {
      navEvents.push(
        (e as CustomEvent<{ panelIndex: number; period: number }>).detail,
      );
    });

    // Advance right panel independently -> 2026 while left stays 2024
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>(".myp-nav-btn[data-panel-nav='1'][data-nav='next']")
      ?.click();
    await el.updateComplete;
    expect(navEvents[0]).toEqual({ panelIndex: 1, period: 2026 });
    const titles = Array.from(
      el.shadowRoot?.querySelectorAll('.myp-header-title') ?? [],
    ).map((n) => n.textContent);
    expect(titles).toEqual(['2024', '2026']);

    // Right panel cannot drop <= left panel
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>(".myp-nav-btn[data-panel-nav='1'][data-nav='prev']")
      ?.click();
    await el.updateComplete;
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>(".myp-nav-btn[data-panel-nav='1'][data-nav='prev']")
      ?.click();
    await el.updateComplete;
    const titlesAfter = Array.from(
      el.shadowRoot?.querySelectorAll('.myp-header-title') ?? [],
    ).map((n) => n.textContent);
    expect(titlesAfter).toEqual(['2024', '2025']);

    // Advance right to 2027, then switch back to linked -> realigns to consecutive
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>(".myp-nav-btn[data-panel-nav='1'][data-nav='next']")
      ?.click();
    await el.updateComplete;
    el.panelNavigation = 'linked';
    await el.updateComplete;
    const linkedTitles = Array.from(
      el.shadowRoot?.querySelectorAll('.myp-header-title') ?? [],
    ).map((n) => n.textContent);
    expect(linkedTitles).toEqual(['2024', '2025']);
  });

  it('MONT-A02-F13 Ranges bounded by min/max dates', async () => {
    const el = await makeRange({
      minPeriod: '2024-03',
      maxPeriod: '2024-10',
      viewYear: 2024,
    });
    expect(rangeCell(el, '2024-02')?.getAttribute('aria-disabled')).toBe('true');
    expect(rangeCell(el, '2024-11')?.getAttribute('aria-disabled')).toBe('true');

    // Navigation arrows disable at bounds
    expect(
      el.shadowRoot
        ?.querySelector<HTMLButtonElement>(".myp-nav-btn[data-nav='prev']")
        ?.disabled,
    ).toBe(true);
    expect(
      el.shadowRoot
        ?.querySelector<HTMLButtonElement>(".myp-nav-btn[data-nav='next']")
        ?.disabled,
    ).toBe(true);

    // Out-of-bounds setRange rejected
    expect(
      el.setRange({
        start: { year: 2024, month: 1 },
        end: { year: 2024, month: 5 },
      }),
    ).toBe(false);

    // Invalid controlled value sets invalid state and keeps value unchanged
    el.rangeValue = {
      start: { year: 2024, month: 1 },
      end: { year: 2024, month: 5 },
    };
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('.myp-popup')?.getAttribute('data-range-invalid'),
    ).toBe('true');
    expect(el.getRangeValue()?.start?.month).toBe(1);
  });

  it('MONT-A02-F14 Disabled months inside a span', async () => {
    const el = await makeRange({
      disabledMonths: [{ year: 2024, month: 5 }],
      disabledInRange: 'block',
    });
    const rejected: string[] = [];
    el.addEventListener('war-range-rejected', (e) => {
      rejected.push((e as CustomEvent<{ reason: string }>).detail.reason);
    });

    // Spanning over disabled May is blocked
    rangeCell(el, '2024-03')?.click();
    await el.updateComplete;
    rangeCell(el, '2024-07')?.click();
    await el.updateComplete;
    expect(rejected).toEqual(['disabled-in-range']);

    // 'allow' permits commit and includes disabledInSpan in payload
    el.disabledInRange = 'allow';
    await el.updateComplete;
    let payload: { disabledInSpan?: unknown[] } | null = null;
    el.addEventListener('war-range-commit', (e) => {
      payload = (e as CustomEvent<{ disabledInSpan?: unknown[] }>).detail;
    });
    rangeCell(el, '2024-07')?.click();
    await el.updateComplete;
    expect(payload).toMatchObject({
      disabledInSpan: [{ year: 2024, month: 5 }],
    });
  });

  it('MONT-A02-F15 Controlled value and range events', async () => {
    const el = await makeRange({
      rangeValue: {
        start: { year: 2024, month: 2 },
        end: { year: 2024, month: 4 },
      },
    });
    const order: string[] = [];
    el.addEventListener('war-range-start-change', () => order.push('start'));
    el.addEventListener('war-range-change', () => order.push('change'));
    el.addEventListener('war-range-commit', () => order.push('commit'));

    rangeCell(el, '2024-06')?.click();
    await el.updateComplete;
    // Escape during selection restores previous committed value
    el.shadowRoot
      ?.querySelector('.myp-grid')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 2 },
      end: { year: 2024, month: 4 },
    });

    // Complete selection fires deterministic event order, controlled value stays bound
    order.length = 0;
    rangeCell(el, '2024-06')?.click();
    await el.updateComplete;
    rangeCell(el, '2024-08')?.click();
    await el.updateComplete;
    expect(order).toEqual(['start', 'change', 'change', 'commit']);
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 2 },
      end: { year: 2024, month: 4 },
    });
  });

  it('MONT-A02-F16 Clear and restart a range', async () => {
    const el = await makeRange({ clearable: true, minSpan: 2 });
    let cleared = 0;
    el.addEventListener('war-range-clear', () => cleared++);

    // setRange validates against span limits
    expect(
      el.setRange({
        start: { year: 2024, month: 3 },
        end: { year: 2024, month: 3 },
      }),
    ).toBe(false);
    expect(
      el.setRange({
        start: { year: 2024, month: 3 },
        end: { year: 2024, month: 5 },
      }),
    ).toBe(true);

    // clearRange resets to idle and emits rangeClear
    el.clearRange();
    await el.updateComplete;
    expect(el.getRangeValue()).toBeNull();
    expect(cleared).toBe(1);

    // Clicking any cell on a completed range begins a new start
    el.setRange({
      start: { year: 2024, month: 1 },
      end: { year: 2024, month: 3 },
    });
    await el.updateComplete;
    rangeCell(el, '2024-09')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 9 },
      end: null,
    });
  });

  it('MONT-A02-F17 Adjusting one endpoint of an existing range', async () => {
    const el = await makeRange({
      editMode: 'endpoint',
      activeEndpoint: 'end',
      defaultRangeValue: {
        start: { year: 2024, month: 3 },
        end: { year: 2024, month: 6 },
      },
    });
    // Clicking Aug updates only end
    rangeCell(el, '2024-08')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 3 },
      end: { year: 2024, month: 8 },
    });

    // Moving end past start follows reverseSelection ('swap')
    rangeCell(el, '2024-01')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 1 },
      end: { year: 2024, month: 3 },
    });

    // focusEndpoint('end') sets activeEndpoint to 'end'
    el.focusEndpoint('end');
    await el.updateComplete;
    expect(el.activeEndpoint).toBe('end');
  });

  it('MONT-A02-F18 Keyboard range selection', async () => {
    const el = await makeRange({ maxSpan: 3, viewYear: 2024 });
    const grid = el.shadowRoot?.querySelector('.myp-grid');

    // Enter picks Jan 2024 as start
    grid?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 1 },
      end: null,
    });

    // Shift+ArrowRight extends preview respecting maxSpan
    grid?.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        shiftKey: true,
        bubbles: true,
      }),
    );
    await el.updateComplete;
    grid?.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        shiftKey: true,
        bubbles: true,
      }),
    );
    await el.updateComplete;
    // Third Shift+ArrowRight (4 months > maxSpan=3) is rejected
    const rejected: string[] = [];
    el.addEventListener('war-range-rejected', (e) => {
      rejected.push((e as CustomEvent<{ reason: string }>).detail.reason);
    });
    grid?.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        shiftKey: true,
        bubbles: true,
      }),
    );
    await el.updateComplete;
    expect(rejected).toEqual(['span-limit']);

    // Enter commits Jan..Mar 2024
    grid?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 1 },
      end: { year: 2024, month: 3 },
    });
  });

  it('MONT-A02-F19 Screen-reader range announcements', async () => {
    // Verified via DOM live-region text in jsdom (live screen reader untested)
    const el = await makeRange({
      announcements: {
        commit: 'Range {start} -> {end} ({length})',
      },
    });
    const liveRegions = el.shadowRoot?.querySelectorAll('[aria-live="polite"]');
    expect(liveRegions).toHaveLength(1);

    el.setRange({
      start: { year: 2024, month: 2 },
      end: { year: 2024, month: 5 },
    });
    await el.updateComplete;
    expect(liveRegions?.[0]?.textContent?.trim()).toBe(
      'Range February 2024 -> May 2024 (4)',
    );
  });

  it('MONT-A02-F20 Span length indicator', async () => {
    const el = await makeRange({
      showSpanLength: true,
      minSpan: 3,
      maxSpan: 6,
      defaultRangeValue: {
        start: { year: 2024, month: 4 },
        end: { year: 2024, month: 6 },
      },
    });
    const ind = () =>
      el.shadowRoot?.querySelector<HTMLElement>('.myp-span-indicator');
    expect(ind()?.textContent?.trim()).toBe('3 months');
    expect(ind()?.getAttribute('data-limit-state')).toBe('ok');

    // Hover preview under min shows under-min limit state
    rangeCell(el, '2024-04')?.click();
    await el.updateComplete;
    rangeCell(el, '2024-05')?.dispatchEvent(new MouseEvent('mouseenter'));
    await el.updateComplete;
    expect(ind()?.textContent?.trim()).toBe('2 months');
    expect(ind()?.getAttribute('data-limit-state')).toBe('under-min');

    // Custom formatter
    el.formatSpanLength = (count, _unit, state) => `${count}m [${state}]`;
    await el.updateComplete;
    expect(ind()?.textContent?.trim()).toBe('2m [under-min]');
  });

  it('MONT-A02-F21 Range presets', async () => {
    const refDate = new Date(2024, 5, 15); // June 2024
    const el = await makeRange({
      presetReferenceDate: refDate,
      presets: [
        {
          id: 'ytd',
          label: 'YTD',
          resolve: (d: Date) => ({
            start: { year: d.getFullYear(), month: 1 },
            end: { year: d.getFullYear(), month: d.getMonth() + 1 },
          }),
        },
        {
          id: 'q1',
          label: 'Q1',
          resolve: (d: Date) => ({
            start: { year: d.getFullYear(), month: 1 },
            end: { year: d.getFullYear(), month: 3 },
          }),
        },
      ],
    });
    const selectedIds: string[] = [];
    el.addEventListener('war-preset-select', (e) => {
      selectedIds.push((e as CustomEvent<{ id: string }>).detail.id);
    });

    el.shadowRoot
      ?.querySelector<HTMLButtonElement>(".myp-preset-btn[data-preset-id='ytd']")
      ?.click();
    await el.updateComplete;
    expect(selectedIds).toEqual(['ytd']);
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 1 },
      end: { year: 2024, month: 6 },
    });
    expect(
      el.shadowRoot
        ?.querySelector(".myp-preset-btn[data-preset-id='ytd']")
        ?.getAttribute('aria-pressed'),
    ).toBe('true');

    // Manual edit clears active preset highlight
    el.setRange({
      start: { year: 2024, month: 2 },
      end: { year: 2024, month: 5 },
    });
    await el.updateComplete;
    expect(
      el.shadowRoot
        ?.querySelector(".myp-preset-btn[data-preset-id='ytd']")
        ?.getAttribute('aria-pressed'),
    ).toBe('false');
  });

  it('MONT-A02-F22 Typed range input', async () => {
    const el = await makeRange({
      showInputs: true,
      allowOpenEnd: true,
      maxSpan: 4,
    });
    const startInput = el.shadowRoot?.querySelector<HTMLInputElement>(
      ".myp-range-input[data-range-input='start']",
    );
    const endInput = el.shadowRoot?.querySelector<HTMLInputElement>(
      ".myp-range-input[data-range-input='end']",
    );
    expect(startInput).not.toBeNull();
    expect(endInput).not.toBeNull();

    // Type start and end -> synced to grid
    startInput!.value = '2024-02';
    startInput!.dispatchEvent(new Event('input', { bubbles: true }));
    startInput!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await el.updateComplete;
    endInput!.value = '2024-04';
    endInput!.dispatchEvent(new Event('input', { bubbles: true }));
    endInput!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 2 },
      end: { year: 2024, month: 4 },
    });

    // Invalid format fires war-input-error
    const errs: { field: string; reason: string }[] = [];
    el.addEventListener('war-input-error', (e) => {
      errs.push((e as CustomEvent<{ field: string; reason: string }>).detail);
    });
    endInput!.value = 'bad-date';
    endInput!.dispatchEvent(new Event('input', { bubbles: true }));
    endInput!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await el.updateComplete;
    expect(errs[0]?.field).toBe('end');

    // Empty end input with allowOpenEnd yields open range
    endInput!.value = '';
    endInput!.dispatchEvent(new Event('input', { bubbles: true }));
    endInput!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 2 },
      end: null,
    });
  });

  it('MONT-A02-F23 Span step (quarter/half-year snapping)', async () => {
    const el = await makeRange({
      spanStep: 3,
      stepAnchorMonth: 1,
      minSpan: 3,
    });
    // Picking Feb -> May snaps to Q1 start (Jan) .. Q2 end (Jun)
    rangeCell(el, '2024-02')?.click();
    await el.updateComplete;
    rangeCell(el, '2024-05')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 1 },
      end: { year: 2024, month: 6 },
    });

    // Anchor shifts step grid: stepAnchorMonth=4 -> April-June fiscal quarter
    el.stepAnchorMonth = 4;
    el.clearRange();
    await el.updateComplete;
    rangeCell(el, '2024-05')?.click();
    await el.updateComplete;
    rangeCell(el, '2024-05')?.click();
    await el.updateComplete;
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 4 },
      end: { year: 2024, month: 6 },
    });
  });

  it('MONT-A02-F24 Drag-to-select and touch range selection', async () => {
    // Verified with PointerEvent sequence in jsdom; real touch-device scrolling/multi-touch untested
    const el = await makeRange({ dragSelection: true, maxSpan: 5 });
    expect(el.shadowRoot?.querySelector('.myp-grid')?.getAttribute('data-drag')).toBe(
      'true',
    );

    let dragStarts = 0;
    const dragEnds: { committed: boolean }[] = [];
    el.addEventListener('war-range-drag-start', () => dragStarts++);
    el.addEventListener('war-range-drag-end', (e) => {
      dragEnds.push((e as CustomEvent<{ committed: boolean }>).detail);
    });

    // Pointer down Jan -> drag to May -> pointer up commits Jan..May
    rangeCell(el, '2024-01')?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await el.updateComplete;
    rangeCell(el, '2024-05')?.dispatchEvent(new Event('pointerenter', { bubbles: true }));
    await el.updateComplete;
    rangeCell(el, '2024-05')?.dispatchEvent(new Event('pointerup', { bubbles: true }));
    await el.updateComplete;
    expect(dragStarts).toBe(1);
    expect(dragEnds[0]?.committed).toBe(true);
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 1 },
      end: { year: 2024, month: 5 },
    });

    // Tap without movement falls back to 2-click flow
    rangeCell(el, '2024-07')?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await el.updateComplete;
    rangeCell(el, '2024-07')?.dispatchEvent(new Event('pointerup', { bubbles: true }));
    await el.updateComplete;
    expect(dragEnds[1]?.committed).toBe(false);
    expect(el.getRangeValue()).toEqual({
      start: { year: 2024, month: 7 },
      end: null,
    });
  });
});
