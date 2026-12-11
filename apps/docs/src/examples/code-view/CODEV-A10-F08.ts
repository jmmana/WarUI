import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F08',
  title: 'CTEs',
  description:
    'CTEs: `WITH` (and `RECURSIVE`) starts the statement, each CTE is written as `name AS (` on its own line, its body is indented one level, and `),` closes it before the next CTE; the main query starts at column 0 after the last `)`. Column lists (`name (a, b) AS (`) stay on the CTE line.',
  expectedBehavior:
    'Each CTE is a block; the final query is at statement indentation.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
