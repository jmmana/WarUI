import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, mountCalendar } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { eventCollision: 'stack' });`;

export default {
  featureId: "CALE-A03-F16",
  title: "Collision layout: stack",
  description: "Stack layout draws overlapping events at full width in start order.",
  expectedBehavior: "Later events cover earlier ones; the toggle compares with side-by-side.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "eventCollision", type: "'stack'", description: "Full-width overlap in start order." },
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
    const events = [{ id: 's1', title: 'A', start: day(0, 'T09:00'), end: day(0, 'T11:00') }, { id: 's2', title: 'B', start: day(0, 'T10:00'), end: day(0, 'T11:30') }];
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', events, eventCollision: 'stack', initialScrollTime: '08:00' }));
    target.append(choice(doc, 'eventCollision', ['stack', 'side-by-side', 'cascade'], 'stack', (v) => calendar.setOptions({ eventCollision: v as 'stack' | 'side-by-side' | 'cascade' })));
  },
} satisfies Example;
