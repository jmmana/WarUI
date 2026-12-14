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

async function makeNav(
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

describe('WarMonthYearPicker A05 — Navigation Controls', () => {
  it('MONT-A05-F01 Previous and next buttons step through years', async () => {
    const el = await makeNav({ viewYear: 2025, value: '2025-03' });
    const events: Array<{ direction: string; viewDate: string }> = [];
    el.addEventListener('war-navigate', (e) => {
      const d = (e as unknown as CustomEvent<{ direction: string; viewDate: string }>).detail;
      events.push({ direction: d.direction, viewDate: d.viewDate });
    });

    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2026);
    expect(el.getValue()?.key).toBe('2025-03');
    expect(events[0]).toEqual({ direction: 'next', viewDate: '2026-01' });

    pickerNavButton(el, 'prev')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2025);
    expect(events[1]).toEqual({ direction: 'prev', viewDate: '2025-01' });

    // showNavButtons=false removes both buttons from DOM
    el.showNavButtons = false;
    await el.updateComplete;
    expect(pickerNavButton(el, 'prev')).toBeNull();
    expect(pickerNavButton(el, 'next')).toBeNull();
  });

  it('MONT-A05-F02 View-aware step size for previous and next', async () => {
    const el = await makeNav({
      startView: 'year',
      viewYear: 2025,
      yearsPerPage: 10,
      navigationStep: { year: 5 },
    });
    const before = el.getVisibleRange().startYear;
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(el.getVisibleRange().startYear).toBe(before + 5);

    // Invalid non-positive step warns and falls back to default (10)
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    el.navigationStep = { year: 0 };
    await el.updateComplete;
    const beforeFallback = el.getVisibleRange().startYear;
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(el.getVisibleRange().startYear).toBe(beforeFallback + 10);
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('MONT-A05-F03 Fast-jump buttons', async () => {
    const el = await makeNav({ viewYear: 2025 });
    // showFastNav defaults to false
    expect(el.shadowRoot?.querySelector('[data-nav="fast-prev"]')).toBeNull();

    el.showFastNav = true;
    await el.updateComplete;
    const fastPrev = el.shadowRoot?.querySelector<HTMLButtonElement>('[data-nav="fast-prev"]');
    const fastNext = el.shadowRoot?.querySelector<HTMLButtonElement>('[data-nav="fast-next"]');
    expect(fastPrev).not.toBeNull();
    expect(fastNext).not.toBeNull();

    const kinds: string[] = [];
    el.addEventListener('war-navigate', (e) => {
      kinds.push((e as unknown as CustomEvent<{ kind: string }>).detail.kind);
    });
    fastPrev?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2015);
    expect(kinds[0]).toBe('fast');

    // Clamps to maxDate when fast jump would overshoot
    el.maxDate = '2020-12';
    await el.updateComplete;
    fastNext?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2020);
  });

  it('MONT-A05-F04 Clickable header zooms out', async () => {
    const el = await makeNav({ viewYear: 2025, maxView: 'decade' });
    const viewEvents: Array<{ previousView: string; view: string }> = [];
    el.addEventListener('war-view-change', (e) => {
      const d = (e as unknown as CustomEvent<{ previousView: string; view: string }>).detail;
      viewEvents.push({ previousView: d.previousView, view: d.view });
    });

    pickerDrillButton(el)?.click();
    await el.updateComplete;
    expect(el.getView()).toBe('year');
    expect(viewEvents[0]).toEqual({ previousView: 'month', view: 'year' });

    pickerDrillButton(el)?.click();
    await el.updateComplete;
    expect(el.getView()).toBe('decade');
    // At maxView header is plain non-interactive text
    expect(pickerDrillButton(el)).toBeNull();
    expect(el.shadowRoot?.querySelector('.myp-header-title')).not.toBeNull();

    // headerZoom=false also renders plain text in month view
    const noZoom = await makeNav({ viewYear: 2025, headerZoom: false });
    expect(pickerDrillButton(noZoom)).toBeNull();
  });

  it('MONT-A05-F05 Drill-down zoom-in on cell selection', async () => {
    const el = await makeNav({
      startView: 'decade',
      viewYear: 2025,
      selectionView: 'month',
    });
    let changes = 0;
    el.addEventListener('war-value-change', () => {
      changes++;
    });

    // Clicking a decade zooms into year view without changing value
    const decade2010 = pickerCells(el).find((c) => c.dataset.key === '2010');
    decade2010?.click();
    await el.updateComplete;
    expect(el.getView()).toBe('year');
    expect(changes).toBe(0);

    // Clicking a year zooms into month view without changing value
    const year2014 = pickerCells(el).find((c) => c.dataset.key === '2014');
    year2014?.click();
    await el.updateComplete;
    expect(el.getView()).toBe('month');
    expect(el.viewYear).toBe(2014);
    expect(changes).toBe(0);

    // Clicking June commits the value
    pickerCells(el)[5]?.click();
    await el.updateComplete;
    expect(changes).toBe(1);
    expect(el.getValue()?.key).toBe('2014-06');

    // selectionView='year' commits directly in year view
    const yearOnly = await makeNav({
      startView: 'year',
      viewYear: 2025,
      selectionView: 'year',
    });
    pickerCells(yearOnly).find((c) => c.dataset.key === '2025')?.click();
    await yearOnly.updateComplete;
    expect(yearOnly.getValue()?.year).toBe(2025);
  });

  it('MONT-A05-F06 Min and max bounds disable navigation', async () => {
    const el = await makeNav({
      viewYear: 2025,
      minDate: '2018-01',
      maxDate: '2025-12',
      showFastNav: true,
    });
    // At maxDate year (2025), Next is disabled with aria-disabled="true"
    expect(pickerNavButton(el, 'next')?.disabled).toBe(true);
    expect(pickerNavButton(el, 'next')?.getAttribute('aria-disabled')).toBe('true');
    expect(pickerNavButton(el, 'prev')?.disabled).toBe(false);

    // Fast-prev clamps to 2018 instead of disabling while in-range years remain
    el.shadowRoot?.querySelector<HTMLButtonElement>('[data-nav="fast-prev"]')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2018);
    expect(pickerNavButton(el, 'prev')?.disabled).toBe(true);
    expect(pickerNavButton(el, 'prev')?.getAttribute('aria-disabled')).toBe('true');
  });

  it('MONT-A05-F07 This Month shortcut button', async () => {
    const el = await makeNav({
      viewYear: 2009,
      showTodayButton: true,
      todayLabel: 'Current month',
      today: new Date(2025, 4, 15),
    });
    const kinds: string[] = [];
    el.addEventListener('war-navigate', (e) => {
      kinds.push((e as unknown as CustomEvent<{ kind: string }>).detail.kind);
    });

    const todayBtn = el.shadowRoot?.querySelector<HTMLButtonElement>('[data-action="today"]');
    expect(todayBtn?.textContent?.trim()).toBe('Current month');
    expect(todayBtn?.getAttribute('aria-label')).toContain('2025');
    todayBtn?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2025);
    expect(kinds[0]).toBe('today');

    // Out-of-bounds today disables the shortcut button
    el.maxDate = '2020-12';
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector<HTMLButtonElement>('[data-action="today"]')?.disabled,
    ).toBe(true);
  });

  it('MONT-A05-F08 Shortcut mode: navigate only or select', async () => {
    // 'navigate' mode never emits war-value-change
    const navOnly = await makeNav({
      viewYear: 2010,
      showTodayButton: true,
      todayButtonMode: 'navigate',
      today: new Date(2025, 4, 15),
    });
    let navChanges = 0;
    navOnly.addEventListener('war-value-change', () => {
      navChanges++;
    });
    navOnly.goToToday();
    await navOnly.updateComplete;
    expect(navOnly.viewYear).toBe(2025);
    expect(navChanges).toBe(0);
    expect(navOnly.getValue()).toBeNull();

    // 'select' mode commits current month, emits war-value-change once, and closes if closeOnSelect=true
    const selEl = await makeNav({
      viewYear: 2010,
      showTodayButton: true,
      todayButtonMode: 'select',
      closeOnSelect: true,
      today: new Date(2025, 4, 15),
    });
    let selChanges = 0;
    selEl.addEventListener('war-value-change', () => {
      selChanges++;
    });
    selEl.goToToday();
    await selEl.updateComplete;
    expect(selEl.getValue()?.key).toBe('2025-05');
    expect(selChanges).toBe(1);
    expect(selEl.open).toBe(false);

    // Calling goToToday again when already selected emits no extra change
    selEl.goToToday();
    await selEl.updateComplete;
    expect(selChanges).toBe(1);
  });

  it('MONT-A05-F09 Header select dropdowns', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await makeNav({
      viewYear: 2025,
      headerMode: 'selects',
      headerZoom: true,
    });
    const select = el.shadowRoot?.querySelector<HTMLSelectElement>('.myp-year-select');
    expect(select).not.toBeNull();
    expect(select?.getAttribute('aria-label')).toBe('Year');
    expect(warnSpy).toHaveBeenCalled();

    const kinds: string[] = [];
    el.addEventListener('war-navigate', (e) => {
      kinds.push((e as unknown as CustomEvent<{ kind: string }>).detail.kind);
    });

    // Changing dropdown updates viewYear and emits navigate with kind:'select'
    if (select) {
      select.value = '1998';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    await el.updateComplete;
    expect(el.viewYear).toBe(1998);
    expect(kinds[0]).toBe('select');

    // Nav button keeps dropdown in sync
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(1999);
    expect(el.shadowRoot?.querySelector<HTMLSelectElement>('.myp-year-select')?.value).toBe('1999');
    warnSpy.mockRestore();
  });

  it('MONT-A05-F10 Year dropdown range and ordering', async () => {
    const el = await makeNav({
      viewYear: 2025,
      headerMode: 'selects',
      headerZoom: false,
      today: new Date(2025, 0, 1),
      yearSelectRange: { start: -10, end: 0, relative: true },
      yearSelectOrder: 'desc',
      minDate: '2020-01',
      maxDate: '2024-12',
    });
    const opts = Array.from(
      el.shadowRoot?.querySelectorAll<HTMLOptionElement>('.myp-year-select option') ?? [],
    ).map((o) => o.value);
    // Relative -10..0 around 2025 is 2015..2025; clipped to 2020..2024 in desc order
    expect(opts).toEqual(['2024', '2023', '2022', '2021', '2020']);

    // Empty intersection shows a single disabled option and logs a warning
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    el.yearSelectRange = { start: 1990, end: 1995 };
    await el.updateComplete;
    const emptySelect = el.shadowRoot?.querySelector<HTMLSelectElement>('.myp-year-select');
    expect(emptySelect?.disabled).toBe(true);
    expect(emptySelect?.options.length).toBe(1);
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('MONT-A05-F11 Keyboard navigation shortcuts', async () => {
    const el = await makeNav({ viewYear: 2025 });
    // Focus March (index 2)
    el.focusCell(2);
    await el.updateComplete;

    // PageDown moves forward 1 year and preserves month index 2
    await pressGridKey(el, 'PageDown');
    expect(el.viewYear).toBe(2026);
    expect(pickerCells(el)[2]?.getAttribute('tabindex')).toBe('0');

    // Shift+PageDown fast-jumps 10 years
    await pressGridKey(el, 'PageDown', { shiftKey: true });
    expect(el.viewYear).toBe(2036);

    // Shift+PageUp fast-jumps back 10 years
    await pressGridKey(el, 'PageUp', { shiftKey: true });
    expect(el.viewYear).toBe(2026);

    // Custom keyBindings override defaults
    el.keyBindings = { nextPage: 'Alt+ArrowRight' };
    await el.updateComplete;
    await pressGridKey(el, 'ArrowRight', { altKey: true });
    expect(el.viewYear).toBe(2027);
  });

  it('MONT-A05-F12 Cancelable navigation events', async () => {
    const el = await makeNav({ viewYear: 2026 });
    let navigatedCount = 0;
    let blockAfter2026 = true;
    const payloads: Array<{ from: { year: number }; to: { year: number }; direction: string; kind: string; view: string }> = [];

    el.addEventListener('war-navigate', (e) => {
      const ce = e as unknown as CustomEvent<{
        from: { year: number };
        to: { year: number };
        direction: string;
        kind: string;
        view: string;
      }>;
      payloads.push(ce.detail);
      if (blockAfter2026 && ce.detail.to.year > 2026) {
        e.preventDefault();
      }
    });
    el.addEventListener('war-navigated', () => {
      navigatedCount++;
    });

    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2026);
    expect(navigatedCount).toBe(0);
    expect(payloads[0]).toMatchObject({
      from: { year: 2026 },
      to: { year: 2027 },
      direction: 'next',
      kind: 'step',
      view: 'month',
    });

    // Allowing navigation fires war-navigated after render
    blockAfter2026 = false;
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    expect(el.viewYear).toBe(2027);
    expect(navigatedCount).toBe(1);
  });

  it('MONT-A05-F13 Programmatic navigation API', async () => {
    const el = await makeNav({
      viewYear: 2025,
      minDate: '2018-01',
      maxDate: '2030-12',
    });

    // goTo clamps to bounds and returns resolved date
    const res = el.goTo('2010-03');
    expect(res).toEqual({ year: 2018, month: 1, clamped: true });
    expect(el.viewYear).toBe(2018);

    // getVisibleRange returns inclusive start/end of visible page
    expect(el.getVisibleRange()).toEqual({
      startYear: 2018,
      startMonth: 1,
      endYear: 2018,
      endMonth: 12,
    });

    // Invalid date throws typed error
    expect(() => el.goTo('not-a-date')).toThrow();

    // Controlled viewDate: internal click emits war-navigate without mutating viewYear
    const controlled = await makeNav({ viewDate: '2025-01' });
    pickerNavButton(controlled, 'next')?.click();
    await controlled.updateComplete;
    expect(controlled.viewYear).toBe(2025);
    controlled.viewDate = '2026-01';
    await controlled.updateComplete;
    expect(controlled.viewYear).toBe(2026);
  });

  it('MONT-A05-F14 Infinite scrolling year list', async () => {
    const el = await makeNav({
      viewYear: 2025,
      yearListMode: 'infinite',
      infiniteBuffer: 1,
      minDate: '2024-01',
      maxDate: '2026-12',
    });
    const list = el.shadowRoot?.querySelector<HTMLElement>('.myp-year-list');
    expect(list?.getAttribute('role')).toBe('grid');
    expect(list?.getAttribute('aria-rowcount')).toBe('3');
    expect(list?.querySelectorAll('[data-year-block]').length).toBe(3);
    // Stops at minDate and maxDate with end markers
    expect(list?.querySelector('[data-end-marker="start"]')).not.toBeNull();
    expect(list?.querySelector('[data-end-marker="end"]')).not.toBeNull();

    // Wider range triggers war-load-range when scrolling near bottom edge
    const wide = await makeNav({
      viewYear: 2025,
      yearListMode: 'infinite',
      infiniteBuffer: 1,
      minDate: '2020-01',
      maxDate: '2035-12',
    });
    const loaded: Array<{ direction: string }> = [];
    wide.addEventListener('war-load-range', (e) => {
      loaded.push((e as unknown as CustomEvent<{ direction: string }>).detail);
    });
    const wideList = wide.shadowRoot?.querySelector<HTMLElement>('.myp-year-list');
    if (wideList) {
      Object.defineProperty(wideList, 'scrollTop', { value: 100, configurable: true });
      Object.defineProperty(wideList, 'clientHeight', { value: 200, configurable: true });
      Object.defineProperty(wideList, 'scrollHeight', { value: 310, configurable: true });
      wideList.dispatchEvent(new Event('scroll'));
    }
    await wide.updateComplete;
    expect(loaded[0]?.direction).toBe('next');
  });

  it('MONT-A05-F15 Paged scrolling with snap', async () => {
    const el = await makeNav({
      viewYear: 2025,
      yearListMode: 'paged',
      pageOrientation: 'horizontal',
      infiniteBuffer: 1,
    });
    const list = el.shadowRoot?.querySelector<HTMLElement>('.myp-year-list');
    expect(list?.dataset.mode).toBe('paged');
    expect(list?.dataset.orientation).toBe('horizontal');

    const navEvents: Array<{ kind: string; viewYear: number }> = [];
    el.addEventListener('war-navigate', (e) => {
      const d = (e as unknown as CustomEvent<{ kind: string; viewYear: number }>).detail;
      navEvents.push({ kind: d.kind, viewYear: d.viewYear });
    });

    // Simulate scrolling to page index 2 (2026 when buffer=1 -> [2024, 2025, 2026])
    if (list) {
      Object.defineProperty(list, 'clientWidth', { value: 300, configurable: true });
      Object.defineProperty(list, 'scrollLeft', { value: 600, configurable: true });
      list.dispatchEvent(new Event('scroll'));
    }
    await el.updateComplete;
    expect(el.viewYear).toBe(2026);
    expect(navEvents).toEqual([{ kind: 'scroll', viewYear: 2026 }]);
  });

  it('MONT-A05-F16 Initial scroll position and scroll-to-selection', async () => {
    // Precedence: value -> initialViewDate -> today
    const el = await makeNav({
      open: false,
      value: '2003-05',
      initialViewDate: '2019-01',
      openTo: 'auto',
    });
    el.show();
    await el.updateComplete;
    expect(el.viewYear).toBe(2003);
    expect(pickerCells(el)[4]?.getAttribute('tabindex')).toBe('0');

    // Navigate away, then scrollToValue() re-centers on 2003-05
    el.navigate('next', 'fast');
    await el.updateComplete;
    expect(el.viewYear).toBe(2013);
    el.scrollToValue();
    await el.updateComplete;
    expect(el.viewYear).toBe(2003);

    // openTo='initialViewDate' overrides value
    const initEl = await makeNav({
      open: false,
      value: '2003-05',
      initialViewDate: '2019-01',
      openTo: 'initialViewDate',
    });
    initEl.show();
    await initEl.updateComplete;
    expect(initEl.viewYear).toBe(2019);
  });

  it('MONT-A05-F17 Virtualized rendering for long year ranges', async () => {
    const el = await makeNav({
      viewYear: 2025,
      yearListMode: 'infinite',
      virtualize: true,
      infiniteBuffer: 2,
      minDate: '1000-01',
      maxDate: '2100-12',
    });
    const list = el.shadowRoot?.querySelector<HTMLElement>('.myp-year-list');
    // Total range is 1101 years, but rendered blocks <= 1 + 2 * buffer = 5
    expect(list?.getAttribute('aria-rowcount')).toBe('1101');
    const blocks = list?.querySelectorAll<HTMLElement>('[data-year-block]') ?? [];
    expect(blocks.length).toBeLessThanOrEqual(5);
    // aria-rowindex reflects true 1-based position (2023 - 1000 + 1 = 1024)
    expect(blocks[0]?.getAttribute('aria-rowindex')).toBe('1024');

    // Jumping to a distant year via goTo keeps rendered window bounded
    el.goTo('1500-01');
    await el.updateComplete;
    const afterJump = el.shadowRoot?.querySelectorAll<HTMLElement>('[data-year-block]') ?? [];
    expect(afterJump.length).toBeLessThanOrEqual(5);
    expect(afterJump[0]?.getAttribute('aria-rowindex')).toBe('499');
  });

  it('MONT-A05-F18 Skip fully disabled pages when navigating', async () => {
    const allowedYears = new Set([2019, 2022, 2025]);
    const el = await makeNav({
      viewYear: 2019,
      minDate: '2019-01',
      maxDate: '2025-12',
      skipDisabledPages: true,
      isDateDisabled: (year) => !allowedYears.has(year),
    });
    // Next button aria-label reflects skipped-to year 2022
    expect(pickerNavButton(el, 'next')?.getAttribute('aria-label')).toContain('2022');

    const toYears: number[] = [];
    el.addEventListener('war-navigate', (e) => {
      toYears.push((e as unknown as CustomEvent<{ to: { year: number } }>).detail.to.year);
    });
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2022);
    expect(toYears[0]).toBe(2022);

    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2025);
    // No further enabled year -> Next disabled
    expect(pickerNavButton(el, 'next')?.disabled).toBe(true);
  });

  it('MONT-A05-F19 Navigation transitions and reduced motion', async () => {
    const el = await makeNav({
      viewYear: 2025,
      animation: 'slide',
      animationDuration: 200,
    });
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(pickerGrid(el)?.dataset.slideDir).toBe('left');

    // Reduced motion forces instant change with no slide direction
    el.motion = 'reduce';
    await el.updateComplete;
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(pickerGrid(el)?.dataset.slideDir).toBeUndefined();
  });

  it('MONT-A05-F20 RTL mirroring of navigation controls', async () => {
    const el = await makeNav({
      viewYear: 2025,
      dir: 'rtl',
      locale: 'ar-EG',
      animation: 'slide',
    });
    const header = el.shadowRoot?.querySelector<HTMLElement>('.myp-header');
    expect(header?.dataset.rtl).toBe('true');
    // Chevrons are mirrored while accessible names stay Previous / Next
    expect(pickerNavButton(el, 'prev')?.textContent?.trim()).toBe('›');
    expect(pickerNavButton(el, 'prev')?.getAttribute('aria-label')).toBe('Previous');
    expect(pickerNavButton(el, 'next')?.textContent?.trim()).toBe('‹');

    // Slide direction is mirrored in RTL (next slides right)
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(pickerGrid(el)?.dataset.slideDir).toBe('right');

    // ArrowLeft moves forward to index 1 in RTL
    el.focusCell(0);
    await el.updateComplete;
    await pressGridKey(el, 'ArrowLeft');
    expect(pickerCells(el)[1]?.getAttribute('tabindex')).toBe('0');
  });

  it('MONT-A05-F21 Localized labels and custom navigation icons', async () => {
    const el = await makeNav({
      viewYear: 2025,
      showFastNav: true,
      messages: {
        prevLabel: 'Vorheriges Jahr ({year})',
        nextLabel: 'Nächstes Jahr ({year})',
      },
      prevIcon: () => '←',
      nextIcon: () => '→',
    });
    const prevBtn = pickerNavButton(el, 'prev');
    const nextBtn = pickerNavButton(el, 'next');
    expect(prevBtn?.getAttribute('aria-label')).toBe('Vorheriges Jahr (2024)');
    expect(nextBtn?.getAttribute('aria-label')).toBe('Nächstes Jahr (2026)');
    expect(prevBtn?.querySelector('.myp-nav-icon')?.getAttribute('aria-hidden')).toBe('true');
    expect(prevBtn?.textContent?.trim()).toBe('←');
    expect(nextBtn?.textContent?.trim()).toBe('→');
  });

  it('MONT-A05-F22 Custom header template', async () => {
    const el = await makeNav({
      viewYear: 2025,
      maxDate: '2026-12',
      headerTemplate: (ctx) => html`
        <button type="button" class="custom-prev" ?disabled=${!ctx.canPrev} @click=${ctx.prev}>Back</button>
        <span class="custom-title">FY ${ctx.visibleRange.startYear}</span>
        <button type="button" class="custom-next" ?disabled=${!ctx.canNext} @click=${ctx.next}>Forward</button>
      `,
    });
    expect(el.shadowRoot?.querySelector('.custom-title')?.textContent?.trim()).toBe('FY 2025');
    el.shadowRoot?.querySelector<HTMLButtonElement>('.custom-next')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2026);
    expect(el.shadowRoot?.querySelector('.custom-title')?.textContent?.trim()).toBe('FY 2026');
    expect(el.shadowRoot?.querySelector<HTMLButtonElement>('.custom-next')?.disabled).toBe(true);

    // Built-in keyboard shortcuts still work
    await pressGridKey(el, 'PageUp');
    expect(el.viewYear).toBe(2025);

    // Throwing template falls back safely to default header
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    el.headerTemplate = () => {
      throw new Error('header template error');
    };
    await el.updateComplete;
    expect(pickerNavButton(el, 'prev')).not.toBeNull();
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('MONT-A05-F23 Multi-panel synchronized navigation', async () => {
    const el = await makeNav({
      viewYear: 2025,
      panels: 2,
      panelStep: 'one',
      maxDate: '2027-12',
    });
    const panels = el.shadowRoot?.querySelectorAll<HTMLElement>('.myp-panel') ?? [];
    expect(panels.length).toBe(2);
    expect(panels[0]?.dataset.year).toBe('2025');
    expect(panels[1]?.dataset.year).toBe('2026');

    // panelStep='one' shifts both panels by 1 year -> 2026 & 2027
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    const afterOne = el.shadowRoot?.querySelectorAll<HTMLElement>('.myp-panel') ?? [];
    expect(afterOne[0]?.dataset.year).toBe('2026');
    expect(afterOne[1]?.dataset.year).toBe('2027');
    // Outermost panel hit maxDate (2027) -> Next disabled
    expect(pickerNavButton(el, 'next')?.disabled).toBe(true);

    // panelStep='all' shifts by panel count (2 years)
    el.maxDate = null;
    el.panelStep = 'all';
    await el.updateComplete;
    pickerNavButton(el, 'next')?.click();
    await el.updateComplete;
    expect(el.viewYear).toBe(2028);
  });

  it('MONT-A05-F24 Linked or independent panels in range mode', async () => {
    const el = await makeNav({
      selectionMode: 'range',
      panels: 2,
      linkedPanels: false,
      viewYear: 2025,
    });
    const navEvents: Array<{ panelIndex?: number; viewYear?: number }> = [];
    el.addEventListener('war-navigate', (e) => {
      navEvents.push(
        (e as unknown as CustomEvent<{ panelIndex?: number; viewYear?: number }>).detail,
      );
    });

    // Advance right panel independently from 2026 to 2027
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>('[data-panel-nav="1"][data-nav="next"]')
      ?.click();
    await el.updateComplete;
    expect(navEvents[0]?.panelIndex).toBe(1);
    const titles = Array.from(
      el.shadowRoot?.querySelectorAll('.myp-header-title') ?? [],
    ).map((n) => n.textContent?.trim());
    expect(titles).toEqual(['2025', '2027']);

    // Turning linkedPanels back on realigns right panel to left + 1 (2026)
    el.linkedPanels = true;
    await el.updateComplete;
    const relinkedTitles = Array.from(
      el.shadowRoot?.querySelectorAll('.myp-header-title') ?? [],
    ).map((n) => n.textContent?.trim());
    expect(relinkedTitles).toEqual(['2025', '2026']);
  });

  it('MONT-A05-F25 Wheel and swipe navigation in grid mode', async () => {
    // Both options are off by default so page scroll is not hijacked
    const offEl = await makeNav({ viewYear: 2025 });
    expect(offEl.wheelNavigation).toBe(false);
    expect(offEl.swipeNavigation).toBe(false);
    pickerGrid(offEl)?.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, bubbles: true }));
    await offEl.updateComplete;
    expect(offEl.viewYear).toBe(2025);

    // Enabling wheelNavigation + swipeNavigation emits war-navigate kind:'gesture'
    const el = await makeNav({
      viewYear: 2025,
      wheelNavigation: true,
      swipeNavigation: true,
    });
    const kinds: string[] = [];
    el.addEventListener('war-navigate', (e) => {
      kinds.push((e as unknown as CustomEvent<{ kind: string }>).detail.kind);
    });
    pickerGrid(el)?.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true }));
    await el.updateComplete;
    expect(el.viewYear).toBe(2026);
    expect(kinds[0]).toBe('gesture');

    // Touch swipe exceeding MYP_SWIPE_THRESHOLD_PX (40px) navigates with kind:'gesture'
    const grid = pickerGrid(el);
    const startEvt = new Event('touchstart', { bubbles: true });
    Object.defineProperty(startEvt, 'touches', { value: [{ clientX: 200, clientY: 50 }] });
    const endEvt = new Event('touchend', { bubbles: true });
    Object.defineProperty(endEvt, 'changedTouches', { value: [{ clientX: 120, clientY: 50 }] });
    grid?.dispatchEvent(startEvt);
    grid?.dispatchEvent(endEvt);
    await el.updateComplete;
    expect(el.viewYear).toBe(2027);
    expect(kinds[1]).toBe('gesture');
  });

  it('MONT-A05-F26 Screen-reader announcements for navigation', async () => {
    const el = await makeNav({
      viewYear: 2025,
      announceNavigation: true,
      messages: { navAnnouncement: 'Showing year {year}' },
    });
    const live = el.shadowRoot?.querySelector('[aria-live="polite"]');
    expect(live?.getAttribute('aria-atomic')).toBe('true');

    // Rapid navigation debounces and announces only the final state (2027)
    pickerNavButton(el, 'next')?.click();
    pickerNavButton(el, 'next')?.click();
    await new Promise((r) => setTimeout(r, 10));
    await el.updateComplete;
    expect(live?.textContent?.trim()).toBe('Showing year 2027');

    // Canceled navigation produces no new announcement
    el.addEventListener('war-navigate', (e) => e.preventDefault(), { once: true });
    pickerNavButton(el, 'next')?.click();
    await new Promise((r) => setTimeout(r, 10));
    await el.updateComplete;
    expect(live?.textContent?.trim()).toBe('Showing year 2027');
  });
});
