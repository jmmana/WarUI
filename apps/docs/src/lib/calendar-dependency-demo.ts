import { WarCalendar, type WarCalendarOptions } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { action, eventLog, mountCalendar, toggle } from './calendar-demo.js';

/** Live examples of linked events and of the feedback during a drag. */

const at = (hour: number, minute = 0): Date => new Date(2025, 2, 12, hour, minute);
const task = (id: string, title: string, from: Date, to: Date) => ({ id, title, start: from, end: to });

const TASKS = [
  task('frame', 'Framing', at(8), at(9)),
  task('wire', 'Electrical', at(10), at(11)),
  task('wall', 'Drywall', at(12), at(13)),
  task('paint', 'Painting', at(14), at(15)),
];

type LinkType = 'FS' | 'SS' | 'FF' | 'SF';

const getChain = (type: LinkType, lag: number) => [
  { from: 'frame', to: 'wire', type, lag },
  { from: 'wire', to: 'wall', type, lag },
  { from: 'wall', to: 'paint', type, lag },
];

export interface DependencyDemo {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  openCriteria?: Example['openCriteria'];
  api: Example['api'];
  options: WarCalendarOptions;
  controls: 'links' | 'feedback';
}

/** A labelled field whose value is reported when it changes. */
function createField(doc: Document, label: string, control: HTMLSelectElement | HTMLInputElement, change: (value: string) => void): HTMLLabelElement {
  control.addEventListener('change', () => change(control.value));
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, control);
  return wrapper;
}

function createLinkControls(doc: Document, calendar: WarCalendar): HTMLElement[] {
  let type: LinkType = 'FS';
  let lag = 30;
  const apply = (): void => calendar.setOptions({ dependencies: getChain(type, lag) });
  const select = doc.createElement('select');
  for (const value of ['FS', 'SS', 'FF', 'SF']) {
    const option = doc.createElement('option');
    option.textContent = value;
    select.append(option);
  }
  const input = doc.createElement('input');
  input.type = 'number';
  input.step = '15';
  input.value = String(lag);
  return [
    createField(doc, 'Link type', select, (value) => ((type = value as LinkType), apply())),
    createField(doc, 'Lag (minutes)', input, (value) => ((lag = Number(value) || 0), apply())),
    toggle(doc, 'showDependencies', true, (showDependencies) => calendar.setOptions({ showDependencies })),
  ];
}

function createFeedbackControls(doc: Document, calendar: WarCalendar): HTMLElement[] {
  const feedback = { shadeInvalid: true, cursor: true };
  const apply = (): void => calendar.setOptions({ dragFeedback: { ...feedback } });
  return [
    toggle(doc, 'shadeInvalid', true, (isOn) => ((feedback.shadeInvalid = isOn), apply())),
    toggle(doc, 'cursor', true, (isOn) => ((feedback.cursor = isOn), apply())),
  ];
}

function getSource(options: WarCalendarOptions): string {
  return `import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\n  view: 'week',\n  editable: true,\n  events,\n  ...${JSON.stringify(options)},\n});\ncalendar.on('dependencyViolation', ({ reason, dependencies }) => console.log(reason, dependencies));\ncalendar.on('dragValidity', ({ validity, reasons }) => console.log(validity, reasons));\ncalendar.mount();`;
}

/** Draws the calendar, the controls, the buttons that try a move and the log. */
function renderDemo(demo: DependencyDemo, target: HTMLElement): void {
  const doc = target.ownerDocument;
  const log = eventLog(doc);
  const { calendar, host } = mountCalendar(doc, target, (element) => {
    const made = new WarCalendar(element, {
      view: 'week',
      date: at(0),
      editable: true,
      events: TASKS,
      toolbarLayout: { start: ['prev', 'next'], center: ['title'], end: ['views'] },
      ...demo.options,
    });
    made.on('dependencyViolation', ({ reason, dependencies }) => log.write(`dependencyViolation: ${reason} ${dependencies.map((d) => `${d.from}-${d.to}`).join(', ')}`));
    made.on('dragValidity', ({ validity }) => log.write(`dragValidity: ${validity}`));
    made.on('eventdrop', ({ event }) => log.write(`eventdrop: ${event.id}`));
    return made;
  });
  // The same move as Alt+Up (or Alt+Down) on the event.
  const press = (key: 'ArrowUp' | 'ArrowDown'): void => {
    const event = host.querySelector<HTMLElement>('.war-calendar__event[data-event-id="wall"]');
    event?.focus();
    event?.dispatchEvent(new (doc.defaultView as Window & typeof globalThis).KeyboardEvent('keydown', { key, altKey: true, bubbles: true, cancelable: true }));
  };
  const controls = demo.controls === 'links' ? createLinkControls(doc, calendar) : createFeedbackControls(doc, calendar);
  target.prepend(...controls, action(doc, 'Move Drywall earlier', () => press('ArrowUp')), action(doc, 'Move Drywall later', () => press('ArrowDown')));
  target.append(log.element);
}

/** The docs example of one dependency or drag feature. */
export function dependencyExample(demo: DependencyDemo): Example {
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
