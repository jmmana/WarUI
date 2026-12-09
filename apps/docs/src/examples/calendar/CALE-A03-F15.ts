import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { eventCollision: 'cascade' });`;

export default {
  featureId: "CALE-A03-F15",
  title: "Collision layout: cascade",
  description: "Cascade layout offsets overlapping events so each one stays partly visible.",
  expectedBehavior: "Overlapping events are drawn on top of each other, each shifted to the side.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "eventCollision", type: "'cascade'", description: "Offsets each overlapping event." },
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
    const events = [{ id: 'c1', title: 'A', start: day(0, 'T09:00'), end: day(0, 'T11:00') }, { id: 'c2', title: 'B', start: day(0, 'T09:30'), end: day(0, 'T10:30') }, { id: 'c3', title: 'C', start: day(0, 'T10:00'), end: day(0, 'T12:00') }];
    mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', events, eventCollision: 'cascade', initialScrollTime: '08:00' }));
  },
} satisfies Example;
