import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { eventCollision: 'side-by-side' });`;

export default {
  featureId: "CALE-A03-F14",
  title: "Collision layout: side-by-side",
  description: "Overlapping timed events share the width of the column, one sub-column each.",
  expectedBehavior: "Events that overlap in time sit next to each other; non-overlapping events use the full width.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "eventCollision", type: "'side-by-side'", description: "Default collision layout." },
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
    const events = [{ id: 'o1', title: 'A', start: day(0, 'T09:00'), end: day(0, 'T11:00') }, { id: 'o2', title: 'B', start: day(0, 'T09:30'), end: day(0, 'T10:30') }, { id: 'o3', title: 'C', start: day(0, 'T10:00'), end: day(0, 'T12:00') }, { id: 'o4', title: 'D alone', start: day(0, 'T14:00'), end: day(0, 'T15:00') }];
    mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', events, eventCollision: 'side-by-side', initialScrollTime: '08:00' }));
  },
} satisfies Example;
