import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F07",
  title: "View-specific templates for chips, blocks and bars",
  description: "Templates resolve view, then shape, then the general template, then the default.",
  expectedBehavior: "Each view and shape picks its own template without leaking into others.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarResolveTemplate",
      description: "Template for a view and shape.",
      type: "(set, view, shape) => WarCalendarEventTemplate | null",
    },
    {
      kind: "Option",
      name: "views.<name>.eventTemplate",
      description: "View-specific template.",
      type: "WarCalendarEventTemplate",
    },
    {
      kind: "Option",
      name: "chipTemplate, blockTemplate, barTemplate",
      description: "Shape templates.",
      type: "WarCalendarEventTemplate",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
