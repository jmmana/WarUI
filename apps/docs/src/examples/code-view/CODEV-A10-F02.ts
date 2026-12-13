import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F02',
  title: 'Expanded style: one clause per line (default)',
  description:
    "The expanded style (default, the owner's style) puts each main clause on its own line at the statement's indentation. `SELECT`, `WHERE`, `GROUP BY`, `HAVING` and `ORDER BY` put their items on the following lines, indented one level (4 spaces by default).",
  expectedBehavior:
    'Expanded output equals the reference: each clause starts a line and its items are indented one level below it.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
