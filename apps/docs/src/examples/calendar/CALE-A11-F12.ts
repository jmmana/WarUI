import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { privateEventLabel: 'Busy', events: [{ id: 'p', title: 'Secret', start: '2026-03-12T09:00', extendedProps: { private: true } }] });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F12",
  title: "Private Event Masking",
  description: "Private events show a generic label.",
  expectedBehavior: "The title is replaced by the label.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "privateEventLabel",
      description: "Generic label for private events.",
      type: "string | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ privateEventLabel: 'Busy', events: [{ id: 'p', title: 'Secret', start: '2026-03-12T09:00', extendedProps: { private: true } }] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
