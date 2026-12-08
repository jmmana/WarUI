import {
  check,
  choice,
  nodes,
  press,
  releases,
  report,
  scaled,
  timeline,
  watch,
  type Context,
} from './timeline-example.js';

const scroller = (c: Context) => nodes(c.element, '[part~="scroller"]')[0]!;
const where = (c: Context) =>
  watch(
    c,
    'View',
    () =>
      `zoom ${c.element.zoom.toFixed(2)}, scroll ${Math.round(scroller(c).scrollLeft)}x${Math.round(scroller(c).scrollTop)}`,
  );

export const f01 = timeline({
  id: 'TIMEL-A03-F01',
  title: 'Scroll and pan',
  expected: 'Drag empty space with the mouse, or scroll, to move in time.',
  props: { ...scaled, dayWidth: 12 },
  controls: [check('pan', 'Drag to pan', true)],
  from: (v) => ({ pan: v.pan }),
});

export const f02 = timeline({
  id: 'TIMEL-A03-F02',
  title: 'Zoom in and out',
  expected: 'Buttons, +/- keys or ctrl+wheel zoom between the limits.',
  props: { ...scaled, toolbar: true },
  controls: [choice('max', 'Max zoom', '8', ['2', '8'])],
  from: (v) => ({ maxZoom: Number(v.max), minZoom: 0.25 }),
  setup(c) {
    c.button('Zoom in', () => c.element.zoomTo(c.element.zoom * 2));
    c.button('Zoom out', () => c.element.zoomTo(c.element.zoom / 2));
    where(c);
  },
});

export const f03 = timeline({
  id: 'TIMEL-A03-F03',
  title: 'Jump to date or event',
  expected: 'The view moves to the event or the nearest date.',
  props: { height: 180 },
  controls: [choice('target', 'Event', 'launch', ['beta', 'launch'])],
  setup(c) {
    c.button('scrollToEvent()', () =>
      c.element.scrollToEvent(String(c.values.target)),
    );
    c.button('scrollToDate(Feb)', () => c.element.scrollToDate('2026-02-01'));
  },
});

export const f04 = timeline({
  id: 'TIMEL-A03-F04',
  title: 'Overview and minimap',
  expected: 'The strip shows all events and the visible part; click to jump.',
  props: { ...scaled, dayWidth: 14 },
  controls: [check('overview', 'Overview', true)],
  from: (v) => ({ overview: v.overview }),
});

export const f05 = timeline({
  id: 'TIMEL-A03-F05',
  title: 'Fit to content and presets',
  expected: 'Fit shows everything; presets show a span of days.',
  props: {
    ...scaled,
    toolbar: true,
    presets: [
      { label: 'Month', days: 30 },
      { label: 'Quarter', days: 91 },
    ],
  },
  setup(c) {
    c.button('fit()', () => c.element.fit());
    c.button('showDays(30)', () => c.element.showDays(30));
    where(c);
  },
});

export const f06 = timeline({
  id: 'TIMEL-A03-F06',
  title: 'Time range selection',
  expected: 'Drag across empty space to select a period.',
  props: { ...scaled, rangeSelect: true },
  controls: [check('preset', 'Preselect March', false)],
  from: (v) => ({
    range: v.preset ? { start: '2026-03-01', end: '2026-03-31' } : undefined,
  }),
  setup: (c) => report(c, 'war-range-select'),
});

export const f07 = timeline({
  id: 'TIMEL-A03-F07',
  title: 'Keyboard navigation',
  expected: 'Arrows move between events, Enter selects, j/k with the keymap.',
  controls: [check('vim', 'j / k keymap', true)],
  from: (v) => ({
    keymap: v.vim ? { j: 'next', k: 'previous' } : undefined,
  }),
  setup(c) {
    c.button('Press ArrowDown + Enter', () => {
      press(c.element, 'plan', 'ArrowDown');
      press(c.element, 'design', 'Enter');
    });
    report(c, 'war-select');
  },
});

export const f08 = timeline({
  id: 'TIMEL-A03-F08',
  title: 'Today and relative jumps',
  expected: 'Today reveals the closest event; next and previous step.',
  props: { height: 180 },
  setup(c) {
    c.button('goToToday()', () => c.element.goToToday());
    c.button('next()', () => c.element.next());
    c.button('previous()', () => c.element.previous());
    watch(c, 'Selected', () => c.element.value || 'none');
  },
});

export const f09 = timeline({
  id: 'TIMEL-A03-F09',
  title: 'Infinite and lazy time windows',
  expected: 'Scrolling to the end asks for the next window and caches it.',
  props: { height: 220 },
  controls: [choice('size', 'Window size', '3', ['1', '3'])],
  setup(c) {
    let page = 0;
    c.element.loadWindow = async ({ after }) => {
      await new Promise((r) => setTimeout(r, 300));
      page++;
      return Array.from({ length: Number(c.values.size) }, (_, i) => ({
        id: `w${page}-${i}`,
        title: `Window ${page} item ${i + 1}`,
        start: Date.parse(after) + (i + 1) * 86_400_000 * 7,
      }));
    };
    c.button('loadMore()', () => c.element.loadMore());
    report(c, 'war-load-window');
  },
});

export const f10 = timeline({
  id: 'TIMEL-A03-F10',
  title: 'Animated transitions',
  expected: 'New and moved events animate over the duration.',
  controls: [
    check('animate', 'Animation', true),
    choice('duration', 'Duration', '900ms', ['200ms', '900ms']),
  ],
  from: (v) => ({ animation: v.animate }),
  setup(c) {
    c.element.style.setProperty(
      '--war-timeline-duration',
      String(c.values.duration),
    );
    c.button('Add event', () =>
      c.element.addEvent({ title: 'New event', start: '2026-03-01' }),
    );
  },
});

export const f11 = timeline({
  id: 'TIMEL-A03-F11',
  title: 'Date input linkage',
  expected: 'A date input scrolls the timeline; selecting an event sets it.',
  props: { height: 200 },
  controls: [check('both', 'Sync both ways', true)],
  setup({ element, doc, target, values }) {
    const label = doc.createElement('label');
    label.textContent = 'Go to date ';
    const input = doc.createElement('input');
    input.type = 'date';
    input.value = '2026-04-20';
    label.append(input);
    target.prepend(label);
    input.addEventListener('change', () => element.scrollToDate(input.value));
    if (values.both)
      element.addEventListener('war-select', () => {
        const item = element.items.find((i) => i.id === element.value);
        if (item) input.value = new Date(item.start).toISOString().slice(0, 10);
      });
  },
});

export const f12 = timeline({
  id: 'TIMEL-A03-F12',
  title: 'Time zone and locale switching',
  expected: 'Dates rewrite for the zone and language.',
  controls: [
    choice('zone', 'Time zone', 'Asia/Tokyo', [
      'UTC',
      'America/Los_Angeles',
      'Asia/Tokyo',
    ]),
    choice('locale', 'Locale', 'es', ['en', 'es', 'ar']),
  ],
  from: (v) => ({
    timeZone: v.zone,
    locale: v.locale,
    dateFormat: { dateStyle: 'medium', timeStyle: 'short' },
    events: releases,
  }),
});
