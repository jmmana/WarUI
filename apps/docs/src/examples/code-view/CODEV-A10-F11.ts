import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F11',
  title: 'INSERT layout',
  description:
    '`INSERT INTO table` stays on one line; the column list opens with `(` on that line, lists one column per line indented one level and closes with `)` on its own line. `VALUES` starts its own line, each row goes on its own line indented one level (rows longer than `maxLineWidth` break one value per line), and `INSERT ...',
  expectedBehavior:
    'Columns one per line; rows one per line; the query part formatted like any query.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
