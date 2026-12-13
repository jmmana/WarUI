import type { Example } from '../../lib/examples.js';
import { calendarParseRRule, calendarGuardedExpand, calendarExpansionWindow } from '@warlockcode/warui';

const source = "import { calendarParseRRule, calendarGuardedExpand, calendarExpansionWindow } from '@warlockcode/warui';\nconst rule = calendarParseRRule('FREQ=HOURLY').rule;\nconst w = calendarExpansionWindow({ start: new Date(2026, 2, 1), end: new Date(2026, 2, 8) }, 2);\nconsole.log(calendarGuardedExpand(rule, new Date(2026, 2, 1), w.from, w.to, 50).truncated);";

export default {
  featureId: "CALE-A10-F20",
  title: "Lazy Expansion Window and Limits",
  description: "Expand only the visible range plus a buffer, with a hard cap.",
  expectedBehavior: "Dense series report truncation.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarGuardedExpand",
      description: "Expansion with an occurrence cap.",
      type: "(rule, start, from, to, max?) => { occurrences, truncated }",
    },
    {
      kind: 'Function',
      name: "calendarExpansionWindow",
      description: "Window with a buffer.",
      type: "(range, bufferDays?) => { from, to }",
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
      const rule = calendarParseRRule('FREQ=HOURLY').rule;
      const w = calendarExpansionWindow({ start: new Date(2026, 2, 1), end: new Date(2026, 2, 8) }, 2);
      out.textContent = JSON.stringify(calendarGuardedExpand(rule, new Date(2026, 2, 1), w.from, w.to, 50).truncated);
    target.append(out);
  },
} satisfies Example;
