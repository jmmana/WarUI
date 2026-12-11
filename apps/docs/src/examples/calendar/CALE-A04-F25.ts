import type { Example } from '../../lib/examples.js';
import { calendarViewForWidth } from '@warlockcode/warui';

const source = "import { calendarViewForWidth } from '@warlockcode/warui';\nconsole.log(calendarViewForWidth(700, [{ minWidth: 900, view: 'year' }, { minWidth: 600, view: 'strip' }], 'month'));";

export default {
  featureId: "CALE-A04-F25",
  title: "Responsive View Switching",
  description: "Picks a view from the container width.",
  expectedBehavior: "Wide containers get the year view, narrow ones a single month.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarViewForWidth",
      description: "View for a width.",
      type: "(width, rules, fallback) => string",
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
      out.textContent = JSON.stringify(calendarViewForWidth(700, [{ minWidth: 900, view: 'year' }, { minWidth: 600, view: 'strip' }], 'month'));
    target.append(out);
  },
} satisfies Example;
