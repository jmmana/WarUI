import type { Example } from '../../lib/examples.js';
import { calendarParseRRule, calendarExpandRRule } from '@warlockcode/warui';

const source = "import { calendarParseRRule, calendarExpandRRule } from '@warlockcode/warui';\nconst rule = calendarParseRRule('FREQ=DAILY;COUNT=2').rule;\nconst start = new Date(2026, 2, 1, 9);\nconsole.log(calendarExpandRRule(rule, start, { from: start, to: new Date(2026, 3, 1), rdates: [new Date(2026, 2, 10, 9)] }));";

export default {
  featureId: "CALE-A10-F08",
  title: "Additional Dates (RDATE)",
  description: "Adds instances outside the rule.",
  expectedBehavior: "The extra date appears in order.",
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
      const rule = calendarParseRRule('FREQ=DAILY;COUNT=2').rule;
      const start = new Date(2026, 2, 1, 9);
      out.textContent = JSON.stringify(calendarExpandRRule(rule, start, { from: start, to: new Date(2026, 3, 1), rdates: [new Date(2026, 2, 10, 9)] }));
    target.append(out);
  },
} satisfies Example;
