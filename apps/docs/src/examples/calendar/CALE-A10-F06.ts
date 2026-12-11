import type { Example } from '../../lib/examples.js';
import { calendarParseRRule, calendarExpandRRule } from '@warlockcode/warui';

const source = "import { calendarParseRRule, calendarExpandRRule } from '@warlockcode/warui';\nconst rule = calendarParseRRule('FREQ=MONTHLY;X-SKIP=BACKWARD;COUNT=4').rule;\nconst from = new Date(2026, 2, 1);\nconsole.log(calendarExpandRRule(rule, new Date(2026, 0, 31, 9), { from, to: new Date(2026, 6, 1) }).map((d) => d.toDateString()));";

export default {
  featureId: "CALE-A10-F06",
  title: "Invalid Dates with a Skip Policy",
  description: "What happens on the 31st or Feb 29.",
  expectedBehavior: "X-SKIP OMIT, BACKWARD or FORWARD.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarParseRRule",
      description: "Parses an RRULE with error positions.",
      type: "(text) => { rule, errors }",
    },
    {
      kind: 'Function',
      name: "calendarExpandRRule",
      description: "Occurrence starts in a window.",
      type: "(rule, start, options) => Date[]",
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
      const rule = calendarParseRRule('FREQ=MONTHLY;X-SKIP=BACKWARD;COUNT=4').rule;
      const from = new Date(2026, 2, 1);
      out.textContent = JSON.stringify(calendarExpandRRule(rule, new Date(2026, 0, 31, 9), { from, to: new Date(2026, 6, 1) }).map((d) => d.toDateString()));
    target.append(out);
  },
} satisfies Example;
