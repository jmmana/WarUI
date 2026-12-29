import { WarCalendar, type WarCalendarEventInput, type WarCalendarOptions } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { eventLog, mountCalendar, sampleEvents } from './calendar-demo.js';

export interface ThemeDemoContext {
  readonly doc: Document;
  readonly calendar: WarCalendar;
  /** Wrapper of the calendar: tokens and classes set here reach only this demo. */
  readonly scope: HTMLElement;
  log(message: string): void;
}

export interface ThemeDemo {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly expected: string;
  readonly source: string;
  readonly options?: WarCalendarOptions;
  readonly events?: () => WarCalendarEventInput[];
  readonly css?: string;
  readonly api: Example['api'];
  controls(context: ThemeDemoContext): readonly Node[];
}

/** A colour input with a label. */
export function createColorField(doc: Document, label: string, value: string, change: (value: string) => void): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'color';
  input.value = value;
  input.addEventListener('input', () => change(input.value));
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input);
  return wrapper;
}

/** A text input with a label. */
export function createTextField(doc: Document, label: string, value: string, change: (value: string) => void): HTMLLabelElement {
  const input = doc.createElement('input');
  input.value = value;
  input.addEventListener('input', () => change(input.value));
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input);
  return wrapper;
}

/** Applies options at once, so a control shows its effect in the same frame. */
export function setDemoOptions(calendar: WarCalendar, options: WarCalendarOptions): void {
  calendar.setOptions(options);
  calendar.flush();
}

/** Builds the live example of one theming function. */
export function createThemeExample(demo: ThemeDemo): Example {
  const source = `import { WarCalendar } from '@warlockcode/warui';\n\n${demo.source}`;
  return {
    featureId: demo.id,
    title: demo.title,
    description: demo.description,
    expectedBehavior: demo.expected,
    status: 'experimental',
    controls: [],
    api: demo.api,
    sources: { html: source, react: source, angular: source, vue: source, blazor: `// JavaScript module for Blazor interop\n${source}` },
    render(target) {
      const doc = target.ownerDocument;
      const style = doc.createElement('style');
      style.textContent = demo.css ?? '';
      const scope = doc.createElement('div');
      const log = eventLog(doc);
      const events = demo.events?.() ?? sampleEvents();
      const { calendar } = mountCalendar(doc, scope, (host) => new WarCalendar(host, { events, editable: true, ...demo.options }));
      calendar.on('themechange', (change) => log.write(`themechange ${change.requested} to ${change.resolved}`));
      calendar.on('densitychange', (change) => log.write(`densitychange ${change.density}`));
      const bar = doc.createElement('div');
      bar.append(...demo.controls({ doc, calendar, scope, log: (message) => log.write(message) }));
      target.append(style, bar, scope, log.element);
    },
  };
}
