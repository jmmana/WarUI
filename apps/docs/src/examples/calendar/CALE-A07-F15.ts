import type { Example } from '../../lib/examples.js';
import { calendarCombineDateTime } from '@warlockcode/warui';

const source = "import { calendarCombineDateTime } from '@warlockcode/warui';\nconst when = calendarCombineDateTime(new Date(2026, 2, 4), '09:30');\nconsole.log(when);";

export default {
  featureId: "CALE-A07-F15",
  title: "Date and Time Pairing",
  description: "Combines a date with an HH:MM time.",
  expectedBehavior: "Invalid times give null.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarCombineDateTime",
      description: "Combines a date and a time string.",
      type: "(date, time) => Date | null",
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
      const when = calendarCombineDateTime(new Date(2026, 2, 4), '09:30');
      out.textContent = JSON.stringify(when);
    };
    run();
    target.append(out);
  },
} satisfies Example;
