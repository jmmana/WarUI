import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarLayout: { start: ['prev', 'next', 'yearSelect'], center: ['title'], end: [] }, yearRange: { from: -10, to: 10 } });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F12",
  title: "Year Range Configuration",
  description: "The years offered by the pickers are configurable as offsets or absolute bounds.",
  expectedBehavior: "The year dropdown lists the configured range, cut to minDate and maxDate.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "yearRange",
      description: "Offsets under 1000 are relative to today, larger values absolute.",
      type: "{ from: number; to: number } | null",
    },
    {
      kind: "Option",
      name: "yearPickerMode",
      description: "Dropdown or decade grid in the jump popover.",
      type: "'select' | 'decadeGrid'",
    },
    {
      kind: "Method",
      name: "yearOptions",
      description: "The years currently offered.",
      type: "() => number[]",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarLayout: { start: ['prev', 'next', 'yearSelect'], center: ['title'], end: [] }, yearRange: { from: -10, to: 10 } }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
