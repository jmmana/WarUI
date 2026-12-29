import { FEATURES, READERS } from '../../lib/date-a11y-matrix.js';
import { renderDateMatrix } from '../../lib/date-a11y-matrix-demo.js';
import type { Example } from '../../lib/examples.js';

const criteria = [...new Set(FEATURES.flatMap((f) => f[2].split(' ')))].sort(
  (a, b) => a.localeCompare(b, 'en', { numeric: true }),
);

const options = (values: readonly string[]) => [
  { value: '', label: 'All' },
  ...values.map((value) => ({ value, label: value })),
];

const snippet = `import { createScreenReaderMatrix } from '@warlockcode/warui-core';

const matrix = createScreenReaderMatrix([
  {
    interaction: 'F01 Field name and description',
    reader: 'NVDA with Chrome',
    expected: 'The label, then the hint, the format and the description',
    result: 'untested',
  },
]);
console.log(matrix.supports('NVDA with Chrome')); // false until every row passes`;

export default {
  featureId: 'DATE-A16-F28',
  title: 'Screen reader test matrix and conformance report',
  description:
    'Expected announcement of every feature for each screen reader and browser pair, with a live picker per row and axe on demand. No screen reader session has been run yet.',
  expectedBehavior:
    'Selecting a row opens its picker with the expected announcement. Run axe reports the violations of that picker.',
  status: 'experimental',
  openCriteria: [
    {
      index: 2,
      reason:
        'No screen reader session has been run: observed, tester and date say "not tested yet".',
    },
  ],
  controls: [
    {
      name: 'reader',
      label: 'Screen reader and browser',
      type: 'select',
      default: 'NVDA with Chrome',
      options: options(READERS),
    },
    {
      name: 'wcag',
      label: 'WCAG criterion',
      type: 'select',
      default: '',
      options: options(criteria),
    },
    {
      name: 'knownOnly',
      label: 'Known issues only',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createScreenReaderMatrix',
      description: 'Filters and summarizes matrix entries.',
    },
  ],
  sources: {
    html: snippet,
    react: snippet,
    angular: snippet,
    vue: snippet,
    blazor: snippet,
  },
  render: renderDateMatrix,
} satisfies Example;
