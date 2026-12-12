import { describe, expect, it } from 'vitest';
import { calendarCategoryColor, calendarCategoryLegend } from './event-display.js';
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
