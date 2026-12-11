import type { Example } from '../../lib/examples.js';
import { calendarToggleDate } from '@warlockcode/warui';

const source = "import { calendarToggleDate } from '@warlockcode/warui';\nconst list = calendarToggleDate([new Date(2026, 2, 2)], new Date(2026, 2, 5), 2);\nconsole.log(list.length);";

export default {
  featureId: "CALE-A07-F07",
  title: "Multiple Date Selection",
  description: "Toggle dates in a sorted list with a cap.",
  expectedBehavior: "The third date is ignored when the cap is two.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarToggleDate",
      description: "Toggles a date in a sorted list, honouring a maximum.",
      type: "(selected, date, max?) => Date[]",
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
      const list = calendarToggleDate([new Date(2026, 2, 2)], new Date(2026, 2, 5), 2);
      out.textContent = JSON.stringify(list.length);
    };
    run();
    target.append(out);
  },
} satisfies Example;
