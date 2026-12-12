import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resourcesSource: async () => [{ id: 'a', title: 'Alpha' }] });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F02",
  title: "Resource Data Sources and Refetching",
  description: "Resources from a sync or async source, refetched on demand.",
  expectedBehavior: "refetchResources replaces the rows with the latest list; stale loads are ignored.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "resourcesSource",
      description: "Returns resources, sync or async.",
      type: "() => WarCalendarResource[] | Promise<WarCalendarResource[]>",
    },
    {
      kind: "Method",
      name: "refetchResources",
      description: "Reloads resources from the source.",
      type: "() => Promise<void>",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resourcesSource: async () => [{ id: 'a', title: 'Alpha' }] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
