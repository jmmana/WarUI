import { afterEach, describe, expect, it, vi } from 'vitest';
import { CALENDAR_TOKENS, createCalendarTailwindPreset, getCalendarStylesheet } from '@warlockcode/warui-themes';
import { WarCalendar } from './war-calendar.js';
import { createCalendarTheme } from './theme-registry.js';
import type { WarCalendarOptions } from './war-calendar.js';

const calendars: WarCalendar[] = [];
const events = [
  { id: 'a', title: 'Surgery', start: '2026-03-10T09:00', end: '2026-03-10T10:00', extendedProps: { colorKey: 'surgery', status: 'cancelled' } },
  { id: 'b', title: 'Visit', start: '2026-03-11T11:00', end: '2026-03-11T12:00', color: '#ffee00' },
];

function make(options: WarCalendarOptions = {}): { calendar: WarCalendar; host: HTMLElement } {
  const host = document.body.appendChild(document.createElement('div'));
  const calendar = new WarCalendar(host, { date: '2026-03-10', events, ...options });
  calendar.mount();
  calendars.push(calendar);
  return { calendar, host };
}

const root = (host: HTMLElement): HTMLElement => host.querySelector<HTMLElement>('.war-calendar')!;
const event = (host: HTMLElement, id: string): HTMLElement => host.querySelector<HTMLElement>(`[data-event-id="${id}"]`)!;
const css = (): string => [...document.querySelectorAll('style')].map((style) => style.textContent).join('\n');

afterEach(() => {
  for (const calendar of calendars.splice(0)) calendar.destroy();
  document.body.replaceChildren();
});

describe('CALENDAR-A19 theming', () => {
  it('F01 F02 F23 layers every rule with no specificity and tables every token', async () => {
    const sheet = getCalendarStylesheet();
    expect(sheet).toContain('@layer war.reset, war.structure, war.theme, war.components;');
    expect(sheet.split('@media (forced-colors')[0]).not.toContain('!important');
    expect(getCalendarStylesheet('light')).toContain(':where(.war-calendar){color-scheme:light');
    const { calendar, host } = make({ styling: 'layers' });
    const tokens = await calendar.getComputedTokens();
    expect(Object.keys(tokens)).toEqual(CALENDAR_TOKENS.map((token) => token.name));
    expect(root(host).dataset.warTheme).toBe('light');
    expect(event(host, 'a').getAttribute('style') ?? '').not.toContain('background');
    expect(css()).toContain('@layer war.structure{\n:where(');
  });

  it('F03 F04 F05 switches and registers themes without remounting', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(createCalendarTheme('ocean', { 'body-bg': '#001f3f' })).toBe(true);
    expect(createCalendarTheme('dark', {})).toBe(false);
    const { calendar, host } = make({ theme: 'high-contrast' });
    await calendar.getComputedTokens();
    const changes: unknown[] = [];
    calendar.on('themechange', (change) => changes.push(change));
    const body = host.querySelector('[data-region="body"]');
    calendar.setTheme('ocean');
    calendar.flush();
    calendar.setTheme('nope');
    calendar.flush();
    expect(root(host).dataset.warTheme).toBe('ocean');
    expect(host.querySelector('[data-region="body"]')).toBe(body);
    expect(changes).toContainEqual({ requested: 'ocean', resolved: 'ocean' });
    expect(css()).toContain('--_war-cal-body-bg:#001f3f');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('F06 F07 F08 maps densities to targets of 24 and 44 px', async () => {
    const sheet = getCalendarStylesheet();
    expect(sheet).toContain('[data-war-density="compact"]){--_war-cal-density-target:24px');
    expect(sheet).toContain('[data-war-density="comfortable"]){--_war-cal-density-target:44px');
    expect(sheet).toContain('font-variant-numeric:var(--war-cal-numeric');
    expect(sheet).toContain('box-shadow:var(--war-cal-elevation-popover');
    const { calendar, host } = make({ density: 'standard' });
    await calendar.getComputedTokens();
    const seen: unknown[] = [];
    calendar.on('densitychange', (change) => seen.push(change));
    calendar.setOptions({ density: 'compact' });
    calendar.flush();
    expect(root(host).dataset.warDensity).toBe('compact');
    expect(seen).toEqual([{ density: 'compact' }]);
  });

  it('F09 F14 gives palette colours, keeps own colours and names category and status', async () => {
    const { calendar, host } = make({ paletteMap: { surgery: 3 } });
    await calendar.getComputedTokens();
    expect(event(host, 'a').dataset.warSlot).toBe('3');
    expect(event(host, 'a').style.cssText).toContain('--war-cal-palette-3-bg');
    expect(event(host, 'a').getAttribute('aria-label')).toMatch(/surgery, cancelled$/);
    expect(event(host, 'b').style.color).toMatch(/#000000|rgb\(0, 0, 0\)/);
  });

  it('F10 F11 F12 marks parts and states, adds classes and fills slots', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { calendar, host } = make({
      classNames: { dayCell: (state) => (state.states.includes('weekend') ? 'we we' : null), title: () => { throw new Error('x'); } },
      slots: { eventContent: (context) => (context.event?.id === 'a' ? 'custom' : null), toolbarEnd: () => 'end' },
      slotProps: { eventContent: { class: 'mine' } },
    });
    await calendar.getComputedTokens();
    expect(host.querySelector('[data-part="day-cell"][data-weekend]')!.className).toContain('we');
    expect(host.querySelector('[data-date="2026-03-01"]')!.hasAttribute('data-past')).toBe(true);
    expect(event(host, 'a').querySelector('.mine')!.textContent).toBe('custom');
    expect(event(host, 'a').getAttribute('part')).toBe('event');
    expect(event(host, 'b').textContent).toContain('Visit');
    expect(host.querySelector('[data-region="toolbar"]')!.lastElementChild!.textContent).toBe('end');
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it('F13 F18 scopes view styles and drops visuals when unstyled', async () => {
    const { calendar, host } = make({ viewStyles: { week: { tokens: { 'slot-height': '50px' }, class: 'tall' } } });
    await calendar.getComputedTokens();
    calendar.setOptions({ view: 'week' });
    calendar.flush();
    expect(root(host).classList.contains('tall')).toBe(true);
    expect(root(host).style.getPropertyValue('--war-cal-slot-height')).toBe('50px');
    calendar.setOptions({ view: 'month' });
    calendar.flush();
    expect(root(host).classList.contains('tall')).toBe(false);
    calendar.setOptions({ unstyled: true });
    calendar.flush();
    expect(event(host, 'a').getAttribute('style') ?? '').not.toMatch(/background|radius|font/);
    calendar.setOptions({ unstyled: false });
    calendar.flush();
    expect(event(host, 'a').getAttribute('style')).toContain('background');
  });

  it('F16 F17 F24 resolves motion and keeps the theme in the portal', async () => {
    const portal = document.body.appendChild(document.createElement('div'));
    const { calendar, host } = make({ reducedMotion: 'always', portalContainer: portal, theme: 'dark', maxEventsPerDay: 1,
      events: [...events, { id: 'c', title: 'C', start: '2026-03-10T12:00' }] });
    await calendar.getComputedTokens();
    expect(root(host).hasAttribute('data-war-reduced')).toBe(true);
    host.querySelector<HTMLButtonElement>('.war-calendar__more')!.click();
    await new Promise((resolve) => setTimeout(resolve));
    expect(portal.querySelector('[data-part="popover"]')).not.toBeNull();
    expect((portal.firstElementChild as HTMLElement).dataset.warTheme).toBe('dark');
    calendar.destroy();
    expect(portal.childElementCount).toBe(0);
  });

  it('F20 F25 exposes a Tailwind preset and only logical properties', () => {
    const preset = createCalendarTailwindPreset({ accent: '#123456' });
    const variants: string[] = [];
    preset.plugins[0]!({ addVariant: (name, definition) => variants.push(`${name} ${definition}`) });
    expect(variants).toContain('war-selected &[data-selected]');
    expect(preset.theme.extend.colors['war-cal-accent']).toContain('var(--war-cal-accent');
    expect(getCalendarStylesheet()).not.toMatch(/(margin|padding|border)-(left|right)|[;{](left|right):/);
  });
});
