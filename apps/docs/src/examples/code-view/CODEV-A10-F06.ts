import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F06',
  title: 'GROUP BY and ORDER BY lists',
  description:
    '`GROUP BY` and `ORDER BY` put each item on its own line, indented one level, with trailing commas by default. `ASC`, `DESC`, `NULLS FIRST`, `NULLS LAST` and `COLLATE` stay with their item.',
  expectedBehavior: 'One item per line with its modifiers.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
