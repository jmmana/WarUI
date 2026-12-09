import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar } from '../../lib/calendar-demo.js';

const source = `{ id: 'work', color: '#1d4ed8', events: [...] }`;

export default {
  featureId: "CALE-A09-F15",
  title: "Source-level styling",
  description: "color, backgroundColor, borderColor, textColor and classNames on a source apply to every event it provides.",
  expectedBehavior: "Events of each source share its colors. An event with its own color overrides the source style.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "color / backgroundColor / borderColor / textColor", type: "string", description: "Style applied to the source events." },
    { kind: "Property", name: "classNames", type: "string | string[]", description: "Classes added to each event element." },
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
    const sources = [
      { id: 'work', color: '#1d4ed8', events: [{ id: 'w1', title: 'Work A', start: day(0, 'T09:00') }, { id: 'w2', title: 'Own color', start: day(1, 'T09:00'), color: '#b3261e' }] },
      { id: 'home', backgroundColor: '#fde68a', textColor: '#422006', classNames: ['demo-home'], events: [{ id: 'p1', title: 'Home A', start: day(0, 'T18:00') }, { id: 'p2', title: 'Home B', start: day(2) }] },
    ];
    mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: sources }));
  },
} satisfies Example;
