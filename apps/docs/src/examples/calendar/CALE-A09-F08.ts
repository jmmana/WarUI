import type { Example } from '../../lib/examples.js';
import { WarCalendar, type WarCalendarEventInput } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = `// Events without a usable start are dropped with a warning:
new WarCalendar(host, { events: [{ title: 'ok', start: '2025-03-10' }, { title: 'bad', start: 'nope' }] });`;

export default {
  featureId: "CALE-A09-F08",
  title: "Validation and parse error reporting",
  description: "Invalid events are dropped and reported through the console instead of breaking the calendar.",
  expectedBehavior: "The valid events render and the list shows how many inputs were dropped and why.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Behavior", name: "warning", type: "console.warn", description: "Each dropped event reports its index and reason." },
    { kind: "Method", name: "getEvents()", type: "EventApi[]", description: "Contains only valid events." },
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
    const warnings: string[] = [];
    const original = console.warn;
    console.warn = (...args: unknown[]) => { warnings.push(args.join(' ')); };
    const input: WarCalendarEventInput[] = [...sampleEvents().slice(0, 3), { title: 'broken start', start: 'not a date' }, { title: 'missing start' }];
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: input }));
    console.warn = original;
    const out = doc.createElement('ul');
    out.setAttribute('aria-live', 'polite');
    out.append(Object.assign(doc.createElement('li'), { textContent: `${input.length} inputs, ${calendar.getEvents().length} rendered` }));
    for (const w of warnings) out.append(Object.assign(doc.createElement('li'), { textContent: w }));
    target.append(out);
  },
} satisfies Example;
