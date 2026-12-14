import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar } from '../../lib/calendar-demo.js';

const source = `calendar.refetchEvents(); // all sources
calendar.refetchEvents('server'); // one source`;

export default {
  featureId: "CALE-A09-F18",
  title: "Refetching events",
  description: "refetchEvents() discards cached results and loads the sources again, for one source or all of them.",
  expectedBehavior: "Each press of Refetch increments the version shown in the event title.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Method", name: "refetchEvents(sourceId?)", type: "void", description: "Reloads one or every dynamic source." },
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
    let version = 1;
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'server', events: () => [{ id: 'v', title: `Server version ${version}`, start: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate(), 10) }] }] }));
    target.append(action(doc, 'Refetch', () => { version += 1; calendar.refetchEvents(); }));
  },
} satisfies Example;
