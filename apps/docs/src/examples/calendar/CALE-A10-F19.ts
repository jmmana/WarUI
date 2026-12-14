import type { Example } from '../../lib/examples.js';
import { calendarParseRRule } from '@warlockcode/warui';

const source = "import { calendarParseRRule } from '@warlockcode/warui';\nconsole.log(calendarParseRRule('FREQ=WEEKLY;INTERVAL=0').errors);";

export default {
  featureId: "CALE-A10-F19",
  title: "Raw RRULE Text with Validation",
  description: "Errors with the exact position of the problem.",
  expectedBehavior: "Each error has index, length and message.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarParseRRule",
      description: "Parses with positioned errors.",
      type: "(text) => { rule, errors }",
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
      out.textContent = JSON.stringify(calendarParseRRule('FREQ=WEEKLY;INTERVAL=0').errors);
    target.append(out);
  },
} satisfies Example;
