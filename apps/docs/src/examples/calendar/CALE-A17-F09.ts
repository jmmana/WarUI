import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host);";

export default {
  featureId: "CALE-A17-F09",
  title: "Live announcements for view and range changes",
  description: "A polite live region announces the new period when the view or date changes.",
  expectedBehavior: "Navigate with the toolbar and read the announcement below the calendar.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Attribute", name: "aria-live=\"polite\"", type: "div", description: "Announcement region." },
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
    const out = doc.createElement('output');
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: sampleEvents() }));
    calendar.on('viewchange', ({ view, date }) => { out.textContent = `viewchange: ${view} ${date.toDateString()}`; });
    target.append(out);
  },
} satisfies Example;
