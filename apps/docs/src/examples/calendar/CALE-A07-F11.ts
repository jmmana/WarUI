import type { Example } from '../../lib/examples.js';
import { calendarRangeError } from '@warlockcode/warui';

const source = "import { calendarRangeError } from '@warlockcode/warui';\nconst reason = calendarRangeError({ start: new Date(2026, 2, 10), end: new Date(2026, 2, 12) }, { minDays: 5 });\nconsole.log(reason);";

export default {
  featureId: "CALE-A07-F11",
  title: "Range Length Limits",
  description: "Minimum and maximum length and a disabled-span policy.",
  expectedBehavior: "Too short, too long and disabled-inside are reported.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarRangeError",
      description: "Reason a range is invalid, or null.",
      type: "(range, policy?) => string | null",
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
      const reason = calendarRangeError({ start: new Date(2026, 2, 10), end: new Date(2026, 2, 12) }, { minDays: 5 });
      out.textContent = JSON.stringify(reason);
    };
    run();
    target.append(out);
  },
} satisfies Example;
