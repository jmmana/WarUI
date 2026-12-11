import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'agenda', agendaExpandable: 'multiple', agendaDetailLoader: (e) => Promise.resolve(`More about ${e.title}`) });\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F13",
  title: "Lazy-Loaded Agenda Detail",
  description: "Detail text loads on first expansion.",
  expectedBehavior: "A loading line shows until the loader resolves; it runs once per row.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "agendaDetailLoader",
      description: "Loads detail text.",
      type: "(event) => string | Promise<string>",
    },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'agenda', agendaExpandable: 'multiple', agendaDetailLoader: (e) => Promise.resolve(`More about ${e.title}`) }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
