import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar } from '../../lib/calendar-demo.js';

const source = `{ title: 'Night shift', start: '2025-03-10T22:00', end: '2025-03-11T06:00' }`;

export default {
  featureId: "CALE-A03-F18",
  title: "Midnight-crossing and multi-day timed events",
  description: "A timed event that crosses midnight is split into one segment per day with continuation markers.",
  expectedBehavior: "The late event shows in the evening of one day and the morning of the next, marked as continued.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Class", name: "war-calendar__event--continues-before / after", type: "CSS class", description: "Segments clipped at midnight." },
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
    const events = [{ id: 'ns', title: 'Night shift', start: day(0, 'T22:00'), end: day(1, 'T06:00') }, { id: 'tr', title: 'Two day training', start: day(1, 'T15:00'), end: day(2, 'T11:00') }];
    mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', events, initialScrollTime: '05:00' }));
  },
} satisfies Example;
