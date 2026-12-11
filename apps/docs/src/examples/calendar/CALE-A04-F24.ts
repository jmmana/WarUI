import type { Example } from '../../lib/examples.js';
import { calendarMonthWindow, calendarShouldExtend } from '@warlockcode/warui';

const source = "import { calendarMonthWindow, calendarShouldExtend } from '@warlockcode/warui';\nconsole.log(calendarMonthWindow(600, 400, 200, 1), calendarShouldExtend(10, 400, 2000));";

export default {
  featureId: "CALE-A04-F24",
  title: "Virtualised Multi-Month Window",
  description: "Months to render for a scroll position.",
  expectedBehavior: "Only months near the viewport are rendered; extension reports start or end.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarMonthWindow",
      description: "Month indexes to render.",
      type: "(scrollTop, viewportHeight, monthHeight, overscan?) => { from, to }",
    },
    {
      kind: 'Function',
      name: "calendarShouldExtend",
      description: "Whether to load more at an end.",
      type: "(scrollTop, viewportHeight, contentHeight, threshold?) => \"start\" | \"end\" | null",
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
      out.textContent = JSON.stringify(calendarMonthWindow(600, 400, 200, 1), calendarShouldExtend(10, 400, 2000));
    target.append(out);
  },
} satisfies Example;
