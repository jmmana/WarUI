import { html } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-month-year-picker.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import {
  pickerCells,
  pickerDrillButton,
  pickerGrid,
  pickerNavButton,
  pressGridKey,
} from './month-year-picker-testkit.js';

async function makeView(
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

describe('WarMonthYearPicker A04 — Panel Views and Drill Navigation', () => {
  it('MONT-A04-F01 Default Month Grid View', async () => {
    const el = await makeView({ locale: 'en-US', viewYear: 2025 });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(12);
    expect(cells[0]?.textContent?.trim()).toBe('Jan');
    expect(cells[11]?.textContent?.trim()).toBe('Dec');
    expect(cells[2]?.getAttribute('aria-label')).toBe('March 2025');
    expect(pickerGrid(el)?.getAttribute('data-view')).toBe('month');

    const emitted: { year?: number; month?: number }[] = [];
    el.addEventListener('war-value-change', (e) => {
      emitted.push(
        (e as CustomEvent<{ value: { year?: number; month?: number } }>).detail
          .value,
      );
    });
    cells[2]?.click();
    await el.updateComplete;
    expect(emitted[0]?.year).toBe(2025);
    expect(emitted[0]?.month).toBe(3);

    el.show();
    await el.updateComplete;
    expect(pickerCells(el)[2]?.getAttribute('aria-selected')).toBe('true');
  });

  it('MONT-A04-F02 Year Grid View (Decade Page)', async () => {
    const el = await makeView({
      startView: 'year',
      yearsPerPage: 10,
      defaultValue: '2025-03',
      today: new Date(2024, 5, 1),
    });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(10);
    expect(cells[0]?.textContent?.trim()).toBe('2020');
    expect(cells[9]?.textContent?.trim()).toBe('2029');
    expect(pickerDrillButton(el)?.textContent?.trim()).toBe('2020–2029');
    expect(
      cells.find((c) => c.textContent?.trim() === '2024')?.getAttribute('data-today'),
    ).toBe('true');
    expect(
      cells.find((c) => c.textContent?.trim() === '2025')?.getAttribute('aria-selected'),
    ).toBe('true');
  });

  it('MONT-A04-F03 Decade View (Century Page)', async () => {
    const el = await makeView({
      startView: 'decade',
      defaultValue: '2025-03',
      decadeStart: 2000,
    });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(10);
    expect(cells[0]?.textContent?.trim()).toBe('2000–2009');
    expect(cells[2]?.textContent?.trim()).toBe('2020–2029');
    expect(cells[2]?.getAttribute('aria-selected')).toBe('true');
    expect(
      el.shadowRoot?.querySelector('.myp-header-title')?.textContent?.trim(),
    ).toBe('2000–2099');
  });

  it('MONT-A04-F04 Century View (Millennium Page)', async () => {
    // Century view unreachable when topmostView is default ('decade')
    const restricted = await makeView({ startView: 'century' });
    expect(restricted.getView()).toBe('decade');

    const el = await makeView({
      topmostView: 'century',
      startView: 'century',
      viewYear: 2025,
    });
    expect(el.getView()).toBe('century');
    const cells = pickerCells(el);
    expect(cells).toHaveLength(10);
    expect(cells[0]?.textContent?.trim()).toBe('2000–2099');
    expect(cells[1]?.textContent?.trim()).toBe('2100–2199');

    // Drilling down from a century opens its decade view
    cells[1]?.click();
    await el.updateComplete;
    expect(el.getView()).toBe('decade');
    expect(pickerCells(el)[0]?.textContent?.trim()).toBe('2100–2109');
  });

  it('MONT-A04-F05 Drill-Down by Cell Selection', async () => {
    const el = await makeView({ startView: 'year', deepestView: 'month' });
    const viewEvents: { previousView: string; view: string; reason: string }[] = [];
    let valChanges = 0;
    el.addEventListener('war-view-change', (e) => {
      viewEvents.push(
        (e as CustomEvent<{ previousView: string; view: string; reason: string }>)
          .detail,
      );
    });
    el.addEventListener('war-value-change', () => valChanges++);

    const yr2026 = pickerCells(el).find((c) => c.textContent?.trim() === '2026');
    yr2026?.click();
    await el.updateComplete;
    expect(valChanges).toBe(0);
    expect(el.viewYear).toBe(2026);
    expect(viewEvents[0]).toEqual({
      previousView: 'year',
      view: 'month',
      reason: 'drill-down',
    });
  });

  it('MONT-A04-F06 Drill-Up via Header Title', async () => {
    const el = await makeView({ startView: 'month', topmostView: 'decade' });
    const events: { previousView: string; view: string; reason: string }[] = [];
    el.addEventListener('war-view-change', (e) => {
      events.push(
        (e as CustomEvent<{ previousView: string; view: string; reason: string }>)
          .detail,
      );
    });

    pickerDrillButton(el)?.click();
    await el.updateComplete;
    expect(events[0]).toEqual({
      previousView: 'month',
      view: 'year',
      reason: 'drill-up',
    });

    pickerDrillButton(el)?.click();
    await el.updateComplete;
    expect(events[1]).toEqual({
      previousView: 'year',
      view: 'decade',
      reason: 'drill-up',
    });

    // At topmostView, header has aria-disabled="true" and no drill button
    expect(pickerDrillButton(el)).toBeNull();
    expect(
      el.shadowRoot?.querySelector('.myp-header-title')?.getAttribute('aria-disabled'),
    ).toBe('true');
  });

  it('MONT-A04-F07 Configurable Start View', async () => {
    // Clamps startView outside deepestView..topmostView
    const clamped = await makeView({
      startView: 'century',
      deepestView: 'month',
      topmostView: 'year',
    });
    expect(clamped.getView()).toBe('year');

    // Reopens in startView containing current value
    const el = await makeView({
      startView: 'year',
      defaultValue: '2031-05',
      open: false,
    });
    el.show();
    await el.updateComplete;
    expect(el.getView()).toBe('year');
    expect(el.viewYear).toBe(2031);
    await el.drillDown(2031);
    el.hide();
    el.show();
    await el.updateComplete;
    expect(el.getView()).toBe('year');
  });

  it('MONT-A04-F08 Configurable Deepest View (Year-Only Picker)', async () => {
    const el = await makeView({
      deepestView: 'year',
      startView: 'year',
      viewYear: 2025,
    });
    expect(await el.drillDown(2025)).toBe(false);
    expect(el.getView()).toBe('year');

    const vals: { year?: number; month?: number }[] = [];
    el.addEventListener('war-value-change', (e) => {
      vals.push(
        (e as CustomEvent<{ value: { year?: number; month?: number } }>).detail
          .value,
      );
    });
    pickerCells(el)
      .find((c) => c.textContent?.trim() === '2026')
      ?.click();
    await el.updateComplete;
    expect(vals[0]?.year).toBe(2026);
    expect(vals[0]?.month).toBe(1);
  });

  it('MONT-A04-F09 Topmost View Limit', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await makeView({ startView: 'month', topmostView: 'year' });
    expect(await el.drillUp()).toBe(true);
    expect(el.getView()).toBe('year');
    // Already at topmostView -> returns false
    expect(await el.drillUp()).toBe(false);

    // Setting topmostView below deepestView warns and clamps
    await makeView({ deepestView: 'decade', topmostView: 'year' });
    expect(warnSpy).toHaveBeenCalled();
  });

  it('MONT-A04-F10 Previous/Next Paging Per View', async () => {
    const el = await makeView({
      startView: 'year',
      yearsPerPage: 10,
      minPeriod: '2020-01',
      maxPeriod: '2035-12',
      prevLabel: 'Earlier',
      nextLabel: 'Later',
    });
    expect(pickerNavButton(el, 'prev')?.getAttribute('aria-label')).toBe('Earlier');
    expect(pickerNavButton(el, 'next')?.getAttribute('aria-label')).toBe('Later');
    // Prev disabled at min bound (2010..2019 entirely before 2020)
    expect(pickerNavButton(el, 'prev')?.disabled).toBe(true);

    const navEvents: { view: string; direction: string; periodStart: number; periodEnd: number }[] = [];
    el.addEventListener('war-view-navigate', (e) => {
      navEvents.push(
        (
          e as CustomEvent<{
            view: string;
            direction: string;
            periodStart: number;
            periodEnd: number;
          }>
        ).detail,
      );
    });
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(navEvents[0]).toEqual({
      view: 'year',
      direction: 'next',
      periodStart: 2030,
      periodEnd: 2039,
    });
  });

  it('MONT-A04-F11 Adjacent-Period Filler Cells', async () => {
    const el = await makeView({
      startView: 'year',
      yearsPerPage: 10,
      showAdjacentPeriods: true,
    });
    const cells = pickerCells(el);
    expect(cells).toHaveLength(12);
    expect(cells[0]?.getAttribute('data-adjacent')).toBe('true');
    expect(cells[11]?.getAttribute('data-adjacent')).toBe('true');

    const order: string[] = [];
    el.addEventListener('war-view-navigate', () => order.push('navigate'));
    el.addEventListener('war-view-change', () => order.push('view-change'));
    cells[11]?.click();
    await el.updateComplete;
    expect(order).toEqual(['navigate', 'view-change']);
  });

  it('MONT-A04-F12 Animated vs Instant View Transitions', async () => {
    // Instant ('none') fires neither transitionStart nor transitionEnd
    const instant = await makeView({ transition: 'none' });
    let starts = 0;
    let ends = 0;
    instant.addEventListener('war-transition-start', () => starts++);
    instant.addEventListener('war-transition-end', () => ends++);
    await instant.drillUp();
    expect(starts).toBe(0);
    expect(ends).toBe(0);

    // Animated ('zoom') fires both once per view change
    const anim = await makeView({ transition: 'zoom', transitionDuration: 15 });
    anim.addEventListener('war-transition-start', () => starts++);
    anim.addEventListener('war-transition-end', () => ends++);
    await anim.drillUp();
    expect(starts).toBe(1);
    expect(ends).toBe(1);
    expect(pickerGrid(anim)?.getAttribute('data-transition')).toBe('zoom');
  });

  it('MONT-A04-F13 Transition Timing and Reduced Motion', async () => {
    // Duration 0 behaves identically to transition 'none'
    const zero = await makeView({ transition: 'fade', transitionDuration: 0 });
    let starts = 0;
    zero.addEventListener('war-transition-start', () => starts++);
    await zero.drillUp();
    expect(starts).toBe(0);

    // Reduced motion with respectReducedMotion=true suppresses animation
    const rm = await makeView({
      transition: 'zoom',
      transitionDuration: 20,
      motion: 'reduce',
      respectReducedMotion: true,
    });
    rm.addEventListener('war-transition-start', () => starts++);
    await rm.drillUp();
    expect(starts).toBe(0);
  });

  it('MONT-A04-F14 Directional Slide on Paging', async () => {
    const el = await makeView({ pagingTransition: 'slide', dir: 'ltr' });
    el.navigate(1);
    await el.updateComplete;
    expect(pickerGrid(el)?.getAttribute('data-slide-dir')).toBe('left');

    // Mirrored in RTL
    el.dir = 'rtl';
    el.navigate(1);
    await el.updateComplete;
    expect(pickerGrid(el)?.getAttribute('data-slide-dir')).toBe('right');

    // Suppressed under reduced motion
    el.motion = 'reduce';
    el.navigate(1);
    await el.updateComplete;
    expect(pickerGrid(el)?.getAttribute('data-slide-dir')).toBeNull();
  });

  it('MONT-A04-F15 Controlled View State', async () => {
    const el = await makeView({
      view: 'month',
      activePeriod: { year: 2028 },
      defaultValue: '2024-02',
    });
    expect(el.viewYear).toBe(2028);
    expect(el.getValue()?.year).toBe(2024);

    // Controlled view does not change on drillUp unless host updates view prop
    const requested: string[] = [];
    el.addEventListener('war-view-change', (e) => {
      requested.push((e as CustomEvent<{ view: string }>).detail.view);
    });
    await el.drillUp();
    await el.updateComplete;
    expect(requested).toEqual(['year']);
    expect(el.getView()).toBe('month');

    // Host updates view prop -> updates view
    el.view = 'year';
    await el.updateComplete;
    expect(el.getView()).toBe('year');
  });

  it('MONT-A04-F16 Programmatic Navigation Methods', async () => {
    const el = await makeView({
      minPeriod: '2022-01',
      maxPeriod: '2026-12',
    });
    expect(await el.setView('decade')).toBe(true);
    expect(el.getView()).toBe('decade');

    // Invalid view rejects with typed error code
    await expect(
      el.setView('bogus' as unknown as 'month'),
    ).rejects.toMatchObject({ code: 'INVALID_VIEW' });

    // navigateTo clamps to min/max and reports clamped: true
    const res = await el.navigateTo({ year: 2030, month: 6 });
    expect(res).toEqual({ year: 2026, month: 12, clamped: true });
    expect(el.viewYear).toBe(2026);
  });

  it('MONT-A04-F17 Focus Continuity Across Drill Levels', async () => {
    const el = await makeView({ rememberDrillFocus: true });
    const focusEvents: { view: string; period: { year: number; month?: number } }[] = [];
    el.addEventListener('war-focus-change', (e) => {
      focusEvents.push(
        (
          e as CustomEvent<{
            view: string;
            period: { year: number; month?: number };
          }>
        ).detail,
      );
    });

    // Focus May (index 4), drill up, then drill back down -> restores May
    el.focusCell(4);
    await el.updateComplete;
    expect(focusEvents[0]).toEqual({
      view: 'month',
      period: { year: 2025, month: 5 },
    });
    await el.drillUp();
    await el.drillDown(2025);
    await el.updateComplete;
    expect(pickerCells(el)[4]?.getAttribute('tabindex')).toBe('0');
  });

  it('MONT-A04-F18 Keyboard Drill Navigation', async () => {
    const el = await makeView({ viewYear: 2025 });
    // Ctrl+ArrowUp drills up to year view
    await pressGridKey(el, 'ArrowUp', { ctrlKey: true });
    expect(el.getView()).toBe('year');

    // Ctrl+ArrowDown drills down into focused year cell
    await pressGridKey(el, 'ArrowDown', { ctrlKey: true });
    expect(el.getView()).toBe('month');

    // Escape closes without changing value
    await pressGridKey(el, 'Escape');
    expect(el.open).toBe(false);
    expect(el.getValue()).toBeNull();
  });

  it('MONT-A04-F19 Min/Max Constraints Across Views', async () => {
    const el = await makeView({
      startView: 'year',
      viewYear: 2015,
      minPeriod: '2015-03',
      maxPeriod: '2030-10',
      disabledPeriods: ['2015-06'],
    });
    // 2014 is completely before minPeriod -> disabled with aria-disabled="true"
    const cell2014 = pickerCells(el).find((c) => c.dataset.key === '2014');
    expect(cell2014?.getAttribute('aria-disabled')).toBe('true');

    // 2015 is partially in range -> enabled, drillable, and carries data-partial="true"
    const cell2015 = pickerCells(el).find((c) => c.dataset.key === '2015');
    expect(cell2015?.getAttribute('aria-disabled')).toBe('false');
    expect(cell2015?.dataset.partial).toBe('true');

    // Drill into 2015: Jan & Feb disabled, Jun disabled via disabledPeriods, Mar enabled
    cell2015?.click();
    await el.updateComplete;
    expect(el.getView()).toBe('month');
    expect(pickerCells(el)[0]?.getAttribute('aria-disabled')).toBe('true');
    expect(pickerCells(el)[1]?.getAttribute('aria-disabled')).toBe('true');
    expect(pickerCells(el)[2]?.getAttribute('aria-disabled')).toBe('false');
    expect(pickerCells(el)[5]?.getAttribute('aria-disabled')).toBe('true');
  });

  it('MONT-A04-F20 Current and Selected Markers Per View', async () => {
    const el = await makeView({
      value: '2012-05',
      viewYear: 2012,
      showToday: true,
      today: new Date(2012, 4, 15), // May 2012 -> same cell as value
    });
    // Month view: May 2012 is both today and selected
    const mayCell = pickerCells(el)[4];
    expect(mayCell?.getAttribute('aria-current')).toBe('date');
    expect(mayCell?.getAttribute('aria-selected')).toBe('true');
    // Exactly one today marker in the view
    const todayCells = pickerCells(el).filter((c) => c.getAttribute('aria-current') === 'date');
    expect(todayCells.length).toBe(1);

    // Drill up to year view: 2012 carries both ancestor selected & today markers
    await el.drillUp();
    const cell2012 = pickerCells(el).find((c) => c.dataset.key === '2012');
    expect(cell2012?.getAttribute('aria-selected')).toBe('true');
    expect(cell2012?.getAttribute('aria-current')).toBe('date');

    // Override today without affecting value
    el.today = new Date(2015, 0, 1);
    await el.updateComplete;
    expect(el.getValue()?.key).toBe('2012-05');
    const cell2015 = pickerCells(el).find((c) => c.dataset.key === '2015');
    expect(cell2015?.getAttribute('aria-current')).toBe('date');
    expect(cell2012?.getAttribute('aria-current')).toBeNull();
  });

  it('MONT-A04-F21 Custom Header Label Per View', async () => {
    const receivedArgs: Array<{ view: string; periodStart: number; periodEnd: number }> = [];
    const el = await makeView({
      viewYear: 2024,
      headerFormat: (ctx) => {
        receivedArgs.push({
          view: ctx.view,
          periodStart: ctx.periodStart,
          periodEnd: ctx.periodEnd,
        });
        return ctx.view === 'month'
          ? `<script>x</script>FY${ctx.periodStart}`
          : `${ctx.periodStart}-${ctx.periodEnd}`;
      },
    });
    const drillBtn = pickerDrillButton(el);
    // HTML tags are stripped/sanitized and custom label is rendered
    expect(drillBtn?.textContent?.trim()).toBe('FY2024');
    expect(drillBtn?.getAttribute('aria-label')).toContain('FY2024');
    expect(receivedArgs.some((a) => a.view === 'month' && a.periodStart === 2024)).toBe(true);

    // Drill-up still works with custom header label
    drillBtn?.click();
    await el.updateComplete;
    expect(el.getView()).toBe('year');
    expect(pickerDrillButton(el)?.textContent?.trim()).toBe('2016-2027');

    // Throwing formatter falls back to default label safely
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    el.headerFormat = () => {
      throw new Error('formatter error');
    };
    await el.updateComplete;
    expect(pickerDrillButton(el)?.textContent?.trim()).toContain('2016');
    warnSpy.mockRestore();
  });

  it('MONT-A04-F22 Custom Cell Templates Per View', async () => {
    const seenContexts: Array<{
      view: string;
      year: number;
      isSelected: boolean;
      isToday: boolean;
    }> = [];
    const el = await makeView({
      viewYear: 2025,
      value: '2025-03',
      today: new Date(2025, 2, 10),
      cellClass: (ctx) => (ctx.period.month === 3 ? 'has-reports' : ''),
      cellTemplate: (ctx) => {
        seenContexts.push({
          view: ctx.view,
          year: ctx.period.year,
          isSelected: ctx.isSelected,
          isToday: ctx.isToday,
        });
        return html`<span class="custom-label">${ctx.label}</span><span class="badge">3</span>`;
      },
    });
    const cells = pickerCells(el);
    expect(cells.length).toBe(12);
    // Gridcell role and semantics remain intact
    expect(cells[2]?.getAttribute('role')).toBe('gridcell');
    expect(cells[2]?.classList.contains('has-reports')).toBe(true);
    expect(cells[2]?.querySelector('.badge')?.textContent).toBe('3');
    // Context contains view, period, isSelected, isToday
    const marCtx = seenContexts.find((c) => c.isSelected && c.isToday);
    expect(marCtx?.view).toBe('month');
    expect(marCtx?.year).toBe(2025);
  });

  it('MONT-A04-F23 Grid Layout Configuration', async () => {
    const el = await makeView({
      viewYear: 2025,
      columnsByView: { month: 2, year: 3 },
    });
    expect(pickerGrid(el)?.dataset.cols).toBe('2');

    // ArrowDown moves by configured column count (0 -> 2)
    await pressGridKey(el, 'ArrowDown');
    expect(pickerCells(el)[2]?.getAttribute('tabindex')).toBe('0');

    // Drill up to year view -> uses 3 columns
    await el.drillUp();
    expect(pickerGrid(el)?.dataset.cols).toBe('3');

    // Invalid column value logs warning and falls back to default (4 for 12-year page)
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    el.columnsByView = { year: 0 };
    await el.updateComplete;
    expect(pickerGrid(el)?.dataset.cols).toBe('4');
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('MONT-A04-F24 View Reset on Reopen', async () => {
    // Reset mode (default): returns to startView centered on value
    const resetEl = await makeView({
      value: '2025-04',
      viewYear: 2025,
      reopenBehavior: 'reset',
    });
    await resetEl.drillUp();
    expect(resetEl.getView()).toBe('year');
    resetEl.hide();
    await resetEl.updateComplete;
    resetEl.show();
    await resetEl.updateComplete;
    expect(resetEl.getView()).toBe('month');
    expect(resetEl.viewYear).toBe(2025);

    // Resume mode: restores last view and period
    const resumeEl = await makeView({
      value: '2025-04',
      viewYear: 2025,
      reopenBehavior: 'resume',
    });
    await resumeEl.drillUp();
    expect(resumeEl.getView()).toBe('year');
    resumeEl.hide();
    await resumeEl.updateComplete;
    resumeEl.show();
    await resumeEl.updateComplete;
    expect(resumeEl.getView()).toBe('year');

    // External value change while closed overrides resume
    resumeEl.hide();
    await resumeEl.updateComplete;
    resumeEl.value = '2029-09';
    await resumeEl.updateComplete;
    resumeEl.show();
    await resumeEl.updateComplete;
    expect(resumeEl.getView()).toBe('month');
    expect(resumeEl.viewYear).toBe(2029);
  });

  it('MONT-A04-F25 Live Region Announcements for View Changes', async () => {
    const el = await makeView({
      viewYear: 2025,
      announcementFormat: ({ view, label }) => `View ${view}: ${label}`,
    });
    await el.drillUp();
    await el.updateComplete;
    const liveRegion = el.shadowRoot?.querySelector('[aria-live="polite"]');
    expect(liveRegion?.textContent?.trim()).toContain('View year:');

    // Suppress announcements when announce is false
    el.announce = false;
    await el.drillUp();
    await el.updateComplete;
    expect(liveRegion?.textContent?.trim()).not.toContain('View decade:');
  });

  it('MONT-A04-F26 Interruptible and Queued Transitions', async () => {
    // Cancel (fast-forward) policy fires war-transition-cancel when interrupted
    const el = await makeView({
      viewYear: 2025,
      transition: 'fade',
      transitionDuration: 40,
      interruptPolicy: 'cancel',
    });
    const cancels: unknown[] = [];
    el.addEventListener('war-transition-cancel', (e) => {
      cancels.push((e as unknown as CustomEvent).detail);
    });
    const p1 = el.setView('year');
    const p2 = el.setView('decade');
    await Promise.all([p1, p2]);
    expect(el.getView()).toBe('decade');
    expect(cancels.length).toBeGreaterThanOrEqual(1);

    // Ignore policy drops overlapping input during active transition
    const ignoreEl = await makeView({
      viewYear: 2025,
      transition: 'fade',
      transitionDuration: 40,
      interruptPolicy: 'ignore',
    });
    const ip1 = ignoreEl.setView('year');
    const ip2 = ignoreEl.setView('decade');
    const [r1, r2] = await Promise.all([ip1, ip2]);
    expect(r1).toBe(true);
    expect(r2).toBe(false);
    expect(ignoreEl.getView()).toBe('year');

    // Queue policy executes transitions in sequence
    const queueEl = await makeView({
      viewYear: 2025,
      transition: 'fade',
      transitionDuration: 15,
      interruptPolicy: 'queue',
    });
    const qp1 = queueEl.setView('year');
    const qp2 = queueEl.setView('decade');
    await Promise.all([qp1, qp2]);
    expect(queueEl.getView()).toBe('decade');

    // Removing element mid-transition suppresses post-destroy events
    const destroyEl = await makeView({
      viewYear: 2025,
      transition: 'fade',
      transitionDuration: 30,
    });
    let afterDestroyEvents = 0;
    destroyEl.addEventListener('war-transition-end', () => {
      afterDestroyEvents++;
    });
    void destroyEl.setView('year');
    destroyEl.remove();
    await new Promise((r) => setTimeout(r, 50));
    expect(afterDestroyEvents).toBe(0);
  });

  it('MONT-A04-F27 Locale, Calendar Numerals and RTL in Views', async () => {
    const el = await makeView({
      viewYear: 2025,
      locale: 'ar-EG',
      numberingSystem: 'arab',
    });
    const root = el.shadowRoot?.querySelector('.myp-root');
    expect(root?.getAttribute('dir')).toBe('rtl');
    expect(root?.getAttribute('lang')).toBe('ar-EG');

    // Arabic-Indic numerals in header year (٢٠٢٥)
    const headerText = pickerDrillButton(el)?.textContent?.trim() ?? '';
    expect(headerText).toBe('٢٠٢٥');

    // Unavailable locale falls back with warning without throwing
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    el.locale = 'invalid_locale_tag_!!!';
    await el.updateComplete;
    expect(pickerCells(el).length).toBe(12);
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});
