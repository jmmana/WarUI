import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar } from '../../lib/calendar-demo.js';

const source = `{ id: 'live', pollInterval: 2000, events: loadLive }`;

export default {
  featureId: "CALE-A09-F26",
  title: "Polling",
  description: "pollInterval reloads a dynamic source on a timer while it is visible. Conditional revalidation (ETag) is not part of this version.",
  expectedBehavior: "The counter grows every two seconds. Hiding the source stops the updates from being shown.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "pollInterval", type: "number", description: "Milliseconds between reloads." },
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
    let polls = 0;
    const out = doc.createElement('p');
    mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'live', pollInterval: 2000, events: () => { polls += 1; out.textContent = `loads: ${polls}`; const n = new Date(); return [{ id: 'live', title: `Load ${polls}`, start: new Date(n.getFullYear(), n.getMonth(), n.getDate(), 10) }]; } }] }));
    target.append(out);
  },
} satisfies Example;
