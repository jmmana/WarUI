import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarLayout: { start: ['prev', 'next', 'monthSelect', 'yearSelect'], center: ['title'], end: [] }, monthSelectFormat: 'long' });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F11",
  title: "Month and Year Dropdown Pickers",
  description: "Toolbar tokens add month and year dropdowns.",
  expectedBehavior: "Choosing a month or year moves the calendar there.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Token",
      name: "monthSelect",
      description: "Month dropdown in the toolbar layout.",
      type: "toolbar token",
    },
    {
      kind: "Token",
      name: "yearSelect",
      description: "Year dropdown in the toolbar layout.",
      type: "toolbar token",
    },
    {
      kind: "Option",
      name: "monthSelectFormat",
      description: "Month label format.",
      type: "'long' | 'short' | 'numeric'",
    },
    {
      kind: "Option",
      name: "yearRange",
      description: "Years offered.",
      type: "{ from: number; to: number } | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarLayout: { start: ['prev', 'next', 'monthSelect', 'yearSelect'], center: ['title'], end: [] }, monthSelectFormat: 'long' }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
