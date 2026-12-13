import type { Example } from '../../lib/examples.js';
import { calendarPrintPlan } from '@warlockcode/warui';

const source = "import { calendarPrintPlan } from '@warlockcode/warui';\nconsole.log(calendarPrintPlan([new Date(2026, 0, 31), new Date(2026, 1, 1)], { range: { start: new Date(2026, 1, 1), end: new Date(2026, 1, 2) } }));";

export default {
  featureId: "CALE-A05-F25",
  title: "Print Options: Range and Page Breaks",
  description: "Prints a range other than the screen range with page breaks.",
  expectedBehavior: "Dates outside the range are skipped.",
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
      out.textContent = JSON.stringify(calendarPrintPlan([new Date(2026, 0, 31), new Date(2026, 1, 1)], { range: { start: new Date(2026, 1, 1), end: new Date(2026, 1, 2) } }));
    target.append(out);
  },
} satisfies Example;
