import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, eventLog, mountCalendar } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { eventSources: [{ url: '/api/events', startParam: 'from', endParam: 'to' }] });`;

export default {
  featureId: "CALE-A09-F11",
  title: "JSON feed source",
  description: "A url source is fetched with start and end query parameters and parsed as a JSON array.",
  expectedBehavior: "The feed is requested with ISO start and end parameters; its rows render when the response arrives.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "url", type: "string", description: "Feed address; start and end are appended." },
    { kind: "Property", name: "startParam / endParam", type: "string", description: "Names of the range query parameters." },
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
    const log = eventLog(doc);
    const real = globalThis.fetch.bind(globalThis);
    // The demo serves /demo-feed.json from memory; every other request goes to the network.
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input instanceof Request ? input.url : input), location.href);
      if (!url.pathname.endsWith('/demo-feed.json')) return real(input, init);
      log.write(`GET ${url.pathname}?start=${url.searchParams.get('start')?.slice(0, 10)}&end=${url.searchParams.get('end')?.slice(0, 10)}`);
      const start = new Date(url.searchParams.get('start') ?? Date.now());
      const rows = [1, 3, 9].map((n, i) => ({ id: `j${start.getTime()}-${i}`, title: `Feed row ${i + 1}`, start: new Date(start.getFullYear(), start.getMonth(), start.getDate() + n + 3, 9).toISOString() }));
      return new Response(JSON.stringify(rows), { headers: { 'content-type': 'application/json' } });
    }) as typeof fetch;
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'feed', url: '/demo-feed.json' }] }));
    target.append(action(doc, 'Next', () => calendar.next()), log.element);
  },
} satisfies Example;
