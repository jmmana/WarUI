import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { date: '2026-03-11', controlledView: false });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F26",
  title: "Controlled Date and View (Two-Way Binding)",
  description: "In controlled mode navigation only requests a change and the host applies it; defaults seed uncontrolled use.",
  expectedBehavior: "Without the host updating date, Next does not change the visible range.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "date",
      description: "Controlled visible date.",
      type: "Date | string | null",
    },
    {
      kind: "Option",
      name: "defaultDate",
      description: "Initial date when uncontrolled.",
      type: "Date | string | null",
    },
    {
      kind: "Option",
      name: "controlledView",
      description: "View buttons only request the change.",
      type: "boolean",
    },
    {
      kind: "Event",
      name: "datechange",
      description: "A date change was requested.",
      type: "{ date: Date; from: Date }",
    },
    {
      kind: "Event",
      name: "viewrequest",
      description: "A view change was requested.",
      type: "{ view: string; from: string }",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ date: '2026-03-11', controlledView: false }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Apply next month', () => { const d = calendar.getDate(); calendar.setOptions({ date: new Date(d.getFullYear(), d.getMonth() + 1, 1) }); }),
    );

  },
} satisfies Example;
