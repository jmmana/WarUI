import { WarCalendar, type WarCalendarOptions, type WarCalendarSlot } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { action, choice, eventLog, mountCalendar, slider, toggle } from './calendar-demo.js';

/** Live examples of free/busy strips, the slot query and the suggestions of a refused move. */

const at = (hour: number, minute = 0): Date => new Date(2025, 2, 12, hour, minute);
const booking = (id: string, title: string, room: string, from: Date, to: Date, status?: string) => ({ id, title, start: from, end: to, resourceIds: [room], ...(status ? { extendedProps: { status } } : {}) });

const PEOPLE = [
  { id: 'ana', title: 'Ana' },
  { id: 'ben', title: 'Ben' },
  { id: 'cleo', title: 'Cleo' },
  { id: 'dan', title: 'Dan' },
];
const getMeetings = (isTentative: boolean) => [
  booking('a', 'Salary review', 'ana', at(9), at(11)),
  booking('b', 'Hiring call', 'ben', at(10), at(11), isTentative ? 'tentative' : 'free'),
  booking('c', 'Dentist', 'cleo', at(13), at(13, 15), 'unavailable'),
];

const ROOMS = [
  { id: 'a', title: 'Room A', eventOverlap: false },
  { id: 'b', title: 'Room B', eventOverlap: false },
];
const BOOKINGS = [booking('a', 'Check-up', 'a', at(9), at(10)), booking('b', 'X-ray', 'a', at(13), at(14)), booking('c', 'Intake', 'b', at(11), at(12))];

export interface SlotDemo {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  api: Example['api'];
  options: WarCalendarOptions;
  controls: 'freebusy' | 'query' | 'suggestions';
}

function createFreeBusyControls(doc: Document, calendar: WarCalendar): HTMLElement[] {
  return [
    choice(doc, 'Privacy', ['full', 'busy-only'], 'busy-only', (privacy) => calendar.setOptions({ freeBusy: { enabled: true, privacy: privacy as 'full' | 'busy-only' } })),
    toggle(doc, 'Tentative state', true, (isTentative) => {
      for (const meeting of getMeetings(isTentative)) calendar.updateEvent(meeting.id, meeting);
    }),
  ];
}

/** The query panel: its results are buttons, and pressing one shows and focuses the slot. */
function createQueryControls(doc: Document, calendar: WarCalendar, write: (message: string) => void): HTMLElement[] {
  const query = { duration: 60, step: 30, resourceId: 'a' };
  const results = doc.createElement('ul');
  results.setAttribute('aria-label', 'Free slots');
  const show = (slots: readonly WarCalendarSlot[]): void => {
    results.replaceChildren(
      ...slots.map((slot) => {
        const item = doc.createElement('li');
        item.append(action(doc, `${slot.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, () => void calendar.showSlots(slots, slot)));
        return item;
      }),
    );
    write(`${slots.length} free slots`);
    void calendar.showSlots(slots);
  };
  const run = (): void =>
    void calendar.getAvailableSlots({ duration: query.duration, step: query.step, resourceIds: [query.resourceId], range: { start: at(8), end: at(18) } }).then(show);
  return [
    slider(doc, 'Duration', 15, 180, query.duration, (value) => (query.duration = value), 15),
    slider(doc, 'Step', 15, 60, query.step, (value) => (query.step = value), 15),
    choice(doc, 'Resource', ['a', 'b'], query.resourceId, (value) => (query.resourceId = value)),
    action(doc, 'Run query', run),
    results,
  ];
}

function createSuggestionControls(doc: Document, calendar: WarCalendar, host: HTMLElement): HTMLElement[] {
  const suggestions = { enabled: true, count: 3, strategy: 'same-resource' as 'same-resource' | 'any-resource' | 'nearest-time' };
  const apply = (): void => calendar.setOptions({ suggestions: { ...suggestions } });
  // The same move as Alt+Up on the event.
  const press = (): void => {
    const event = host.querySelector<HTMLElement>('.war-calendar__event[data-event-id="b"]');
    event?.focus();
    event?.dispatchEvent(new (doc.defaultView as Window & typeof globalThis).KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true, cancelable: true }));
  };
  return [
    slider(doc, 'Count', 1, 5, suggestions.count, (count) => ((suggestions.count = count), apply())),
    choice(doc, 'Strategy', ['same-resource', 'any-resource', 'nearest-time'], suggestions.strategy, (value) => ((suggestions.strategy = value as typeof suggestions.strategy), apply())),
    action(doc, 'Move X-ray earlier', press),
  ];
}

function getSource(options: WarCalendarOptions): string {
  return `import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\n  view: 'week',\n  editable: true,\n  events,\n  resources,\n  ...${JSON.stringify(options)},\n});\ncalendar.mount();\n\nconst slots = await calendar.getAvailableSlots({ duration: 60, step: 30, resourceIds: ['a'], range });\nawait calendar.showSlots(slots, slots[0]);`;
}

/** Draws the calendar, the controls and the log. */
function renderDemo(demo: SlotDemo, target: HTMLElement): void {
  const doc = target.ownerDocument;
  const log = eventLog(doc);
  const isFreeBusy = demo.controls === 'freebusy';
  const { calendar, host } = mountCalendar(doc, target, (element) => {
    const made = new WarCalendar(element, {
      view: isFreeBusy ? 'day' : 'week',
      date: at(0),
      editable: true,
      events: isFreeBusy ? getMeetings(true) : BOOKINGS,
      resources: isFreeBusy ? PEOPLE : ROOMS,
      toolbarLayout: { start: ['prev', 'next'], center: ['title'], end: ['views'] },
      ...demo.options,
    });
    made.on('suggestionAccepted', ({ event }) => log.write(`suggestionAccepted: ${event.id}`));
    made.on('eventchangerejected', ({ reasons }) => log.write(`eventchangerejected: ${reasons.map((r) => r.rule).join(', ')}`));
    return made;
  });
  const controls = isFreeBusy
    ? createFreeBusyControls(doc, calendar)
    : demo.controls === 'query'
      ? createQueryControls(doc, calendar, (message) => log.write(message))
      : createSuggestionControls(doc, calendar, host);
  target.prepend(...controls);
  target.append(log.element);
}

/** The docs example of one feature about free time. */
export function slotExample(demo: SlotDemo): Example {
  const source = getSource(demo.options);
  return {
    featureId: demo.featureId,
    title: demo.title,
    description: demo.description,
    expectedBehavior: demo.expectedBehavior,
    status: 'experimental',
    controls: [],
    api: demo.api,
    sources: { html: source, react: source, angular: source, vue: source, blazor: `// JavaScript module for Blazor interop\n${source}` },
    render: (target) => renderDemo(demo, target),
  };
}
