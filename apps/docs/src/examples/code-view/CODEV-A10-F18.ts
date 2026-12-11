import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F18',
  title: 'Multiple statements, semicolons and batches',
  description:
    'A script with several statements is split with `splitStatements` (CODEV-A04-F14) and each statement is formatted on its own, separated by one blank line. Semicolons are kept exactly as written (never added or removed), and T-SQL `GO` lines and Oracle `/` lines are left untouched on their own lines.',
  expectedBehavior: 'One blank line between statements; terminators unchanged.',
  controls: [],
  code: samples.multi,
  attributes: [['formatted', true]],
});
