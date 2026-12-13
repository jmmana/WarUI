import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-month-year-picker.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';

async function makeMulti(
  props: Record<string, unknown> = {},
): Promise<WarMonthYearPicker> {
  const el = document.createElement('war-month-year-picker');
  el.selectionMode = 'multiple';
  el.viewYear = 2025;
  el.open = true;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

function multiCell(
  el: WarMonthYearPicker,
  key: string,
): HTMLButtonElement | null {
  return (
    el.shadowRoot?.querySelector<HTMLButtonElement>(
      `.myp-cell[data-multi-key='${key}']`,
    ) ?? null
  );
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('WarMonthYearPicker A03 — Multiple and Discrete Selection', () => {
  it('MONT-A03-F01 Enable multiple month selection mode', async () => {
    const el = await makeMulti({ defaultMultiValue: null });
    expect(Array.isArray(el.getSelection())).toBe(true);
    expect(el.getSelection()).toHaveLength(0);
    expect(
      el.shadowRoot?.querySelector('.myp-grid')?.getAttribute('aria-multiselectable'),
    ).toBe('true');

    // Click Jan and Apr -> popup stays open
    multiCell(el, '2025-01')?.click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    multiCell(el, '2025-04')?.click();
    await el.updateComplete;
    expect(el.getSelection()).toEqual([
      { year: 2025, month: 1 },
      { year: 2025, month: 4 },
    ]);

    // Switching to single reduces to last selected entry and emits war-value-change once
    let singleChanges = 0;
    el.addEventListener('war-value-change', () => singleChanges++);
    el.selectionMode = 'single';
    await el.updateComplete;
    expect(singleChanges).toBe(1);
    expect(el.getValue()?.key).toBe('2025-04');

    // Scalar initial value coerced to 1-item array
    const scalar = await makeMulti({ defaultMultiValue: '2025-07' });
    expect(scalar.getSelection()).toEqual([{ year: 2025, month: 7 }]);
  });

  it('MONT-A03-F02 Toggle a month on and off by clicking', async () => {
    const el = await makeMulti({
      defaultMultiValue: ['2025-02', '2025-05'],
      toggleOnReselect: true,
    });
    // Selected cells show non-colour checkmark indicator
    expect(multiCell(el, '2025-02')?.querySelector('.myp-cell-check')?.textContent).toBe('✓');

    let changes = 0;
    el.addEventListener('war-selection-change', () => changes++);
    multiCell(el, '2025-02')?.click();
    await el.updateComplete;
    expect(changes).toBe(1);
    expect(el.getSelection()).toEqual([{ year: 2025, month: 5 }]);

    // toggleOnReselect=false does not deselect or emit
    el.toggleOnReselect = false;
    await el.updateComplete;
    multiCell(el, '2025-05')?.click();
    await el.updateComplete;
    expect(changes).toBe(1);
    expect(el.getSelection()).toEqual([{ year: 2025, month: 5 }]);
  });

  it('MONT-A03-F03 Multiple year selection', async () => {
    const el = await makeMulti({ granularity: 'year', yearsPerPage: 10 });
    expect(el.shadowRoot?.querySelectorAll('.myp-cell')).toHaveLength(10);

    multiCell(el, '2025')?.click();
    await el.updateComplete;
    // Page forward and pick a year on next page
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>(".myp-nav-btn[data-nav='next']")
      ?.click();
    await el.updateComplete;
    multiCell(el, '2032')?.click();
    await el.updateComplete;

    const sel = el.getSelection();
    expect(sel).toEqual([{ year: 2025 }, { year: 2032 }]);
    expect('month' in (sel[0] as object)).toBe(false);
  });

  it('MONT-A03-F04 Controlled and uncontrolled multi-value binding', async () => {
    // Uncontrolled: defaultMultiValue ignored after mount
    const u = await makeMulti({ defaultMultiValue: ['2025-01'] });
    u.defaultMultiValue = ['2025-09'];
    await u.updateComplete;
    expect(u.getSelection()).toEqual([{ year: 2025, month: 1 }]);

    // Controlled: emits proposed new array without mutating previous array
    const initial = [{ year: 2025, month: 2 }];
    const c = await makeMulti({ multiValue: initial });
    const proposed: unknown[] = [];
    c.addEventListener('war-selection-change', (e) => {
      proposed.push((e as CustomEvent<{ value: unknown[] }>).detail.value);
    });
    multiCell(c, '2025-05')?.click();
    await c.updateComplete;
    expect(initial).toHaveLength(1);
    expect(proposed[0]).toEqual([
      { year: 2025, month: 2 },
      { year: 2025, month: 5 },
    ]);
    // Rendered selection still reflects controlled prop
    expect(c.getSelection()).toEqual([{ year: 2025, month: 2 }]);
  });

  it('MONT-A03-F05 Value normalization: sorting, de-duplication and output format', async () => {
    const el = await makeMulti({
      valueOrder: 'chronological',
      valueFormat: 'iso-string',
      defaultMultiValue: [
        '2025-08',
        { year: 2025, month: 2 },
        '2025-08',
        { year: 2024, month: 12 },
      ],
    });
    expect(el.getSelection()).toEqual(['2024-12', '2025-02', '2025-08']);

    const yr = await makeMulti({
      granularity: 'year',
      valueFormat: 'iso-string',
      defaultMultiValue: [{ year: 2027 }, '2024', '2027'],
    });
    expect(yr.getSelection()).toEqual(['2024', '2027']);
  });

  it('MONT-A03-F06 Maximum selection count', async () => {
    const el = await makeMulti({ maxSelections: 2 });
    let maxReached = 0;
    el.addEventListener('war-max-reached', () => maxReached++);

    multiCell(el, '2025-01')?.click();
    await el.updateComplete;
    multiCell(el, '2025-02')?.click();
    await el.updateComplete;
    expect(maxReached).toBe(1);

    // Unselected cells are marked data-limit-disabled="true" (distinct from date disabled)
    expect(multiCell(el, '2025-03')?.getAttribute('data-limit-disabled')).toBe(
      'true',
    );
    multiCell(el, '2025-03')?.click();
    await el.updateComplete;
    expect(el.getSelection()).toHaveLength(2);

    // Lowering maxSelections below current count flags rangeOverflow without dropping values
    el.maxSelections = 1;
    await el.updateComplete;
    expect(el.getSelection()).toHaveLength(2);
    expect(el.validity.rangeOverflow).toBe(true);
  });

  it('MONT-A03-F07 Max-reached policy: block or replace oldest', async () => {
    const el = await makeMulti({
      maxSelections: 2,
      maxBehavior: 'replace-oldest',
      valueFormat: 'iso-string',
    });
    // Pick Jun first, then Feb -> oldest by selection time is Jun
    multiCell(el, '2025-06')?.click();
    await el.updateComplete;
    multiCell(el, '2025-02')?.click();
    await el.updateComplete;

    // Cells are never limit-disabled in replace mode
    expect(multiCell(el, '2025-09')?.getAttribute('data-limit-disabled')).toBe(
      'false',
    );

    const diffs: { added: unknown[]; removed: unknown[] }[] = [];
    el.addEventListener('war-selection-change', (e) => {
      const d = (e as CustomEvent<{ added: unknown[]; removed: unknown[] }>).detail;
      diffs.push({ added: d.added, removed: d.removed });
    });

    multiCell(el, '2025-09')?.click();
    await el.updateComplete;
    expect(diffs).toHaveLength(1);
    expect(diffs[0]?.removed).toEqual([{ year: 2025, month: 6 }]);
    expect(diffs[0]?.added).toEqual([{ year: 2025, month: 9 }]);
    expect(el.getSelection()).toEqual(['2025-02', '2025-09']);
  });

  it('MONT-A03-F08 Minimum selection count', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    // 'validate' never blocks user action
    const v = await makeMulti({
      defaultMultiValue: ['2025-01', '2025-02'],
      minSelections: 2,
      minEnforcement: 'validate',
    });
    multiCell(v, '2025-01')?.click();
    await v.updateComplete;
    expect(v.getSelection()).toHaveLength(1);
    expect(v.validity.rangeUnderflow).toBe(true);

    // 'prevent-deselect' blocks dropping below minimum and disables Clear all
    const p = await makeMulti({
      defaultMultiValue: ['2025-01', '2025-02'],
      minSelections: 2,
      minEnforcement: 'prevent-deselect',
      clearable: true,
    });
    multiCell(p, '2025-01')?.click();
    await p.updateComplete;
    expect(p.getSelection()).toHaveLength(2);
    expect(
      p.shadowRoot
        ?.querySelector<HTMLButtonElement>("[data-action='clear-multi']")
        ?.disabled,
    ).toBe(true);

    // minSelections > maxSelections logs configuration error
    await makeMulti({ minSelections: 5, maxSelections: 2 });
    expect(errSpy).toHaveBeenCalled();
  });

  it('MONT-A03-F09 Chip display of selected values', async () => {
    const el = await makeMulti({
      displayMode: 'chips',
      chipVariant: 'filled',
      defaultMultiValue: ['2025-01', '2025-04'],
    });
    let chips = Array.from(el.shadowRoot?.querySelectorAll('.myp-chip') ?? []);
    expect(chips).toHaveLength(2);
    expect(chips[0]?.getAttribute('data-variant')).toBe('filled');
    expect(chips[0]?.querySelector('span')?.textContent).toBe('Jan');

    // Spanning multiple years includes year in chip text
    el.selectValues(['2026-02']);
    await el.updateComplete;
    chips = Array.from(el.shadowRoot?.querySelectorAll('.myp-chip') ?? []);
    expect(chips).toHaveLength(3);
    expect(chips[0]?.querySelector('span')?.textContent).toBe('Jan 2025');
    expect(chips[2]?.querySelector('span')?.textContent).toBe('Feb 2026');
  });

  it('MONT-A03-F10 Remove values via chip dismiss and Backspace', async () => {
    const el = await makeMulti({
      defaultMultiValue: ['2025-01', '2025-02', '2025-03'],
      chipRemovable: true,
      backspaceRemoves: true,
      minSelections: 1,
      minEnforcement: 'prevent-deselect',
    });
    const removed: unknown[] = [];
    el.addEventListener('war-chip-remove', (e) => {
      removed.push((e as CustomEvent<{ item: unknown }>).detail.item);
    });

    // Click dismiss on first chip
    el.shadowRoot?.querySelector<HTMLButtonElement>('.myp-chip-remove')?.click();
    await el.updateComplete;
    expect(removed).toEqual([{ year: 2025, month: 1 }]);
    expect(el.getSelection()).toHaveLength(2);

    // Backspace removes last chip
    el.shadowRoot
      ?.querySelector('.myp-control')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    await el.updateComplete;
    expect(removed).toHaveLength(2);
    expect(el.getSelection()).toHaveLength(1);

    // Enforced minSelections=1 prevents removing last chip
    el.shadowRoot
      ?.querySelector('.myp-control')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    await el.updateComplete;
    expect(el.getSelection()).toHaveLength(1);
  });

  it('MONT-A03-F11 Summary display with overflow count', async () => {
    const el = await makeMulti({
      displayMode: 'chips-with-overflow',
      maxVisibleChips: 2,
      defaultMultiValue: ['2025-01', '2025-02', '2025-03', '2025-04', '2025-05'],
    });
    expect(el.shadowRoot?.querySelectorAll('.myp-chip')).toHaveLength(2);
    expect(
      el.shadowRoot?.querySelector('.myp-overflow-badge')?.textContent?.trim(),
    ).toBe('+3');
    expect(
      el.shadowRoot?.querySelector('.myp-chips')?.getAttribute('data-fixed-height'),
    ).toBe('true');

    // Summary mode renders template
    el.displayMode = 'summary';
    el.summaryTemplate = '{count} months chosen';
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('.myp-summary')?.textContent?.trim()).toBe(
      '5 months chosen',
    );
  });

  it('MONT-A03-F12 Custom chip and summary label formatting', async () => {
    const seenLocales: string[] = [];
    const el = await makeMulti({
      locale: 'es-ES',
      defaultMultiValue: ['2025-03'],
      formatChip: (item: { year: number; month?: number }, loc: string) => {
        seenLocales.push(loc);
        return `M${item.month}/${item.year}`;
      },
    });
    const chip = el.shadowRoot?.querySelector('.myp-chip');
    expect(chip?.querySelector('span')?.textContent).toBe('M3/2025');
    expect(seenLocales).toContain('es-ES');
    // Accessible label uses long form
    expect(chip?.getAttribute('aria-label')?.toLowerCase()).toContain('2025');

    // Changing locale re-renders labels
    el.locale = 'en-US';
    await el.updateComplete;
    expect(seenLocales).toContain('en-US');
    expect(chip?.getAttribute('aria-label')).toBe('March 2025');
  });

  it('MONT-A03-F13 Clear all selections', async () => {
    const el = await makeMulti({
      clearable: true,
      clearButtonPlacement: 'header',
      defaultMultiValue: ['2025-01', '2025-02', '2025-03'],
      lockedValues: ['2025-01'],
      valueFormat: 'iso-string',
    });
    let changes = 0;
    let cleared = 0;
    el.addEventListener('war-selection-change', () => changes++);
    el.addEventListener('war-clear', () => cleared++);

    el.shadowRoot
      ?.querySelector<HTMLButtonElement>("[data-action='clear-multi']")
      ?.click();
    await el.updateComplete;
    expect(changes).toBe(1);
    expect(cleared).toBe(1);
    // Locked value preserved
    expect(el.getSelection()).toEqual(['2025-01']);

    // Empty picker hides/disables clear button
    const empty = await makeMulti({ clearable: true, clearButtonPlacement: 'input' });
    expect(empty.shadowRoot?.querySelector("[data-action='clear-multi']")).toBeNull();
  });

  it('MONT-A03-F14 Select all visible months or years', async () => {
    const el = await makeMulti({
      showSelectAll: true,
      maxSelections: 5,
      isItemDisabled: (i: { year: number; month?: number }) => i.month === 2,
      valueFormat: 'iso-string',
    });
    const bulkEvents: { action: string; truncated: boolean }[] = [];
    el.addEventListener('war-bulk-change', (e) => {
      bulkEvents.push(
        (e as CustomEvent<{ action: string; truncated: boolean }>).detail,
      );
    });

    const btn = () =>
      el.shadowRoot?.querySelector<HTMLButtonElement>("[data-action='select-all']");
    expect(btn()?.getAttribute('aria-checked')).toBe('false');

    // Select all skips disabled Feb and truncates chronologically at 5
    btn()?.click();
    await el.updateComplete;
    expect(el.getSelection()).toEqual([
      '2025-01',
      '2025-03',
      '2025-04',
      '2025-05',
      '2025-06',
    ]);
    expect(bulkEvents[0]).toMatchObject({ action: 'select-all', truncated: true });
    expect(btn()?.getAttribute('aria-checked')).toBe('mixed');

    // Without maxSelections, selectAll selects all 11 enabled, second click deselects all except locked
    el.maxSelections = null;
    el.lockedValues = ['2025-01'];
    await el.updateComplete;
    el.selectAll();
    await el.updateComplete;
    expect(el.getSelection()).toHaveLength(11);
    expect(btn()?.getAttribute('aria-checked')).toBe('true');

    el.selectAll();
    await el.updateComplete;
    expect(el.getSelection()).toEqual(['2025-01']);
  });

  it('MONT-A03-F15 Quarter and half-year bulk selection', async () => {
    const el = await makeMulti({
      showPeriodShortcuts: true,
      fiscalYearStartMonth: 10, // Q1 = Oct, Nov, Dec; Q2 = Jan, Feb, Mar (next calendar year)
      defaultMultiValue: ['2025-10'],
      valueFormat: 'iso-string',
    });
    let changes = 0;
    el.addEventListener('war-selection-change', () => changes++);

    // Partially selected Q1 becomes fully selected on first click with 1 event
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>("[data-shortcut-id='q1']")
      ?.click();
    await el.updateComplete;
    expect(changes).toBe(1);
    expect(el.getSelection()).toEqual(['2025-10', '2025-11', '2025-12']);

    // Q2 wraps across year boundary into 2026
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>("[data-shortcut-id='q2']")
      ?.click();
    await el.updateComplete;
    expect(el.getSelection()).toEqual([
      '2025-10',
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
      '2026-03',
    ]);
  });

  it('MONT-A03-F16 Shift-click to add a contiguous run', async () => {
    const el = await makeMulti({
      shiftRangeSelect: true,
      maxSelections: 4,
      isItemDisabled: (i: { year: number; month?: number }) => i.month === 3,
      valueFormat: 'iso-string',
    });
    // Anchor at Feb 2025
    multiCell(el, '2025-02')?.click();
    await el.updateComplete;

    // Shift-click Jul 2025 -> skips disabled Mar, truncates at maxSelections=4 (Feb, Apr, May, Jun)
    multiCell(el, '2025-07')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true, shiftKey: true }),
    );
    await el.updateComplete;
    expect(el.getSelection()).toEqual([
      '2025-02',
      '2025-04',
      '2025-05',
      '2025-06',
    ]);
  });

  it('MONT-A03-F17 Modifier-key selection model (additive vs replace)', async () => {
    const el = await makeMulti({
      selectionModel: 'modifier',
      defaultMultiValue: ['2025-01', '2025-03'],
      valueFormat: 'iso-string',
    });
    let changes = 0;
    el.addEventListener('war-selection-change', () => changes++);

    // Plain click replaces selection in one event
    multiCell(el, '2025-05')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
    expect(changes).toBe(1);
    expect(el.getSelection()).toEqual(['2025-05']);

    // Cmd/Ctrl click adds
    multiCell(el, '2025-08')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true, metaKey: true }),
    );
    await el.updateComplete;
    expect(el.getSelection()).toEqual(['2025-05', '2025-08']);
  });

  it('MONT-A03-F18 Keyboard-only multi-select', async () => {
    const el = await makeMulti({ valueFormat: 'iso-string' });
    const grid = el.shadowRoot?.querySelector('.myp-grid');

    // Exactly one cell has tabindex="0"
    expect(el.shadowRoot?.querySelectorAll(".myp-cell[tabindex='0']")).toHaveLength(1);

    // Moving focus never changes value
    grid?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await el.updateComplete;
    expect(el.getSelection()).toEqual([]);
    expect(el.shadowRoot?.querySelectorAll(".myp-cell[tabindex='0']")).toHaveLength(1);

    // Space toggles focused cell (Feb)
    grid?.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    await el.updateComplete;
    expect(el.getSelection()).toEqual(['2025-02']);

    // Ctrl+A selects all on page
    grid?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, bubbles: true }),
    );
    await el.updateComplete;
    expect(el.getSelection()).toHaveLength(12);
  });

  it('MONT-A03-F19 Disabled and locked values in multi-select', async () => {
    const el = await makeMulti({
      defaultMultiValue: ['2025-01', '2025-02'],
      lockedValues: ['2025-01'],
      maxSelections: 2,
      minPeriod: '2025-01',
      maxPeriod: '2025-06',
      valueFormat: 'iso-string',
    });
    // Locked value cannot be removed by click
    multiCell(el, '2025-01')?.click();
    await el.updateComplete;
    expect(el.getSelection()).toEqual(['2025-01', '2025-02']);
    expect(multiCell(el, '2025-01')?.getAttribute('data-locked')).toBe('true');

    // Locked value counts toward maxSelections
    multiCell(el, '2025-03')?.click();
    await el.updateComplete;
    expect(el.getSelection()).toEqual(['2025-01', '2025-02']);

    // Programmatic API can remove locked value only with force:true
    expect(el.deselectValues(['2025-01']).rejected).toHaveLength(1);
    expect(el.deselectValues(['2025-01'], { force: true }).selection).toEqual([
      { year: 2025, month: 2 },
    ]);
  });

  it('MONT-A03-F20 Cross-year selection with per-year indicators', async () => {
    const el = await makeMulti({
      showYearSelectionBadges: true,
      defaultMultiValue: ['2024-11', '2025-02', '2025-08', '2026-01'],
      viewYear: 2024,
    });
    const navEvents: number[] = [];
    el.addEventListener('war-navigate', (e) => {
      navEvents.push(
        (e as unknown as CustomEvent<{ viewYear: number }>).detail.viewYear,
      );
    });

    const badges = Array.from(
      el.shadowRoot?.querySelectorAll('.myp-year-badge-btn') ?? [],
    ).map((b) => b.textContent?.trim());
    expect(badges).toEqual(['2024 (1)', '2025 (2)', '2026 (1)']);

    // Jump-to-selection follows chronological order and wraps around
    expect(el.jumpToNextSelectedYear()).toBe(2025);
    expect(el.jumpToNextSelectedYear()).toBe(2026);
    expect(el.jumpToNextSelectedYear()).toBe(2024);
    expect(navEvents).toEqual([2025, 2026, 2024]);
    // Navigation never alters selection
    expect(el.getSelection()).toHaveLength(4);
  });

  it('MONT-A03-F21 Selection counter and live announcements', async () => {
    const el = await makeMulti({
      showCounter: true,
      counterTemplate: '{count} months',
      messages: { selectedCount: 'Total: {count}' },
      defaultMultiValue: ['2025-01', '2025-02'],
    });
    expect(el.shadowRoot?.querySelector('.myp-counter')?.textContent?.trim()).toBe(
      '2 months',
    );
    el.selectAll();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('.myp-counter')?.textContent?.trim()).toBe(
      '12 months',
    );
    expect(
      el.shadowRoot?.querySelector('[aria-live="polite"]')?.textContent?.trim(),
    ).toBe('Total: 12');
  });

  it('MONT-A03-F22 Staged selection with Apply and Cancel', async () => {
    const el = await makeMulti({
      commitMode: 'apply',
      defaultMultiValue: ['2025-01'],
      open: false,
      valueFormat: 'iso-string',
    });
    let commits = 0;
    let drafts = 0;
    let applied = 0;
    let canceled = 0;
    el.addEventListener('war-selection-change', () => commits++);
    el.addEventListener('war-draft-change', () => drafts++);
    el.addEventListener('war-apply', () => applied++);
    el.addEventListener('war-cancel', () => canceled++);

    el.show();
    await el.updateComplete;
    multiCell(el, '2025-04')?.click();
    await el.updateComplete;
    // In apply mode, selection-change does NOT fire until Apply
    expect(commits).toBe(0);
    expect(drafts).toBe(1);

    // Cancel discards draft
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>("[data-action='cancel-draft']")
      ?.click();
    await el.updateComplete;
    expect(canceled).toBe(1);
    expect(commits).toBe(0);
    expect(el.getSelection()).toEqual(['2025-01']);

    // Reopen resets draft; Apply commits
    el.show();
    await el.updateComplete;
    multiCell(el, '2025-06')?.click();
    await el.updateComplete;
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>("[data-action='apply-draft']")
      ?.click();
    await el.updateComplete;
    expect(applied).toBe(1);
    expect(commits).toBe(1);
    expect(el.getSelection()).toEqual(['2025-01', '2025-06']);
  });

  it('MONT-A03-F23 Form integration and validation', async () => {
    const el = await makeMulti({
      name: 'billingMonths',
      required: true,
      minSelections: 2,
      maxSelections: 3,
      defaultMultiValue: [],
    });
    expect(el.validity).toEqual({
      valid: false,
      valueMissing: true,
      rangeUnderflow: true,
      rangeOverflow: false,
    });

    // Reset when unchanged emits nothing
    let changes = 0;
    el.addEventListener('war-selection-change', () => changes++);
    el.resetForm();
    expect(changes).toBe(0);

    // Select 2 items -> valid and serializes as ISO strings
    el.selectValues(['2025-01', '2025-06']);
    await el.updateComplete;
    expect(el.validity.valid).toBe(true);
    expect(el.serializeSelection()).toEqual(['2025-01', '2025-06']);

    // Form reset restores initial empty snapshot and fires once
    changes = 0;
    el.resetForm();
    expect(changes).toBe(1);
    expect(el.getSelection()).toEqual([]);
  });

  it('MONT-A03-F24 Change events with diffs and cancellable toggles', async () => {
    const el = await makeMulti({
      defaultMultiValue: ['2025-01'],
      valueFormat: 'iso-string',
    });
    const events: { added: unknown[]; removed: unknown[]; source: string }[] = [];
    el.addEventListener('war-selection-change', (e) => {
      events.push(
        (e as CustomEvent<{ added: unknown[]; removed: unknown[]; source: string }>)
          .detail,
      );
    });

    // Returning false from beforeToggle aborts atomically
    el.beforeToggle = () => false;
    el.selectAll();
    await el.updateComplete;
    expect(events).toHaveLength(0);
    expect(el.getSelection()).toEqual(['2025-01']);

    // Allowing emits exactly one event for bulk action with accurate source
    el.beforeToggle = () => true;
    el.selectAll();
    await el.updateComplete;
    expect(events).toHaveLength(1);
    expect(events[0]?.source).toBe('bulk');
    expect(events[0]?.added).toHaveLength(11);
    expect(events[0]?.removed).toHaveLength(0);
  });

  it('MONT-A03-F25 Imperative selection API', async () => {
    const el = await makeMulti({
      maxSelections: 2,
      isItemDisabled: (i: { year: number; month?: number }) => i.month === 2,
      lockedValues: ['2025-01'],
      defaultMultiValue: ['2025-01'],
    });
    // selectValues respects disabled & maxSelections and returns rejected list
    const r1 = el.selectValues(['2025-02', '2025-03', '2025-04']);
    expect(r1.selection).toEqual([
      { year: 2025, month: 1 },
      { year: 2025, month: 3 },
    ]);
    expect(r1.rejected.map((x) => x.reason)).toEqual([
      'disabled',
      'max-selections',
    ]);

    // Idempotent when selecting already-selected values
    let changes = 0;
    el.addEventListener('war-selection-change', () => changes++);
    el.selectValues(['2025-01', '2025-03']);
    expect(changes).toBe(0);

    // silent:true suppresses change event; force:true overrides locked/max
    const r2 = el.selectValues(['2025-04'], { force: true, silent: true });
    expect(r2.selection).toHaveLength(3);
    expect(changes).toBe(0);
  });

  it('MONT-A03-F26 Bulk selection presets and patterns', async () => {
    const refDate = new Date(2025, 11, 1); // Dec 2025
    const el = await makeMulti({
      presetReferenceDate: refDate,
      presetMode: 'replace',
      maxSelections: 3,
      isItemDisabled: (i: { year: number; month?: number }) => i.year === 2024,
      valueFormat: 'iso-string',
      multiPresets: [
        {
          id: 'dec-last-4',
          label: 'Dec last 4 years',
          resolve: (d: Date) =>
            [0, 1, 2, 3].map((off) => ({
              year: d.getFullYear() - off,
              month: 12,
            })),
        },
      ],
    });
    const applied: { id: string; skipped: unknown[]; truncated: boolean }[] = [];
    el.addEventListener('war-preset-apply', (e) => {
      applied.push(
        (e as CustomEvent<{ id: string; skipped: unknown[]; truncated: boolean }>)
          .detail,
      );
    });

    el.shadowRoot
      ?.querySelector<HTMLButtonElement>("[data-multi-preset='dec-last-4']")
      ?.click();
    await el.updateComplete;
    expect(applied[0]?.id).toBe('dec-last-4');
    expect(applied[0]?.skipped).toEqual([{ year: 2024, month: 12 }]);
    expect(el.getSelection()).toEqual(['2022-12', '2023-12', '2025-12']);
    expect(
      el.shadowRoot
        ?.querySelector("[data-multi-preset='dec-last-4']")
        ?.getAttribute('aria-pressed'),
    ).toBe('true');

    // Manual change clears preset highlight
    multiCell(el, '2025-12')?.click();
    await el.updateComplete;
    expect(
      el.shadowRoot
        ?.querySelector("[data-multi-preset='dec-last-4']")
        ?.getAttribute('aria-pressed'),
    ).toBe('false');
  });
});
