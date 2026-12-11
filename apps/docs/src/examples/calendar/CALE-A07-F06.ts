import type { Example } from '../../lib/examples.js';
import { calendarPickerAllowed } from '@warlockcode/warui';

const source = "import { calendarPickerAllowed } from '@warlockcode/warui';\nconst ok = calendarPickerAllowed(new Date(2026, 2, 15), { isDisabled: (d) => d.getDay() === 0 });\nconsole.log(ok);";

export default {
  featureId: "CALE-A07-F06",
  title: "Disabled-Date Predicate",
  description: "A predicate disables arbitrary dates.",
  expectedBehavior: "Sundays are rejected.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarPickerAllowed",
      description: "Whether a date passes min, max and the disabled predicate.",
      type: "(date, limits?) => boolean",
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
      const ok = calendarPickerAllowed(new Date(2026, 2, 15), { isDisabled: (d) => d.getDay() === 0 });
      out.textContent = JSON.stringify(ok);
    };
    run();
    target.append(out);
  },
} satisfies Example;
