import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { editable: true, businessHours: true, eventConstrainToBusinessHours: true });";

export default {
  featureId: "CALE-A12-F12",
  title: "Business hours constraint",
  description: "With eventConstrainToBusinessHours events cannot be moved or resized outside business hours.",
  expectedBehavior: "A drop that leaves the 09:00-17:00 window is rejected with business-hours.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "eventConstrainToBusinessHours", type: "boolean", description: "Restrict edits to business hours." },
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
    const events = [
      { id: 'a', title: 'Planning', start: day(0, 'T10:00'), end: day(0, 'T11:30') },
      { id: 'b', title: 'Design review', start: day(1, 'T14:00'), end: day(1, 'T15:00') },
      { id: 'c', title: 'Workshop', start: day(-1, 'T09:00'), end: day(-1, 'T12:00') },
    ];
    const log = eventLog(doc);
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', editable: true, initialScrollTime: '08:00', events, businessHours: true, eventConstrainToBusinessHours: true }));
    calendar.on('eventdrop', ({ event }) => log.write(`moved ${event.title} to ${event.start.toLocaleString()}`));
    calendar.on('eventresize', ({ event }) => log.write(`resized ${event.title}: ${event.start.toLocaleTimeString()} - ${event.end?.toLocaleTimeString() ?? ''}`));
    calendar.on('eventrejected', ({ event, reason }) => log.write(`rejected ${event.title}: ${reason}`));
    target.append(toggle(doc, 'constrain', true, (c) => calendar.setOptions({ eventConstrainToBusinessHours: c })));
    target.append(log.element);
  },
} satisfies Example;
