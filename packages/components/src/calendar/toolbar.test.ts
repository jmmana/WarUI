import { describe, expect, it, vi } from 'vitest';
import { buildToolbarContent, calendarCollapseTokens, calendarToolbarLayoutForWidth, CALENDAR_DEFAULT_TOOLBAR } from './toolbar.js';

const base = {
  layout: CALENDAR_DEFAULT_TOOLBAR,
  title: 'March 2026',
  views: ['month', 'week'],
  activeView: 'month',
  viewMode: 'buttons' as const,
  canPrev: true,
  canNext: false,
  todayVisible: true,
  buttons: [],
  labels: { prev: 'Previous', next: 'Next', today: 'Today', views: 'Views' },
  titleAsButton: false,
  onPrev: () => undefined,
  onNext: () => undefined,
  onToday: () => undefined,
  onView: () => undefined,
  onTitle: () => undefined,
};

describe('toolbar builder (CALE-A08-F01, F04, F05, F19, F21, F23)', () => {
  it('renders tokens per region with state', () => {
    const root = document.createElement('div');
    root.append(buildToolbarContent(document, base));
    expect(root.querySelectorAll('[data-region]')).toHaveLength(3);
    expect((root.querySelector('.war-calendar__next') as HTMLButtonElement).disabled).toBe(true);
    expect((root.querySelector('.war-calendar__today') as HTMLButtonElement).disabled).toBe(true);
    expect(root.querySelector('[data-view="month"]')?.getAttribute('aria-pressed')).toBe('true');
  });
  it('supports a select switcher, title button and custom buttons', () => {
    const click = vi.fn();
    const root = document.createElement('div');
    root.append(buildToolbarContent(document, { ...base, viewMode: 'select', titleAsButton: true, layout: { start: ['export'], center: ['title'], end: ['views'] }, buttons: [{ id: 'export', label: 'Export', onClick: click, active: () => true }] }));
    root.querySelector<HTMLButtonElement>('[data-button-id="export"]')?.click();
    expect(click).toHaveBeenCalled();
    expect(root.querySelector('.war-calendar__title-button')?.getAttribute('aria-haspopup')).toBe('dialog');
    expect(root.querySelector('select')?.value).toBe('month');
  });
  it('collapses tokens and picks layouts by width', () => {
    expect(calendarCollapseTokens(CALENDAR_DEFAULT_TOOLBAR, ['today', 'views'])).toEqual({ start: ['prev', 'next'], center: ['title'], end: [] });
    const narrow = { start: ['prev', 'next'] };
    expect(calendarToolbarLayoutForWidth(300, [{ minWidth: 600, layout: CALENDAR_DEFAULT_TOOLBAR }], narrow)).toBe(narrow);
    expect(calendarToolbarLayoutForWidth(700, [{ minWidth: 600, layout: CALENDAR_DEFAULT_TOOLBAR }], narrow)).toBe(CALENDAR_DEFAULT_TOOLBAR);
  });
});
