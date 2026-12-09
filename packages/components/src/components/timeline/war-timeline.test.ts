import { afterEach, describe, expect, test } from 'vitest';
import {
  buildItems,
  criticalPath,
  findConflicts,
  parseTimelineFile,
  toCSV,
  toICS,
} from './timeline-core.js';
import type { WarTimeline } from './war-timeline.js';
import './war-timeline.js';

const events = [
  { id: 'a', title: 'A', start: '2026-01-01', end: '2026-01-10' },
  { id: 'b', title: 'B', start: '2026-01-05', end: '2026-01-08' },
  { id: 'c', title: 'C', start: '2026-02-01' },
];

async function mount(props: Partial<WarTimeline> = {}) {
  const element = document.createElement('war-timeline');
  Object.assign(element, { events }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const card = (el: WarTimeline, id: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[data-id="${id}"]`)!;

afterEach(() => document.body.replaceChildren());

describe('war-timeline', () => {
  test('validates, expands and analyses events', () => {
    const { items, issues } = buildItems([
      ...events,
      { title: 'bad' },
      {
        id: 'r',
        title: 'R',
        start: '2026-03-01',
        recurrence: { every: 'week', count: 3 },
      },
    ]);
    expect(items).toHaveLength(6);
    expect(issues).toHaveLength(1);
    expect([...findConflicts(items)]).toEqual(['a', 'b']);
    expect(
      criticalPath(items, [
        { from: 'a', to: 'c' },
        { from: 'b', to: 'c' },
      ]),
    ).toEqual(['a', 'c']);
  });

  test('round-trips CSV and iCalendar', () => {
    const { items } = buildItems([{ title: 'x,y', start: '2026-01-01' }]);
    expect(parseTimelineFile(toCSV(items))[0]!.title).toBe('x,y');
    expect(parseTimelineFile(toICS(items))[0]!.title).toBe('x,y');
    expect(toCSV(buildItems([{ title: '=1', start: 0 }]).items)).toContain(
      "'=1",
    );
  });

  test('renders one focusable event and selects with the keyboard', async () => {
    const el = await mount();
    expect(el.shadowRoot!.querySelectorAll('[data-id]')).toHaveLength(3);
    expect(el.shadowRoot!.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    const seen: unknown[] = [];
    el.addEventListener('war-value-change', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    card(el, 'a').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(el.value).toBe('a');
    expect(seen).toEqual(['a']);
  });

  test('edits with undo and redo', async () => {
    const el = await mount();
    el.move('c', 86_400_000);
    expect(new Date(el.items[2]!.start).getUTCDate()).toBe(2);
    el.removeEvent('a');
    expect(el.items).toHaveLength(2);
    el.undo();
    el.undo();
    expect(el.items).toHaveLength(3);
    expect(new Date(el.items[2]!.start).getUTCDate()).toBe(1);
    el.redo();
    expect(el.canRedo).toBe(true);
  });

  test('search, summary and view state', async () => {
    const el = await mount({ locale: 'en', timeZone: 'UTC' });
    el.search = 'c';
    expect(el.items.map((i) => i.id)).toEqual(['c']);
    expect(el.describe()).toBe('1 event from Jan 31, 2026 to Feb 2, 2026');
    const saved = el.getViewState();
    el.search = '';
    el.setViewState(saved);
    expect(el.search).toBe('c');
  });
});
