import { inspectRegexPattern } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target, { maxRegexLength: 40 });\nconst status = demo.output('Pattern check', 'ok');\ndemo.input('Regex', { type: 'text', value: '^C' }, (value) => {\n  status.textContent = inspectRegexPattern(value, { maxLength: 40 })?.message ?? 'ok';\n  filters.setColumn('product', { field: 'product', type: 'text', op: 'matchesRegex', value });\n});";

export default {
  featureId: 'GRID-A10-F15',
  title: 'Bounded regular-expression filter',
  description:
    "An optional 'matchesRegex' operator lets power users filter with regular expressions. It enforces a pattern length limit, a per-evaluation time budget, and rejection of known catastrophic constructs. The bounds protect the page from ReDoS freezes.",
  expectedBehavior:
    'Valid patterns filter; dangerous or long ones are refused with a reason and match nothing.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Option', name: 'op', description: 'matchesRegex.' },
    {
      kind: 'Option',
      name: 'maxRegexLength',
      description: 'Longer patterns are rejected.',
    },
    {
      kind: 'Method',
      name: 'inspectRegexPattern',
      description: 'Why a pattern is refused.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { filters, demo } = mountFilterDemo(target, { maxRegexLength: 40 });
    const status = demo.output('Pattern check', 'ok');
    demo.input('Regex', { type: 'text', value: '^C' }, (value) => {
      status.textContent =
        inspectRegexPattern(value, { maxLength: 40 })?.message ?? 'ok';
      filters.setColumn('product', {
        field: 'product',
        type: 'text',
        op: 'matchesRegex',
        value,
      });
    });
  },
} satisfies Example;
