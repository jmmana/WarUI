import type { Example } from '../../lib/examples.js';
import { calendarParseRRule, calendarSummarizeRRule } from '@warlockcode/warui';

const source = "import { calendarParseRRule, calendarSummarizeRRule } from '@warlockcode/warui';\nconst rule = calendarParseRRule('FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,TH;COUNT=10').rule;\nconsole.log(calendarSummarizeRRule(rule, 'en'), calendarSummarizeRRule(rule, 'es'));";

export default {
  featureId: "CALE-A10-F18",
  title: "Human-Readable Rule Summary",
  description: "A localised summary of a rule.",
  expectedBehavior: "English and Spanish summaries.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarSummarizeRRule",
      description: "Natural-language summary.",
      type: "(rule, locale?, start?) => string",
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
      const rule = calendarParseRRule('FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,TH;COUNT=10').rule;
      out.textContent = JSON.stringify(calendarSummarizeRRule(rule, 'en'), calendarSummarizeRRule(rule, 'es'));
    target.append(out);
  },
} satisfies Example;
