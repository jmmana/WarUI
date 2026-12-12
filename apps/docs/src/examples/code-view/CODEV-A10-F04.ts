import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F04',
  title: 'FROM and JOIN layout with indented ON',
  description:
    '`FROM` keeps its first table and alias on the clause line. Each `JOIN` (`JOIN`, `INNER JOIN`, `LEFT JOIN`, `LEFT OUTER JOIN`, `RIGHT`, `FULL`, `CROSS JOIN`, `CROSS APPLY`, `OUTER APPLY`) starts its own line at statement indentation with its table and alias; `ON` goes on the next line indented one level, and each further `AND` or `OR` of the join condition goes on its own line at the same indentation as `ON`.',
  expectedBehavior:
    '`JOIN ventas v` on one line, `ON v.cliente_id = c.id` indented below it, extra conditions aligned with `ON`.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
