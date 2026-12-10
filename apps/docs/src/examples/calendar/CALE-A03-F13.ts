import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, slider } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { view: 'day', eventMinHeight: 24 });`;

export default {
  featureId: "CALE-A03-F13",
  title: "Timed event rendering and minimum height",
  description: "Timed events are placed at their start slot with height from their duration, never below eventMinHeight.",
  expectedBehavior: "Short events keep a readable minimum height; raising eventMinHeight grows them.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "eventMinHeight", type: "number", description: "Minimum height in px." },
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
    const events = [{ id: 'q1', title: '5 minute check', start: day(0, 'T09:00'), end: day(0, 'T09:05') }, { id: 'q2', title: 'Hour block', start: day(0, 'T10:00'), end: day(0, 'T11:00') }];
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', events, initialScrollTime: '08:00' }));
    target.append(slider(doc, 'eventMinHeight', 0, 48, 16, (v) => calendar.setOptions({ eventMinHeight: v })));
  },
} satisfies Example;
