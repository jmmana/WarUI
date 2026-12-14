import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { eventSources: [{ id: 'cal', ics: icsText }] });`;

export default {
  featureId: "CALE-A09-F12",
  title: "iCalendar (ICS) feed source",
  description: "ICS text is parsed into events, including all-day values, escaped text and RRULE recurrences.",
  expectedBehavior: "Edit the ICS text and press Apply: the calendar replaces the source with the parsed events.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "ics", type: "string", description: "iCalendar text with VEVENT blocks." },
    { kind: "Behavior", name: "RRULE", type: "FREQ, INTERVAL, COUNT, UNTIL, BYDAY", description: "Converted to the recurrence rule." },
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
    const d = new Date();
    const stamp = (n: number, time = ''): string => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}${time}`; };
    const text = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'UID:a', 'SUMMARY:Planning\\, Q3', `DTSTART:${stamp(0, 'T100000')}`, `DTEND:${stamp(0, 'T113000')}`, 'END:VEVENT', 'BEGIN:VEVENT', 'UID:b', 'SUMMARY:Company day', `DTSTART;VALUE=DATE:${stamp(2)}`, 'END:VEVENT', 'BEGIN:VEVENT', 'UID:c', 'SUMMARY:Weekly review', `DTSTART:${stamp(1, 'T150000')}`, 'RRULE:FREQ=WEEKLY;COUNT=4', 'END:VEVENT', 'END:VCALENDAR'].join('\n');
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'ics', ics: text }] }));
    const area = doc.createElement('textarea');
    area.rows = 8; area.cols = 60; area.value = text; area.setAttribute('aria-label', 'ICS text');
    target.append(area, action(doc, 'Apply', () => calendar.setOptions({ eventSources: [{ id: 'ics', ics: area.value }] })));
  },
} satisfies Example;
