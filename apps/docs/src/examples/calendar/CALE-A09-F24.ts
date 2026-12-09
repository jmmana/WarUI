import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, mountCalendar, numberField } from '../../lib/calendar-demo.js';

const source = `{ title: 'Standup', start: '2025-03-03T09:00', recurrence: { freq: 'weekly', byDay: [1, 3], count: 8 } }`;

export default {
  featureId: "CALE-A09-F24",
  title: "Simple recurrence fields in the event schema",
  description: "recurrence repeats an event daily, weekly, monthly or yearly with interval, count, until, byDay and exdates.",
  expectedBehavior: "Choosing a frequency shows the generated occurrences in the month. Count limits the series.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "recurrence", type: "{ freq, interval, count, until, byDay, exdates }", description: "Rule expanded for the visible range." },
    { kind: "Property", name: "isOccurrence", type: "boolean", description: "True on generated occurrences." },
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
    const d = new Date(); const day = (n: number, t = ''): string => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}${t}`; };
    const make = (freq: string, count: number) => [{ id: 'series', title: 'Series', start: day(-d.getDate() + 2, 'T09:00'), recurrence: { freq: freq as 'daily' | 'weekly' | 'monthly' | 'yearly', count } }];
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: make('weekly', 8) }));
    let freq = 'weekly'; let count = 8;
    const apply = (): void => calendar.setOptions({ events: make(freq, count) });
    target.append(choice(doc, 'freq', ['daily', 'weekly', 'monthly', 'yearly'], 'weekly', (v) => { freq = v; apply(); }), numberField(doc, 'count', 8, (v) => { count = v ?? 1; apply(); }));
  },
} satisfies Example;
