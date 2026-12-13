import type { Example } from '../../lib/examples.js';
import { calendarPrintPlan } from '@warlockcode/warui';

const source = "import { calendarPrintPlan } from '@warlockcode/warui';\nconsole.log(calendarPrintPlan([new Date(2026, 0, 31), new Date(2026, 1, 1)], { title: 'Agenda', breakBy: 'month' }));";

export default {
  featureId: "CALE-A05-F24",
  title: "Print-Friendly Output",
  description: "Header lines and page breaks for a print run.",
  expectedBehavior: "Printing adds a title and timestamp and breaks pages by month.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarPrintPlan",
      description: "Header and break plan.",
      type: "(dates, options?, locale?) => { header, breaks }",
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
      out.textContent = JSON.stringify(calendarPrintPlan([new Date(2026, 0, 31), new Date(2026, 1, 1)], { title: 'Agenda', breakBy: 'month' }));
    target.append(out);
  },
} satisfies Example;
