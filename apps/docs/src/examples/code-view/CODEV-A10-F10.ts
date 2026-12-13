import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F10',
  title: 'Set operations between query blocks',
  description:
    '`UNION`, `UNION ALL`, `INTERSECT` and `EXCEPT` stand on their own line at statement indentation between query blocks, with each block formatted by the expanded rules. A final `ORDER BY` that applies to the whole set stays at statement indentation after the last block.',
  expectedBehavior:
    'The operator lines separate the blocks; no blank lines are added inside the statement.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
