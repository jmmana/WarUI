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
  controls: 'overlap' | 'feedback' | 'constraints';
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
      ...demo.options,
      ...(demo.controls === 'constraints' ? { constraints: [createDailyLimit(2)] } : {}),
    });
    made.on('eventchangerejected', ({ reasons }) => log.write(`eventchangerejected: ${reasons.map((r) => r.rule).join(', ')}`));
    made.on('eventdrop', ({ event }) => log.write(`eventdrop: ${event.id}`));
    return made;
  });
  // The same move as Alt+Down (or Alt+Up) on the event.
  const press = (id: string, key: 'ArrowUp' | 'ArrowLeft'): void => {
    const event = host.querySelector<HTMLElement>(`.war-calendar__event[data-event-id="${id}"]`);
    event?.focus();
    event?.dispatchEvent(new (doc.defaultView as Window & typeof globalThis).KeyboardEvent('keydown', { key, altKey: true, bubbles: true, cancelable: true }));
  };
  const tries =
    demo.controls === 'constraints'
      ? [action(doc, 'Move Follow-up a day earlier', () => press('e', 'ArrowLeft'))]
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
