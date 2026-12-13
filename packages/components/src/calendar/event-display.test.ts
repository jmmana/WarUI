import { describe, expect, it } from 'vitest';
import { calendarCategoryColor, calendarCategoryLegend, CALENDAR_EVENT_TOKENS, buildCalendarMorePopover, calendarCascadeOffset, calendarContinuationGlyph, calendarContrastRatio, calendarEventTokenVars, calendarPassesAA, calendarRenderInBatches, calendarVirtualWindow, calendarInverseRanges, calendarMoreLinkDecision, calendarRenderTemplate, calendarResolveTemplate, calendarSplitDisplay, openCalendarMorePopover, calendarSplitOvernight, type CalendarEventTemplate } from './event-display.js';
import type { EventApi } from './events.js';

const ev = (id: string, category?: string): EventApi =>
  ({ id, title: id, start: new Date(2026, 2, 2, 9), end: new Date(2026, 2, 2, 10), renderEnd: new Date(2026, 2, 2, 10), allDay: false, extendedProps: category ? { category } : {} }) as unknown as EventApi;

describe('category colours (CALE-A11-F05)', () => {
  const colors = { work: 'var(--war-work)', home: { background: 'var(--war-home-bg)', border: 'var(--war-home-border)', text: 'var(--war-home-text)' } };
  it('maps strings and objects, resolver first, default last', () => {
    expect(calendarCategoryColor(ev('a', 'work'), { categoryColors: colors })).toEqual({ background: 'var(--war-work)', border: 'var(--war-work)' });
    expect(calendarCategoryColor(ev('b', 'home'), { categoryColors: colors })?.text).toBe('var(--war-home-text)');
    expect(calendarCategoryColor(ev('c', 'other'), { categoryColors: colors, defaultColor: 'var(--war-default)' })?.background).toBe('var(--war-default)');
    expect(calendarCategoryColor(ev('d', 'work'), { categoryColors: colors, categoryColorResolver: () => 'var(--war-resolved)' })?.background).toBe('var(--war-resolved)');
    expect(calendarCategoryColor(ev('e', 'work'), { categoryColors: colors, categoryColorResolver: () => undefined })?.background).toBe('var(--war-work)');
    expect(calendarCategoryColor(ev('f'), { categoryColors: colors })).toBeUndefined();
  });
  it('the legend lists present categories in first-appearance or explicit order', () => {
    const events = [ev('1', 'home'), ev('2', 'work'), ev('3', 'home'), ev('4')];
    expect(calendarCategoryLegend(events, { categoryColors: colors }).map((l) => [l.category, l.count])).toEqual([['home', 2], ['work', 1]]);
    expect(calendarCategoryLegend(events, { categoryColors: colors, order: ['work', 'missing', 'home'] }).map((l) => l.category)).toEqual(['work', 'home']);
  });
});


describe('view-specific templates (CALE-A11-F07)', () => {
  const t = (name: string): CalendarEventTemplate => ({ shape, view }) => `${name}:${view}:${shape}`;
  const set = { eventTemplate: t('any'), chipTemplate: t('chip'), views: { week: { eventTemplate: t('week') } } };
  it('resolves view, then shape, then general, then default', () => {
    expect(calendarRenderTemplate(set, 'week', 'chip', ev('a'))).toBe('week:week:chip');
    expect(calendarRenderTemplate(set, 'month', 'chip', ev('a'))).toBe('chip:month:chip');
    expect(calendarRenderTemplate(set, 'month', 'bar', ev('a'))).toBe('any:month:bar');
    expect(calendarRenderTemplate({}, 'month', 'bar', ev('a'))).toBeUndefined();
    expect(calendarResolveTemplate(set, 'day', 'block')).toBe(set.eventTemplate);
  });
  it('does not leak between views', () => {
    expect(calendarResolveTemplate(set, 'month', 'block')).toBe(set.eventTemplate);
    expect(calendarResolveTemplate(set, 'week', 'block')).toBe(set.views.week.eventTemplate);
  });
});

describe('overnight segments (CALE-A11-F14)', () => {
  it('22:00 to 06:00 yields two segments with the real time label', () => {
    const start = new Date(2026, 2, 2, 22);
    const end = new Date(2026, 2, 3, 6);
    const segs = calendarSplitOvernight(start, end);
    expect(segs.map((s) => [s.date, s.start.getHours(), s.end.getHours()])).toEqual([['2026-03-02', 22, 0], ['2026-03-03', 0, 6]]);
    expect(segs[0]?.continuesAfter).toBe(true);
    expect(segs[1]?.continuesBefore).toBe(true);
    expect(segs[1]?.label).toEqual({ start, end });
  });
  it('an end before the threshold stays in the first day; long events span three days', () => {
    const early = calendarSplitOvernight(new Date(2026, 2, 2, 22), new Date(2026, 2, 3, 1), '02:00');
    expect(early).toHaveLength(1);
    expect(early[0]?.end.getHours()).toBe(1);
    expect(calendarSplitOvernight(new Date(2026, 2, 2, 22), new Date(2026, 2, 4, 6))).toHaveLength(3);
  });
});

describe("'+N more' popover (CALE-A11-F20)", () => {
  it('lists events in order, contains focus and closes on Escape returning focus', () => {
    const host = document.createElement('div');
    const trigger = document.createElement('button');
    document.body.append(host, trigger);
    let closed = 0;
    const close = openCalendarMorePopover(trigger, host, { events: [ev('a'), ev('b'), ev('c')], header: 'March 2', onClose: () => (closed += 1) });
    const pop = host.querySelector('.war-calendar__more-popover') as HTMLElement;
    expect([...pop.querySelectorAll('.war-calendar__more-event')].map((b) => b.textContent)).toEqual(['a', 'b', 'c']);
    const buttons = [...pop.querySelectorAll<HTMLElement>('button')];
    (buttons.at(-1) as HTMLElement).focus();
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    buttons.at(-1)?.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(buttons[0]);
    pop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(host.querySelector('.war-calendar__more-popover')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    close();
    expect(closed).toBe(1);
  });
  it('clicking outside closes, a handler returning false cancels the default action', () => {
    const host = document.createElement('div');
    const trigger = document.createElement('button');
    document.body.append(host, trigger);
    openCalendarMorePopover(trigger, host, { events: [ev('a')], header: 'x' });
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(host.querySelector('.war-calendar__more-popover')).toBeNull();
    expect(calendarMoreLinkDecision('popover', () => false)).toBe('none');
    expect(calendarMoreLinkDecision('popover', () => undefined)).toBe('popover');
    expect(buildCalendarMorePopover(document, { events: [], header: 'h', onClose: () => undefined }).getAttribute('role')).toBe('dialog');
  });
});

describe('background and highlight events (CALE-A11-F22)', () => {
  const bg = (id: string, display: string, s: number, e: number): EventApi =>
    ({ ...ev(id), start: new Date(2026, 2, 2, s), renderEnd: new Date(2026, 2, 2, e), extendedProps: { display } });
  it('splits display modes so background events leave counts and collisions alone', () => {
    const list = [ev('a'), bg('b', 'background', 9, 10), bg('c', 'inverse-background', 8, 17)];
    const s = calendarSplitDisplay(list);
    expect([s.foreground.length, s.background.length, s.inverse.length]).toEqual([1, 1, 1]);
  });
  it('inverse mode shades the range minus the event range', () => {
    const range = { start: new Date(2026, 2, 2, 0), end: new Date(2026, 2, 3, 0) };
    const shaded = calendarInverseRanges(range, [bg('c', 'inverse-background', 8, 17)]);
    expect(shaded.map((r) => [r.start.getHours(), r.end.getHours()])).toEqual([[0, 8], [17, 0]]);
    expect(calendarInverseRanges(range, [])).toEqual([range]);
  });
});

describe('event tokens and RTL (CALE-A11-F24)', () => {
  it('merges overrides over documented tokens and drops unknown ones', () => {
    const vars = calendarEventTokenVars({ '--war-event-radius': '8px', '--nope': 'x' } as never);
    expect(vars['--war-event-radius']).toBe('8px');
    expect(vars['--war-event-padding']).toBe(CALENDAR_EVENT_TOKENS['--war-event-padding']);
    expect('--nope' in vars).toBe(false);
  });
  it('mirrors cascade offsets and continuation glyphs in RTL', () => {
    expect(calendarCascadeOffset(2, 8, false)).toEqual({ side: 'left', offset: 16 });
    expect(calendarCascadeOffset(2, 8, true)).toEqual({ side: 'right', offset: 16 });
    expect(calendarContinuationGlyph('after', false)).toBe('\u2192');
    expect(calendarContinuationGlyph('after', true)).toBe('\u2190');
    expect(calendarContinuationGlyph('before', true)).toBe('\u2192');
  });
  it('computes WCAG contrast', () => {
    expect(calendarContrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 0);
    expect(calendarPassesAA(4.4)).toBe(false);
    expect(calendarPassesAA(3.1, true)).toBe(true);
  });
});

describe('high-volume rendering (CALE-A11-F26)', () => {
  const many = (n: number): EventApi[] => Array.from({ length: n }, (_, i) => ({ ...ev(`e${i}`), start: new Date(2026, 2, 1 + (i % 28), 9), renderEnd: new Date(2026, 2, 1 + (i % 28), 10) }));
  it('virtualizes to the visible window plus a buffer', () => {
    const list = many(5000);
    const visible = calendarVirtualWindow(list, { start: new Date(2026, 2, 3), end: new Date(2026, 2, 4) });
    expect(visible.length).toBeLessThan(list.length / 20);
    expect(visible.every((e) => e.start.getDate() === 3)).toBe(true);
  });
  it('renders in batches, reports duration and count, and can be cancelled', async () => {
    const batches: number[] = [];
    let t = 0;
    const reports: number[] = [];
    const r = await calendarRenderInBatches(many(2500), { batchSize: 1000, renderBatch: (b) => batches.push(b.length), schedule: () => Promise.resolve(), now: () => (t += 5), onRenderComplete: (x) => reports.push(x.rendered) });
    expect(batches).toEqual([1000, 1000, 500]);
    expect(r).toEqual({ durationMs: 5, rendered: 2500, total: 2500 });
    expect(reports).toEqual([2500]);
    let n = 0;
    const c = await calendarRenderInBatches(many(300), { batchSize: 100, renderBatch: () => undefined, cancelled: () => ++n > 1 });
    expect(c.rendered).toBe(100);
  });
});
