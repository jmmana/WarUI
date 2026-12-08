import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, eventLog, readout } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host);
calendar.on('update', ({ changes }) => console.log(changes));
calendar.mount();
calendar.batch(() => {
  calendar.setOptions({ density: 'compact' });
  calendar.setOptions({ fixedWeeks: true });
});`;

export default {
  featureId: "CALE-A01-F17",
  title: "Runtime option updates with batching",
  description:
    "Apply several option changes in one render and see exactly which keys changed.",
  expectedBehavior:
    "Apply all at once increments the render counter by one. Applying one by one, synchronously, also batches to one. Changes in separate tasks render separately.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "setOptions",
      description:
        "Synchronous calls in one task produce one render; a value equal to the current one causes no render; invalid keys are reported and valid ones still apply.",
      type: "(options: WarCalendarOptions, flags?: { pinned?: boolean }) => void",
    },
    {
      kind: "Method",
      name: "getOption",
      description:
        "Reads a resolved option.",
      type: "(key: string) => unknown",
    },
    {
      kind: "Method",
      name: "batch",
      description:
        "Runs a function and renders once afterwards.",
      type: "(fn: () => void) => void",
    },
    {
      kind: "Event",
      name: "update",
      description:
        "Lists changed keys with previous and next values.",
      type: "{ changes: Record<string, { previous: unknown; next: unknown }> }",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const host = doc.createElement('div');
    const calendar = new WarCalendar(host, { sizing: 'auto' });
    const log = eventLog(doc);
    const counter = readout(doc, 'Renders');
    let renders = 0;
    calendar.on('update', ({ changes }) => {
      renders += 1;
      counter.set(String(renders));
      log.write(`update: ${Object.keys(changes).join(', ')}`);
    });
    calendar.mount();
    counter.set('0');
    const sets: WarCalendarOptionsLike[] = [
      { density: 'compact' }, { fixedWeeks: true }, { label: 'Team calendar' },
      { headingLevel: 3 }, { view: 'week' }, { slotMinutes: 15 },
    ];
    target.append(
      action(doc, 'Apply all at once', () => calendar.setOptions(Object.assign({}, ...sets))),
      action(doc, 'Apply one by one (same task)', () => sets.forEach((o) => calendar.setOptions(o))),
      action(doc, 'Apply one per task', () => sets.forEach((o, i) => setTimeout(() => calendar.setOptions(o), i * 50))),
      action(doc, 'Reset counter', () => {
        renders = 0;
        counter.set('0');
      }),
      counter.element,
      host,
      log.element,
    );
    type WarCalendarOptionsLike = Parameters<WarCalendar['setOptions']>[0];
  },
} satisfies Example;
