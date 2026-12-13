import type { Example } from '../../lib/examples.js';
import { calendarPickerWeek } from '@warlockcode/warui';

const source = "import { calendarPickerWeek } from '@warlockcode/warui';\nconst week = calendarPickerWeek(new Date(2026, 2, 11), 1);\nconsole.log(week);";

export default {
  featureId: "CALE-A07-F12",
  title: "Week Selection Mode",
  description: "Any date selects its whole week.",
  expectedBehavior: "The week starts on the configured first weekday.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarPickerWeek",
      description: "The week range containing a date.",
      type: "(date, firstDay?) => WarCalendarDateRange",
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
      const week = calendarPickerWeek(new Date(2026, 2, 11), 1);
      out.textContent = JSON.stringify(week);
    };
    run();
    target.append(out);
  },
} satisfies Example;
