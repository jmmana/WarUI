import { WarCalendar, type WarCalendarOptions } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { action, eventLog, mountCalendar, toggle } from './calendar-demo.js';

/** Live examples of conflict and capacity detection: all of them drive a real WarCalendar. */

const at = (hour: number, minute = 0): Date => new Date(2025, 2, 12, hour, minute);
const booking = (id: string, title: string, room: string, from: Date, to: Date, load?: number) => ({
  id,
  title,
  start: from,
  end: to,
  resourceIds: [room],
  extendedProps: load === undefined ? {} : { load },
});

/** Three rooms: two bookings of Room 2 overlap by 30 minutes, the others only touch or are apart. */
const BOOKINGS = [
  booking('a', 'Check-up', 'r2', at(9), at(10)),
  booking('b', 'X-ray', 'r2', at(9, 30), at(11), 2),
  booking('c', 'Review', 'r2', at(11), at(12)),
  booking('d', 'Intake', 'r1', at(9), at(10)),
  booking('e', 'Therapy', 'r3', at(10), at(11)),
];

const roomsWith = (capacity?: number) =>
  ['r1', 'r2', 'r3'].map((id, index) => ({ id, title: `Room ${index + 1}`, ...(capacity === undefined ? {} : { capacity }) }));

export interface ConflictDemo {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  openCriteria?: Example['openCriteria'];
  api: Example['api'];
  options: WarCalendarOptions;
  /** Adds the style and tooltip controls of the marks. */
  marks?: boolean;
  /** A capacity field that the reader can lower or raise. */
  capacity?: number;
}

function getSource(options: WarCalendarOptions): string {
  return `import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\n  view: 'week',\n  events,\n  resources,\n  ...${JSON.stringify(options)},\n});\ncalendar.on('conflictsdetected', ({ conflicts }) => console.log(conflicts));\ncalendar.mount();\nconsole.log(await calendar.checkConflicts());`;
}

/** A list of the conflicts found; activating an item moves focus to its event. */
function createReport(doc: Document, host: () => HTMLElement, titles: (id: string) => string) {
  const element = doc.createElement('ul');
  element.setAttribute('aria-label', 'Detected conflicts');
  return {
    element,
    write(conflicts: readonly { a: string; b: string }[]): void {
      element.replaceChildren(
        ...conflicts.map(({ a, b }) => {
          const item = doc.createElement('li');
          item.append(action(doc, `${titles(a)} and ${titles(b)}`, () => host().querySelector<HTMLElement>(`[data-event-id="${a}"]`)?.focus()));
          return item;
        }),
      );
    },
  };
}

/** The style and tooltip controls of the marks. */
function createMarkControls(doc: Document, set: (options: WarCalendarOptions) => void, style: 'stripe' | 'badge' | 'outline'): HTMLElement[] {
  const marks = { style, tooltip: true };
  const select = doc.createElement('select');
  for (const value of ['stripe', 'outline', 'badge']) {
    const option = doc.createElement('option');
    option.textContent = value;
    select.append(option);
  }
  select.value = style;
  select.addEventListener('change', () => {
    marks.style = select.value as typeof style;
    set({ conflictIndicator: { ...marks } });
  });
  const label = doc.createElement('label');
  label.append('Indicator style ', select);
  return [
    label,
    toggle(doc, 'Tooltip', true, (tooltip) => {
      marks.tooltip = tooltip;
      set({ conflictIndicator: { ...marks } });
    }),
  ];
}

/** Draws the calendar with detection on, a report of what it finds and the controls of the demo. */
function renderDemo(demo: ConflictDemo, target: HTMLElement): void {
  const doc = target.ownerDocument;
  const log = eventLog(doc);
  const report = createReport(doc, () => host, (id) => BOOKINGS.find((b) => b.id === id)!.title);
  const { calendar, host } = mountCalendar(doc, target, (host) => {
    const made = new WarCalendar(host, {
      view: 'week',
      date: at(0),
      editable: true,
      events: BOOKINGS,
      resources: roomsWith(demo.capacity),
      toolbarLayout: { start: ['prev', 'next'], center: ['title'], end: ['views'] },
      ...demo.options,
    });
    made.on('conflictsdetected', ({ conflicts }) => {
      report.write(conflicts);
      log.write(`conflictsdetected: ${conflicts.map((c) => `${c.a}+${c.b}`).join(', ') || 'none'}`);
    });
    made.on('capacityexceeded', (load) => log.write(`capacityexceeded: ${load.resourceId} holds ${load.peak} of ${load.capacity}`));
    return made;
  });
  const set = (options: WarCalendarOptions): void => calendar.setOptions(options);
  const controls = [
    toggle(doc, 'Detection', true, (enabled) => set({ conflictDetection: { ...demo.options.conflictDetection, enabled } })),
    toggle(doc, 'Global scope', false, (global) => set({ conflictDetection: { enabled: true, scope: global ? 'global' : 'resource' } })),
    action(doc, 'Run checkConflicts()', () => {
      void calendar.checkConflicts().then((found) => log.write(`checkConflicts(): ${found.length} found`));
    }),
  ];
  if (demo.capacity !== undefined)
    controls.push(action(doc, 'Capacity 1', () => set({ resources: roomsWith(1) })), action(doc, 'Capacity 3', () => set({ resources: roomsWith(3) })));
  if (demo.marks) controls.push(...createMarkControls(doc, set, demo.options.conflictIndicator?.style ?? 'stripe'));
  target.prepend(...controls);
  target.append(report.element, log.element);
}

/** The docs example of one conflict feature. */
export function conflictExample(demo: ConflictDemo): Example {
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
