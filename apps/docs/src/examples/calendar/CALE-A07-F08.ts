import type { Example } from '../../lib/examples.js';
import { calendarPickerRange, calendarRangeLength } from '@warlockcode/warui';

const source = "import { calendarPickerRange, calendarRangeLength } from '@warlockcode/warui';\nconst range = calendarPickerRange(new Date(2026, 2, 12), new Date(2026, 2, 10));\nconsole.log(calendarRangeLength(range));";

export default {
  featureId: "CALE-A07-F08",
  title: "Date Range Selection",
  description: "Two clicks become an ordered range.",
  expectedBehavior: "Reversed clicks still give start before end.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarPickerRange",
      description: "Orders two dates into a range.",
      type: "(a, b) => WarCalendarDateRange",
    },
    {
      kind: 'Function',
      name: "calendarRangeLength",
      description: "Days in a range, inclusive.",
      type: "(range) => number",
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
    const out = doc.createElement('pre');
    out.setAttribute('aria-label', 'Result');
    const run = () => {
      const range = calendarPickerRange(new Date(2026, 2, 12), new Date(2026, 2, 10));
      out.textContent = JSON.stringify(calendarRangeLength(range));
    };
    run();
    target.append(out);
  },
} satisfies Example;
