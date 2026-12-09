import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, toggle } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { cacheFetches: true, eventSources: [{ events: fetchRange }] });`;

export default {
  featureId: "CALE-A09-F17",
  title: "Fetch result caching",
  description: "Results are cached per source and range; cacheFetches turns the cache off.",
  expectedBehavior: "With caching on, revisiting a month makes no request. With it off every visit requests again; the counter shows the difference.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "cacheFetches", type: "boolean", description: "Keep fetched ranges in memory." },
    { kind: "Event", name: "eventsfetched", type: "{ cached: boolean }", description: "Distinguishes cache hits from requests." },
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
    let requests = 0;
    const out = doc.createElement('p');
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'c', events: ({ start }) => { requests += 1; out.textContent = `requests: ${requests}`; return [{ id: `k${start.getTime()}`, title: 'Cached row', start: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 9, 9) }]; } }] }));
    out.textContent = `requests: ${requests}`;
    target.append(toggle(doc, 'cacheFetches', true, (c) => calendar.setOptions({ cacheFetches: c })), action(doc, 'Next', () => calendar.next()), action(doc, 'Previous', () => calendar.prev()), out);
  },
} satisfies Example;
