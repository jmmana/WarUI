import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host);";

export default {
  featureId: "CALE-A17-F02",
  title: "Descriptive accessible names for date cells",
  description: "Every day cell is named with the full date, the number of events, today and unavailable.",
  expectedBehavior: "Focus a day and read its aria-label: weekday, date, event count.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Attribute", name: "aria-label", type: "string", description: "Cell name." },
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
    const { host } = mountCalendar(doc, target, (h) => new WarCalendar(h, { events: sampleEvents() }));
    host.addEventListener('focusin', (e) => { out.textContent = (e.target as HTMLElement).getAttribute('aria-label') ?? ''; });
    target.append(out);
  },
} satisfies Example;
