import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'year', miniDayContent: (c) => (c.count > 0 ? `${c.date.slice(8)}*` : null), miniHeaderContent: (c) => c.title.toUpperCase() });\ncalendar.mount();";

export default {
  featureId: "CALE-A04-F23",
  title: "Custom Day Cell and Month Header",
  description: "Render hooks for mini-month days and headers.",
  expectedBehavior: "The hooks replace the default text.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "miniDayContent",
      description: "Custom day content.",
      type: "(ctx) => string | Node | null",
    },
    {
      kind: "Option",
      name: "miniHeaderContent",
      description: "Custom month header.",
      type: "(ctx) => string | Node | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'year', miniDayContent: (c) => (c.count > 0 ? `${c.date.slice(8)}*` : null), miniHeaderContent: (c) => c.title.toUpperCase() }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
