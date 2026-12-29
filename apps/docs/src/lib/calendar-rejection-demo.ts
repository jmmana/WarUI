import { WarCalendar, type WarCalendarConstraint, type WarCalendarOptions } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { action, eventLog, mountCalendar, toggle } from './calendar-demo.js';

/** Live examples of refused changes: all of them drive a real WarCalendar. */

const at = (hour: number, minute = 0): Date => new Date(2025, 2, 12, hour, minute);
const booking = (id: string, title: string, room: string, from: Date, to: Date) => ({ id, title, start: from, end: to, resourceIds: [room] });

const BOOKINGS = [
  booking('a', 'Dr. Lee: check-up', 'a', at(9), at(10)),
  booking('b', 'X-ray', 'a', at(11), at(12)),
  booking('c', 'Intake', 'b', at(13), at(14)),
  booking('d', 'Therapy', 'b', at(15), at(16)),
  booking('e', 'Follow-up', 'a', new Date(2025, 2, 13, 14), new Date(2025, 2, 13, 15)),
];

const getRooms = (isRoomAExclusive: boolean) => [
  { id: 'a', title: 'Room A', ...(isRoomAExclusive ? { eventOverlap: false } : {}) },
  { id: 'b', title: 'Room B', eventOverlap: true },
];

const PER_DAY: Readonly<Record<string, string>> = {
  de: '{who} ist von {from} bis {to} schon belegt.',
  ar: '{who} محجوز من {from} إلى {to}.',
};

export interface RejectionDemo {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  openCriteria?: Example['openCriteria'];
  api: Example['api'];
  options: WarCalendarOptions;
  /** Which extra controls the demo draws. */
  controls: 'overlap' | 'feedback' | 'constraints' | 'buffers' | 'availability' | 'blackouts' | 'locked' | 'limits';
}

const AFTERNOONS = [{ daysOfWeek: [1, 2, 3, 4, 5], startTime: '13:00', endTime: '18:00' }];
const MORNINGS = [{ daysOfWeek: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '12:00' }];
const MAINTENANCE = { start: at(10), end: at(11), label: 'Maintenance' };

/** The rooms and options a kind of demo starts with, over the common ones. */
function getStart(kind: RejectionDemo['controls']): WarCalendarOptions {
  if (kind === 'constraints') return { constraints: [createDailyLimit(2)] };
  if (kind === 'availability')
    return { resources: [{ id: 'a', title: 'Dr. Lee', availability: [...MORNINGS, ...AFTERNOONS] }, { id: 'b', title: 'Dr. Kim', availability: MORNINGS }] };
  if (kind === 'locked') return { events: BOOKINGS.map((e) => (e.id === 'a' || e.id === 'c' ? { ...e, extendedProps: { locked: true } } : e)) };
  return {};
}

/** A slider with its value beside it. */
function createRange(doc: Document, label: string, max: number, value: number, change: (value: number) => void): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'range';
  input.max = String(max);
  input.value = String(value);
  const shown = doc.createElement('output');
  shown.textContent = String(value);
  input.addEventListener('input', () => {
    shown.textContent = input.value;
    change(Number(input.value));
  });
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input, shown);
  return wrapper;
}

/** The controls of the time-rule demos. */
function createTimeControls(doc: Document, kind: RejectionDemo['controls'], set: (options: WarCalendarOptions) => void): HTMLElement[] {
  if (kind === 'buffers')
    return [
      createRange(doc, 'bufferBefore', 60, 0, (bufferBefore) => set({ bufferBefore })),
      createRange(doc, 'bufferAfter', 60, 15, (bufferAfter) => set({ bufferAfter })),
      toggle(doc, 'showBuffers', true, (showBuffers) => set({ showBuffers })),
    ];
  if (kind === 'availability') return [createSelect(doc, 'availabilityConstraint', ['enforce', 'shade'], (value) => set({ availabilityConstraint: value as 'enforce' | 'shade' }))];
  if (kind === 'blackouts') return [toggle(doc, 'Maintenance blackout', true, (isOn) => set({ blackouts: isOn ? [MAINTENANCE] : null }))];
  if (kind === 'locked') return [createSelect(doc, 'lockMode', ['full', 'position-only'], (value) => set({ lockMode: value as 'full' | 'position-only' }))];
  return [
    createRange(doc, 'eventMinDuration', 120, 30, (eventMinDuration) => set({ eventMinDuration })),
    createRange(doc, 'eventMaxDuration', 240, 90, (eventMaxDuration) => set({ eventMaxDuration })),
    toggle(doc, 'clampDuration', true, (clampDuration) => set({ clampDuration })),
  ];
}

/** At most `limit` bookings of one room in a day. */
function createDailyLimit(limit: number): WarCalendarConstraint {
  return {
    id: 'max-per-day',
    message: `A room takes at most ${limit} bookings a day.`,
    validate: ({ change, events, resource }) =>
      events.filter((e) => e.id !== change.id && e.resourceIds.includes(resource?.id ?? '') && e.start.toDateString() === change.start.toDateString()).length < limit,
  };
}

function getSource(options: WarCalendarOptions): string {
  return `import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\n  view: 'week',\n  editable: true,\n  events,\n  resources,\n  ...${JSON.stringify(options)},\n});\ncalendar.on('eventchangerejected', ({ change, reasons }) => console.log(change, reasons));\ncalendar.mount();`;
}

function createSelect(doc: Document, label: string, values: readonly string[], change: (value: string) => void): HTMLLabelElement {
  const select = doc.createElement('select');
  for (const value of values) {
    const option = doc.createElement('option');
    option.textContent = value;
    select.append(option);
  }
  select.addEventListener('change', () => change(select.value));
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, select);
  return wrapper;
}

/** The controls of each kind of demo. */
function createControls(doc: Document, demo: RejectionDemo, calendar: WarCalendar): HTMLElement[] {
  const set = (options: WarCalendarOptions): void => calendar.setOptions(options);
  if (demo.controls === 'overlap')
    return [
      toggle(doc, 'Global eventOverlap', true, (eventOverlap) => set({ eventOverlap })),
      toggle(doc, 'Room A refuses overlaps', true, (isExclusive) => set({ resources: getRooms(isExclusive) })),
      createSelect(doc, 'revertOnReject', ['instant', 'animate'], (value) => set({ revertOnReject: value as 'instant' | 'animate' })),
    ];
  if (demo.controls === 'feedback')
    return [
      createSelect(doc, 'Mode', ['toast', 'tooltip', 'none'], (mode) => set({ rejectionFeedback: { mode: mode as 'toast' | 'tooltip' | 'none' } })),
      createSelect(doc, 'Locale', ['en', 'de', 'ar'], (locale) => set({ locale, messages: PER_DAY[locale] ? { overlap: PER_DAY[locale] } : null })),
      toggle(doc, 'Custom formatRejection', false, (isCustom) => set({ formatRejection: isCustom ? (reason) => `Not possible (${reason.rule}): ${reason.message}` : null })),
    ];
  if (demo.controls !== 'constraints') return createTimeControls(doc, demo.controls, set);
  return [
    toggle(doc, 'Daily limit', true, (isOn) => (isOn ? calendar.addConstraint(createDailyLimit(2)) : calendar.removeConstraint('max-per-day'))),
    createSelect(doc, 'Limit', ['2', '3', '4'], (limit) => calendar.addConstraint(createDailyLimit(Number(limit)))),
    toggle(doc, 'Mornings only', false, (isOn) =>
      isOn
        ? calendar.addConstraint({ id: 'mornings', message: 'Bookings start before noon.', validate: ({ change }) => change.start.getHours() < 12 })
        : calendar.removeConstraint('mornings'),
    ),
  ];
}

/** Draws the calendar, the controls, a button that tries the move of the demo and the log. */
function renderDemo(demo: RejectionDemo, target: HTMLElement): void {
  const doc = target.ownerDocument;
  const log = eventLog(doc);
  const { calendar, host } = mountCalendar(doc, target, (element) => {
    const made = new WarCalendar(element, {
      view: 'week',
      date: at(0),
      editable: true,
      events: BOOKINGS,
      resources: getRooms(true),
      toolbarLayout: { start: ['prev', 'next'], center: ['title'], end: ['views'] },
      ...getStart(demo.controls),
      ...demo.options,
    });
    made.on('eventchangerejected', ({ reasons }) => log.write(`eventchangerejected: ${reasons.map((r) => r.rule).join(', ')}`));
    made.on('eventdrop', ({ event }) => log.write(`eventdrop: ${event.id}`));
    return made;
  });
  // The same move as Alt+Down (or Alt+Up) on the event.
  const press = (id: string, key: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft', shiftKey = false): void => {
    const event = host.querySelector<HTMLElement>(`.war-calendar__event[data-event-id="${id}"]`);
    event?.focus();
    event?.dispatchEvent(new (doc.defaultView as Window & typeof globalThis).KeyboardEvent('keydown', { key, shiftKey, altKey: true, bubbles: true, cancelable: true }));
  };
  const tries =
    demo.controls === 'constraints'
      ? [action(doc, 'Move Follow-up a day earlier', () => press('e', 'ArrowLeft'))]
      : demo.controls === 'limits'
        ? [action(doc, 'Lengthen X-ray', () => press('b', 'ArrowDown', true))]
        : demo.controls === 'locked'
          ? [action(doc, 'Move the check-up', () => press('a', 'ArrowDown'))]
          : [action(doc, 'Move X-ray earlier', () => press('b', 'ArrowUp'))];
  target.prepend(...createControls(doc, demo, calendar), ...tries);
  target.append(log.element);
}

/** The docs example of one rejection feature. */
export function rejectionExample(demo: RejectionDemo): Example {
  const source = getSource(demo.options);
  return {
    featureId: demo.featureId,
    title: demo.title,
    description: demo.description,
    expectedBehavior: demo.expectedBehavior,
    ...(demo.openCriteria ? { openCriteria: demo.openCriteria } : {}),
    status: 'experimental',
    controls: [],
    api: demo.api,
    sources: { html: source, react: source, angular: source, vue: source, blazor: `// JavaScript module for Blazor interop\n${source}` },
    render: (target) => renderDemo(demo, target),
  };
}
