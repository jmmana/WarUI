import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F22",
  title: "Background and highlight events",
  description: "Background events shade the grid without joining collision groups or +N counts; inverse mode shades everything else.",
  expectedBehavior: "Foreground events stay clickable; inverse-background shades the range minus the event.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarSplitDisplay",
      description: "Foreground, background and inverse events.",
      type: "(events) => { foreground, background, inverse }",
    },
    {
      kind: "Function",
      name: "calendarInverseRanges",
      description: "Shaded ranges of an inverse-background event.",
      type: "(range, inverse) => range[]",
    },
    {
      kind: "Property",
      name: "event.display",
      description: "auto, background or inverse-background in extendedProps.",
      type: "string",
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
