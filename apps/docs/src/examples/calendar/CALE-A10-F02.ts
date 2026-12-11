import type { Example } from '../../lib/examples.js';
import { calendarParseRRule, calendarExpandRRule } from '@warlockcode/warui';

const source = "import { calendarParseRRule, calendarExpandRRule } from '@warlockcode/warui';\nconst rule = calendarParseRRule('FREQ=DAILY;UNTIL=20260305').rule;\nconst from = new Date(2026, 2, 1);\nconsole.log(calendarExpandRRule(rule, new Date(2026, 2, 2, 9), { from, to: new Date(2026, 6, 1) }).map((d) => d.toDateString()));";

export default {
  featureId: "CALE-A10-F02",
  title: "Series Termination with COUNT and UNTIL",
  description: "Ends after N occurrences or on a date.",
  expectedBehavior: "UNTIL is inclusive.",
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
      const rule = calendarParseRRule('FREQ=DAILY;UNTIL=20260305').rule;
      const from = new Date(2026, 2, 1);
      out.textContent = JSON.stringify(calendarExpandRRule(rule, new Date(2026, 2, 2, 9), { from, to: new Date(2026, 6, 1) }).map((d) => d.toDateString()));
    target.append(out);
  },
} satisfies Example;
